import type { Locale, Resource } from "../data/resources"

export function pageUrls(site: URL, path: string) {
  const base = path.replace(/^\/es(?=\/|$)/, "").replace(/\/+$/, "")
  return { en: site.origin + base, es: site.origin + "/es" + base }
}

// Keep text contributed to the catalog inside the JSON script, even if it includes HTML.
export function serializeSchema(data: unknown) {
  return JSON.stringify(data).replaceAll("<", "\\u003c")
}

export function cleanFreeTier(text: string) {
  return text.replace(/^(?:Free(?: forever)?|Gratis(?: para siempre)?):\s*/i, "")
}

export function toolMetadata(resource: Resource, locale: Locale) {
  const { name, freeTier, accessRequirement } = resource
  const trial = accessRequirement === "trial-only"
  const es = locale === "es"
  const title = trial
    ? es
      ? `Prueba gratuita y precios de ${name}`
      : `${name} free trial and pricing`
    : es
      ? `Plan gratuito de ${name}, límites y precios`
      : `${name} free tier, limits and pricing`

  const prefix = es
    ? trial
      ? `Prueba de ${name}`
      : `Plan gratis de ${name}`
    : trial
      ? `${name} trial`
      : `${name} free tier`
  const allowance = cleanFreeTier(freeTier[locale])
  const summary = `${prefix} — ${allowance}`
  const more = es ? "Compara requisitos y alternativas." : "Compare requirements and alternatives."
  // Keep the full quota, including restrictions, on the page. Avoid cutting numbers in snippets.
  const fallback = es
    ? `Consulta los límites de ${name}, los requisitos de acceso y los precios oficiales. Compara su plan gratuito con otras herramientas.`
    : `Check ${name} limits, access requirements and official pricing. Compare its free plan with other tools.`
  const short = `${prefix} — ${resource.description[locale]}`
  const description =
    summary.length + more.length < 155
      ? `${summary} ${more}`
      : summary.length <= 165 || trial
        ? summary
        : short.length <= 165
          ? short
          : fallback
  return { title: title.length > 49 ? title : `${title} | it's free*`, description }
}
