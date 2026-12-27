import { expect, test } from "bun:test"
import { categories, getResourceFaviconUrl, resources } from "../src/data/resources"
import { categoryGuides } from "../src/data/resource-details"
import { pageUrls, serializeSchema, toolMetadata } from "../src/lib/seo"
import { GET } from "../src/pages/sitemap.xml"

const site = new URL("https://itsfree.dev")

test("the sitemap contains each canonical URL once and reciprocal language links", async () => {
  const response = await GET({ site } as Parameters<typeof GET>[0])
  const entries = (await response.text()).match(/<url>[\s\S]*?<\/url>/g) ?? []
  const paths = ["", ...categories.map((c) => "/categories/" + c.id), ...resources.map((r) => "/tools/" + r.slug)]
  const expected = new Set(paths.flatMap((path) => [site.origin + path, site.origin + "/es" + path]))
  expect(expected.size).toBe(paths.length * 2)
  for (const entry of entries) {
    const loc = entry.match(/<loc>(.*?)<\/loc>/)![1]
    expect(expected.delete(loc)).toBe(true)
    const en = loc.replace("itsfree.dev/es", "itsfree.dev")
    const es = en.replace("itsfree.dev", "itsfree.dev/es")
    expect(entry).toContain(`hreflang="en" href="${en}"`)
    expect(entry).toContain(`hreflang="es" href="${es}"`)
    expect(entry).toContain(`hreflang="x-default" href="${en}"`)
  }
  expect(expected.size).toBe(0)
})

test("both translations resolve to the same canonical pair without trailing slashes", () => {
  expect(pageUrls(site, "/es/")).toEqual({ en: site.origin, es: site.origin + "/es" })
  expect(pageUrls(site, "/es/tools/penpot/")).toEqual(pageUrls(site, "/tools/penpot"))
  expect(pageUrls(site, "/esbuild").en).toBe(site.origin + "/esbuild")
})

test("catalog metadata is unique, localized and distinguishes trials from free plans", () => {
  const titles = new Set<string>()
  const descriptions = new Set<string>()
  for (const locale of ["en", "es"] as const) {
    for (const { id } of categories) {
      expect(id).toMatch(/^[a-z0-9-]+$/)
      expect(categoryGuides[id].title[locale]).toBeTruthy()
      expect(categoryGuides[id].overview[locale]).toBeTruthy()
    }
    for (const resource of resources) {
      const { title, description } = toolMetadata(resource, locale)
      expect(title).toContain(resource.name)
      expect(description).toContain(resource.name)
      expect(titles.has(title)).toBe(false)
      expect(descriptions.has(description)).toBe(false)
      titles.add(title)
      descriptions.add(description)
      if (resource.accessRequirement === "trial-only") {
        expect(title).toContain(locale === "es" ? "Prueba" : "trial")
      }
    }
  }
})

test("all tools have local icons", async () => {
  for (const resource of resources) {
    const icon = getResourceFaviconUrl(resource)
    expect(icon).toStartWith("/favicons/")
    expect(await Bun.file("public" + icon).exists(), icon).toBe(true)
  }
})

test("JSON-LD keeps HTML in catalog text from closing the script", () => {
  const data = { name: "</script><script>Hi</script>", tags: ["A&B"] }
  const json = serializeSchema(data)
  expect(json).not.toContain("<")
  expect(JSON.parse(json)).toEqual(data)
})
