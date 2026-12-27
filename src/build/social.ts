import { mkdir, readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { create, type Font } from "fontkitten"
import sharp from "sharp"
import type { AstroIntegration } from "astro"
import { categories, resources } from "../data/resources"
import { categoryGuides } from "../data/resource-details"
import { accessLabels } from "../data/free-tiers"

const lime = "#caff3d"
const white = "#f2f4ef"

// Convert the local font to paths so rendering doesn't depend on fonts installed in CI.
function line(font: Font, text: string, x: number, y: number, size: number, width: number, color: string) {
  let advance = 0
  const paths = Array.from(text, (char) => {
    const glyph = font.glyphForCodePoint(char.codePointAt(0)!)
    const path = `<path transform="translate(${advance} 0)" d="${glyph.path.toSVG()}"/>`
    advance += glyph.advanceWidth - 35
    return path
  })
  const scale = Math.min(size / font.unitsPerEm, width / advance)
  return `<g transform="translate(${x} ${y}) scale(${scale} ${-scale})" fill="${color}">${paths.join("")}</g>`
}

function* cards() {
  for (const locale of ["en", "es"] as const) {
    const es = locale === "es"
    const prefix = es ? "es/" : ""
    const count = (n: number) => (es ? `${n} herramientas` : `${n} tools`)
    yield {
      path: prefix + "home",
      heading: es ? "Construye más." : "Build more.",
      accent: es ? "Gasta menos." : "Spend less.",
      label: es ? "Herramientas gratis para desarrolladores" : "Free developer tools",
      footer: count(resources.length),
    }

    for (const { id, name } of categories) {
      const tools = resources.filter((resource) => resource.category === id)
      const title = categoryGuides[id].title[locale]
      const split = title.lastIndexOf(" ", Math.ceil(title.length / 2) + 2)
      yield {
        path: prefix + "categories/" + id,
        heading: title.slice(0, split),
        accent: title.slice(split + 1),
        label: es ? "Comparativa de planes gratuitos" : "Free plan comparison",
        footer: count(tools.length),
      }

      for (const tool of tools) {
        const trial = tool.accessRequirement === "trial-only"
        yield {
          path: prefix + "tools/" + tool.slug,
          heading: tool.name,
          accent: trial ? (es ? "Prueba gratuita" : "Free trial") : es ? "Plan gratuito" : "Free tier",
          label: name[locale],
          footer: accessLabels[tool.accessRequirement][locale],
        }
      }
    }
  }
}

export default function socialImages(): AstroIntegration {
  return {
    name: "itsfree-social-images",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const font = create(await readFile("public/fonts/geist-pixel/GeistPixel-Square.latin.woff2"))
        if (!("glyphForCodePoint" in font)) throw new Error("Expected a single display font")
        const logo = (await readFile("public/favicon.svg", "utf8")).replace(
          "<svg ",
          '<svg x="68" y="58" width="56" height="56" ',
        )
        for (const folder of ["tools", "categories", "es/tools", "es/categories"]) {
          await mkdir(new URL(`og/${folder}/`, dir), { recursive: true })
        }

        const queue = [...cards()]
        logger.info(`Generating ${queue.length} social previews`)
        const render = async () => {
          for (let card; (card = queue.pop());) {
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
              <defs>
                <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M60 0H0V60" fill="none" stroke="#262c24" stroke-width="1"/>
                </pattern>
              </defs>
              <rect width="1200" height="630" fill="#090b0c"/>
              <rect width="1200" height="630" fill="url(#grid)"/>
              ${logo}
              ${line(font, "it's free*", 144, 102, 46, 300, white)}
              ${line(font, "itsfree.dev", 914, 100, 40, 220, lime)}
              ${line(font, card.heading, 64, 308, 126, 1060, white)}
              ${line(font, card.accent, 64, 437, 126, 1060, lime)}
              <path d="M68 503H1132" stroke="#41473f" stroke-width="2"/>
              ${line(font, card.label, 68, 576, 38, 670, white)}
              <circle cx="783" cy="563" r="7" fill="${lime}"/>
              ${line(font, card.footer, 806, 576, 38, 328, lime)}
            </svg>`
            await sharp(Buffer.from(svg))
              .png({ compressionLevel: 4 })
              .toFile(fileURLToPath(new URL(`og/${card.path}.png`, dir)))
          }
        }
        await Promise.all([render(), render(), render(), render()])
      },
    },
  }
}
