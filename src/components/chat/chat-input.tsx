"use client"

import { useRef, type KeyboardEvent } from "react"
import { ArrowUp } from "lucide-react"

import { Button } from "@/components/ui/button"

const MAX_MESSAGE_LENGTH = 2000

interface ChatInputProps {
  input: string
  isLoading: boolean
  disabled: boolean
  disabledMessage?: string
  onInputChange: (value: string) => void
  onSubmit: () => void
}

export function ChatInput({
  input,
  isLoading,
  disabled,
  disabledMessage,
  onInputChange,
  onSubmit,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      if (!isLoading && !disabled && input.trim()) {
        onSubmit()
      }
    }
  }

  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value
    if (value.length <= MAX_MESSAGE_LENGTH) {
      onInputChange(value)
    }

    // Auto-resize
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = "auto"
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }

  if (disabled) {
    return (
      <div className="border-t p-3">
        <p className="text-muted-foreground text-center text-sm">
          {disabledMessage ?? "Eingabe nicht verfügbar."}
        </p>
      </div>
    )
  }

  return (
    <div className="border-t p-3">
      <div className="bg-muted/30 flex items-end gap-2 rounded-lg border px-3 py-2">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Deine Frage..."
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          disabled={isLoading}
        />
        <Button
          type="button"
          size="icon"
          className="size-7 shrink-0 rounded-md"
          disabled={isLoading || !input.trim()}
          onClick={onSubmit}
        >
          <ArrowUp className="size-4" />
          <span className="sr-only">Senden</span>
        </Button>
      </div>
      {input.length > MAX_MESSAGE_LENGTH * 0.9 && (
        <p className="text-muted-foreground mt-1 text-right text-xs">
          {input.length}/{MAX_MESSAGE_LENGTH}
        </p>
      )}
    </div>
  )
}
