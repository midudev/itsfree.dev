import type { APIRoute } from "astro"
import { categories, resources } from "../data/resources"
import { pageUrls } from "../lib/seo"

export const GET: APIRoute = ({ site }) => {
  const paths = [
    "/",
    ...categories.map(({ id }) => `/categories/${id}`),
    ...resources.map(({ slug }) => `/tools/${slug}`),
  ]
  const urls = paths
    .map((path) => {
      const { en, es } = pageUrls(site!, path)
      return [en, es]
        .map(
          (loc) => `  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${en}" />
    <xhtml:link rel="alternate" hreflang="es" href="${es}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${en}" />
  </url>`,
        )
        .join("\n")
    })
    .join("\n")

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`,
    {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    },
  )
}
