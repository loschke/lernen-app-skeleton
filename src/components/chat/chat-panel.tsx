"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet"
import { chatConfig } from "@/config/chat"
import { features } from "@/config/features"
import { useModuleContext } from "@/hooks/use-module-context"
import { useChatPanel } from "./chat-provider"
import { ChatMessages } from "./chat-messages"
import { ChatInput } from "./chat-input"
import { ChatSuggestions } from "./chat-suggestions"
import type { QuickQuestion } from "@/lib/chat/load-questions"

const MAX_MESSAGES_PER_SESSION = 50
const DESKTOP_BREAKPOINT = 1024

export function ChatPanel() {
  if (!features.chat.enabled) {
    return null
  }

  return <ChatPanelInner />
}

function ChatPanelInner() {
  const { isOpen, close } = useChatPanel()
  const { moduleSlug, hasChat } = useModuleContext()
  const [isDesktop, setIsDesktop] = useState(false)
  const [messageCount, setMessageCount] = useState(0)
  const [questions, setQuestions] = useState<QuickQuestion[]>([])
  const [input, setInput] = useState("")

  // Desktop-Breakpoint prüfen
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= DESKTOP_BREAKPOINT)
    check()
    const mql = window.matchMedia(`(min-width: ${DESKTOP_BREAKPOINT}px)`)
    mql.addEventListener("change", check)
    return () => mql.removeEventListener("change", check)
  }, [])

  // Quick Questions laden wenn Modul sich ändert
  useEffect(() => {
    if (!moduleSlug) {
      setQuestions([])
      return
    }

    fetch(`/api/chat/questions?module=${moduleSlug}`)
      .then((res) => (res.ok ? res.json() : []))
      .then(setQuestions)
      .catch(() => setQuestions([]))
  }, [moduleSlug])

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
      }),
    []
  )

  const {
    messages,
    sendMessage,
    status,
    setMessages,
  } = useChat({
    transport,
    id: moduleSlug ?? "default",
  })

  const isLoading = status === "submitted" || status === "streaming"

  // Chat zurücksetzen wenn Modul wechselt
  useEffect(() => {
    setMessages([])
    setMessageCount(0)
    setInput("")
  }, [moduleSlug, setMessages])

  const handleQuestionSelect = useCallback(
    (text: string) => {
      setMessageCount((prev) => prev + 1)
      sendMessage(
        { text },
        { body: { moduleSlug } }
      )
    },
    [sendMessage, moduleSlug]
  )

  const handleFormSubmit = useCallback(
    () => {
      if (input.trim() && !isLoading && messageCount < MAX_MESSAGES_PER_SESSION) {
        setMessageCount((prev) => prev + 1)
        sendMessage(
          { text: input },
          { body: { moduleSlug } }
        )
        setInput("")
      }
    },
    [input, isLoading, messageCount, sendMessage, moduleSlug]
  )

  const isLimitReached = messageCount >= MAX_MESSAGES_PER_SESSION

  if (!isOpen || !hasChat) {
    return null
  }

  const chatContent = (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{chatConfig.expertEmoji}</span>
          <h2 className="text-sm font-semibold">{chatConfig.expertName}</h2>
        </div>
        {isDesktop && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={close}
          >
            <X className="size-4" />
            <span className="sr-only">Schließen</span>
          </Button>
        )}
      </div>

      {/* Messages oder Suggestions */}
      {messages.length === 0 ? (
        <div className="flex flex-1 flex-col">
          <div className="flex-1" />
          <ChatSuggestions
            questions={questions}
            onSelect={handleQuestionSelect}
          />
        </div>
      ) : (
        <ChatMessages messages={messages} isLoading={isLoading} />
      )}

      {/* Input */}
      <ChatInput
        input={input}
        isLoading={isLoading}
        disabled={isLimitReached}
        disabledMessage="Du hast das Limit für diese Sitzung erreicht."
        onInputChange={setInput}
        onSubmit={handleFormSubmit}
      />
    </div>
  )

  // Desktop: Inline-Panel
  if (isDesktop) {
    return (
      <div className="w-[600px] shrink-0 border-l">
        {chatContent}
      </div>
    )
  }

  // Tablet/Mobile: Sheet
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && close()}>
      <SheetContent
        side="right"
        showCloseButton={true}
        className="w-[80vw] p-0 sm:max-w-none max-[767px]:w-full"
      >
        <SheetTitle className="sr-only">{chatConfig.expertName}</SheetTitle>
        {chatContent}
      </SheetContent>
    </Sheet>
  )
}
