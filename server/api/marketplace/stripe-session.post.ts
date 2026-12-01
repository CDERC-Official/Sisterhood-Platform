import { getCookie, readBody, setHeader } from 'h3'
import { cartCookie, findCartSession, serialized } from '../../utils/marketplace-cart'
import { loadStripeSandboxSession } from '../../utils/marketplace-checkout'
import { marketplaceHandler } from '../../utils/marketplace-handler'
import { assertMarketplaceMutation } from '../../utils/marketplace-mutation'
import { CatalogError } from '../../utils/marketplace-mapper'

export default defineEventHandler(event => marketplaceHandler(event, async () => {
  assertMarketplaceMutation(event)
  setHeader(event, 'Referrer-Policy', 'no-referrer')
  const body: unknown = await readBody(event)
  if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length !== 1
    || !('revision' in body) || typeof body.revision !== 'string' || !/^[a-f0-9]{64}$/.test(body.revision)) throw new CatalogError('INVALID_CHECKOUT_COMMAND', 400)
  const session = findCartSession(getCookie(event, cartCookie))
  if (!session) throw new CatalogError('CART_SESSION_REQUIRED', 409)
  return serialized(session, () => loadStripeSandboxSession(useRuntimeConfig(event), (url, options) => $fetch(url, { ...options, retry: 0 }), session, body.revision as string))
}))
