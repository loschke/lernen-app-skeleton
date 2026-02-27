"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ExpertConfig } from "@/lib/assistant/types"

interface ExpertSelectorProps {
  experts: ExpertConfig[]
  value: string
  onValueChange: (slug: string) => void
}

export function ExpertSelector({
  experts,
  value,
  onValueChange,
}: ExpertSelectorProps) {
  if (experts.length <= 1) {
    const expert = experts[0]
    if (!expert) return null
    return (
      <div className="flex items-center gap-2">
        <span className="text-lg">{expert.emoji}</span>
        <span className="text-sm font-semibold">{expert.name}</span>
      </div>
    )
  }

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="h-auto w-auto gap-2 border-none bg-transparent px-2 py-1 shadow-none">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {experts.map((expert) => (
          <SelectItem key={expert.slug} value={expert.slug}>
            <div className="flex items-center gap-2">
              <span>{expert.emoji}</span>
              <div>
                <div className="text-sm font-medium">{expert.name}</div>
                <div className="text-muted-foreground text-xs">
                  {expert.description}
                </div>
              </div>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
