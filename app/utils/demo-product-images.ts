/** Presentation-only, reversible illustration. Never changes the commerce DTO or mock store. */
const illustrations: Readonly<Record<string, { url: string, source: string }>> = Object.freeze({
  prod_01M8575V4MZJ5CM81FFQQVT1FA: {
    url: '/images/demo-products/ceramics-sand.jpg',
    source: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa'
  }
})

export function demoProductImage(productId?: string) {
  return productId && Object.hasOwn(illustrations, productId) ? illustrations[productId] : undefined
}
