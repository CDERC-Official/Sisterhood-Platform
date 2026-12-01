/** Public image candidates only; this helper never fetches a URL. */
export function productImageUrls(values: readonly unknown[]): string[] {
  const urls: string[] = []
  for (const value of values) {
    if (typeof value !== 'string' || !value.trim()) continue
    if ([...value].some(char => char.charCodeAt(0) < 32 || char.charCodeAt(0) === 127)) continue
    try {
      const url = new URL(value)
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) continue
      if (!urls.includes(url.href)) urls.push(url.href)
    } catch { /* Invalid candidates leave the neutral placeholder available. */ }
  }
  return urls
}

/** Each failed candidate is skipped, so a finite list can never retry forever. */
export function nextProductImage(urls: readonly string[], failed: ReadonlySet<string>): string | undefined {
  return urls.find(url => !failed.has(url))
}
