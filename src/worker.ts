import { localeCookieName, switchLanguage, type SupportedLocale } from "./lib/language"

function getCookieLocale(header: string | null): SupportedLocale | null {
  if (!header) return null

  const value = header
    .split(";")
    .map((cookie) => cookie.trim().split("="))
    .find(([name]) => name === localeCookieName)?.[1]

  return value === "en" || value === "es" ? value : null
}

function getPreferredLocale(header: string | null): SupportedLocale {
  if (!header) return "en"

  const candidates = header
    .split(",")
    .map((entry, index) => {
      const [range, ...parameters] = entry.trim().toLowerCase().split(";")
      const qualityParameter = parameters.find((parameter) => parameter.trim().startsWith("q="))
      const quality = qualityParameter ? Number.parseFloat(qualityParameter.split("=")[1]) : 1
      const locale = range.split("-")[0]

      return {
        locale: locale === "es" || locale === "en" ? locale : null,
        quality: Number.isFinite(quality) ? quality : 0,
        index,
      }
    })
    .filter(
      (candidate): candidate is { locale: SupportedLocale; quality: number; index: number } =>
        candidate.locale !== null && candidate.quality > 0,
    )
    .sort((first, second) => second.quality - first.quality || first.index - second.index)

  return candidates[0]?.locale ?? "en"
}

function withLocaleVary(response: Response): Response {
  const headers = new Headers(response.headers)
  const vary = new Set(
    (headers.get("Vary") ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean),
  )
  vary.add("Accept-Language")
  vary.add("Cookie")
  headers.set("Vary", [...vary].join(", "))

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)
    // Only the dev server renders Astro routes. Production serves prerendered HTML.
    const serve = async (input: Request) => {
      if (import.meta.env.MODE === "development") {
        const { default: astro } = await import("@astrojs/cloudflare/entrypoints/server")
        return astro.fetch(input, env, ctx)
      }
      return env.ASSETS.fetch(input)
    }

    if (url.pathname.startsWith("/language/")) {
      if (import.meta.env.MODE === "development") return serve(request)
      const locale = /^\/language\/(en|es)\/?$/.exec(url.pathname)?.[1]
      return switchLanguage(locale, request, url)
    }

    if ((request.method === "GET" || request.method === "HEAD") && url.pathname === "/") {
      const locale =
        getCookieLocale(request.headers.get("Cookie")) ?? getPreferredLocale(request.headers.get("Accept-Language"))

      if (locale === "es") {
        const destination = new URL("/es", url)
        destination.search = url.search

        return new Response(null, {
          status: 302,
          headers: {
            "Cache-Control": "private, no-store",
            Location: destination.toString(),
            Vary: "Accept-Language, Cookie",
          },
        })
      }

      return withLocaleVary(await serve(request))
    }

    const response = await serve(request)

    if (url.pathname.startsWith("/es/") && response.status === 404) {
      const fallbackUrl = new URL("/es/404.html", url)
      const fallbackRequest = new Request(fallbackUrl, request)
      const fallback = await serve(fallbackRequest)

      return new Response(request.method === "HEAD" ? null : fallback.body, {
        status: 404,
        headers: fallback.headers,
      })
    }

    return response
  },
}
