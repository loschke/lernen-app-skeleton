import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { webSearch } from "@/lib/web"

const MAX_QUERY_LENGTH = 500
const MAX_LIMIT = 20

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

  const { query, limit, location } = body as {
    query?: string
    limit?: number
    location?: string
  }

  if (!query || typeof query !== "string" || query.trim().length === 0) {
    return new Response("Query required", { status: 400 })
  }

  if (query.length > MAX_QUERY_LENGTH) {
    return new Response("Query too long", { status: 400 })
  }

  const safeLimit = Math.min(Math.max(1, limit ?? 10), MAX_LIMIT)

  try {
    const result = await webSearch({
      query: query.trim(),
      limit: safeLimit,
      location,
    })
    return Response.json(result)
  } catch (error) {
    console.error("Web search error:", error)
    return new Response("Suche fehlgeschlagen", { status: 500 })
  }
}
