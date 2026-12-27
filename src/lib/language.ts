export type SupportedLocale = "en" | "es"
export const localeCookieName = "itsfree_locale"
export const localeCookieMaxAge = 60 * 60 * 24 * 365

export function languageDestination(locale: SupportedLocale, url: URL) {
  const fallback = new URL(locale === "es" ? "/es" : "/", url)
  const requestedPath = url.searchParams.get("redirect")
  if (!requestedPath?.startsWith("/")) return fallback

  const destination = URL.parse(requestedPath, url.origin)
  if (!destination || destination.origin !== url.origin || destination.username || destination.password) return fallback
  const spanish = destination.pathname === "/es" || destination.pathname.startsWith("/es/")
  if (spanish !== (locale === "es") || destination.pathname.startsWith("/language/")) return fallback
  return destination
}

export function switchLanguage(locale: string | undefined, request: Request, url: URL) {
  if (locale !== "en" && locale !== "es") return new Response(null, { status: 404 })
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } })
  }

  return new Response(null, {
    status: 302,
    headers: {
      "Cache-Control": "private, no-store",
      Location: languageDestination(locale, url).href,
      "Set-Cookie":
        localeCookieName +
        "=" +
        locale +
        "; Max-Age=" +
        localeCookieMaxAge +
        "; Path=/; Secure; HttpOnly; SameSite=Lax",
      "X-Robots-Tag": "noindex",
    },
  })
}
