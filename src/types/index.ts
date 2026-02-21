import type { LucideIcon } from "lucide-react"

export interface NavItem {
  title: string
  url: string
  icon: LucideIcon
  description?: string
  badge?: string
  isActive?: boolean
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export interface AppLink {
  name: string
  url: string
  emoji: string
  description: string
  active?: boolean
}
