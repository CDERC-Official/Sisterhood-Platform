<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { request, busy, failed, mutate } = useMarketplaceCart()
const { data, error, status, refresh } = await request
const cart = computed(() => data.value?.cart)
const groups = computed(() => {
  const entries = new Map<string, { name: string, items: NonNullable<typeof cart.value>['items'], subtotal: number }>()
  for (const item of cart.value?.items ?? []) {
    const group = entries.get(item.seller.id) ?? { name: item.seller.name, items: [], subtotal: 0 }
    group.items.push(item)
    group.subtotal += item.subtotal
    entries.set(item.seller.id, group)
  }
  return [...entries.entries()]
})
const money = (amount: number) => new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'EUR' }).format(amount)
function change(itemId: string, event: Event) {
  const quantity = Number((event.target as HTMLInputElement).value)
  if (Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 99) void mutate({ action: 'quantity', itemId, quantity })
  else failed.value = true
}
async function reload() {
  await refresh()
  failed.value = false
}
useSeoMeta({ title: () => `${t('commerce.cart')} · Sisterhood` })
</script>

<template>
  <UContainer>
    <div class="mx-auto flex max-w-6xl flex-col gap-8 py-16">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-3xl font-semibold text-highlighted">
          {{ t('commerce.cart') }}
        </h1>
        <UButton
          :to="localePath('/products')"
          :label="t('products.back')"
          variant="outline"
        />
      </div>
      <p
        v-if="error || failed"
        role="alert"
        class="text-error"
      >
        {{ t('commerce.cartError') }}
      </p>
      <UButton
        :label="t('commerce.reload')"
        variant="outline"
        :loading="status === 'pending'"
        :disabled="busy"
        class="self-start"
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
      <p v-else-if="!error && !cart?.items.length">
        {{ t('commerce.empty') }}
      </p>
      <section
        v-for="[sellerId, group] in groups"
        :key="sellerId"
        class="flex flex-col gap-4"
        :aria-label="group.name"
      >
        <h2 class="text-xl font-semibold text-highlighted">
          {{ group.name }}
        </h2>
        <UCard
          v-for="item in group.items"
          :key="item.id"
        >
          <div class="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div class="w-28 shrink-0">
              <CatalogProductImage
                :sources="item.imageUrls"
                :title="item.title"
                :product-id="item.productId"
              />
            </div>
            <div class="flex-1">
              <NuxtLink
                :to="localePath({ path: `/products/${item.productId}`, query: { offer: item.offerId } })"
                class="font-semibold text-highlighted underline decoration-sage underline-offset-4"
              >{{ item.title }}</NuxtLink>
              <p class="text-sm text-muted">
                {{ item.variantTitle }}
              </p>
              <p class="text-sm">
                {{ t('commerce.unitPrice') }}: {{ money(item.unitPrice) }}
              </p>
            </div>
            <UFormField :label="t('commerce.quantity')">
              <input
                :key="`${item.id}-${item.quantity}-${busy}`"
                :value="item.quantity"
                type="number"
                min="1"
                max="99"
                :disabled="busy"
                class="w-20 rounded-md border border-muted px-3 py-2 focus-visible:outline-2 focus-visible:outline-forest"
                :aria-label="`${t('commerce.quantity')} · ${item.title}`"
                @change="change(item.id, $event)"
              >
            </UFormField>
            <p class="font-semibold">
              {{ money(item.subtotal) }}
            </p>
            <UButton
              :label="t('commerce.remove')"
              color="neutral"
              variant="ghost"
              :disabled="busy"
              @click="mutate({ action: 'remove', itemId: item.id })"
            />
          </div>
        </UCard>
        <p class="self-end font-semibold">
          {{ t('commerce.sellerSubtotal') }}: {{ money(group.subtotal) }}
        </p>
      </section>
      <div
        v-if="cart?.items.length"
        class="flex flex-col items-end gap-3 border-t border-muted pt-6"
        aria-live="polite"
      >
        <p class="text-xl font-semibold">
          {{ t('commerce.subtotal') }}: {{ money(cart.itemSubtotal) }}
        </p>
        <p>{{ t('commerce.tax') }}: {{ money(cart.taxTotal) }}</p>
        <p>{{ t('commerce.total') }}: {{ money(cart.total) }}</p>
        <UButton
          :to="localePath('/checkout')"
          :label="t('checkout.continue')"
        />
      </div>
      <p class="text-sm text-muted">
        {{ t('commerce.testNotice') }}
      </p>
    </div>
  </UContainer>
</template>
