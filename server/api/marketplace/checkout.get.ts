import { getCookie } from 'h3'
import { cartCookie, findCartSession, serialized } from '../../utils/marketplace-cart'
import { operateCheckout } from '../../utils/marketplace-checkout'
import { marketplaceHandler } from '../../utils/marketplace-handler'

export default defineEventHandler(event => marketplaceHandler(event, () => {
  const session = findCartSession(getCookie(event, cartCookie))
  const operation = () => operateCheckout(useRuntimeConfig(event), (url, options) => $fetch(url, { ...options, retry: 0 }), session)
  return session ? serialized(session, operation) : operation()
}))
