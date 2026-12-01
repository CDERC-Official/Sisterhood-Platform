import { getCookie, readBody } from 'h3'
import { cartCookie, findCartSession, serialized } from '../../utils/marketplace-cart'
import { operateCheckout, parseCheckoutCommand } from '../../utils/marketplace-checkout'
import { marketplaceHandler } from '../../utils/marketplace-handler'
import { assertMarketplaceMutation } from '../../utils/marketplace-mutation'
import { CatalogError } from '../../utils/marketplace-mapper'

export default defineEventHandler(event => marketplaceHandler(event, async () => {
  assertMarketplaceMutation(event)
  const command = parseCheckoutCommand(await readBody(event))
  const session = findCartSession(getCookie(event, cartCookie))
  if (!session) throw new CatalogError('CART_SESSION_REQUIRED', 409)
  return serialized(session, () => operateCheckout(useRuntimeConfig(event), (url, options) => $fetch(url, { ...options, retry: 0 }), session, command))
}))
