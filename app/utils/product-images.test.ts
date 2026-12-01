import { describe, expect, it } from 'vitest'
import { nextProductImage, productImageUrls } from '../../shared/utils/product-images'

describe('catalogue image candidates', () => {
  it('keeps thumbnail priority and removes duplicate gallery images', () => {
    expect(productImageUrls(['https://example.test/main.jpg', 'https://example.test/main.jpg', 'https://example.test/second.webp']))
      .toEqual(['https://example.test/main.jpg', 'https://example.test/second.webp'])
  })

  it.each([undefined, null, '', ' ', '/relative.jpg', '//example.test/image.jpg', 'not a URL', 'javascript:alert(1)', 'data:image/png;base64,abc', 'file:///private.jpg', 'https://user:secret@example.test/a.jpg', 'https://example.test/\nimage.jpg'])('discards an unsafe or missing candidate: %s', (candidate) => {
    expect(productImageUrls([candidate])).toEqual([])
  })

  it('supports existing local HTTP media and HTTPS gallery URLs', () => {
    expect(productImageUrls(['http://localhost:9000/static/cup.jpg', 'https://example.test/cup.webp']))
      .toHaveLength(2)
  })

  it('moves past browser load failures and stops at the placeholder', () => {
    const urls = productImageUrls(['https://example.test/thumbnail.jpg', 'https://example.test/gallery.jpg'])
    const failed = new Set<string>()
    expect(nextProductImage(urls, failed)).toBe(urls[0])
    failed.add(urls[0]!)
    expect(nextProductImage(urls, failed)).toBe(urls[1])
    failed.add(urls[1]!)
    expect(nextProductImage(urls, failed)).toBeUndefined()
    // Repeated error events cannot restart the exhausted sequence.
    failed.add(urls[1]!)
    expect(nextProductImage(urls, failed)).toBeUndefined()
  })

  it('selects the placeholder without attempting a request for an empty list', () => {
    expect(nextProductImage([], new Set())).toBeUndefined()
  })

  it('does not change the original mock or upstream URL list', () => {
    const urls = Object.freeze(['https://example.test/a.jpg', 'https://example.test/a.jpg'])
    expect(productImageUrls(urls)).toEqual(['https://example.test/a.jpg'])
    expect(urls).toHaveLength(2)
  })
})
