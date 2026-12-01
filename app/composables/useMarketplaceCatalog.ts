import type { MarketplaceCatalog } from '#shared/types/marketplace'

export function useMarketplaceCatalog() {
  // Only this catalogue uses the BFF. Community, studio and homepage keep their existing stores.
  return useFetch<MarketplaceCatalog>('/api/marketplace/products', {
    key: 'marketplace-catalog',
    retry: 0
  })
}
