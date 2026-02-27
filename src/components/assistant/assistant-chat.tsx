"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import type { UIMessage, ChatStatus } from "ai"
import { Plus, Paperclip, PanelRight, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation"
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message"
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputHeader,
  PromptInputFooter,
  PromptInputButton,
  PromptInputSubmit,
  usePromptInputAttachments,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input"
import {
  Attachments,
  Attachment,
  AttachmentPreview,
  AttachmentInfo,
  AttachmentRemove,
} from "@/components/ai-elements/attachments"
import type { ExpertConfig } from "@/lib/assistant/types"
import { assistantConfig } from "@/config/assistants"
import { ExpertPicker } from "./expert-picker"
import { ArtifactPanel } from "./artifact-panel"
import { ArtifactCard } from "./artifact-card"
import {
  extractArtifactTitle,
  extractArtifactPreview,
  extractChatSummary,
} from "./artifact-utils"

const MAX_MESSAGES_PER_SESSION = 50

interface ArtifactState {
  messageId: string
  title: string
  content: string
  isOpen: boolean
}

interface AssistantChatProps {
  experts: ExpertConfig[]
}

export function AssistantChat({ experts }: AssistantChatProps) {
  const [expertSlug, setExpertSlug] = useState<string>(
    assistantConfig.defaultExpert
  )
  const [input, setInput] = useState("")
  const [messageCount, setMessageCount] = useState(0)
  const [artifact, setArtifact] = useState<ArtifactState | null>(null)

  const [canvasMode, setCanvasMode] = useState(false)

  // Per-turn tracking: index = turn number
  const [turnExperts, setTurnExperts] = useState<string[]>([])
  const [turnCanvas, setTurnCanvas] = useState<boolean[]>([])

  const currentExpert = experts.find((e) => e.slug === expertSlug) ?? experts[0]
  const isNonDefault = expertSlug !== assistantConfig.defaultExpert

  // Stable map for quick expert lookup by slug
  const expertsMap = useMemo(() => {
    const map = new Map<string, ExpertConfig>()
    for (const e of experts) map.set(e.slug, e)
    return map
  }, [experts])

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/assistant/chat",
      }),
    []
  )

  const { messages, sendMessage, status, setMessages, stop } = useChat({
    transport,
    id: "assistant",
  })

  const handleExpertChange = useCallback((slug: string) => {
    setExpertSlug(slug)
  }, [])

  const handleResetExpert = useCallback(() => {
    setExpertSlug(assistantConfig.defaultExpert)
  }, [])

  const handleNewChat = useCallback(() => {
    setMessages([])
    setMessageCount(0)
    setInput("")
    setArtifact(null)
    setTurnExperts([])
    setTurnCanvas([])
    setCanvasMode(false)
    setExpertSlug(assistantConfig.defaultExpert)
  }, [setMessages])

  // Ref to capture expertSlug at the moment of sending
  const expertSlugRef = useRef(expertSlug)
  expertSlugRef.current = expertSlug

  const canvasModeRef = useRef(canvasMode)
  canvasModeRef.current = canvasMode

  const handleSuggestionSelect = useCallback(
    (text: string) => {
      const slug = expertSlugRef.current
      const canvas = canvasModeRef.current
      setMessageCount((prev) => prev + 1)
      setTurnExperts((prev) => [...prev, slug])
      setTurnCanvas((prev) => [...prev, canvas])
      sendMessage({ text }, { body: { expertSlug: slug } })
    },
    [sendMessage]
  )

  const handleSubmit = useCallback(
    (message: PromptInputMessage) => {
      const hasText = message.text.trim().length > 0
      const hasFiles = message.files.length > 0
      if ((hasText || hasFiles) && messageCount < MAX_MESSAGES_PER_SESSION) {
        const slug = expertSlugRef.current
        const canvas = canvasModeRef.current
        setMessageCount((prev) => prev + 1)
        setTurnExperts((prev) => [...prev, slug])
        setTurnCanvas((prev) => [...prev, canvas])
        sendMessage(
          { text: message.text, files: message.files },
          { body: { expertSlug: slug } }
        )
        setInput("")
      }
    },
    [messageCount, sendMessage]
  )

  const handleOpenArtifact = useCallback(
    (messageId: string, content: string) => {
      setArtifact({
        messageId,
        title: extractArtifactTitle(content),
        content,
        isOpen: true,
      })
    },
    []
  )

  const handleCloseArtifact = useCallback(() => {
    setArtifact((prev) => (prev ? { ...prev, isOpen: false } : null))
  }, [])

  // Auto-open artifact panel when canvas mode is active for the current turn
  useEffect(() => {
    if (status !== "streaming") return
    if (!turnCanvas[turnCanvas.length - 1]) return
    const lastMsg = messages[messages.length - 1]
    if (!lastMsg || lastMsg.role !== "assistant") return

    const textContent =
      lastMsg.parts
        ?.filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("") ?? ""
    if (!textContent) return

    if (!artifact || artifact.messageId !== lastMsg.id) {
      setArtifact({
        messageId: lastMsg.id,
        title: extractArtifactTitle(textContent),
        content: textContent,
        isOpen: true,
      })
    }
  }, [status, messages, turnCanvas, artifact])

  // Sync artifact content while panel is open (during and after streaming)
  useEffect(() => {
    if (!artifact?.isOpen) return
    const msg = messages.find((m) => m.id === artifact.messageId)
    if (!msg) return

    const textContent =
      msg.parts
        ?.filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("") ?? ""

    if (textContent && textContent !== artifact.content) {
      setArtifact((prev) =>
        prev
          ? {
              ...prev,
              title: extractArtifactTitle(textContent),
              content: textContent,
            }
          : null
      )
    }
  }, [messages, artifact])

  const isLimitReached = messageCount >= MAX_MESSAGES_PER_SESSION

  return (
    <div className="flex h-full">
      {/* Chat-Bereich */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">{currentExpert?.emoji}</span>
            <span className="text-sm font-semibold">
              {currentExpert?.name}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNewChat}
            className="gap-1.5"
          >
            <Plus className="size-3.5" />
            Neuer Chat
          </Button>
        </div>

        {/* Messages */}
        <Conversation className="flex-1">
          <ConversationContent className="mx-auto w-full max-w-3xl gap-6 p-6">
            {messages.length === 0 && currentExpert ? (
              <div className="flex flex-1 flex-col">
                <div className="flex-1" />
                <AssistantSuggestions
                  expert={currentExpert}
                  onSelect={handleSuggestionSelect}
                />
              </div>
            ) : (
              <MessagesWithTurnExperts
                messages={messages}
                turnExperts={turnExperts}
                turnCanvas={turnCanvas}
                expertsMap={expertsMap}
                currentExpert={currentExpert}
                status={status}
                activeArtifactMessageId={artifact?.isOpen ? artifact.messageId : null}
                onOpenArtifact={handleOpenArtifact}
              />
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        {/* Input */}
        <div className="mx-auto w-full max-w-3xl px-6 pb-6">
          {isLimitReached ? (
            <div className="rounded-lg border p-3">
              <p className="text-muted-foreground text-center text-sm">
                Du hast das Limit fuer diese Sitzung erreicht.
              </p>
            </div>
          ) : (
            <PromptInput
              onSubmit={handleSubmit}
              accept={assistantConfig.upload.accept}
              multiple
              maxFiles={assistantConfig.upload.maxFiles}
              maxFileSize={assistantConfig.upload.maxFileSize}
              className="rounded-lg border shadow-sm"
            >
              <AttachmentPreviews />
              {isNonDefault && currentExpert && (
                <PromptInputHeader>
                  <Badge
                    variant="secondary"
                    className="gap-1.5 border-primary/20 bg-primary/10 text-primary pl-2 pr-1"
                  >
                    <span>{currentExpert.emoji}</span>
                    <span>@{currentExpert.name}</span>
                    <button
                      type="button"
                      className="hover:bg-primary/20 ml-0.5 rounded-full p-0.5 transition-colors"
                      onClick={handleResetExpert}
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                </PromptInputHeader>
              )}
              <PromptInputTextarea
                value={input}
                onChange={(e) => setInput(e.currentTarget.value)}
                placeholder="Nachricht an den Assistenten..."
                maxLength={2000}
              />
              <PromptInputFooter>
                <div className="flex items-center gap-1">
                  <UploadButton />
                  <PromptInputButton
                    tooltip={canvasMode ? "Canvas deaktivieren" : "In Canvas oeffnen"}
                    onClick={() => setCanvasMode((prev) => !prev)}
                    className={canvasMode ? "bg-primary/10 text-primary" : ""}
                  >
                    <PanelRight className="size-4" />
                  </PromptInputButton>
                  <ExpertPicker
                    experts={experts}
                    onSelect={handleExpertChange}
                  />
                </div>
                <PromptInputSubmit
                  status={status}
                  onStop={stop}
                  disabled={!input.trim() || isLimitReached}
                />
              </PromptInputFooter>
            </PromptInput>
          )}
        </div>
      </div>

      {/* Artifact-Panel */}
      {artifact !== null && (
        <div
          className={cn(
            "shrink-0 transition-all duration-300 ease-in-out",
            artifact.isOpen
              ? "w-[480px] opacity-100"
              : "w-0 opacity-0 overflow-hidden"
          )}
        >
          <ArtifactPanel
            content={artifact.content}
            title={artifact.title}
            isStreaming={
              status === "streaming" &&
              artifact.messageId === messages[messages.length - 1]?.id
            }
            onClose={handleCloseArtifact}
          />
        </div>
      )}
    </div>
  )
}

// --- Upload Button (inside PromptInput context) ---

function UploadButton() {
  const attachments = usePromptInputAttachments()

  return (
    <PromptInputButton
      tooltip="Datei anhaengen"
      onClick={() => attachments.openFileDialog()}
    >
      <Paperclip className="size-4" />
    </PromptInputButton>
  )
}

// --- Attachment Previews (inside PromptInput context) ---

function AttachmentPreviews() {
  const attachments = usePromptInputAttachments()

  if (attachments.files.length === 0) return null

  return (
    <PromptInputHeader>
      <Attachments variant="grid">
        {attachments.files.map((file) => (
          <Attachment
            key={file.id}
            data={file}
            onRemove={() => attachments.remove(file.id)}
          >
            <AttachmentPreview />
            <AttachmentRemove />
          </Attachment>
        ))}
      </Attachments>
    </PromptInputHeader>
  )
}

// --- Messages with per-turn expert tracking ---

interface MessagesWithTurnExpertsProps {
  messages: UIMessage[]
  turnExperts: string[]
  turnCanvas: boolean[]
  expertsMap: Map<string, ExpertConfig>
  currentExpert: ExpertConfig | undefined
  status: ChatStatus
  activeArtifactMessageId: string | null
  onOpenArtifact: (messageId: string, content: string) => void
}

function MessagesWithTurnExperts({
  messages,
  turnExperts,
  turnCanvas,
  expertsMap,
  currentExpert,
  status,
  activeArtifactMessageId,
  onOpenArtifact,
}: MessagesWithTurnExpertsProps) {
  // Build a turn index as we iterate: each user message increments it
  let turnIndex = -1

  return (
    <>
      {messages.map((message) => {
        const isUser = message.role === "user"
        if (isUser) turnIndex++

        // For assistant messages, look up the expert that was active for this turn
        const turnExpertSlug = turnExperts[turnIndex]
        const turnExpert = turnExpertSlug
          ? expertsMap.get(turnExpertSlug)
          : currentExpert

        const textContent =
          message.parts
            ?.filter((part) => part.type === "text")
            .map((part) => part.text)
            .join("") ?? ""
        const fileParts = isUser
          ? message.parts?.filter((part) => part.type === "file") ?? []
          : []

        return (
          <Message from={message.role} key={message.id}>
            {!isUser && turnExpert && (
              <div className="bg-primary/10 flex size-7 shrink-0 items-center justify-center rounded-full text-sm">
                {turnExpert.emoji}
              </div>
            )}
            <MessageContent>
              {isUser ? (
                <>
                  {fileParts.length > 0 && (
                    <Attachments variant="inline">
                      {fileParts.map((part, i) => (
                        <Attachment
                          key={`${message.id}-file-${i}`}
                          data={{
                            ...part,
                            id: `${message.id}-file-${i}`,
                          }}
                        >
                          <AttachmentPreview />
                          <AttachmentInfo />
                        </Attachment>
                      ))}
                    </Attachments>
                  )}
                  {textContent && (
                    <p className="whitespace-pre-wrap">{textContent}</p>
                  )}
                </>
              ) : turnCanvas[turnIndex] ? (
                <>
                  <MessageResponse className="chat-prose">
                    {extractChatSummary(textContent)}
                  </MessageResponse>
                  <ArtifactCard
                    title={extractArtifactTitle(textContent)}
                    preview={extractArtifactPreview(textContent)}
                    isActive={activeArtifactMessageId === message.id}
                    onClick={() => onOpenArtifact(message.id, textContent)}
                  />
                </>
              ) : (
                message.parts
                  ?.filter((part) => part.type === "text")
                  .map((part, i) => (
                    <MessageResponse
                      key={`${message.id}-${i}`}
                      className="chat-prose"
                      isAnimating={
                        status === "streaming" &&
                        message.id === messages[messages.length - 1]?.id
                      }
                    >
                      {part.text}
                    </MessageResponse>
                  ))
              )}
            </MessageContent>
          </Message>
        )
      })}
      {status === "submitted" &&
        messages[messages.length - 1]?.role !== "assistant" && (
          <div className="flex gap-2">
            <div className="bg-primary/10 flex size-7 shrink-0 items-center justify-center rounded-full text-sm">
              {currentExpert?.emoji}
            </div>
            <div className="bg-muted flex items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3">
              <span className="bg-muted-foreground/40 size-1.5 animate-bounce rounded-full [animation-delay:0ms]" />
              <span className="bg-muted-foreground/40 size-1.5 animate-bounce rounded-full [animation-delay:150ms]" />
              <span className="bg-muted-foreground/40 size-1.5 animate-bounce rounded-full [animation-delay:300ms]" />
            </div>
          </div>
        )}
    </>
  )
}

// --- Suggestions (Empty State) ---

interface AssistantSuggestionsProps {
  expert: ExpertConfig
  onSelect: (text: string) => void
}

function AssistantSuggestions({
  expert,
  onSelect,
}: AssistantSuggestionsProps) {
  return (
    <div className="flex flex-col items-center gap-6 pb-8">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="text-4xl">{expert.emoji}</span>
        <h2 className="text-lg font-semibold">{expert.name}</h2>
        <p className="text-muted-foreground text-sm">{expert.description}</p>
      </div>
      {expert.suggestions.length > 0 && (
        <div className="flex max-w-md flex-col gap-2">
          {expert.suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              className="bg-muted/50 hover:bg-muted text-foreground rounded-lg px-4 py-2.5 text-left text-sm transition-colors"
              onClick={() => onSelect(suggestion)}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
