import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { webBatchScrape } from "@/lib/web"
import type { FormatOption } from "@/lib/web/types"

const URL_PATTERN = /^https?:\/\/.+/
const MAX_URLS = 20

export async function POST(req: Request) {
  if (!features.web.enabled) {
    return new Response("Web services disabled", { status: 404 })
  }

  const user = await getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return new Response("Invalid JSON", { status: 400 })
  }

  const { urls, formats } = body as {
    urls?: string[]
    formats?: FormatOption[]
  }

  if (!Array.isArray(urls) || urls.length === 0) {
    return new Response("URLs array required", { status: 400 })
  }

  if (urls.length > MAX_URLS) {
    return new Response(`Maximum ${MAX_URLS} URLs`, { status: 400 })
  }

  // Validate all URLs
  for (const url of urls) {
    if (typeof url !== "string" || !URL_PATTERN.test(url)) {
      return new Response(`Invalid URL: ${url}`, { status: 400 })
    }
  }

  try {
    const result = await webBatchScrape({ urls, formats })
    return Response.json(result)
  } catch (error) {
    console.error("Batch scrape error:", error)
    return new Response("Batch-Scraping fehlgeschlagen", { status: 500 })
  }
}
