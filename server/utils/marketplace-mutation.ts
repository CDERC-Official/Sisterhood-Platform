import { getHeader, getRequestURL, type H3Event } from 'h3'
import { CatalogError } from './marketplace-mapper'

export function assertMarketplaceMutation(event: H3Event) {
  const url = getRequestURL(event, { xForwardedHost: false, xForwardedProto: false })
  if (getHeader(event, 'origin') !== url.origin || getHeader(event, 'sec-fetch-site') === 'cross-site'
    || getHeader(event, 'content-type')?.split(';')[0]?.trim() !== 'application/json') throw new CatalogError('CART_ORIGIN_REJECTED', 403)
  return url
}
