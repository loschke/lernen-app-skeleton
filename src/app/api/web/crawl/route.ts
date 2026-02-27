import { NextRequest } from "next/server"

import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { webCrawlAsync, webCrawlStatus } from "@/lib/web"
import type { FormatOption } from "@/lib/web/types"

const URL_PATTERN = /^https?:\/\/.+/
const JOB_ID_PATTERN = /^[a-zA-Z0-9-]+$/
const MAX_LIMIT = 100

/**
 * POST: Start an async crawl job.
 * Returns { jobId } for status polling via GET.
 */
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

  const { url, limit, maxDepth, includePaths, excludePaths, scrapeOptions } =
    body as {
      url?: string
      limit?: number
      maxDepth?: number
      includePaths?: string[]
      excludePaths?: string[]
      scrapeOptions?: { formats?: FormatOption[] }
    }

  if (!url || typeof url !== "string" || !URL_PATTERN.test(url)) {
    return new Response("Valid URL required", { status: 400 })
  }

  const safeLimit = Math.min(Math.max(1, limit ?? 10), MAX_LIMIT)

  try {
    const result = await webCrawlAsync({
      url,
      limit: safeLimit,
      maxDepth,
      includePaths,
      excludePaths,
      scrapeOptions,
    })
    return Response.json({ jobId: result.id })
  } catch (error) {
    console.error("Web crawl error:", error)
    return new Response("Crawl fehlgeschlagen", { status: 500 })
  }
}

/**
 * GET: Check crawl job status.
 * Query param: ?jobId=xxx
 */
export async function GET(req: NextRequest) {
  if (!features.web.enabled) {
    return new Response("Web services disabled", { status: 404 })
  }

  const user = await getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  const jobId = req.nextUrl.searchParams.get("jobId")
  if (!jobId || !JOB_ID_PATTERN.test(jobId)) {
    return new Response("Valid jobId required", { status: 400 })
  }

  try {
    const result = await webCrawlStatus(jobId)
    return Response.json(result)
  } catch (error) {
    console.error("Crawl status error:", error)
    return new Response("Status-Abfrage fehlgeschlagen", { status: 500 })
  }
}
