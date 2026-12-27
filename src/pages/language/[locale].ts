import type { APIRoute } from "astro"
import { switchLanguage } from "../../lib/language"

export const prerender = false

export const ALL: APIRoute = ({ params, request, url }) => switchLanguage(params.locale, request, url)
