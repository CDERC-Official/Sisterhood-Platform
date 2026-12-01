<script setup lang="ts">
import type { CheckoutAddress, CheckoutContact } from '#shared/types/marketplace'
import { validateCheckoutContact } from '#shared/utils/checkout'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { request, busy, failure, mutate } = useMarketplaceCheckout()
const { data, error, status, refresh } = await request
const blank = (): CheckoutAddress => ({ firstName: '', lastName: '', address1: '', address2: '', postalCode: '', city: '', countryCode: 'AT' })
const form = reactive<CheckoutContact>({ email: '', shippingAddress: blank(), billingAddress: blank() })
const sameAddress = ref(true)
const formError = ref(false)
const selections = ref<Record<string, string>>({})
const paymentMethod = ref<'system' | 'stripe'>('system')
watch(() => data.value, (state) => {
  if (state?.contact) {
    form.email = state.contact.email
    form.shippingAddress = { ...state.contact.shippingAddress }
    form.billingAddress = { ...state.contact.billingAddress }
    sameAddress.value = JSON.stringify(form.shippingAddress) === JSON.stringify(form.billingAddress)
  }
  selections.value = Object.fromEntries((state?.shipping ?? []).map(group => [group.seller.id, group.selectedId ?? '']))
  paymentMethod.value = state?.paymentMethod ?? 'system'
}, { immediate: true })
const locked = computed(() => busy.value || data.value?.paymentLocked || data.value?.phase === 'uncertain' || data.value?.phase === 'completed')
const shippingReady = computed(() => !!data.value?.shipping.length && data.value.shipping.every(group => !!selections.value[group.seller.id]))
const contactDirty = computed(() => JSON.stringify({ ...form, billingAddress: sameAddress.value ? form.shippingAddress : form.billingAddress }) !== JSON.stringify(data.value?.contact))
const shippingDirty = computed(() => data.value?.shipping.some(group => selections.value[group.seller.id] !== group.selectedId))
const money = (amount: number) => new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'EUR' }).format(amount)
async function saveContact() {
  formError.value = false
  try {
    const contact = validateCheckoutContact({ ...form, billingAddress: sameAddress.value ? { ...form.shippingAddress } : { ...form.billingAddress } })
    await mutate({ action: 'contact', contact })
  } catch { formError.value = true }
}
async function complete() {
  if (!data.value) return
  if (await mutate({ action: 'complete', revision: data.value.revision })) {
    if (data.value?.confirmation) await navigateTo(localePath('/order-confirmation'))
  }
}
async function reload() {
  await refresh()
  failure.value = ''
}
useSeoMeta({ title: () => `${t('checkout.title')} · Sisterhood`, robots: 'noindex, nofollow' })
</script>

<template>
  <UContainer>
    <div class="mx-auto flex max-w-6xl flex-col gap-8 py-16">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-3xl font-semibold text-highlighted">
          {{ t('checkout.title') }}
        </h1>
        <UButton
          :to="localePath('/cart')"
          :label="t('commerce.cart')"
          variant="outline"
        />
      </div>
      <p class="max-w-reading text-muted">
        {{ t('checkout.testNotice') }}
      </p>
      <p
        v-if="error || failure"
        role="alert"
        class="text-error"
      >
        {{ t(`checkout.${failure || 'error'}`) }}
      </p>
      <UButton
        :label="t('commerce.reload')"
        variant="outline"
        class="self-start"
        :loading="status === 'pending'"
        :disabled="busy"
        @click="reload"
      />
      <p
        v-if="status === 'pending'"
        role="status"
      >
        {{ t('catalog.loading') }}
      </p>
      <p v-else-if="data?.source === 'mock'">
        {{ t('commerce.mockCart') }}
      </p>
      <p
        v-else-if="data?.phase === 'uncertain'"
        role="alert"
      >
        {{ t('checkout.uncertain') }}
      </p>
      <UButton
        v-else-if="data?.phase === 'completed'"
        :to="localePath('/order-confirmation')"
        :label="t('checkout.confirmation')"
      />
      <p v-else-if="!error && !data?.cart?.items.length">
        {{ t('commerce.empty') }}
      </p>
      <div
        v-else-if="data?.cart?.items.length"
        class="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div class="flex flex-col gap-10">
          <form
            class="flex flex-col gap-5"
            @submit.prevent="saveContact"
          >
            <h2 class="text-xl font-semibold text-highlighted">
              {{ t('checkout.contact') }}
            </h2>
            <UFormField
              :label="t('checkout.email')"
              required
            >
              <UInput
                v-model="form.email"
                type="email"
                required
                maxlength="254"
                :disabled="locked"
                class="w-full"
                placeholder="sisterhood-checkout@example.invalid"
              />
            </UFormField>
            <p class="text-sm text-muted">
              {{ t('checkout.fictional') }}
            </p>
            <h3 class="font-semibold">
              {{ t('checkout.shippingAddress') }}
            </h3>
            <CheckoutAddressFields
              :address="form.shippingAddress"
              :disabled="locked"
              prefix="shipping"
              @update="(key, value) => { if (key !== 'countryCode') form.shippingAddress[key] = value }"
            />
            <UCheckbox
              v-model="sameAddress"
              :label="t('checkout.sameAddress')"
              :disabled="locked"
            />
            <template v-if="!sameAddress">
              <h3 class="font-semibold">
                {{ t('checkout.billingAddress') }}
              </h3>
              <CheckoutAddressFields
                :address="form.billingAddress"
                :disabled="locked"
                prefix="billing"
                @update="(key, value) => { if (key !== 'countryCode') form.billingAddress[key] = value }"
              />
            </template>
            <p
              v-if="formError"
              role="alert"
              class="text-error"
            >
              {{ t('checkout.validation') }}
            </p>
            <UButton
              type="submit"
              :label="t('checkout.saveContact')"
              :loading="busy"
              :disabled="locked"
              class="self-start"
            />
          </form>
          <section
            v-if="data.contact"
            class="flex flex-col gap-5"
          >
            <h2 class="text-xl font-semibold text-highlighted">
              {{ t('checkout.shipping') }}
            </h2>
            <UFormField
              v-for="group in data.shipping"
              :key="group.seller.id"
              :label="group.seller.name"
            >
              <USelect
                v-model="selections[group.seller.id]"
                :items="group.options.map(option => ({ value: option.id, label: `${option.name} · ${money(option.amount)}` }))"
                :placeholder="t('checkout.chooseShipping')"
                :disabled="locked || contactDirty || !group.options.length"
                class="w-full"
              />
              <p
                v-if="!group.options.length"
                role="alert"
                class="mt-2 text-error"
              >
                {{ t('checkout.noShipping') }}
              </p>
            </UFormField>
            <UButton
              :label="t('checkout.saveShipping')"
              :loading="busy"
              :disabled="locked || contactDirty || !shippingReady"
              class="self-start"
              @click="mutate({ action: 'shipping', selections: Object.entries(selections).map(([sellerId, optionId]) => ({ sellerId, optionId })) })"
            />
          </section>
          <section class="flex flex-col gap-4">
            <h2 class="text-xl font-semibold text-highlighted">
              {{ t('checkout.payment') }}
            </h2>
            <p>{{ data.paymentMethod === 'stripe' ? t('stripe.notice') : t('checkout.simulated') }}</p>
            <UFormField :label="t('stripe.method')">
              <USelect
                v-model="paymentMethod"
                :items="data.paymentMethods.map(method => ({ value: method, label: t(`stripe.method_${method}`) }))"
                :disabled="locked"
                class="w-full"
              />
            </UFormField>
            <p role="status">
              {{ t('checkout.paymentStatus') }}: {{ t(`checkout.status.${data.paymentStatus}`) }}
            </p>
            <UButton
              :label="paymentMethod === 'stripe' ? t('stripe.prepare') : t('checkout.initialize')"
              :disabled="locked || contactDirty || shippingDirty || !data.contact || !data.shipping.length || data.shipping.some(group => !group.selectedId) || (data.paymentInitialized && paymentMethod === data.paymentMethod)"
              :loading="busy"
              class="self-start"
              @click="mutate({ action: 'payment', revision: data.revision, method: paymentMethod })"
            />
            <template v-if="data.paymentMethod === 'stripe' && data.paymentInitialized">
              <ClientOnly>
                <CheckoutStripePayment
                  :key="data.revision"
                  :revision="data.revision"
                  :approved="data.completionAllowed"
                  @locked="refresh()"
                  @confirmed="navigateTo(localePath('/payment-return'))"
                />
              </ClientOnly>
              <UButton
                :label="t('stripe.cancel')"
                variant="outline"
                class="self-start"
                :loading="busy"
                @click="mutate({ action: 'cancel_payment', revision: data.revision })"
              />
            </template>
          </section>
        </div>
        <aside class="flex flex-col gap-5 rounded-card bg-sage/30 p-6 lg:sticky lg:top-24">
          <h2 class="text-xl font-semibold text-highlighted">
            {{ t('checkout.review') }}
          </h2>
          <div
            v-for="item in data.cart.items"
            :key="item.id"
            class="flex justify-between gap-4 text-sm"
          >
            <span>{{ item.quantity }} × {{ item.title }}<br><span class="text-muted">{{ item.seller.name }}</span></span><span>{{ money(item.subtotal) }}</span>
          </div>
          <div
            v-for="group in data.shipping"
            :key="group.seller.id"
            class="flex justify-between gap-4 text-sm"
          >
            <span>{{ t('checkout.shipping') }} · {{ group.seller.name }}</span><span>{{ group.amount === null ? t('checkout.notSelected') : money(group.amount) }}</span>
          </div>
          <p>{{ t('commerce.subtotal') }}: {{ money(data.cart.itemSubtotal) }}</p>
          <p>{{ t('checkout.shippingTotal') }}: {{ money(data.cart.shippingTotal) }}</p>
          <p>{{ t('commerce.tax') }}: {{ money(data.cart.taxTotal) }}</p>
          <p class="border-t border-sage pt-4 text-xl font-semibold">
            {{ t('commerce.total') }}: {{ money(data.cart.total) }}
          </p>
          <p
            v-if="!data.completionAllowed"
            class="text-sm"
          >
            {{ t('checkout.approval') }}
          </p>
          <UButton
            v-if="data.paymentMethod === 'system'"
            :label="t('checkout.complete')"
            :disabled="locked || contactDirty || shippingDirty || !data.paymentReady || !data.completionAllowed"
            :loading="busy"
            @click="complete"
          />
        </aside>
      </div>
    </div>
  </UContainer>
</template>
