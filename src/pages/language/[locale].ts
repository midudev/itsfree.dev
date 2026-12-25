import type { APIRoute } from "astro"
import { languageDestination, localeCookieMaxAge, localeCookieName } from "../../lib/language"

export const prerender = false

export const ALL: APIRoute = ({ params, request, url }) => {
  const locale = params.locale
  if (locale !== "en" && locale !== "es") return new Response(null, { status: 404 })
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } })
  }

  return new Response(null, {
    status: 302,
    headers: {
      "Cache-Control": "private, no-store",
      Location: languageDestination(locale, url).href,
      "Set-Cookie": localeCookieName + "=" + locale + "; Max-Age=" + localeCookieMaxAge + "; Path=/; Secure; HttpOnly; SameSite=Lax",
      "X-Robots-Tag": "noindex",
    },
  })
}
