import { streamText, convertToModelMessages, gateway, type UIMessage } from "ai"

import { getUser } from "@/lib/auth"
import { chatConfig } from "@/config/chat"
import { features } from "@/config/features"
import { loadSystemPrompt } from "@/lib/chat/load-system-prompt"

export const maxDuration = 30

const MAX_MESSAGE_LENGTH = 2000

export async function POST(req: Request) {
  if (!features.chat.enabled) {
    return new Response("Chat is disabled", { status: 404 })
  }

  const user = await getUser()
  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  const body = await req.json()
  const messages = body.messages as UIMessage[] | undefined
  const moduleSlug = body.moduleSlug as string | null | undefined

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response("Messages required", { status: 400 })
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
