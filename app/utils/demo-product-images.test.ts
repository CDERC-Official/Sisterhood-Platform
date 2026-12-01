import { describe, expect, it } from 'vitest'
import { demoProductImage } from './demo-product-images'

describe('isolated presentation illustrations', () => {
  it('only assigns the reviewed ceramic illustration to the exact live product identity', () => {
    expect(demoProductImage('prod_01M8575V4MZJ5CM81FFQQVT1FA')?.url).toBe('/images/demo-products/ceramics-sand.jpg')
    for (const id of [undefined, 'prd_wanjiru_tea_cups', 'amara-keramikbecher-sand', 'Keramikbecher Sand', '__proto__', 'prod_01M8575WV4HXJWFGVN6XEA8HG4']) {
      expect(demoProductImage(id)).toBeUndefined()
    }
  })
})
