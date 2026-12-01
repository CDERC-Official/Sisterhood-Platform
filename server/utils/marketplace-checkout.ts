import type { CheckoutAddress, CheckoutContact, CheckoutShippingGroup, MarketplaceCheckout, MarketplaceConfirmation, StripeSandboxSession } from '../../shared/types/marketplace'
import { validateCheckoutContact } from '../../shared/utils/checkout'
import { CatalogError, record } from './marketplace-mapper'
import { loadMarketplaceCatalog, marketplaceMode, mercurRequest, resolveMercurConfig, type CatalogConfig, type Transport } from './mercur-client'
import { mapCart, type CartSession } from './marketplace-cart'

const cartFields = '+items.subtotal,+items.total,+payment_collection.payment_sessions.*,+shipping_methods.shipping_option_id,+shipping_methods.subtotal,+shipping_methods.total'

export type CheckoutCommand = { action: 'contact', contact: CheckoutContact }
  | { action: 'shipping', selections: { sellerId: string, optionId: string }[] }
  | { action: 'payment', revision: string, method?: 'system' | 'stripe' }
  | { action: 'complete' | 'cancel_payment', revision: string }

function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new CatalogError('INVALID_CHECKOUT')
  return value
}
function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new CatalogError('INVALID_CHECKOUT')
  return value
}
function amount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new CatalogError('INVALID_CHECKOUT')
  return value
}
function id(value: unknown, prefix: string) {
  const result = text(value)
  if (!new RegExp(`^${prefix}_[a-zA-Z0-9]+$`).test(result)) throw new CatalogError('INVALID_CHECKOUT')
  return result
}
function exact(row: Record<string, unknown>, keys: string[]) {
  if (Object.keys(row).length !== keys.length || keys.some(key => !(key in row))) throw new CatalogError('INVALID_CHECKOUT_COMMAND', 400)
}

export function parseCheckoutCommand(value: unknown): CheckoutCommand {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new CatalogError('INVALID_CHECKOUT_COMMAND', 400)
  const row = record(value)
  if (row.action === 'contact') {
    exact(row, ['action', 'contact'])
    try {
      return { action: 'contact', contact: validateCheckoutContact(row.contact) }
    } catch { throw new CatalogError('INVALID_CHECKOUT_CONTACT', 400) }
  }
  if (row.action === 'shipping') {
    exact(row, ['action', 'selections'])
    if (!Array.isArray(row.selections) || row.selections.length < 1 || row.selections.length > 100) throw new CatalogError('INVALID_SHIPPING_SELECTION', 400)
    const selections = row.selections.map((value) => {
      const s = record(value)
      exact(s, ['sellerId', 'optionId'])
      return { sellerId: id(s.sellerId, 'sel'), optionId: id(s.optionId, 'so') }
    })
    if (new Set(selections.map(s => s.sellerId)).size !== selections.length || new Set(selections.map(s => s.optionId)).size !== selections.length) throw new CatalogError('INVALID_SHIPPING_SELECTION', 400)
    return { action: 'shipping', selections }
  }
  if (row.action === 'payment' || row.action === 'complete' || row.action === 'cancel_payment') {
    exact(row, row.action === 'payment' && 'method' in row ? ['action', 'revision', 'method'] : ['action', 'revision'])
    if (typeof row.revision !== 'string' || !/^[a-f0-9]{64}$/.test(row.revision)) throw new CatalogError('INVALID_CHECKOUT_COMMAND', 400)
    if ('method' in row) {
      if (row.method !== 'system' && row.method !== 'stripe') throw new CatalogError('INVALID_CHECKOUT_COMMAND', 400)
      return { action: 'payment', revision: row.revision, method: row.method }
    }
    return { action: row.action, revision: row.revision }
  }
  throw new CatalogError('INVALID_CHECKOUT_COMMAND', 400)
}

function backendAddress(a: CheckoutAddress) {
  return { first_name: a.firstName, last_name: a.lastName, address_1: a.address1, address_2: a.address2, postal_code: a.postalCode, city: a.city, country_code: 'at' }
}
function contactFromCart(cart: Record<string, unknown>): CheckoutContact | null {
  const address = (value: unknown) => {
    const a = record(value)
    return { firstName: a.first_name, lastName: a.last_name, address1: a.address_1, address2: a.address_2 ?? '', postalCode: a.postal_code, city: a.city, countryCode: typeof a.country_code === 'string' ? a.country_code.toUpperCase() : '' }
  }
  try {
    return validateCheckoutContact({ email: cart.email, shippingAddress: address(cart.shipping_address), billingAddress: address(cart.billing_address) })
  } catch { return null }
}

export function mapShipping(value: unknown, cart: NonNullable<MarketplaceCheckout['cart']>, methods: unknown): CheckoutShippingGroup[] {
  const bySeller = record(record(value).shipping_options)
  const selected = list(methods).map(record)
  const sellers = [...new Map(cart.items.map(item => [item.seller.id, item.seller])).values()]
  const seen = new Set<string>()
  const groups = sellers.map((seller) => {
    const options = list(bySeller[seller.id] ?? []).map(record).filter(o => o.provider_id === 'manual_manual' && o.insufficient_inventory !== true).map((o) => {
      if (record(o.seller).id !== seller.id) throw new CatalogError('INVALID_CHECKOUT')
      const price = record(o.calculated_price)
      if (price.currency_code !== 'eur') throw new CatalogError('INVALID_CHECKOUT')
      const optionId = id(o.id, 'so')
      if (seen.has(optionId)) throw new CatalogError('INVALID_CHECKOUT')
      seen.add(optionId)
      return { id: optionId, name: text(o.name), amount: amount(price.calculated_amount) }
    })
    const matching = selected.filter(method => options.some(o => o.id === method.shipping_option_id))
    if (matching.length > 1) throw new CatalogError('INVALID_CHECKOUT')
    const method = matching[0]
    return { seller, options, selectedId: method ? text(method.shipping_option_id) : null, amount: method ? amount(method.total) : null }
  })
  if (selected.some(method => !seen.has(text(method.shipping_option_id)))) throw new CatalogError('INVALID_CHECKOUT')
  return groups
}

export async function checkoutRevision(value: unknown) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(value)))
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

function allowed(config: CatalogConfig, session: CartSession) {
  return (config.marketplaceAllowTestCompletion === true || config.marketplaceAllowTestCompletion === 'true')
    && config.marketplaceTestCompletionCartId === session.cartId
}
export function stripeSandboxEnabled(config: CatalogConfig) {
  if (config.stripeSandboxEnabled !== true && config.stripeSandboxEnabled !== 'true') return false
  if (typeof config.stripePublishableKey !== 'string' || !/^pk_test_[a-zA-Z0-9_]+$/.test(config.stripePublishableKey)) throw new CatalogError('STRIPE_TEST_KEY_REQUIRED', 503)
  return true
}
const empty = (source: MarketplaceCheckout['source']): MarketplaceCheckout => ({ source, cart: null, contact: null, shipping: [], paymentStatus: 'not_initialized', paymentReady: false, revision: '', completionAllowed: false, phase: 'open', confirmation: null, paymentMethod: 'system', paymentMethods: ['system'], paymentInitialized: false, paymentLocked: false })

export async function readCheckout(config: CatalogConfig, transport: Transport, session?: CartSession): Promise<MarketplaceCheckout> {
  const source = marketplaceMode(config.marketplaceMode)
  if (source === 'mock' || !session?.cartId) return empty(source)
  if (session.checkoutPhase === 'completed') return { ...empty(source), paymentMethod: session.paymentMethod ?? 'system', phase: 'completed', confirmation: await readConfirmation(config, transport, session) }
  if (session.checkoutPhase === 'uncertain' && !session.stripeReview) return { ...empty(source), phase: 'uncertain' }
  const { regionId } = resolveMercurConfig(config)
  const [response, catalog] = await Promise.all([
    mercurRequest(config, transport, `/store/carts/${session.cartId}?fields=${cartFields}`), loadMarketplaceCatalog(config, transport)
  ])
  const raw = record(record(response).cart)
  if (raw.id !== session.cartId) throw new CatalogError('INVALID_CHECKOUT')
  if (session.paymentMethod === 'stripe' && session.stripeReview && raw.completed_at) {
    const recovered = await mercurRequest(config, transport, `/store/sisterhood/carts/${session.cartId}/stripe-state`)
    mapCompletedGroup(recovered, session, session.stripeReview)
    return { ...empty(source), paymentMethod: 'stripe', phase: 'completed', confirmation: await readConfirmation(config, transport, session) }
  }
  if (session.checkoutPhase === 'uncertain') return { ...empty(source), phase: 'uncertain' }
  const cart = mapCart(response, catalog.products, regionId)
  const contact = contactFromCart(raw)
  const shipping = contact && cart.items.length ? mapShipping(await mercurRequest(config, transport, `/store/shipping-options?cart_id=${session.cartId}`), cart, raw.shipping_methods) : []
  const revision = await checkoutRevision({ cart, contact, shipping: shipping.map(s => ({ seller: s.seller.id, selected: s.selectedId, amount: s.amount })) })
  let paymentStatus = 'not_initialized'
  let paymentInitialized = false
  const paymentMethod = session.paymentMethod ?? 'system'
  const paymentMethods: MarketplaceCheckout['paymentMethods'] = ['system']
  if (stripeSandboxEnabled(config)) {
    const providers = record(await mercurRequest(config, transport, `/store/payment-providers?region_id=${regionId}`))
    if (list(providers.payment_providers).some(value => record(value).id === 'pp_stripe_stripe')) paymentMethods.push('stripe')
  }
  if (raw.payment_collection) {
    const collection = record(raw.payment_collection)
    const sessions = list(collection.payment_sessions ?? []).map(record)
    const payment = sessions.find(p => p.provider_id === (paymentMethod === 'stripe' ? 'pp_stripe_stripe' : 'pp_system_default'))
    if (payment && collection.currency_code === 'eur' && amount(collection.amount) === cart.total) {
      const status = text(payment.status)
      if (['pending', 'authorized', 'captured', 'error', 'canceled', 'requires_more'].includes(status)) paymentStatus = status
      paymentInitialized = session.paymentRevision === revision && paymentStatus !== 'not_initialized' && paymentStatus !== 'canceled'
    }
  }
  const paymentReady = session.paymentRevision === revision && (paymentMethod === 'system' ? ['pending', 'authorized'] : ['authorized', 'captured']).includes(paymentStatus)
  return { source, cart, contact, shipping, paymentStatus, paymentReady, revision, completionAllowed: allowed(config, session), phase: session.checkoutPhase ?? 'open', confirmation: null, paymentMethod, paymentMethods, paymentInitialized, paymentLocked: !!session.stripeHandoff }
}

function ready(state: MarketplaceCheckout) {
  if (!state.cart?.items.length || !state.contact || !state.shipping.length || state.shipping.some(s => !s.selectedId)) throw new CatalogError('CHECKOUT_INCOMPLETE', 409)
}

export function mapCompletedGroup(value: unknown, session: CartSession, state: MarketplaceCheckout) {
  const response = record(value)
  if (response.type === 'cart') {
    if (record(response.cart).id !== session.cartId || !response.error) throw new CatalogError('INVALID_CHECKOUT')
    session.checkoutPhase = 'payment_error'
    delete session.paymentRevision
    throw new CatalogError('TEST_PAYMENT_FAILED', 409)
  }
  if (response.type !== 'order_group' || !state.cart) throw new CatalogError('INVALID_CHECKOUT')
  const group = record(response.order_group)
  const sellers = new Set(state.cart.items.map(i => i.seller.id))
  const orders = list(group.orders).map((value) => {
    const order = record(value)
    const seller = record(order.seller)
    const sellerId = text(seller.id)
    if (!sellers.has(sellerId)) throw new CatalogError('INVALID_CHECKOUT')
    return { id: id(order.id, 'order'), seller: { id: sellerId, name: text(seller.name) } }
  })
  if (group.cart_id !== session.cartId || group.seller_count !== sellers.size || orders.length !== sellers.size
    || new Set(orders.map(o => o.seller.id)).size !== sellers.size || new Set(orders.map(o => o.id)).size !== orders.length
    || Math.round(amount(group.total) * 100) !== Math.round(state.cart.total * 100)) throw new CatalogError('INVALID_CHECKOUT')
  session.orderGroup = { id: id(group.id, 'og'), total: amount(group.total), orders }
  session.checkoutPhase = 'completed'
}

export async function readConfirmation(config: CatalogConfig, transport: Transport, session: CartSession): Promise<MarketplaceConfirmation | null> {
  if (!session.orderGroup) return null
  const group = session.orderGroup
  const orders = await Promise.all(group.orders.map(async (ref) => {
    // IDs come only from this session's validated completion response, never from a URL/body.
    const raw = record(record(await mercurRequest(config, transport, `/store/orders/${ref.id}?fields=id,display_id,status,currency_code,item_subtotal,shipping_total,tax_total,total,payment_status`)).order)
    if (raw.id !== ref.id || raw.currency_code !== 'eur' || !Number.isSafeInteger(raw.display_id)) throw new CatalogError('INVALID_CHECKOUT')
    const status = text(raw.status)
    const paymentStatus = text(raw.payment_status)
    if (!['pending', 'completed', 'draft', 'archived', 'canceled', 'requires_action'].includes(status)
      || !['not_paid', 'awaiting', 'authorized', 'partially_authorized', 'captured', 'partially_captured', 'partially_refunded', 'refunded', 'canceled', 'requires_action'].includes(paymentStatus)) throw new CatalogError('INVALID_CHECKOUT')
    return { id: ref.id, reference: String(raw.display_id), seller: ref.seller, status, paymentStatus, itemSubtotal: amount(raw.item_subtotal), shippingTotal: amount(raw.shipping_total), taxTotal: amount(raw.tax_total), total: amount(raw.total) }
  }))
  if (Math.round(orders.reduce((sum, o) => sum + o.total, 0) * 100) !== Math.round(group.total * 100)) throw new CatalogError('ORDER_TOTAL_MISMATCH')
  const result: MarketplaceConfirmation = { reference: group.id, currency: 'EUR', paymentMethod: session.paymentMethod ?? 'system', orders, total: group.total }
  session.confirmation = result
  return result
}

export async function operateCheckout(config: CatalogConfig, transport: Transport, session: CartSession | undefined, command?: CheckoutCommand): Promise<MarketplaceCheckout> {
  if (!command) return readCheckout(config, transport, session)
  if (marketplaceMode(config.marketplaceMode) !== 'mercur') throw new CatalogError('LIVE_CHECKOUT_DISABLED', 409)
  if (!session?.cartId) throw new CatalogError('CART_SESSION_REQUIRED', 409)
  // Check before any upstream request; a browser cannot lift this server-only gate.
  if (command.action === 'complete' && !allowed(config, session)) throw new CatalogError('TEST_COMPLETION_NOT_APPROVED', 403)
  if (session.checkoutPhase === 'completed') {
    if (command.action === 'complete') return readCheckout(config, transport, session)
    throw new CatalogError('CHECKOUT_LOCKED', 409)
  }
  if (session.checkoutPhase === 'uncertain') throw new CatalogError('CHECKOUT_OUTCOME_UNKNOWN', 409)
  if (session.stripeHandoff && command.action !== 'cancel_payment' && command.action !== 'complete') throw new CatalogError('CHECKOUT_PAYMENT_LOCKED', 409)
  const state = await readCheckout(config, transport, session)
  if (!state.cart?.items.length) throw new CatalogError('CART_EMPTY', 409)
  const request = (path: string, body: Record<string, unknown>) => mercurRequest(config, transport, path, 'POST', body)
  if (command.action === 'contact') {
    delete session.paymentRevision
    await request(`/store/carts/${session.cartId}`, { email: command.contact.email, shipping_address: backendAddress(command.contact.shippingAddress), billing_address: backendAddress(command.contact.billingAddress) })
  } else if (command.action === 'shipping') {
    if (!state.contact || state.shipping.length !== command.selections.length || state.shipping.some(group => !command.selections.some(s => s.sellerId === group.seller.id && group.options.some(o => o.id === s.optionId)))) throw new CatalogError('INVALID_SHIPPING_SELECTION', 409)
    delete session.paymentRevision
    // Mercur accepts an array; only fixed, revalidated option IDs are forwarded.
    await mercurRequest(config, transport, `/store/carts/${session.cartId}/shipping-methods`, 'POST', command.selections.map(s => ({ option_id: s.optionId })))
  } else {
    ready(state)
    if (command.revision !== state.revision) throw new CatalogError('CHECKOUT_CHANGED', 409)
    if (command.action === 'cancel_payment') {
      if (state.paymentMethod !== 'stripe') throw new CatalogError('INVALID_CHECKOUT_COMMAND', 400)
      await request(`/store/sisterhood/carts/${session.cartId}/stripe-state`, { action: 'cancel' })
      delete session.paymentRevision
      delete session.stripeReview
      session.stripeHandoff = false
      session.paymentMethod = 'system'
    } else if (command.action === 'payment') {
      const method = command.method ?? 'system'
      if (!state.paymentMethods.includes(method)) throw new CatalogError('PAYMENT_METHOD_UNAVAILABLE', 409)
      if (state.paymentInitialized && method === state.paymentMethod) return state
      const response = record(record(await request('/store/payment-collections', { cart_id: session.cartId })).payment_collection)
      const collectionId = id(response.id, 'pay_col')
      await request(`/store/payment-collections/${collectionId}/payment-sessions`, { provider_id: method === 'stripe' ? 'pp_stripe_stripe' : 'pp_system_default' })
      session.paymentMethod = method
      session.paymentRevision = state.revision
      session.checkoutPhase = undefined
      if (method === 'stripe') session.stripeReview = state
    } else {
      if (!state.paymentReady) throw new CatalogError('TEST_PAYMENT_REQUIRED', 409)
      // Never retry an uncertain completion: the installed split workflow is not idempotent.
      session.checkoutPhase = 'uncertain'
      const response = await request(`/store/carts/${session.cartId}/complete`, {})
      mapCompletedGroup(response, session, state)
    }
  }
  return readCheckout(config, transport, session)
}

export async function loadStripeSandboxSession(config: CatalogConfig, transport: Transport, session: CartSession | undefined, revision: string): Promise<StripeSandboxSession> {
  if (marketplaceMode(config.marketplaceMode) !== 'mercur' || !stripeSandboxEnabled(config)) throw new CatalogError('STRIPE_SANDBOX_DISABLED', 409)
  if (!session?.cartId || !allowed(config, session)) throw new CatalogError('TEST_COMPLETION_NOT_APPROVED', 403)
  const state = await readCheckout(config, transport, session)
  ready(state)
  if (state.phase !== 'open' || state.paymentMethod !== 'stripe' || !state.paymentInitialized || revision !== state.revision) throw new CatalogError('CHECKOUT_CHANGED', 409)
  const raw = record(record(await mercurRequest(config, transport, `/store/carts/${session.cartId}?fields=${cartFields}`)).cart)
  const collection = record(raw.payment_collection)
  const payment = list(collection.payment_sessions).map(record).find(p => p.provider_id === 'pp_stripe_stripe')
  const data = record(payment?.data)
  const secret = text(data.client_secret)
  if (raw.id !== session.cartId || raw.completed_at || collection.currency_code !== 'eur' || collection.amount !== state.cart!.total
    || data.livemode !== false || data.currency !== 'eur' || data.capture_method !== 'manual'
    || data.amount !== Math.round(state.cart!.total * 100) || record(data.metadata).session_id !== payment?.id
    || !/^pi_[a-zA-Z0-9]+_secret_[a-zA-Z0-9]+$/.test(secret) || secret.split('_secret_')[0] !== data.id
    || !['requires_payment_method', 'requires_confirmation', 'requires_action', 'processing', 'requires_capture'].includes(String(data.status))) throw new CatalogError('INVALID_STRIPE_SESSION')
  session.stripeHandoff = true
  session.stripeReview = state
  return { publishableKey: config.stripePublishableKey as string, clientSecret: secret, revision }
}
