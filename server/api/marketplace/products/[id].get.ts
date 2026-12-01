import { loadMarketplaceProduct } from '../../../utils/mercur-client'
import { marketplaceHandler } from '../../../utils/marketplace-handler'

export default defineEventHandler(event => marketplaceHandler(event, () =>
  loadMarketplaceProduct(useRuntimeConfig(event), (url, options) => $fetch(url, { ...options, retry: 0 }), getRouterParam(event, 'id') ?? '')
))
