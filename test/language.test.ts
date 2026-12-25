import { expect, test } from "bun:test"
import { ALL } from "../src/pages/language/[locale]"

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
