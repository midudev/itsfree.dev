# itsfree.dev

[itsfree.dev](https://itsfree.dev) is a curated, bilingual directory of genuinely useful free tools for developers, makers, and small teams.

It focuses on products with a practical free tier—not just a short trial—and makes their limits, access requirements, and current pricing pages easy to find.

## What is included

- Free developer tools across hosting, databases, AI, authentication, observability, CI/CD, APIs, design, security, and more.
- English and Spanish copy throughout the interface.
- Direct links to each product's current pricing page.
- Clear free-tier summaries and card or sign-up requirements.
- Search and category filters.
- Static resource pages with structured data, canonical metadata, and sitemap support.

## Tech stack

- [Astro](https://astro.build/) for the static site.
- TypeScript for the catalog and supporting data.
- Plain CSS for the design system and responsive layout.
- [Tabler Icons](https://tabler.io/icons) for category icons.

## Run locally

Requirements: Node.js 24 or newer and [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

The development server is available at `http://localhost:4321` by default.

## Available commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the Astro development server. |
| `bun run check` | Run Astro and TypeScript diagnostics. |
| `bun test` | Check catalog metadata, local icons, the sitemap and language routing. |
| `bun run build` | Validate and generate the production site in `.cloudflare/output/`. |
| `bun run preview` | Preview the generated production build. |
| `bun run preview:cloudflare` | Build and preview the site in the Workers runtime. |
| `bun run deploy` | Build and deploy the Worker and static assets with `cf`. |

## Project structure

```text
src/
├── components/          Reusable interface components
├── data/                Resources, pricing links, and free-tier details
├── layouts/             Shared page metadata and document layout
├── pages/               Home, sitemap, and resource pages
└── styles/              Global and resource-detail styles
public/
├── favicons/            Local resource icons
├── fonts/               Self-hosted fonts
└── robots.txt           Search crawler rules
```

The catalog lives primarily in [`src/data/resources.ts`](src/data/resources.ts), while free-tier limits and access requirements live in [`src/data/free-tiers.ts`](src/data/free-tiers.ts).

Production builds generate a 1200 × 630 social image for each language and page in [`src/build/social.ts`](src/build/social.ts). Run `bun run build` and `bun run preview` to inspect them under `/og/`. The development server uses the generic previews.

## Deploy to Cloudflare Workers

Astro builds the site with the Cloudflare adapter. The Worker in `src/worker.ts` handles language redirects and serves the static pages. Workers Builds follows `main`, runs `bun run build` and deploys with `bunx cf deploy --prebuilt`. Custom domains and routing are configured in [`cloudflare.config.ts`](cloudflare.config.ts).

To preview the production build locally:

```bash
bun run preview:cloudflare
```

To deploy from an authenticated local environment:

```bash
bunx cf auth login
bun run deploy
```

## Contributing

Corrections and genuinely useful additions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

When proposing a resource, include evidence of its current free tier and link directly to its official pricing or limits page.

## Acknowledgements

The NVIDIA, Penpot and tldraw marks come from [Simple Icons](https://github.com/simple-icons/simple-icons).

Category icon paths come from [Tabler Icons](https://tabler.io/icons), available under the MIT license.

## License

No license has been granted for this repository yet. Please open an issue before reusing substantial parts of the project.
