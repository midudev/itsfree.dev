import { expect, test } from "bun:test"
import { ALL } from "../src/pages/language/[locale]"
import worker from "../src/worker"

async function switchTo(locale: string, redirect: string, method = "GET") {
  const url = new URL("/language/" + locale, "https://itsfree.dev")
  url.searchParams.set("redirect", redirect)
  const request = new Request(url, { method })
  return ALL({ params: { locale }, request, url } as Parameters<typeof ALL>[0])
}

test("language switches keep the selected page and use a private cookie", async () => {
  const response = await switchTo("es", "/es/tools/example?from=home#details")
  expect(response.status).toBe(302)
  expect(response.headers.get("location")).toBe("https://itsfree.dev/es/tools/example?from=home#details")
  expect(response.headers.get("cache-control")).toContain("no-store")
  expect(response.headers.get("set-cookie")).toContain("itsfree_locale=es;")
  expect(response.headers.get("set-cookie")).toContain("HttpOnly")
})

test("unsupported language or method does not set a cookie", async () => {
  expect((await switchTo("de", "/")).status).toBe(404)
  expect((await switchTo("en", "/", "POST")).status).toBe(405)
})

test("stay on this site and in the requested language", async () => {
  for (const path of ["/tools/example", "https://example.org", "//example.org/es", "/language/en"]) {
    expect((await switchTo("es", path)).headers.get("location")).toBe("https://itsfree.dev/es")
  }
  expect((await switchTo("en", "/es")).headers.get("location")).toBe("https://itsfree.dev/")
})

function requestPage(path: string, init?: RequestInit) {
  const request = new Request("https://itsfree.dev" + path, init)
  const assets = {
    async fetch(input: Request) {
      const pathname = new URL(input.url).pathname
      return new Response(input.method === "HEAD" ? null : pathname, {
        status: pathname === "/es/missing" ? 404 : 200,
        headers: { Vary: "Accept-Encoding" },
      })
    },
  }
  return worker.fetch(request, { ASSETS: assets } as Env, {} as ExecutionContext)
}

test("the Worker respects browser language, query parameters and explicit preferences", async () => {
  const headers = { "Accept-Language": "es-MX, en;q=0.3" }
  const redirect = await requestPage("/?from=blog", { headers })
  expect(redirect.status).toBe(302)
  expect(redirect.headers.get("location")).toBe("https://itsfree.dev/es?from=blog")
  expect(redirect.headers.get("cache-control")).toContain("no-store")
  const home = await requestPage("/", { headers: { ...headers, Cookie: "itsfree_locale=en" } })
  expect(home.status).toBe(200)
  expect(home.headers.get("vary")).toBe("Accept-Encoding, Accept-Language, Cookie")
  expect((await requestPage("/tools/vercel", { headers })).status).toBe(200)
})

test("the production switch matches the Astro route and rejects unknown paths", async () => {
  const response = await requestPage("/language/es?redirect=/es/categories/api")
  const dev = await switchTo("es", "/es/categories/api")
  expect(response.status).toBe(dev.status)
  expect(response.headers.get("location")).toBe(dev.headers.get("location"))
  expect(response.headers.get("set-cookie")).toBe(dev.headers.get("set-cookie"))
  expect(response.headers.get("x-robots-tag")).toBe("noindex")
  expect((await requestPage("/language/es/extra")).status).toBe(404)
  expect((await requestPage("/language/en/", { method: "POST" })).status).toBe(405)
})

test("the localized error page preserves HTTP 404 and HEAD semantics", async () => {
  const missing = await requestPage("/es/missing")
  expect(missing.status).toBe(404)
  expect(await missing.text()).toBe("/es/404.html")
  const head = await requestPage("/es/missing", { method: "HEAD" })
  expect(head.status).toBe(404)
  expect(head.body).toBeNull()
})
