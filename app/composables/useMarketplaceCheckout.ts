import type { CheckoutContact, MarketplaceCheckout } from '#shared/types/marketplace'

type Command = { action: 'contact', contact: CheckoutContact } | { action: 'shipping', selections: { sellerId: string, optionId: string }[] } | { action: 'payment', revision: string, method?: 'system' | 'stripe' } | { action: 'complete' | 'cancel_payment', revision: string }

export function useMarketplaceCheckout() {
  const request = useFetch<MarketplaceCheckout>('/api/marketplace/checkout', { key: 'marketplace-checkout', retry: 0 })
  const busy = useState('marketplace-checkout-busy', () => false)
  const failure = useState('marketplace-checkout-failure', () => '')
  async function mutate(command: Command) {
    if (busy.value) return false
    busy.value = true
    failure.value = ''
    try {
      request.data.value = await $fetch<MarketplaceCheckout>('/api/marketplace/checkout', { method: 'POST', body: command, retry: 0 })
      await refreshNuxtData('marketplace-cart')
      return true
    } catch (error) {
      const code = (error as { data?: { data?: { code?: string } } }).data?.data?.code
      failure.value = code === 'TEST_COMPLETION_NOT_APPROVED' ? 'approval' : code === 'TEST_PAYMENT_FAILED' ? 'paymentError' : 'error'
      return false
    } finally {
      busy.value = false
    }
  }
  return { request, busy, failure, mutate }
}
