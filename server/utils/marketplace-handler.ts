import { setHeader, setResponseStatus, type H3Event } from 'h3'
import { CatalogError } from './marketplace-mapper'

export async function marketplaceHandler<T>(event: H3Event, operation: () => Promise<T>) {
  setHeader(event, 'Cache-Control', 'no-store')
  try {
    return await operation()
  } catch (error) {
    const failure = error instanceof CatalogError ? error : new CatalogError('MARKETPLACE_UNAVAILABLE')
    setResponseStatus(event, failure.statusCode)
    return { statusCode: failure.statusCode, statusMessage: failure.code, data: { code: failure.code } }
  }
}
