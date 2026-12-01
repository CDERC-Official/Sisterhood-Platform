import { describe, expect, it, vi } from 'vitest'
import { mapMarketplace } from './marketplace-mapper'
import { loadMarketplaceCatalog, marketplaceMode } from './mercur-client'
import { catalogCards, filterCatalogCards } from '../../app/utils/marketplace-catalog'

function fixture() {
  return {
    products: { count: 1, products: [{ id: 'p1', handle: 'cup', title: 'Becher', description: null, images: [], categories: [], variants: [{ id: 'v1', title: 'Sand' }] }] },
    offers: { count: 1, offers: [{ id: 'o1', product_id: 'p1', variant_id: 'v1', seller_id: 's1', seller: { id: 's1', name: 'Maker', email: 'private@example.test' }, calculated_price: { calculated_amount: 29, currency_code: 'eur', is_calculated_price_tax_inclusive: true }, inventory_quantity: 11, in_stock: true, inventory_item_link: { private: true } }] }
  }
}
const config = { marketplaceMode: 'mercur', mercurBaseUrl: 'http://localhost:9000', mercurPublishableKey: 'synthetic-key', mercurRegionId: 'reg_test' }

describe('catalogue mapping', () => {
  it('preserves EUR major units, identity and original-language fallback', () => {
    const f = fixture()
    const [p] = mapMarketplace(f.products, f.offers)
    expect(p?.title).toEqual({ en: 'Becher', de: 'Becher' })
    expect(p?.offers[0]).toEqual({ id: 'o1', variantId: 'v1', seller: { id: 's1', name: 'Maker' }, price: { amount: 29, currency: 'EUR', taxInclusive: true }, availableQuantity: 11, inStock: true })
    expect(JSON.stringify(p)).not.toMatch(/email|inventory_item_link|private@example/)
  })
  it('handles missing optional content without invention', () => {
    const f = fixture()
    const p = mapMarketplace(f.products, f.offers)[0]
    expect(p?.imageUrls).toEqual([])
    expect(p?.categories).toEqual([])
    expect(p?.description.en).toBe('')
  })
  it('accepts an explicitly empty catalogue', () => {
    expect(mapMarketplace({ products: [], count: 0 }, { offers: [], count: 0 })).toEqual([])
  })
  it('rejects incomplete pagination instead of joining partial pages', () => {
    const f = fixture()
    f.products.count = 101
    expect(() => mapMarketplace(f.products, f.offers)).toThrow('CATALOG_LIMIT_OR_INVALID_PAGE')
  })
  it.each([null, {}, { products: null, count: 0 }, { products: [], count: -1 }])('rejects malformed products %j', (value) => {
    expect(() => mapMarketplace(value, { offers: [], count: 0 })).toThrow()
  })
  it('rejects cross-product, variant and seller mismatches', () => {
    for (const field of ['product_id', 'variant_id', 'seller_id'] as const) {
      const f = fixture()
      f.offers.offers[0]![field] = 'wrong'
      expect(() => mapMarketplace(f.products, f.offers)).toThrow('INVALID_CATALOG')
    }
  })
  it.each([-1, NaN, Infinity, '29'])('rejects invalid prices %s', (amount) => {
    const f = fixture()
    Object.assign(f.offers.offers[0]!.calculated_price, { calculated_amount: amount })
    expect(() => mapMarketplace(f.products, f.offers)).toThrow('INVALID_CATALOG')
  })
  it('does not mistake missing stock for zero or unlimited inventory', () => {
    const f = fixture()
    Object.assign(f.offers.offers[0]!, { inventory_quantity: undefined, in_stock: undefined, calculated_price: null })
    const offer = mapMarketplace(f.products, f.offers)[0]?.offers[0]
    expect(offer?.availableQuantity).toBeNull()
    expect(offer?.inStock).toBeNull()
    expect(offer?.price).toBeNull()
  })
  it('keeps multiple offers independent and rejects duplicates', () => {
    const f = fixture()
    f.offers.offers.push({ ...f.offers.offers[0]!, id: 'o2' })
    f.offers.count = 2
    expect(mapMarketplace(f.products, f.offers)[0]?.offers).toHaveLength(2)
    f.offers.offers[1]!.id = 'o1'
    expect(() => mapMarketplace(f.products, f.offers)).toThrow()
  })
  it('keeps explicit zero stock and refuses invalid inventory', () => {
    const f = fixture()
    Object.assign(f.offers.offers[0]!, { inventory_quantity: 0, in_stock: false })
    expect(mapMarketplace(f.products, f.offers)[0]?.offers[0]?.inStock).toBe(false)
    Object.assign(f.offers.offers[0]!, { inventory_quantity: -1 })
    expect(() => mapMarketplace(f.products, f.offers)).toThrow()
  })
  it('discards unsafe images and maps real categories and variants', () => {
    const f = fixture()
    Object.assign(f.products.products[0]!, {
      images: [{ url: 'javascript:alert(1)' }, { url: 'https://example.test/cup.jpg' }],
      categories: [{ id: 'cat1', name: 'Pottery' }]
    })
    const p = mapMarketplace(f.products, f.offers)[0]
    expect(p?.imageUrls).toEqual(['https://example.test/cup.jpg'])
    expect(p?.categories).toEqual([{ id: 'cat1', name: 'Pottery' }])
    expect(p?.variants).toEqual([{ id: 'v1', title: 'Sand' }])
  })
  it('maps thumbnail before gallery and falls back when the thumbnail is invalid', () => {
    const f = fixture()
    Object.assign(f.products.products[0]!, {
      thumbnail: 'https://example.test/thumbnail.jpg',
      images: [{ url: 'https://example.test/gallery.jpg' }, { url: 'https://example.test/thumbnail.jpg' }]
    })
    expect(mapMarketplace(f.products, f.offers)[0]?.imageUrls).toEqual(['https://example.test/thumbnail.jpg', 'https://example.test/gallery.jpg'])
    Object.assign(f.products.products[0]!, { thumbnail: 'data:image/png;base64,abc' })
    expect(mapMarketplace(f.products, f.offers)[0]?.imageUrls).toEqual(['https://example.test/gallery.jpg', 'https://example.test/thumbnail.jpg'])
  })
})

describe('source and safe read client', () => {
  it('defaults to mock without any upstream request', async () => {
    const transport = vi.fn()
    expect(marketplaceMode(undefined)).toBe('mock')
    expect(await loadMarketplaceCatalog({}, transport)).toEqual({ source: 'mock', products: [] })
    expect(transport).not.toHaveBeenCalled()
  })
  it('rejects invalid modes and external or credentialed origins', async () => {
    expect(() => marketplaceMode('other')).toThrow()
    for (const mercurBaseUrl of ['https://example.com', 'http://user:pass@localhost:9000', 'http://localhost:9000/admin']) {
      const transport = vi.fn()
      await expect(loadMarketplaceCatalog({ ...config, mercurBaseUrl }, transport)).rejects.toThrow('MARKETPLACE_NOT_CONFIGURED')
      expect(transport).not.toHaveBeenCalled()
    }
  })
  it('uses only two GETs with explicit key, context, redirect and timeout protection', async () => {
    const f = fixture()
    const transport = vi.fn(async (url: string) => url.includes('/store/products') ? f.products : f.offers)
    const result = await loadMarketplaceCatalog(config, transport)
    expect(result.products).toHaveLength(1)
    expect(transport).toHaveBeenCalledTimes(2)
    for (const [url, options] of transport.mock.calls as unknown as [string, { method: string, headers: Record<string, string>, redirect: string, signal: AbortSignal }][]) {
      expect(new URL(url).searchParams.get('region_id')).toBe('reg_test')
      expect(options.method).toBe('GET')
      expect(options.headers).toEqual({ 'x-publishable-api-key': 'synthetic-key', 'accept': 'application/json' })
      expect(options.redirect).toBe('error')
      expect(options.signal).toBeInstanceOf(AbortSignal)
    }
  })
  it('sanitizes upstream errors and does not fall back to mock', async () => {
    await expect(loadMarketplaceCatalog(config, async () => {
      throw new Error('secret upstream token')
    })).rejects.toThrow('MARKETPLACE_UNAVAILABLE')
    expect(catalogCards(null, true, [], [])).toEqual([])
  })
  it('aborts delayed reads after eight seconds', async () => {
    vi.useFakeTimers()
    try {
      const pending = loadMarketplaceCatalog(config, (_url, options) => new Promise((_resolve, reject) => {
        options.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true })
      }))
      const assertion = expect(pending).rejects.toThrow('MARKETPLACE_TIMEOUT')
      await vi.advanceTimersByTimeAsync(8000)
      await assertion
    } finally { vi.useRealTimers() }
  })
  it('keeps mock identities separate from live offers', () => {
    const f = fixture()
    const products = mapMarketplace(f.products, f.offers)
    const cards = catalogCards({ source: 'mercur', products }, false, [], [])
    expect(cards[0]?.makerId).toBe('s1')
    expect(cards[0]?.productId).toBe('p1')
    expect(catalogCards({ source: 'mock', products }, false, [], [])).toEqual([])
  })
  it('preserves the original mock product and maker identity without upstream products', () => {
    const mockProduct = { id: 'mock1', makerId: 'user1', title: { en: 'Cup', de: 'Becher' }, description: { en: '', de: '' }, category: 'Ceramics' as const, imageUrls: [], price: { amount: 12, currency: 'EUR' as const }, createdAt: '2026-01-01' }
    const cards = catalogCards({ source: 'mock', products: [] }, false, [mockProduct], [{ user: { id: 'user1', displayName: 'Demo maker' }, profile: { place: 'Graz, AT' } }])
    expect(cards[0]).toMatchObject({ id: 'mock1', makerId: 'user1', makerName: 'Demo maker', place: 'Graz, AT', price: { amount: 12 } })
    expect(catalogCards(undefined, false, [mockProduct], [])).toEqual([])
    expect(catalogCards({ source: 'mock', products: [] }, true, [mockProduct], [])).toEqual([])
  })
  it('filters by localized title, seller and actual category without inventing location', () => {
    const f = fixture()
    const cards = catalogCards({ source: 'mercur', products: mapMarketplace(f.products, f.offers) }, false, [], [])
    const filters = { search: '', sellerId: 'all', category: 'all', country: 'all', locale: 'de' }
    expect(filterCatalogCards(cards, { ...filters, search: ' BECHER ' })).toHaveLength(1)
    expect(filterCatalogCards(cards, { ...filters, search: 'maker' })).toHaveLength(1)
    expect(filterCatalogCards(cards, { ...filters, sellerId: 's1' })).toHaveLength(1)
    expect(filterCatalogCards(cards, { ...filters, sellerId: 'other' })).toEqual([])
    expect(filterCatalogCards(cards, { ...filters, category: 'Ceramics' })).toEqual([])
    expect(filterCatalogCards(cards, { ...filters, country: 'AT' })).toEqual([])
    expect(filterCatalogCards(cards, { ...filters, search: 'unmatched', locale: 'en' })).toEqual([])
  })
  it('keeps all live categories and filters by IDs independently of translated names', () => {
    const f = fixture()
    Object.assign(f.products.products[0]!, { categories: [{ id: 'pcat_a', name: 'Keramik' }, { id: 'pcat_b', name: 'Geschenke' }] })
    const cards = catalogCards({ source: 'mercur', products: mapMarketplace(f.products, f.offers) }, false, [], [])
    expect(cards[0]?.categories.map(c => c.id)).toEqual(['pcat_a', 'pcat_b'])
    const filters = { search: 'Becher', sellerId: 's1', category: 'pcat_b', country: 'all', locale: 'de' }
    expect(filterCatalogCards(cards, filters)).toHaveLength(1)
    expect(filterCatalogCards(cards, { ...filters, category: 'Geschenke' })).toEqual([])
    expect(filterCatalogCards(cards, { ...filters, search: 'missing' })).toEqual([])
    expect(filterCatalogCards(cards, { ...filters, sellerId: 'other' })).toEqual([])
    cards[0]!.categories[1]!.name = 'Gifts'
    expect(filterCatalogCards(cards, { ...filters, locale: 'en' })).toHaveLength(1)
    expect(cards[0]).toMatchObject({ makerId: 's1', price: { amount: 29, currency: 'EUR' }, availableQuantity: 11, availability: true, place: '' })
  })
  it('preserves mock country and category filters and never reuses mock data for live cards', () => {
    const mock = { id: 'mock1', makerId: 'user1', title: { en: 'Cup', de: 'Becher' }, description: { en: '', de: '' }, category: 'Ceramics' as const, imageUrls: ['https://example.test/mock.jpg'], createdAt: '2026-01-01' }
    const makers = [{ user: { id: 'user1', displayName: 'Demo maker' }, profile: { place: 'Nairobi, Kenya' } }]
    const cards = catalogCards({ source: 'mock', products: [] }, false, [mock], makers)
    const filters = { search: 'Cup', sellerId: 'user1', category: 'Ceramics', country: 'Kenya', locale: 'en' }
    expect(filterCatalogCards(cards, filters)).toHaveLength(1)
    expect(filterCatalogCards(cards, { ...filters, country: 'Germany' })).toEqual([])
    const f = fixture()
    const live = catalogCards({ source: 'mercur', products: mapMarketplace(f.products, f.offers) }, false, [mock], makers)
    expect(live[0]).toMatchObject({ categories: [], imageUrls: [], place: '', makerId: 's1' })
    expect(catalogCards({ source: 'mercur', products: [] }, true, [mock], makers)).toEqual([])
    expect(filterCatalogCards(cards, { search: '', sellerId: 'all', category: 'all', country: 'all', locale: 'en' })).toHaveLength(1)
  })
})
