import type { CheckoutAddress, CheckoutContact } from '../types/marketplace'

function object(value: unknown, keys: string[]) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('INVALID_CHECKOUT_CONTACT')
  const row = value as Record<string, unknown>
  if (Object.keys(row).some(key => !keys.includes(key)) || keys.some(key => !(key in row))) throw new Error('INVALID_CHECKOUT_CONTACT')
  return row
}

function text(value: unknown, limit: number, optional = false): string {
  if (typeof value !== 'string' || [...value].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127) || value.length > limit || (!optional && !value.trim())) throw new Error('INVALID_CHECKOUT_CONTACT')
  return value.trim()
}

export function validateCheckoutAddress(value: unknown): CheckoutAddress {
  const a = object(value, ['firstName', 'lastName', 'address1', 'address2', 'postalCode', 'city', 'countryCode'])
  if (a.countryCode !== 'AT' || typeof a.postalCode !== 'string' || !/^\d{4}$/.test(a.postalCode)) throw new Error('INVALID_CHECKOUT_CONTACT')
  return {
    firstName: text(a.firstName, 100), lastName: text(a.lastName, 100), address1: text(a.address1, 200), address2: text(a.address2, 200, true),
    postalCode: a.postalCode, city: text(a.city, 100), countryCode: 'AT'
  }
}

export function validateCheckoutContact(value: unknown): CheckoutContact {
  const c = object(value, ['email', 'shippingAddress', 'billingAddress'])
  const email = text(c.email, 254).toLowerCase()
  // Local PoC: reserved, non-deliverable domain; never address real customers.
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.invalid$/i.test(email)) throw new Error('INVALID_CHECKOUT_CONTACT')
  return { email, shippingAddress: validateCheckoutAddress(c.shippingAddress), billingAddress: validateCheckoutAddress(c.billingAddress) }
}
