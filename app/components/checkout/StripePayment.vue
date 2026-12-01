<script setup lang="ts">
import type { Stripe, StripeElements, StripePaymentElement } from '@stripe/stripe-js'
import type { StripeSandboxSession } from '#shared/types/marketplace'

const props = defineProps<{ revision: string, approved: boolean }>()
const emit = defineEmits<{ confirmed: [], locked: [] }>()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const host = ref<HTMLElement | null>(null)
const busy = ref(false)
const loaded = ref(false)
const message = ref('')
let stripe: Stripe | null = null
let elements: StripeElements | null = null
let paymentElement: StripePaymentElement | null = null
let disposed = false

async function load() {
  if (!props.approved || busy.value || loaded.value) return
  busy.value = true
  message.value = ''
  try {
    // Keep this capability in this client closure, never in useState/useFetch/SSR.
    const session = await $fetch<StripeSandboxSession>('/api/marketplace/stripe-session', { method: 'POST', body: { revision: props.revision }, retry: 0 })
    emit('locked')
    const { loadStripe } = await import('@stripe/stripe-js/pure')
    stripe = await loadStripe(session.publishableKey, { locale: locale.value === 'de' ? 'de' : 'en' })
    if (!stripe || disposed || !host.value) return
    elements = stripe.elements({ clientSecret: session.clientSecret, appearance: { theme: 'stripe', variables: { fontFamily: 'Manrope, sans-serif', colorPrimary: '#243f36', colorText: '#292e2b', colorBackground: '#faf8f4', borderRadius: '8px' } } })
    paymentElement = elements.create('payment')
    paymentElement.mount(host.value)
    loaded.value = true
  } catch { message.value = 'error' } finally {
    busy.value = false
  }
}

async function confirm() {
  if (!stripe || !elements || !props.approved || busy.value) return
  busy.value = true
  message.value = ''
  try {
    const result = await stripe.confirmPayment({
      elements, confirmParams: { return_url: new URL(localePath('/payment-return'), window.location.origin).href }, redirect: 'if_required'
    })
    if (result.error) {
      message.value = result.error.code === 'payment_intent_authentication_failure' ? 'canceled' : 'declined'
    } else {
      message.value = 'waiting'
      emit('confirmed')
    }
  } catch { message.value = 'error' } finally {
    busy.value = false
  }
}
onBeforeUnmount(() => {
  disposed = true
  paymentElement?.destroy()
})
</script>

<template>
  <div class="flex flex-col gap-4">
    <p class="text-sm text-muted">
      {{ t('stripe.notice') }}
    </p>
    <p
      v-if="!approved"
      role="status"
    >
      {{ t('checkout.approval') }}
    </p>
    <UButton
      v-if="!loaded"
      :label="t('stripe.load')"
      :disabled="!approved"
      :loading="busy"
      class="self-start"
      @click="load"
    />
    <div
      ref="host"
      :aria-label="t('stripe.form')"
    />
    <UButton
      v-if="loaded"
      :label="t('stripe.confirm')"
      :disabled="!approved"
      :loading="busy"
      class="self-start"
      @click="confirm"
    />
    <p
      v-if="message"
      :role="message === 'waiting' ? 'status' : 'alert'"
    >
      {{ t(`stripe.${message}`) }}
    </p>
  </div>
</template>
