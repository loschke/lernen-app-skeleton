"use client"

import { useEffect, useRef } from "react"
import type { UIMessage } from "@ai-sdk/react"
import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { cn } from "@/lib/utils"
import { chatConfig } from "@/config/chat"

interface ChatMessagesProps {
  messages: UIMessage[]
  isLoading: boolean
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
      <div className="flex flex-col gap-4">
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isLoading &&
          messages[messages.length - 1]?.role !== "assistant" && (
            <LoadingIndicator />
          )}
      </div>
    </div>
  )
}

function MessageBubble({ message }: { message: UIMessage }) {
  const isUser = message.role === "user"

  // Extract text content from message parts or fallback to content string
  const textContent = message.parts
    ?.filter((part): part is Extract<typeof part, { type: "text" }> => part.type === "text")
    .map((part) => part.text)
    .join("") ?? (typeof message.content === "string" ? message.content : "")

  return (
    <div
      className={cn("flex gap-2", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser && (
        <div className="bg-primary/10 flex size-7 shrink-0 items-center justify-center rounded-full text-sm">
          {chatConfig.expertEmoji}
        </div>
      )}
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm",
          isUser
            ? "bg-primary text-primary-foreground rounded-br-md"
            : "bg-muted rounded-bl-md"
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{textContent}</p>
        ) : (
          <div className="prose prose-sm max-w-none [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_pre]:my-2 [&_code]:rounded [&_code]:bg-background/50 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs">
            <Markdown remarkPlugins={[remarkGfm]}>{textContent}</Markdown>
          </div>
        )}
      </div>
    </div>
  )
}

function LoadingIndicator() {
  return (
    <div className="flex gap-2">
      <div className="bg-primary/10 flex size-7 shrink-0 items-center justify-center rounded-full text-sm">
        {chatConfig.expertEmoji}
      </div>
      <div className="bg-muted flex items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3">
        <span className="bg-muted-foreground/40 size-1.5 animate-bounce rounded-full [animation-delay:0ms]" />
        <span className="bg-muted-foreground/40 size-1.5 animate-bounce rounded-full [animation-delay:150ms]" />
        <span className="bg-muted-foreground/40 size-1.5 animate-bounce rounded-full [animation-delay:300ms]" />
      </div>
    </div>
  )
}
