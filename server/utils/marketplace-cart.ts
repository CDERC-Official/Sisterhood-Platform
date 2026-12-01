import type { MarketplaceCart, MarketplaceCartResponse, MarketplaceProduct, MarketplaceConfirmation } from '../../shared/types/marketplace'
import { CatalogError, record } from './marketplace-mapper'
import { loadMarketplaceCatalog, marketplaceMode, mercurRequest, resolveMercurConfig, type CatalogConfig, type Transport } from './mercur-client'

export const cartCookie = 'sisterhood_cart'
const ttl = 24 * 60 * 60 * 1000
const marker = 'step12-local-cart'
export type CartSession = {
  cartId: string | null
  expires: number
  queue: Promise<unknown>
  paymentRevision?: string
  paymentMethod?: 'system' | 'stripe'
  stripeHandoff?: boolean
  stripeReview?: import('../../shared/types/marketplace').MarketplaceCheckout
  checkoutPhase?: 'payment_error' | 'uncertain' | 'completed'
  orderGroup?: { id: string, total: number, orders: { id: string, seller: { id: string, name: string } }[] }
  confirmation?: MarketplaceConfirmation
}
// Local PoC only: opaque cookie -> server-owned cart. No backend IDs/tokens in the browser.
const sessions = new Map<string, CartSession>()

export function cartSession(token?: string): { token: string, session: CartSession } {
  const now = Date.now()
  for (const [key, entry] of sessions) if (entry.expires <= now) sessions.delete(key)
  const existing = token && /^[a-f0-9]{64}$/.test(token) ? sessions.get(token) : undefined
  if (existing) return { token: token!, session: existing }
  if (sessions.size >= 1000) throw new CatalogError('CART_SESSION_LIMIT', 503)
  const next = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('')
  const session = { cartId: null, expires: now + ttl, queue: Promise.resolve() }
  sessions.set(next, session)
  return { token: next, session }
}

export function findCartSession(token?: string) {
  const session = token ? sessions.get(token) : undefined
  return session && session.expires > Date.now() ? session : undefined
}

export function serialized<T>(session: CartSession, operation: () => Promise<T>) {
  const next = session.queue.then(operation, operation)
  session.queue = next.catch(() => undefined)
  return next
}

function amount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new CatalogError('INVALID_CART')
  return value
}

export function mapCart(value: unknown, products: MarketplaceProduct[], regionId: string): MarketplaceCart {
  const cart = record(record(value).cart)
  if (cart.currency_code !== 'eur' || cart.region_id !== regionId || cart.completed_at
    || record(cart.metadata).sisterhood_test_scope !== marker || !Array.isArray(cart.items)) throw new CatalogError('INVALID_CART')
  const seen = new Set<string>()
  const items = cart.items.map((value) => {
    const item = record(value)
    const offerId = record(item.metadata).offer_id
    const product = products.find(p => p.id === item.product_id)
    const offer = product?.offers.find(o => o.id === offerId && o.variantId === item.variant_id)
    if (!offer || !product || typeof item.id !== 'string' || !/^cali_[a-zA-Z0-9]+$/.test(item.id) || seen.has(item.id)
      || !Number.isSafeInteger(item.quantity) || Number(item.quantity) <= 0) throw new CatalogError('INVALID_CART')
    seen.add(item.id)
    return {
      id: item.id, offerId: offer.id, productId: product.id, variantId: offer.variantId,
      title: product.title.en, variantTitle: product.variants.find(v => v.id === offer.variantId)?.title ?? '',
      imageUrls: product.imageUrls, seller: offer.seller, quantity: Number(item.quantity),
      unitPrice: amount(item.unit_price), subtotal: amount(item.subtotal), total: amount(item.total)
    }
  })
  return { currency: 'EUR', items, itemSubtotal: amount(cart.item_subtotal), itemTotal: amount(cart.item_total), shippingTotal: amount(cart.shipping_total), taxTotal: amount(cart.tax_total), total: amount(cart.total) }
}

export type CartCommand = { action: 'add', offerId: string, quantity: number } | { action: 'quantity', itemId: string, quantity: number } | { action: 'remove', itemId: string }

export function parseCartCommand(value: unknown): CartCommand {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new CatalogError('INVALID_CART_COMMAND', 400)
  const body = record(value)
  const allowed = body.action === 'add' ? ['action', 'offerId', 'quantity'] : body.action === 'quantity' ? ['action', 'itemId', 'quantity'] : body.action === 'remove' ? ['action', 'itemId'] : []
  if (!allowed.length || Object.keys(body).some(key => !allowed.includes(key)) || allowed.some(key => !(key in body))
    || (body.action === 'add' ? typeof body.offerId !== 'string' || !/^offer_[a-zA-Z0-9]+$/.test(body.offerId) : typeof body.itemId !== 'string' || !/^cali_[a-zA-Z0-9]+$/.test(body.itemId))
    || (body.action !== 'remove' && (!Number.isSafeInteger(body.quantity) || Number(body.quantity) < 1 || Number(body.quantity) > 99))) throw new CatalogError('INVALID_CART_COMMAND', 400)
  return body as CartCommand
}

export async function operateCart(config: CatalogConfig, transport: Transport, session?: CartSession, command?: CartCommand): Promise<MarketplaceCartResponse> {
  const source = marketplaceMode(config.marketplaceMode)
  if (source === 'mock') {
    if (command) throw new CatalogError('LIVE_CART_DISABLED', 409)
    return { source, cart: null }
  }
  if (!session) return { source, cart: null }
  if (command && session.stripeHandoff) throw new CatalogError('CHECKOUT_PAYMENT_LOCKED', 409)
  if (session.checkoutPhase === 'completed' || session.checkoutPhase === 'uncertain') {
    if (command) throw new CatalogError('CHECKOUT_LOCKED', 409)
    return { source, cart: null }
  }
  if (command) delete session.paymentRevision
  const { regionId } = resolveMercurConfig(config)
  const catalog = await loadMarketplaceCatalog(config, transport)
  const read = async () => {
    const response = await mercurRequest(config, transport, `/store/carts/${session.cartId}?fields=+items.subtotal,+items.total`)
    const raw = record(record(response).cart)
    if (raw.id !== session.cartId) throw new CatalogError('INVALID_CART')
    return mapCart(response, catalog.products, regionId)
  }
  let cart = session.cartId ? await read() : null
  if (!command) return { source, cart }
  if (command.action === 'add') {
    const offer = catalog.products.flatMap(p => p.offers).find(o => o.id === command.offerId)
    const quantity = command.quantity + (cart?.items.find(i => i.offerId === command.offerId)?.quantity ?? 0)
    if (!offer || offer.price?.currency !== 'EUR' || offer.inStock === false || (offer.availableQuantity !== null && offer.availableQuantity < quantity)) throw new CatalogError('OFFER_UNAVAILABLE', 409)
    // Medusa can merge lines by variant. Refuse ambiguous same-variant/different-offer lines.
    if (cart?.items.some(i => i.variantId === offer.variantId && i.offerId !== offer.id)) throw new CatalogError('OFFER_VARIANT_CONFLICT', 409)
    if (!session.cartId) {
      const created = record(record(await mercurRequest(config, transport, '/store/carts', 'POST', { region_id: regionId, metadata: { sisterhood_test_scope: marker } })).cart)
      if (typeof created.id !== 'string' || !/^cart_[a-zA-Z0-9]+$/.test(created.id)) throw new CatalogError('INVALID_CART')
      mapCart({ cart: created }, catalog.products, regionId)
      session.cartId = created.id
    }
    await mercurRequest(config, transport, `/store/carts/${session.cartId}/line-items`, 'POST', { offer_id: command.offerId, quantity: command.quantity })
  } else {
    const item = cart?.items.find(i => i.id === command.itemId)
    if (!item) throw new CatalogError('CART_ITEM_NOT_FOUND', 404)
    if (command.action === 'quantity') {
      const offer = catalog.products.flatMap(p => p.offers).find(o => o.id === item.offerId)
      if (!offer || offer.inStock === false || (offer.availableQuantity !== null && command.quantity > offer.availableQuantity)) throw new CatalogError('OFFER_UNAVAILABLE', 409)
    }
    await mercurRequest(config, transport, `/store/carts/${session.cartId}/line-items/${item.id}`, command.action === 'remove' ? 'DELETE' : 'POST', command.action === 'quantity' ? { quantity: command.quantity } : undefined)
  }
  cart = await read()
  return { source, cart }
}
