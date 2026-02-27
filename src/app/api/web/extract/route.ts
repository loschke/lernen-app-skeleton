import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { webExtract } from "@/lib/web"

const URL_PATTERN = /^https?:\/\/.+/
const MAX_URLS = 10
const MAX_PROMPT_LENGTH = 2000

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

  const { urls, prompt, schema } = body as {
    urls?: string[]
    prompt?: string
    schema?: Record<string, unknown>
  }

  if (!Array.isArray(urls) || urls.length === 0) {
    return new Response("URLs array required", { status: 400 })
  }

  if (urls.length > MAX_URLS) {
    return new Response(`Maximum ${MAX_URLS} URLs`, { status: 400 })
  }

  for (const url of urls) {
    if (typeof url !== "string" || !URL_PATTERN.test(url)) {
      return new Response(`Invalid URL: ${url}`, { status: 400 })
    }
  }

  if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
    return new Response("Prompt required", { status: 400 })
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    return new Response("Prompt too long", { status: 400 })
  }

  try {
    const result = await webExtract({
      urls,
      prompt: prompt.trim(),
      schema,
    })
    return Response.json(result)
  } catch (error) {
    console.error("Web extract error:", error)
    return new Response("Extraktion fehlgeschlagen", { status: 500 })
  }
}
