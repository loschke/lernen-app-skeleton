import type { LucideIcon } from "lucide-react"

export interface NavItem {
  title: string
  url: string
  icon: LucideIcon
  description?: string
  badge?: string
  isActive?: boolean
}

export interface ModuleItem {
  title: string
  url: string
  icon: LucideIcon
  description: string
  badge?: string
  /** Slug für Chat-Kontext-Dateien in content/guides/<guide>/modules/<slug>.md */
  chatContext?: string
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export interface AppLink {
  name: string
  url: string
  icon: LucideIcon
  description: string
  active?: boolean
}
