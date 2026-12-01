<script setup lang="ts">
import type { MarketplaceCheckout } from '#shared/types/marketplace'

const { t } = useI18n()
const localePath = useLocalePath()
const busy = ref(false)
const message = ref('waiting')
let disposed = false
async function recover() {
  if (busy.value) return
  busy.value = true
  message.value = 'waiting'
  try {
    for (let attempt = 0; attempt < 12 && !disposed; attempt++) {
      // Client-only same-origin request: Strict cookies become available after return.
      const state = await $fetch<MarketplaceCheckout>('/api/marketplace/checkout', { retry: 0 })
      if (state.confirmation) {
        await refreshNuxtData('marketplace-checkout')
        await navigateTo(localePath('/order-confirmation'))
        return
      }
      if (!state.cart || state.phase === 'uncertain') {
        message.value = 'sessionMissing'
        return
      }
      if (state.paymentStatus === 'error' || state.paymentStatus === 'canceled') {
        message.value = 'declined'
        return
      }
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
  } catch { message.value = 'error' } finally {
    busy.value = false
  }
}
onMounted(recover)
onBeforeUnmount(() => {
  disposed = true
})
useSeoMeta({ title: () => `${t('stripe.returnTitle')} · Sisterhood`, robots: 'noindex, nofollow', referrer: 'no-referrer' })
</script>

<template>
  <UContainer>
    <div
      class="mx-auto flex max-w-3xl flex-col items-start gap-6 py-16"
      aria-live="polite"
    >
      <h1 class="text-3xl font-semibold text-highlighted">
        {{ t('stripe.returnTitle') }}
      </h1>
      <p>{{ t(`stripe.${message}`) }}</p>
      <UButton
        :label="t('stripe.check')"
        :loading="busy"
        @click="recover"
      />
      <UButton
        :to="localePath('/checkout')"
        :label="t('checkout.title')"
        variant="outline"
      />
    </div>
  </UContainer>
</template>
