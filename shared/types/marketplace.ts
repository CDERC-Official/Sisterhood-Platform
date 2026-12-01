import type { LocaleString } from './index'

export type MarketplaceMode = 'mock' | 'mercur'

export type MarketplaceOffer = {
  id: string
  variantId: string
  seller: { id: string, name: string }
  price: { amount: number, currency: string, taxInclusive: boolean | null } | null
  availableQuantity: number | null
  inStock: boolean | null
}

export type MarketplaceProduct = {
  id: string
  handle: string | null
  title: LocaleString
  description: LocaleString
  imageUrls: string[]
  categories: { id: string, name: string }[]
  variants: { id: string, title: string }[]
  offers: MarketplaceOffer[]
}

export type MarketplaceCatalog = {
  source: MarketplaceMode
  products: MarketplaceProduct[]
}

export type MarketplaceDetail = { source: MarketplaceMode, product: MarketplaceProduct | null }

export type MarketplaceCartItem = {
  id: string
  offerId: string
  productId: string
  variantId: string
  title: string
  variantTitle: string
  imageUrls: string[]
  seller: MarketplaceOffer['seller']
  quantity: number
  unitPrice: number
  subtotal: number
  total: number
}

export type MarketplaceCart = {
  currency: 'EUR'
  items: MarketplaceCartItem[]
  itemSubtotal: number
  itemTotal: number
  shippingTotal: number
  taxTotal: number
  total: number
}

export type MarketplaceCartResponse = { source: MarketplaceMode, cart: MarketplaceCart | null }

export type CheckoutAddress = {
  firstName: string
  lastName: string
  address1: string
  address2: string
  postalCode: string
  city: string
  countryCode: 'AT'
}

export type CheckoutContact = { email: string, shippingAddress: CheckoutAddress, billingAddress: CheckoutAddress }
export type CheckoutShippingGroup = {
  seller: MarketplaceOffer['seller']
  options: { id: string, name: string, amount: number }[]
  selectedId: string | null
  amount: number | null
}

export type MarketplaceOrder = {
  id: string
  reference: string
  seller: MarketplaceOffer['seller']
  status: string
  paymentStatus: string
  itemSubtotal: number
  shippingTotal: number
  taxTotal: number
  total: number
}

export type MarketplaceConfirmation = {
  reference: string
  currency: 'EUR'
  paymentMethod: 'system' | 'stripe'
  orders: MarketplaceOrder[]
  total: number
}

export type MarketplaceCheckout = {
  source: MarketplaceMode
  cart: MarketplaceCart | null
  contact: CheckoutContact | null
  shipping: CheckoutShippingGroup[]
  paymentStatus: string
  paymentReady: boolean
  revision: string
  completionAllowed: boolean
  phase: 'open' | 'payment_error' | 'uncertain' | 'completed'
  confirmation: MarketplaceConfirmation | null
  paymentMethod: 'system' | 'stripe'
  paymentMethods: ('system' | 'stripe')[]
  paymentInitialized: boolean
  paymentLocked: boolean
}

// POST-only browser capability. Never serialize this into SSR/useFetch state.
export type StripeSandboxSession = { publishableKey: string, clientSecret: string, revision: string }
