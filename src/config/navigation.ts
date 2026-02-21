import {
  GraduationCap,
  Sparkles,
  Camera,
  Target,
  Settings,
} from "lucide-react"
import type { NavSection, NavItem } from "@/types"

export const navigation: NavSection[] = [
  {
    label: "Module",
    items: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: GraduationCap,
        description: "Dein Lernfortschritt",
      },
      {
        title: "4K Framework",
        url: "/module-1",
        icon: Sparkles,
        description: "Grundlagen der KI-Bildgenerierung",
        badge: "Neu",
      },
      {
        title: "Kamera Sandbox",
        url: "/module-2",
        icon: Camera,
        description: "Experimentiere mit Kameraeinstellungen",
      },
      {
        title: "Übungen",
        url: "/module-3",
        icon: Target,
        description: "Praktische Aufgaben",
      },
    ],
  },
]

export const secondaryNavigation: NavItem[] = [
  {
    title: "Einstellungen",
    url: "/settings",
    icon: Settings,
  },
]
