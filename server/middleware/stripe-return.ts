export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  if (!/^\/(?:de\/)?payment-return$/.test(url.pathname)) return
  setHeader(event, 'Cache-Control', 'no-store')
  setHeader(event, 'Referrer-Policy', 'no-referrer')
  // Stripe can append a client secret. Strip ALL query data before Nuxt SSR.
  // The return page recovers state only via the HttpOnly same-origin session.
  if (url.search) return sendRedirect(event, url.pathname, 302)
})
