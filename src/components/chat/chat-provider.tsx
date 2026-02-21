"use client"

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react"

import { features } from "@/config/features"

interface ChatContextValue {
  isOpen: boolean
  toggle: () => void
  close: () => void
}

const ChatContext = createContext<ChatContextValue | null>(null)

export function useChatPanel() {
  const ctx = useContext(ChatContext)
  if (!ctx) {
    throw new Error("useChatPanel must be used within ChatProvider")
  }
  return ctx
}

interface ChatProviderProps {
  children: ReactNode
}

export function ChatProvider({ children }: ChatProviderProps) {
  if (!features.chat.enabled) {
    return <>{children}</>
  }

  return <ChatProviderInner>{children}</ChatProviderInner>
}

function ChatProviderInner({ children }: ChatProviderProps) {
  const [isOpen, setIsOpen] = useState(false)

  const toggle = useCallback(() => setIsOpen((prev) => !prev), [])
  const close = useCallback(() => setIsOpen(false), [])

  return (
    <ChatContext value={{ isOpen, toggle, close }}>
      {children}
    </ChatContext>
  )
}
