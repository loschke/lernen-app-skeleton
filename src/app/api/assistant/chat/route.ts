import { streamText, convertToModelMessages, gateway, type UIMessage } from "ai"
import { anthropic } from "@ai-sdk/anthropic"

import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { assistantConfig } from "@/config/assistants"
import { loadAssistantPrompt } from "@/lib/assistant/load-prompt"

export const maxDuration = 60

const MAX_MESSAGE_LENGTH = 2000
const MAX_MESSAGES = 50
const MAX_BODY_SIZE = 8 * 1024 * 1024 // ~8MB fuer mehrere Dateien mit Overhead
const SLUG_PATTERN = /^[a-z0-9-]+$/
const ALLOWED_MIME_TYPES = new Set(
  assistantConfig.upload.accept.split(",").map((t) => t.trim())
)

export async function POST(req: Request) {
  if (!features.assistant.enabled) {
    return new Response("Assistant is disabled", { status: 404 })
  }

  const user = await getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  // Body-Size Check via Content-Length Header
  const contentLength = req.headers.get("content-length")
  if (contentLength && parseInt(contentLength, 10) > MAX_BODY_SIZE) {
    return new Response("Request too large", { status: 413 })
  }

  let rawBody: string
  try {
    rawBody = await req.text()
  } catch {
    return new Response("Invalid request body", { status: 400 })
  }

  // Fallback: Check parsed body size
  if (rawBody.length > MAX_BODY_SIZE) {
    return new Response("Request too large", { status: 413 })
  }

  let body: unknown
  try {
    body = JSON.parse(rawBody)
  } catch {
    return new Response("Invalid JSON", { status: 400 })
  }

  const { messages, expertSlug, thinking } = body as {
    messages?: UIMessage[]
    expertSlug?: string
    thinking?: boolean
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response("Messages required", { status: 400 })
  }

  if (messages.length > MAX_MESSAGES) {
    return new Response("Too many messages", { status: 400 })
  }

  const slug = expertSlug ?? "general"
  if (!SLUG_PATTERN.test(slug)) {
    return new Response("Invalid expert slug", { status: 400 })
  }

  // Input-Validierung: letzte User-Nachricht pruefen
  const lastMessage = messages[messages.length - 1]
  if (lastMessage?.role === "user") {
    const textParts =
      lastMessage.parts
        ?.filter(
          (part): part is Extract<typeof part, { type: "text" }> =>
            part.type === "text"
        )
        .map((part) => part.text)
        .join("") ?? ""
    if (textParts.length > MAX_MESSAGE_LENGTH) {
      return new Response("Message too long", { status: 400 })
    }

    // File-Part Validierung: nur erlaubte MIME-Types
    const fileParts = lastMessage.parts?.filter(
      (part): part is Extract<typeof part, { type: "file" }> =>
        part.type === "file"
    )
    if (fileParts) {
      for (const filePart of fileParts) {
        if (filePart.mediaType && !ALLOWED_MIME_TYPES.has(filePart.mediaType)) {
          return new Response(
            `File type not allowed: ${filePart.mediaType}`,
            { status: 400 }
          )
        }
      }
    }
  }

  let systemPrompt: string
  try {
    systemPrompt = await loadAssistantPrompt(slug)
  } catch {
    return new Response("Expert not found", { status: 404 })
  }

  const result = streamText({
    model: gateway(assistantConfig.model),
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    maxOutputTokens: thinking
      ? assistantConfig.thinkingMaxTokens
      : assistantConfig.maxTokens,
    temperature: thinking ? 1 : assistantConfig.temperature,
    tools: {
      web_search: anthropic.tools.webSearch_20250305({
        maxUses: 5,
      }),
      web_fetch: anthropic.tools.webFetch_20250910({
        maxUses: 3,
      }),
    },
    providerOptions: thinking
      ? {
          anthropic: {
            thinking: {
              type: "enabled",
              budgetTokens: assistantConfig.thinkingBudget,
            },
          },
        }
      : undefined,
  })

  return result.toUIMessageStreamResponse({
    sendReasoning: thinking ?? false,
  })
}
