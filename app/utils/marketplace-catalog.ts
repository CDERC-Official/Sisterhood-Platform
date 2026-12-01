import type { LocaleString, Product } from '../../shared/types/index'
import type { MarketplaceCatalog, MarketplaceOffer } from '../../shared/types/marketplace'

export type CatalogCard = {
  id: string
  productId: string
  title: LocaleString
  description: LocaleString
  imageUrls: string[]
  categories: { id: string, name: string }[]
  makerId: string
  makerName: string
  place: string
  price: { amount: number, currency: string } | null
  availability: MarketplaceOffer['inStock']
  availableQuantity: number | null
}

type Maker = { user: { id: string, displayName: string }, profile: { place: string } }

export function filterCatalogCards(cards: CatalogCard[], filters: { search: string, category: string, sellerId: string, country: string, locale: string }) {
  const query = filters.search.trim().toLocaleLowerCase(filters.locale)
  return cards.filter((card) => {
    const country = (card.place.split(',').at(-1) ?? '').trim()
    if (filters.category !== 'all' && !card.categories.some(category => category.id === filters.category)) return false
    if (filters.sellerId !== 'all' && card.makerId !== filters.sellerId) return false
    if (filters.country !== 'all' && country !== filters.country) return false
    const title = card.title[filters.locale === 'de' ? 'de' : 'en']
    return !query || title.toLocaleLowerCase(filters.locale).includes(query) || card.makerName.toLocaleLowerCase(filters.locale).includes(query)
  })
}

export function catalogCards(catalog: MarketplaceCatalog | null | undefined, failed: boolean, products: Product[], makers: Maker[]): CatalogCard[] {
  // An unknown source/error must never silently become a successful mock catalogue.
  if (failed || !catalog) return []
  if (catalog.source === 'mock') {
    return products.map((product) => {
      const maker = makers.find(m => m.user.id === product.makerId)
      return {
        ...product, productId: product.id, categories: [{ id: product.category, name: product.category }],
        makerName: maker?.user.displayName ?? '', place: maker?.profile.place ?? '',
        price: product.price ?? null, availability: null, availableQuantity: null
      }
    })
  }
  if (catalog.source !== 'mercur') return []
  return catalog.products.flatMap(product => (product.offers.length ? product.offers : [null]).map(offer => ({
    id: offer?.id ?? product.id, productId: product.id, title: product.title, description: product.description,
    imageUrls: product.imageUrls, categories: product.categories,
    makerId: offer?.seller.id ?? '', makerName: offer?.seller.name ?? '', place: '',
    price: offer?.price ?? null, availability: offer?.inStock ?? null, availableQuantity: offer?.availableQuantity ?? null
  })))
}
