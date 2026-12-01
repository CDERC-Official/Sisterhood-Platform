import { getCookie, readBody, setCookie } from 'h3'
import { cartCookie, cartSession, operateCart, parseCartCommand, serialized } from '../../utils/marketplace-cart'
import { marketplaceHandler } from '../../utils/marketplace-handler'
import { CatalogError } from '../../utils/marketplace-mapper'
import { marketplaceMode } from '../../utils/mercur-client'
import { assertMarketplaceMutation } from '../../utils/marketplace-mutation'

export default defineEventHandler(event => marketplaceHandler(event, async () => {
  const url = assertMarketplaceMutation(event)
  const command = parseCartCommand(await readBody(event))
  if (marketplaceMode(useRuntimeConfig(event).marketplaceMode) === 'mock') throw new CatalogError('LIVE_CART_DISABLED', 409)
  const { token, session } = cartSession(getCookie(event, cartCookie))
  // Set before upstream writes so an uncertain response can be recovered by reloading.
  setCookie(event, cartCookie, token, { httpOnly: true, secure: url.protocol === 'https:', sameSite: 'strict', path: '/', maxAge: 86400 })
  return serialized(session, () => operateCart(useRuntimeConfig(event), (target, options) => $fetch(target, { ...options, retry: 0 }), session, command))
}))
