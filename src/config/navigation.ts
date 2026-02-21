import { Settings } from "lucide-react"
import type { NavItem, ModuleItem } from "@/types"

export const primaryModules: ModuleItem[] = [
  {
    title: "4K Framework",
    url: "/module-1",
    emoji: "✨",
    description: "Grundlagen der KI-Bildgenerierung",
    badge: "Neu",
    chatContext: "4k-framework",
  },
  {
    title: "Kamera Sandbox",
    url: "/module-2",
    emoji: "📸",
    description: "Experimentiere mit Kameraeinstellungen",
    chatContext: "kamera-sandbox",
  },
  {
    title: "Übungen",
    url: "/module-3",
    emoji: "🎯",
    description: "Praktische Aufgaben",
    chatContext: "uebungen",
  },
]

export const secondaryNavigation: NavItem[] = [
  {
    title: "Einstellungen",
    url: "/settings",
    icon: Settings,
  },
]
