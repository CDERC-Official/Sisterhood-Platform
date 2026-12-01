import { describe, expect, it, vi } from 'vitest'
import { cartSession, findCartSession, mapCart, operateCart, parseCartCommand, serialized } from './marketplace-cart'
import { loadMarketplaceProduct, type Transport } from './mercur-client'
import type { MarketplaceProduct } from '../../shared/types/marketplace'

const config = { marketplaceMode: 'mercur', mercurBaseUrl: 'http://localhost:9000', mercurPublishableKey: 'test-key', mercurRegionId: 'reg_test' }
const product: MarketplaceProduct = {
  id: 'prod_test', handle: null, title: { en: 'Cup', de: 'Cup' }, description: { en: '', de: '' }, imageUrls: [], categories: [],
  variants: [{ id: 'variant_test', title: 'Sand' }],
  offers: [{ id: 'offer_test', variantId: 'variant_test', seller: { id: 'sel_test', name: 'Maker' }, price: { amount: 29, currency: 'EUR', taxInclusive: false }, inStock: true, availableQuantity: 11 }]
}
function cart() {
  return { cart: { id: 'cart_test', region_id: 'reg_test', currency_code: 'eur', metadata: { sisterhood_test_scope: 'step12-local-cart' }, email: 'private@example.test', items: [{ id: 'cali_test', product_id: 'prod_test', variant_id: 'variant_test', metadata: { offer_id: 'offer_test' }, quantity: 2, unit_price: 29, subtotal: 58, total: 58 }], item_subtotal: 58, item_total: 58, shipping_total: 4.9, tax_total: 0, total: 62.9, subtotal: 62.9 } }
}

describe('cart boundary', () => {
  it('keeps backend merchandise totals separate from shipping and excludes private fields and cart ID', () => {
    const mapped = mapCart(cart(), [product], 'reg_test')
    expect(mapped.itemSubtotal).toBe(58)
    expect(mapped.total).toBe(62.9)
    expect(mapped.items[0]?.seller).toEqual(product.offers[0]?.seller)
    expect(JSON.stringify(mapped)).not.toMatch(/cart_test|email|metadata|private/)
  })
  it('rejects wrong region, currency, completion, marker and offer/variant mapping', () => {
    for (const patch of [{ region_id: 'reg_other' }, { currency_code: 'usd' }, { completed_at: 'now' }, { metadata: {} }]) {
      const f = cart()
      Object.assign(f.cart, patch)
      expect(() => mapCart(f, [product], 'reg_test')).toThrow('INVALID_CART')
    }
    const f = cart()
    f.cart.items[0]!.variant_id = 'variant_wrong'
    expect(() => mapCart(f, [product], 'reg_test')).toThrow('INVALID_CART')
  })
  it('rejects invented cart IDs, malformed quantities and unknown actions', () => {
    for (const body of [null, { action: 'complete' }, { action: 'add', offerId: 'offer_test', quantity: 1, cartId: 'cart_other' }, { action: 'add', offerId: '../bad', quantity: 1 }, { action: 'quantity', itemId: 'cali_test', quantity: 0 }, { action: 'quantity', itemId: 'cali_test', quantity: 1.5 }, { action: 'add', offerId: 'offer_test', quantity: 100 }]) expect(() => parseCartCommand(body)).toThrow()
    expect(parseCartCommand({ action: 'remove', itemId: 'cali_test' })).toEqual({ action: 'remove', itemId: 'cali_test' })
  })
  it('isolates opaque sessions and rejects arbitrary backend IDs as session tokens', () => {
    const a = cartSession()
    const b = cartSession()
    expect(a.token).toMatch(/^[a-f0-9]{64}$/)
    expect(a.token).not.toBe(b.token)
    a.session.cartId = 'cart_private'
    expect(cartSession(a.token).session.cartId).toBe('cart_private')
    expect(b.session.cartId).toBeNull()
    expect(findCartSession('cart_private')).toBeUndefined()
  })
  it('serializes operations and recovers the queue after failure', async () => {
    const { session } = cartSession()
    const calls: number[] = []
    const first = serialized(session, async () => {
      calls.push(1)
      throw new Error('test')
    })
    const second = serialized(session, async () => {
      calls.push(2)
      return 'ok'
    })
    await expect(first).rejects.toThrow('test')
    await expect(second).resolves.toBe('ok')
    expect(calls).toEqual([1, 2])
  })
  it('makes no upstream request in mock mode or when an anonymous cart has not been created', async () => {
    const transport = vi.fn<Transport>()
    expect(await operateCart({ marketplaceMode: 'mock' }, transport)).toEqual({ source: 'mock', cart: null })
    expect(await operateCart(config, transport)).toEqual({ source: 'mercur', cart: null })
    await expect(operateCart({ marketplaceMode: 'mock' }, transport, cartSession().session, { action: 'add', offerId: 'offer_test', quantity: 1 })).rejects.toThrow('LIVE_CART_DISABLED')
    expect(transport).not.toHaveBeenCalled()
  })
  it('rejects an invalid offer before creating a backend cart', async () => {
    const transport = vi.fn<Transport>().mockImplementation(async url => url.includes('/offers') ? { offers: [], count: 0 } : { products: [], count: 0 })
    await expect(operateCart(config, transport, cartSession().session, { action: 'add', offerId: 'offer_missing', quantity: 1 })).rejects.toThrow('OFFER_UNAVAILABLE')
    expect(transport.mock.calls.every(([, options]) => options.method === 'GET')).toBe(true)
  })
})

describe('live product detail', () => {
  it('does not query Mercur for mock IDs in mock mode', async () => {
    const transport = vi.fn<Transport>()
    expect(await loadMarketplaceProduct({}, transport, 'demo')).toEqual({ source: 'mock', product: null })
    expect(transport).not.toHaveBeenCalled()
  })
  it('rejects path injection before transport', async () => {
    const transport = vi.fn<Transport>()
    await expect(loadMarketplaceProduct(config, transport, '../admin')).rejects.toThrow('PRODUCT_NOT_FOUND')
    expect(transport).not.toHaveBeenCalled()
  })
  it('maps a fixed detail endpoint with product-filtered offers and preserves EUR major units', async () => {
    const transport = vi.fn<Transport>().mockImplementation(async url => url.includes('/offers')
      ? { offers: [{ id: 'offer_test', product_id: 'prod_test', variant_id: 'variant_test', seller_id: 'sel_test', seller: { id: 'sel_test', name: 'Maker' }, calculated_price: { calculated_amount: 29, currency_code: 'eur' } }], count: 1 }
      : { product: { id: 'prod_test', title: 'Cup', variants: [{ id: 'variant_test', title: 'Sand' }] } })
    const result = await loadMarketplaceProduct(config, transport, 'prod_test')
    expect(result.product?.offers[0]?.price?.amount).toBe(29)
    expect(transport.mock.calls[0]?.[0]).toContain('/store/products/prod_test?region_id=reg_test')
    expect(transport.mock.calls[1]?.[0]).toContain('product_id=prod_test')
    for (const [, options] of transport.mock.calls) expect(Object.keys(options.headers).sort()).toEqual(['accept', 'x-publishable-api-key'])
  })
})
