import type { MarketplaceCartResponse } from '#shared/types/marketplace'

type Command = { action: 'add', offerId: string, quantity: number } | { action: 'quantity', itemId: string, quantity: number } | { action: 'remove', itemId: string }

export function useMarketplaceCart() {
  const request = useFetch<MarketplaceCartResponse>('/api/marketplace/cart', { key: 'marketplace-cart', retry: 0 })
  const busy = useState('marketplace-cart-busy', () => false)
  const failed = useState('marketplace-cart-failed', () => false)
  async function mutate(command: Command) {
    if (busy.value) return false
    busy.value = true
    failed.value = false
    try {
      request.data.value = await $fetch<MarketplaceCartResponse>('/api/marketplace/cart', { method: 'POST', body: command, retry: 0 })
      return true
    } catch {
      failed.value = true
      return false
    } finally {
      busy.value = false
    }
  }
  return { request, busy, failed, mutate }
}
