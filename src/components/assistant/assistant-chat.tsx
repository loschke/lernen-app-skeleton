"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Plus, Maximize2, Paperclip } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation"
import {
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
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
import { ExpertSelector } from "./expert-selector"
import { ArtifactPanel } from "./artifact-panel"

const MAX_MESSAGES_PER_SESSION = 50

interface AssistantChatProps {
  experts: ExpertConfig[]
}

export function AssistantChat({ experts }: AssistantChatProps) {
  const [expertSlug, setExpertSlug] = useState<string>(
    assistantConfig.defaultExpert
  )
  const [input, setInput] = useState("")
  const [messageCount, setMessageCount] = useState(0)
  const [artifactContent, setArtifactContent] = useState<string | null>(null)

  const currentExpert = experts.find((e) => e.slug === expertSlug) ?? experts[0]

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/assistant/chat",
      }),
    []
  )

  const { messages, sendMessage, status, setMessages, stop } = useChat({
    transport,
    id: `assistant-${expertSlug}`,
  })

  // Chat zuruecksetzen bei Experten-Wechsel
  useEffect(() => {
    setMessages([])
    setMessageCount(0)
    setInput("")
    setArtifactContent(null)
  }, [expertSlug, setMessages])

  const handleExpertChange = useCallback((slug: string) => {
    setExpertSlug(slug)
  }, [])

  const handleNewChat = useCallback(() => {
    setMessages([])
    setMessageCount(0)
    setInput("")
    setArtifactContent(null)
  }, [setMessages])

  const handleSuggestionSelect = useCallback(
    (text: string) => {
      setMessageCount((prev) => prev + 1)
      sendMessage({ text }, { body: { expertSlug } })
    },
    [sendMessage, expertSlug]
  )

  const handleSubmit = useCallback(
    (message: PromptInputMessage) => {
      const hasText = message.text.trim().length > 0
      const hasFiles = message.files.length > 0
      if ((hasText || hasFiles) && messageCount < MAX_MESSAGES_PER_SESSION) {
        setMessageCount((prev) => prev + 1)
        sendMessage(
          { text: message.text, files: message.files },
          { body: { expertSlug } }
        )
        setInput("")
      }
    },
    [messageCount, sendMessage, expertSlug]
  )

  const handleOpenArtifact = useCallback((content: string) => {
    setArtifactContent(content)
  }, [])

  const handleCloseArtifact = useCallback(() => {
    setArtifactContent(null)
  }, [])

  const isLimitReached = messageCount >= MAX_MESSAGES_PER_SESSION

  return (
    <div className="flex h-full">
      {/* Chat-Bereich */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <ExpertSelector
            experts={experts}
            value={expertSlug}
            onValueChange={handleExpertChange}
          />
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
              <>
                {messages.map((message) => {
                  const isUser = message.role === "user"
                  const textContent = message.parts
                    ?.filter((part) => part.type === "text")
                    .map((part) => part.text)
                    .join("") ?? ""
                  const fileParts = isUser
                    ? message.parts?.filter((part) => part.type === "file") ?? []
                    : []

                  return (
                    <Message from={message.role} key={message.id}>
                      {!isUser && currentExpert && (
                        <div className="bg-primary/10 flex size-7 shrink-0 items-center justify-center rounded-full text-sm">
                          {currentExpert.emoji}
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
                        ) : (
                          message.parts
                            ?.filter((part) => part.type === "text")
                            .map((part, i) => (
                              <MessageResponse
                                key={`${message.id}-${i}`}
                                className="chat-prose"
                                isAnimating={
                                  status === "streaming" &&
                                  message.id ===
                                    messages[messages.length - 1]?.id
                                }
                              >
                                {part.text}
                              </MessageResponse>
                            ))
                        )}
                      </MessageContent>
                      {!isUser &&
                        textContent.length >=
                          assistantConfig.artifactThreshold && (
                          <MessageActions>
                            <MessageAction
                              tooltip="Als Artifact oeffnen"
                              onClick={() => handleOpenArtifact(textContent)}
                            >
                              <Maximize2 className="size-3.5" />
                            </MessageAction>
                          </MessageActions>
                        )}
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
              <PromptInputTextarea
                value={input}
                onChange={(e) => setInput(e.currentTarget.value)}
                placeholder="Nachricht an den Assistenten..."
                maxLength={2000}
              />
              <PromptInputFooter>
                <UploadButton />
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
      {artifactContent !== null && (
        <ArtifactPanel
          content={artifactContent}
          onClose={handleCloseArtifact}
        />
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
