import { streamText, convertToModelMessages, gateway, type UIMessage } from "ai"

import { getUser } from "@/lib/auth"
import { chatConfig } from "@/config/chat"
import { features } from "@/config/features"
import { loadSystemPrompt } from "@/lib/chat/load-system-prompt"

export const maxDuration = 30

const MAX_MESSAGE_LENGTH = 2000
const MAX_MESSAGES = 50
const SLUG_PATTERN = /^[a-z0-9-]+$/

export async function POST(req: Request) {
  if (!features.chat.enabled) {
    return new Response("Chat is disabled", { status: 404 })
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

  const { messages, moduleSlug } = body as {
    messages?: UIMessage[]
    moduleSlug?: string | null
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response("Messages required", { status: 400 })
  }

  if (messages.length > MAX_MESSAGES) {
    return new Response("Too many messages", { status: 400 })
  }

  // Slug-Validierung gegen Path Traversal
  if (moduleSlug && !SLUG_PATTERN.test(moduleSlug)) {
    return new Response("Invalid module slug", { status: 400 })
  }

  // Input-Validierung: letzte User-Nachricht prüfen
  const lastMessage = messages[messages.length - 1]
  if (lastMessage?.role === "user") {
    const textParts = lastMessage.parts
      ?.filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
      .map((part) => part.text)
      .join("") ?? ""
    if (textParts.length > MAX_MESSAGE_LENGTH) {
      return new Response("Message too long", { status: 400 })
    }
  }

  const systemPrompt = await loadSystemPrompt(
    chatConfig.guidePath,
    moduleSlug
  )

  const result = streamText({
    model: gateway(chatConfig.model),
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    maxOutputTokens: chatConfig.maxTokens,
    temperature: chatConfig.temperature,
  })

  return result.toUIMessageStreamResponse()
}
