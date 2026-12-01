import { describe, expect, it, vi } from 'vitest'
import { checkoutRevision, loadStripeSandboxSession, mapCompletedGroup, operateCheckout, parseCheckoutCommand, readCheckout, stripeSandboxEnabled } from './marketplace-checkout'
import { cartSession, operateCart, serialized } from './marketplace-cart'
import { validateCheckoutContact } from '../../shared/utils/checkout'
import type { Transport } from './mercur-client'

const config = { marketplaceMode: 'mercur', mercurBaseUrl: 'http://localhost:9000', mercurPublishableKey: 'synthetic-private-key', mercurRegionId: 'reg_test', marketplaceAllowTestCompletion: true, marketplaceTestCompletionCartId: 'cart_test' }
const stripeConfig = { ...config, stripeSandboxEnabled: true, stripePublishableKey: 'pk_test_synthetic' }
const address = { firstName: 'Sisterhood', lastName: 'Testperson', address1: 'Fiktive Testgasse 13', address2: '', postalCode: '8010', city: 'Graz', countryCode: 'AT' as const }
const contact = { email: 'sisterhood@example.invalid', shippingAddress: address, billingAddress: address }

function fixture() {
  const session = cartSession().session
  session.cartId = 'cart_test'
  const items = [1, 2].map(n => ({ id: `cali_${n}`, product_id: `prod_${n}`, variant_id: `variant_${n}`, metadata: { offer_id: `offer_${n}` }, quantity: 1, unit_price: n === 1 ? 29 : 39, subtotal: n === 1 ? 29 : 39, total: n === 1 ? 29 : 39 }))
  const cart: Record<string, unknown> = { id: 'cart_test', region_id: 'reg_test', currency_code: 'eur', metadata: { sisterhood_test_scope: 'step12-local-cart' }, items, item_subtotal: 68, item_total: 68, shipping_total: 0, tax_total: 0, total: 68, shipping_methods: [] }
  const offers = [1, 2].map(n => ({ id: `offer_${n}`, product_id: `prod_${n}`, variant_id: `variant_${n}`, seller_id: `sel_${n}`, seller: { id: `sel_${n}`, name: `Maker ${n}` }, calculated_price: { calculated_amount: n === 1 ? 29 : 39, currency_code: 'eur' }, in_stock: true, inventory_quantity: 10 }))
  const products = [1, 2].map(n => ({ id: `prod_${n}`, title: `Product ${n}`, variants: [{ id: `variant_${n}`, title: 'Default' }] }))
  let completion: 'ok' | 'payment' | 'network' = 'ok'
  const group = { id: 'og_test', cart_id: 'cart_test', seller_count: 2, total: 77.8, orders: [1, 2].map(n => ({ id: `order_${n}`, seller: { id: `sel_${n}`, name: `Maker ${n}`, email: 'private@example.invalid' } })) }
  const transport = vi.fn<Transport>().mockImplementation(async (href, options) => {
    const url = new URL(href)
    const body = options.body as Record<string, unknown>
    if (url.pathname === '/store/products') return { products, count: 2 }
    if (url.pathname === '/store/offers') return { offers, count: 2 }
    if (url.pathname === '/store/payment-providers') return { payment_providers: [{ id: 'pp_system_default' }, { id: 'pp_stripe_stripe' }] }
    if (url.pathname.endsWith('/stripe-state')) {
      if (options.method === 'POST') {
        cart.payment_collection = null
        return { canceled: true }
      }
      return { completed: true, type: 'order_group', order_group: group }
    }
    if (url.pathname === '/store/shipping-options') return { shipping_options: Object.fromEntries([1, 2].map(n => [`sel_${n}`, [{ id: `so_${n}`, seller: { id: `sel_${n}` }, provider_id: 'manual_manual', name: 'Manual AT', calculated_price: { currency_code: 'eur', calculated_amount: 4.9 } }]])) }
    if (url.pathname === '/store/carts/cart_test' && options.method === 'POST') Object.assign(cart, body)
    if (url.pathname === '/store/carts/cart_test') return { cart }
    if (url.pathname.endsWith('/shipping-methods')) {
      cart.shipping_methods = (options.body as Record<string, unknown>[]).map(s => ({ shipping_option_id: s.option_id, total: 4.9, subtotal: 4.9 }))
      cart.shipping_total = 9.8
      cart.total = 77.8
      return { cart }
    }
    if (url.pathname === '/store/payment-collections') return { payment_collection: { id: 'pay_col_test', currency_code: 'eur', amount: cart.total } }
    if (url.pathname.endsWith('/payment-sessions')) {
      cart.payment_collection = { id: 'pay_col_test', currency_code: 'eur', amount: cart.total, payment_sessions: [{ id: 'payses_test', provider_id: body.provider_id, status: 'pending', data: body.provider_id === 'pp_stripe_stripe' ? { id: 'pi_synthetic', client_secret: 'pi_synthetic_secret_private', livemode: false, currency: 'eur', amount: 7780, capture_method: 'manual', status: 'requires_payment_method', metadata: { session_id: 'payses_test' } } : { private: 'secret' } }] }
      return { payment_collection: cart.payment_collection }
    }
    if (url.pathname.endsWith('/complete')) {
      if (completion === 'network') throw new Error('Private upstream failure')
      if (completion === 'payment') return { type: 'cart', cart: { id: 'cart_test' }, error: { message: 'Private provider failure' } }
      return { type: 'order_group', order_group: group }
    }
    if (url.pathname.startsWith('/store/orders/')) {
      const n = url.pathname.endsWith('order_1') ? 1 : 2
      return { order: { id: `order_${n}`, display_id: n, currency_code: 'eur', status: 'pending', payment_status: 'authorized', item_subtotal: n === 1 ? 29 : 39, shipping_total: 4.9, tax_total: 0, total: n === 1 ? 33.9 : 43.9, email: 'private@example.invalid' } }
    }
    throw new Error('Unexpected route')
  })
  async function prepare(method: 'system' | 'stripe' = 'system') {
    const settings = method === 'stripe' ? stripeConfig : config
    await operateCheckout(settings, transport, session, { action: 'contact', contact })
    let state = await operateCheckout(settings, transport, session, { action: 'shipping', selections: [{ sellerId: 'sel_1', optionId: 'so_1' }, { sellerId: 'sel_2', optionId: 'so_2' }] })
    state = await operateCheckout(settings, transport, session, { action: 'payment', revision: state.revision, method })
    return state
  }
  return { session, cart, group, transport, prepare, setCompletion: (value: typeof completion) => {
    completion = value
  } }
}

describe('checkout input validation', () => {
  it('accepts fictional AT contact and rejects real email domains, extra fields and invalid addresses', () => {
    expect(validateCheckoutContact(contact)).toEqual(contact)
    for (const patch of [{ email: 'real@example.com' }, { email: 'bad@@example.invalid' }, { shippingAddress: { ...address, postalCode: '123' } }, { shippingAddress: { ...address, countryCode: 'DE' } }, { billingAddress: { ...address, firstName: '\nInjected' } }, { cartId: 'cart_foreign' }]) expect(() => validateCheckoutContact({ ...contact, ...patch })).toThrow()
  })
  it('rejects injected prices, arbitrary payment providers, order IDs and duplicate shipping sellers', () => {
    for (const body of [null, { action: 'payment', provider_id: 'external' }, { action: 'complete', revision: 'a'.repeat(64), orderId: 'order_foreign' }, { action: 'shipping', selections: [{ sellerId: 'sel_1', optionId: 'so_1' }, { sellerId: 'sel_1', optionId: 'so_2' }] }, { action: 'contact', contact, total: 1 }]) expect(() => parseCheckoutCommand(body)).toThrow()
  })
})

describe('Stripe sandbox boundary', () => {
  it('is disabled by default and rejects live public keys without disclosing them', () => {
    expect(stripeSandboxEnabled(config)).toBe(false)
    expect(() => stripeSandboxEnabled({ ...stripeConfig, stripePublishableKey: 'pk_live_forbidden' })).toThrow('STRIPE_TEST_KEY_REQUIRED')
    expect(parseCheckoutCommand({ action: 'payment', method: 'stripe', revision: 'a'.repeat(64) })).toEqual({ action: 'payment', method: 'stripe', revision: 'a'.repeat(64) })
    expect(() => parseCheckoutCommand({ action: 'payment', method: 'external', revision: 'a'.repeat(64) })).toThrow()
  })
  it('keeps an unconfirmed intent separate from authorization and reuses repeated initialization', async () => {
    const f = fixture()
    const state = await f.prepare('stripe')
    expect(state.paymentInitialized).toBe(true)
    expect(state.paymentReady).toBe(false)
    expect(state.paymentMethod).toBe('stripe')
    const writes = f.transport.mock.calls.filter(([, o]) => o.method === 'POST').length
    await operateCheckout(stripeConfig, f.transport, f.session, { action: 'payment', revision: state.revision, method: 'stripe' })
    expect(f.transport.mock.calls.filter(([, o]) => o.method === 'POST')).toHaveLength(writes)
    expect(JSON.stringify(state)).not.toMatch(/client_secret|pi_synthetic|pk_test|pay_col_test|payses_test/)
  })
  it('never hands a client secret to an unapproved or foreign session', async () => {
    const f = fixture()
    const state = await f.prepare('stripe')
    f.transport.mockClear()
    await expect(loadStripeSandboxSession({ ...stripeConfig, marketplaceAllowTestCompletion: false }, f.transport, f.session, state.revision)).rejects.toThrow('TEST_COMPLETION_NOT_APPROVED')
    await expect(loadStripeSandboxSession(stripeConfig, f.transport, undefined, state.revision)).rejects.toThrow('TEST_COMPLETION_NOT_APPROVED')
    await expect(loadStripeSandboxSession({ ...stripeConfig, marketplaceTestCompletionCartId: 'cart_other' }, f.transport, f.session, state.revision)).rejects.toThrow('TEST_COMPLETION_NOT_APPROVED')
    expect(f.transport).not.toHaveBeenCalled()
  })
  it('validates a narrow POST capability and locks mutations until provider cancellation', async () => {
    const f = fixture()
    const state = await f.prepare('stripe')
    const handoff = await loadStripeSandboxSession(stripeConfig, f.transport, f.session, state.revision)
    expect(Object.keys(handoff).sort()).toEqual(['clientSecret', 'publishableKey', 'revision'])
    expect(handoff.clientSecret).toBe('pi_synthetic_secret_private')
    await expect(operateCart(stripeConfig, f.transport, f.session, { action: 'add', offerId: 'offer_1', quantity: 1 })).rejects.toThrow('CHECKOUT_PAYMENT_LOCKED')
    await expect(operateCheckout(stripeConfig, f.transport, f.session, { action: 'contact', contact })).rejects.toThrow('CHECKOUT_PAYMENT_LOCKED')
    const canceled = await operateCheckout(stripeConfig, f.transport, f.session, { action: 'cancel_payment', revision: state.revision })
    expect(canceled.paymentLocked).toBe(false)
    expect(canceled.paymentMethod).toBe('system')
    expect(canceled.paymentInitialized).toBe(false)
  })
  it.each([{ livemode: true }, { currency: 'usd' }, { amount: 1 }, { capture_method: 'automatic' }, { id: 'pi_foreign' }, { metadata: { session_id: 'payses_foreign' } }, { status: 'canceled' }])('rejects unsafe intent data %j', async (patch) => {
    const f = fixture()
    const state = await f.prepare('stripe')
    const collection = f.cart.payment_collection as { payment_sessions: { data: Record<string, unknown> }[] }
    Object.assign(collection.payment_sessions[0]!.data, patch)
    await expect(loadStripeSandboxSession(stripeConfig, f.transport, f.session, state.revision)).rejects.toThrow('INVALID_STRIPE_SESSION')
    expect(f.session.stripeHandoff).not.toBe(true)
  })
  it('recovers webhook completion exactly for the own cart without a second completion write', async () => {
    const f = fixture()
    const state = await f.prepare('stripe')
    await loadStripeSandboxSession(stripeConfig, f.transport, f.session, state.revision)
    f.cart.completed_at = '2026-11-30T12:00:00Z'
    const recovered = await readCheckout(stripeConfig, f.transport, f.session)
    expect(recovered.phase).toBe('completed')
    expect(recovered.confirmation?.total).toBe(77.8)
    expect(recovered.confirmation?.paymentMethod).toBe('stripe')
    expect((await readCheckout(stripeConfig, f.transport, f.session)).confirmation?.reference).toBe('og_test')
    expect(f.transport.mock.calls.filter(([url]) => url.includes('/complete'))).toHaveLength(0)
    expect(JSON.stringify(recovered)).not.toMatch(/clientSecret|client_secret|pi_synthetic|payses_test/)
  })
})

describe('local checkout orchestration', () => {
  it('performs no upstream access for mock mode, expired/restarted sessions or blocked completion', async () => {
    const f = fixture()
    expect((await readCheckout({ marketplaceMode: 'mock' }, f.transport, f.session)).source).toBe('mock')
    expect((await readCheckout(config, f.transport)).cart).toBeNull()
    for (const flag of [false, 'false', undefined]) await expect(operateCheckout({ ...config, marketplaceAllowTestCompletion: flag }, f.transport, f.session, { action: 'complete', revision: 'a'.repeat(64) })).rejects.toThrow('TEST_COMPLETION_NOT_APPROVED')
    expect(f.transport).not.toHaveBeenCalled()
  })
  it('prepares guest contact, two seller shipments and only system payment with backend totals', async () => {
    const f = fixture()
    const state = await f.prepare()
    expect(state.contact).toEqual(contact)
    expect(state.cart?.total).toBe(77.8)
    expect(state.cart?.shippingTotal).toBe(9.8)
    expect(state.shipping.map(s => s.amount)).toEqual([4.9, 4.9])
    expect(state.paymentStatus).toBe('pending')
    expect(state.paymentReady).toBe(true)
    const writes = f.transport.mock.calls.filter(([, o]) => o.method === 'POST')
    expect(writes.map(([url]) => new URL(url).pathname)).not.toContain('/store/carts/cart_test/complete')
    expect(writes.at(-1)?.[1].body).toEqual({ provider_id: 'pp_system_default' })
    for (const [, options] of f.transport.mock.calls) {
      expect(options.redirect).toBe('error')
      expect(options.headers).not.toHaveProperty('authorization')
      expect(options.headers).not.toHaveProperty('cookie')
      expect(options.headers).not.toHaveProperty('x-seller-id')
    }
    expect(JSON.stringify(state)).not.toMatch(/pay_col_test|payment_sessions|secret|synthetic-private-key|cart_test/)
  })
  it('rejects foreign or cross-seller shipping options before a shipping write', async () => {
    const f = fixture()
    await operateCheckout(config, f.transport, f.session, { action: 'contact', contact })
    f.transport.mockClear()
    await expect(operateCheckout(config, f.transport, f.session, { action: 'shipping', selections: [{ sellerId: 'sel_1', optionId: 'so_2' }, { sellerId: 'sel_2', optionId: 'so_1' }] })).rejects.toThrow('INVALID_SHIPPING_SELECTION')
    expect(f.transport.mock.calls.every(([, o]) => o.method === 'GET')).toBe(true)
  })
  it('rejects stale review and invalidates prepared payment when cart totals change', async () => {
    const f = fixture()
    const state = await f.prepare()
    await expect(operateCheckout(config, f.transport, f.session, { action: 'complete', revision: 'a'.repeat(64) })).rejects.toThrow('CHECKOUT_CHANGED')
    f.cart.total = 80
    expect((await readCheckout(config, f.transport, f.session)).paymentReady).toBe(false)
    expect((await readCheckout(config, f.transport, f.session)).revision).not.toBe(state.revision)
  })
  it('serializes duplicate completion and returns one validated order group with real order totals', async () => {
    const f = fixture()
    const state = await f.prepare()
    const command = { action: 'complete' as const, revision: state.revision }
    const responses = await Promise.all([serialized(f.session, () => operateCheckout(config, f.transport, f.session, command)), serialized(f.session, () => operateCheckout(config, f.transport, f.session, command))])
    expect(f.transport.mock.calls.filter(([url]) => url.includes('/complete'))).toHaveLength(1)
    expect(responses[0]?.confirmation?.orders.map(o => o.total)).toEqual([33.9, 43.9])
    expect(responses[1]?.confirmation?.reference).toBe('og_test')
    expect(JSON.stringify(responses)).not.toMatch(/private@example|cart_test|pay_col_test/)
  })
  it('treats HTTP 200 cart/payment-error as failure, without creating a confirmation', async () => {
    const f = fixture()
    const state = await f.prepare()
    f.setCompletion('payment')
    await expect(operateCheckout(config, f.transport, f.session, { action: 'complete', revision: state.revision })).rejects.toThrow('TEST_PAYMENT_FAILED')
    expect(f.session.checkoutPhase).toBe('payment_error')
    expect(f.session.orderGroup).toBeUndefined()
    expect((await readCheckout(config, f.transport, f.session)).paymentReady).toBe(false)
  })
  it('locks uncertain outcomes and never repeats completion after a network failure', async () => {
    const f = fixture()
    const state = await f.prepare()
    f.setCompletion('network')
    await expect(operateCheckout(config, f.transport, f.session, { action: 'complete', revision: state.revision })).rejects.toThrow('MARKETPLACE_UNAVAILABLE')
    await expect(operateCheckout(config, f.transport, f.session, { action: 'complete', revision: state.revision })).rejects.toThrow('CHECKOUT_OUTCOME_UNKNOWN')
    expect((await readCheckout(config, f.transport, f.session)).phase).toBe('uncertain')
    expect(f.transport.mock.calls.filter(([url]) => url.includes('/complete'))).toHaveLength(1)
  })
  it('rejects wrong group ownership, seller identities and group totals', async () => {
    for (const patch of [{ cart_id: 'cart_foreign' }, { total: 1 }, { seller_count: 1 }]) {
      const f = fixture()
      const state = await f.prepare()
      expect(() => mapCompletedGroup({ type: 'order_group', order_group: { ...f.group, ...patch } }, f.session, state)).toThrow('INVALID_CHECKOUT')
      expect(f.session.orderGroup).toBeUndefined()
    }
  })
  it('hashes review changes deterministically', async () => {
    expect(await checkoutRevision({ total: 10 })).toBe(await checkoutRevision({ total: 10 }))
    expect(await checkoutRevision({ total: 10 })).not.toBe(await checkoutRevision({ total: 11 }))
  })
})
