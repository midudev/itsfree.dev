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
