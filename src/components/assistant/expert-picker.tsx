"use client"

import { useCallback, useState } from "react"
import { AtSign } from "lucide-react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { PromptInputButton } from "@/components/ai-elements/prompt-input"
import type { ExpertConfig } from "@/lib/assistant/types"

interface ExpertPickerProps {
  experts: ExpertConfig[]
  onSelect: (slug: string) => void
}

export function ExpertPicker({ experts, onSelect }: ExpertPickerProps) {
  const [open, setOpen] = useState(false)

  const handleSelect = useCallback(
    (slug: string) => {
      onSelect(slug)
      setOpen(false)
    },
    [onSelect]
  )

  if (experts.length <= 1) return null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <PromptInputButton tooltip="Experte waehlen">
          <AtSign className="size-4" />
        </PromptInputButton>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        className="w-80 p-2"
      >
        <div className="grid grid-cols-2 gap-1">
          {experts.map((expert) => (
            <button
              key={expert.slug}
              type="button"
              className="hover:bg-accent flex items-start gap-2 rounded-md px-2.5 py-2 text-left transition-colors"
              onClick={() => handleSelect(expert.slug)}
            >
              <span className="mt-0.5 text-base leading-none">
                {expert.emoji}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium">{expert.name}</div>
                <div className="text-muted-foreground line-clamp-2 text-xs">
                  {expert.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
