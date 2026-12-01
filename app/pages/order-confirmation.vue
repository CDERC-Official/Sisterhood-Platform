<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { request } = useMarketplaceCheckout()
const { data, error, status, refresh } = await request
const confirmation = computed(() => data.value?.confirmation)
const money = (amount: number) => new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'EUR' }).format(amount)
useSeoMeta({ title: () => `${t('checkout.confirmation')} · Sisterhood`, robots: 'noindex, nofollow' })
</script>

<template>
  <UContainer>
    <div class="mx-auto flex max-w-4xl flex-col gap-6 py-16">
      <h1 class="text-3xl font-semibold text-highlighted">
        {{ t('checkout.confirmation') }}
      </h1>
      <p>{{ confirmation?.paymentMethod === 'stripe' ? t('stripe.notice') : t('checkout.simulated') }}</p>
      <p
        v-if="error"
        role="alert"
      >
        {{ t('checkout.error') }}
      </p>
      <p
        v-else-if="status === 'pending'"
        role="status"
      >
        {{ t('catalog.loading') }}
      </p>
      <p v-else-if="!confirmation">
        {{ t('checkout.noOrder') }}
      </p>
      <template v-if="confirmation">
        <p>{{ t('checkout.reference') }}: {{ confirmation.reference }}</p>
        <UCard
          v-for="order in confirmation.orders"
          :key="order.id"
        >
          <h2 class="text-xl font-semibold">
            {{ order.seller.name }} · {{ order.reference }}
          </h2>
          <p>{{ t('checkout.orderStatus') }}: {{ t(`checkout.status.${order.status}`) }}</p>
          <p>{{ t('checkout.paymentStatus') }}: {{ t(`checkout.status.${order.paymentStatus}`) }}</p>
          <p>{{ t('commerce.subtotal') }}: {{ money(order.itemSubtotal) }}</p>
          <p>{{ t('checkout.shipping') }}: {{ money(order.shippingTotal) }}</p>
          <p>{{ t('commerce.tax') }}: {{ money(order.taxTotal) }}</p>
          <p class="font-semibold">
            {{ t('commerce.total') }}: {{ money(order.total) }}
          </p>
        </UCard>
        <p class="text-xl font-semibold">
          {{ t('commerce.total') }}: {{ money(confirmation.total) }}
        </p>
      </template>
      <div class="flex gap-4">
        <UButton
          :label="t('commerce.reload')"
          variant="outline"
          :loading="status === 'pending'"
          @click="refresh()"
        />
        <UButton
          :to="localePath('/products')"
          :label="t('products.back')"
          variant="outline"
        />
      </div>
    </div>
  </UContainer>
</template>
