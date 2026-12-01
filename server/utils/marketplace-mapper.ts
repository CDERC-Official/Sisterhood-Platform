import type { MarketplaceProduct, MarketplaceOffer } from '../../shared/types/marketplace'
import { productImageUrls } from '../../shared/utils/product-images'

export class CatalogError extends Error {
  constructor(public code: string, public statusCode = 502) {
    super(code)
  }
}

export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new CatalogError('INVALID_CATALOG')
  return value as Record<string, unknown>
}

function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new CatalogError('INVALID_CATALOG')
  return value
}

function optionalText(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null
  return text(value)
}

function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new CatalogError('INVALID_CATALOG')
  return value
}

export function readPage(value: unknown, key: 'products' | 'offers'): unknown[] {
  const page = record(value)
  const rows = list(page[key])
  if (!Number.isSafeInteger(page.count) || Number(page.count) < 0 || page.count !== rows.length || rows.length > 100) {
    throw new CatalogError('CATALOG_LIMIT_OR_INVALID_PAGE')
  }
  return rows
}

function unique(ids: string[]) {
  if (new Set(ids).size !== ids.length) throw new CatalogError('INVALID_CATALOG')
}

export function mapMarketplace(productsResponse: unknown, offersResponse: unknown): MarketplaceProduct[] {
  const products = readPage(productsResponse, 'products').map(record)
  const offers = readPage(offersResponse, 'offers').map(record)
  unique(products.map(p => text(p.id)))
  unique(offers.map(o => text(o.id)))
  const productIds = new Set(products.map(p => text(p.id)))
  for (const offer of offers) {
    if (!productIds.has(text(offer.product_id))) throw new CatalogError('INVALID_CATALOG')
  }
  return products.map((p) => {
    const id = text(p.id)
    const variants = list(p.variants).map((value) => {
      const v = record(value)
      return { id: text(v.id), title: text(v.title) }
    })
    unique(variants.map(v => v.id))
    const mappedOffers: MarketplaceOffer[] = offers.filter(o => o.product_id === id).map((o) => {
      const variantId = text(o.variant_id)
      if (!variants.some(v => v.id === variantId)) throw new CatalogError('INVALID_CATALOG')
      const seller = record(o.seller)
      if (text(seller.id) !== text(o.seller_id)) throw new CatalogError('INVALID_CATALOG')
      let price: MarketplaceOffer['price'] = null
      if (o.calculated_price !== null && o.calculated_price !== undefined) {
        const cp = record(o.calculated_price)
        if (typeof cp.calculated_amount !== 'number' || !Number.isFinite(cp.calculated_amount) || cp.calculated_amount < 0
          || typeof cp.currency_code !== 'string' || !/^[a-z]{3}$/i.test(cp.currency_code)) throw new CatalogError('INVALID_CATALOG')
        const tax = cp.is_calculated_price_tax_inclusive
        if (tax !== undefined && tax !== null && typeof tax !== 'boolean') throw new CatalogError('INVALID_CATALOG')
        price = { amount: cp.calculated_amount, currency: cp.currency_code.toUpperCase(), taxInclusive: typeof tax === 'boolean' ? tax : null }
      }
      const qty = o.inventory_quantity
      const stock = o.in_stock
      if (qty !== null && qty !== undefined && (typeof qty !== 'number' || !Number.isFinite(qty) || qty < 0)) throw new CatalogError('INVALID_CATALOG')
      if (stock !== null && stock !== undefined && typeof stock !== 'boolean') throw new CatalogError('INVALID_CATALOG')
      return {
        id: text(o.id), variantId, seller: { id: text(seller.id), name: text(seller.name) }, price,
        availableQuantity: typeof qty === 'number' ? qty : null, inStock: typeof stock === 'boolean' ? stock : null
      }
    })
    const title = text(p.title)
    const description = optionalText(p.description) ?? ''
    const images = list(p.images ?? []).map(v => record(v).url)
    return {
      id, handle: optionalText(p.handle), title: { en: title, de: title }, description: { en: description, de: description },
      imageUrls: productImageUrls([p.thumbnail, ...images]),
      categories: list(p.categories ?? []).map((v) => {
        const c = record(v)
        return { id: text(c.id), name: text(c.name) }
      }),
      variants, offers: mappedOffers
    }
  })
}
