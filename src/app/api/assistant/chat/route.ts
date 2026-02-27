import { streamText, convertToModelMessages, gateway, type UIMessage } from "ai"

import { getUser } from "@/lib/auth"
import { features } from "@/config/features"
import { assistantConfig } from "@/config/assistants"
import { loadAssistantPrompt } from "@/lib/assistant/load-prompt"

export const maxDuration = 60

const MAX_MESSAGE_LENGTH = 2000
const MAX_MESSAGES = 50
const SLUG_PATTERN = /^[a-z0-9-]+$/

export async function POST(req: Request) {
  if (!features.assistant.enabled) {
    return new Response("Assistant is disabled", { status: 404 })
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

  const { messages, expertSlug } = body as {
    messages?: UIMessage[]
    expertSlug?: string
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
    maxOutputTokens: assistantConfig.maxTokens,
    temperature: assistantConfig.temperature,
  })

  return result.toUIMessageStreamResponse()
}
