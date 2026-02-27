import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { webScrape } from "@/lib/web"
import type { FormatOption } from "@/lib/web/types"

const URL_PATTERN = /^https?:\/\/.+/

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

  const { url, formats, onlyMainContent, waitFor } = body as {
    url?: string
    formats?: FormatOption[]
    onlyMainContent?: boolean
    waitFor?: number
  }

  if (!url || typeof url !== "string" || !URL_PATTERN.test(url)) {
    return new Response("Valid URL required", { status: 400 })
  }

  try {
    const result = await webScrape({
      url,
      formats,
      onlyMainContent,
      waitFor,
    })
    return Response.json(result)
  } catch (error) {
    console.error("Web scrape error:", error)
    return new Response("Scraping fehlgeschlagen", { status: 500 })
  }
}
