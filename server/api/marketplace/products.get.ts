import { loadMarketplaceCatalog } from '../../utils/mercur-client'
import { CatalogError } from '../../utils/marketplace-mapper'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')
  try {
    return await loadMarketplaceCatalog(useRuntimeConfig(event), (url, options) => $fetch(url, { ...options, retry: 0 }))
  } catch (error) {
    const failure = error instanceof CatalogError ? error : new CatalogError('MARKETPLACE_UNAVAILABLE')
    throw createError({ statusCode: failure.statusCode, statusMessage: failure.code, data: { code: failure.code } })
  }
})
