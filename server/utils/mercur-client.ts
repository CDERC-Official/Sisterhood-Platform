import type { MarketplaceCatalog, MarketplaceMode } from '../../shared/types/marketplace'
import { CatalogError, mapMarketplace } from './marketplace-mapper'

export type CatalogConfig = {
  marketplaceMode?: unknown
  mercurBaseUrl?: unknown
  mercurPublishableKey?: unknown
  mercurRegionId?: unknown
  marketplaceAllowTestCompletion?: unknown
  marketplaceTestCompletionCartId?: unknown
  stripeSandboxEnabled?: unknown
  stripePublishableKey?: unknown
}

export function marketplaceMode(value: unknown): MarketplaceMode {
  if (value === undefined || value === '') return 'mock'
  if (value === 'mock' || value === 'mercur') return value
  throw new CatalogError('INVALID_MARKETPLACE_MODE', 503)
}

export type Transport = (url: string, options: { method: 'GET' | 'POST' | 'DELETE', headers: Record<string, string>, signal: AbortSignal, redirect: 'error', body?: Record<string, unknown> | Record<string, unknown>[] }) => Promise<unknown>

export async function loadMarketplaceCatalog(config: CatalogConfig, transport: Transport): Promise<MarketplaceCatalog> {
  const source = marketplaceMode(config.marketplaceMode)
  if (source === 'mock') return { source, products: [] }
  const { base } = resolveMercurConfig(config)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    const headers = { 'x-publishable-api-key': config.mercurPublishableKey as string, 'accept': 'application/json' }
    const get = (path: 'products' | 'offers') => {
      const url = new URL(`/store/${path}`, base)
      url.searchParams.set('limit', '100')
      url.searchParams.set('region_id', config.mercurRegionId as string)
      if (path === 'offers') url.searchParams.set('fields', '+inventory_quantity,+in_stock')
      return transport(url.href, { method: 'GET', headers, signal: controller.signal, redirect: 'error' })
    }
    const [products, offers] = await Promise.all([get('products'), get('offers')])
    return { source, products: mapMarketplace(products, offers) }
  } catch (error) {
    if (controller.signal.aborted) throw new CatalogError('MARKETPLACE_TIMEOUT', 504)
    if (error instanceof CatalogError) throw error
    throw new CatalogError('MARKETPLACE_UNAVAILABLE', 502)
  } finally {
    clearTimeout(timeout)
    controller.abort()
  }
}

export function resolveMercurConfig(config: CatalogConfig) {
  let base: URL
  try {
    base = new URL(String(config.mercurBaseUrl))
  } catch { throw new CatalogError('MARKETPLACE_NOT_CONFIGURED', 503) }
  // This milestone is deliberately local-only. Never send the key to an arbitrary origin.
  if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname) || base.protocol !== 'http:'
    || base.username || base.password || base.pathname !== '/' || base.search || base.hash
    || typeof config.mercurPublishableKey !== 'string' || !config.mercurPublishableKey.trim()
    || /[\r\n]/.test(config.mercurPublishableKey)
    || typeof config.mercurRegionId !== 'string' || !/^reg_[a-zA-Z0-9]+$/.test(config.mercurRegionId)) {
    throw new CatalogError('MARKETPLACE_NOT_CONFIGURED', 503)
  }
  return { base, regionId: config.mercurRegionId, key: config.mercurPublishableKey }
}

// Paths are constructed only by the fixed detail/cart operations below and in marketplace-cart.
export async function mercurRequest(config: CatalogConfig, transport: Transport, path: string, method: 'GET' | 'POST' | 'DELETE' = 'GET', body?: Record<string, unknown> | Record<string, unknown>[]) {
  const { base, key } = resolveMercurConfig(config)
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)
  try {
    return await transport(new URL(path, base).href, {
      method, headers: { 'x-publishable-api-key': key, 'accept': 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
      signal: controller.signal, redirect: 'error', ...(body ? { body } : {})
    })
  } catch (error) {
    if (controller.signal.aborted) throw new CatalogError('MARKETPLACE_TIMEOUT', 504)
    if (error instanceof CatalogError) throw error
    const status = (error as { statusCode?: number })?.statusCode
    throw new CatalogError(status === 404 ? 'MARKETPLACE_NOT_FOUND' : status === 400 || status === 409 || status === 422 ? 'CART_REJECTED' : 'MARKETPLACE_UNAVAILABLE', status === 404 ? 404 : status === 400 || status === 409 || status === 422 ? 409 : 502)
  } finally {
    clearTimeout(timeout)
    controller.abort()
  }
}

export async function loadMarketplaceProduct(config: CatalogConfig, transport: Transport, id: string) {
  const source = marketplaceMode(config.marketplaceMode)
  if (source === 'mock') return { source, product: null }
  if (!/^prod_[a-zA-Z0-9]+$/.test(id)) throw new CatalogError('PRODUCT_NOT_FOUND', 404)
  const { regionId } = resolveMercurConfig(config)
  const query = new URLSearchParams({ region_id: regionId })
  const offerQuery = new URLSearchParams({ region_id: regionId, product_id: id, limit: '100', fields: '+inventory_quantity,+in_stock' })
  const [detail, offers] = await Promise.all([
    mercurRequest(config, transport, `/store/products/${id}?${query}`),
    mercurRequest(config, transport, `/store/offers?${offerQuery}`)
  ])
  const product = mapMarketplace({ products: [(detail as { product?: unknown })?.product], count: 1 }, offers)[0]
  if (!product || product.id !== id) throw new CatalogError('INVALID_CATALOG')
  return { source, product }
}
