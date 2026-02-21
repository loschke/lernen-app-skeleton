"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { BookOpen, MessageSquare, HelpCircle } from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

const secondaryItems = [
  {
    title: "Dokumentation",
    url: "/docs",
    icon: BookOpen,
  },
  {
    title: "Community",
    url: "/community",
    icon: MessageSquare,
  },
  {
    title: "Hilfe & FAQ",
    url: "/help",
    icon: HelpCircle,
  },
]

export function NavSecondary() {
  const pathname = usePathname()

  return (
    <SidebarGroup className="mt-auto">
      <SidebarGroupLabel>Ressourcen</SidebarGroupLabel>
      <SidebarMenu>
        {secondaryItems.map((item) => {
          const isActive = pathname === item.url
          return (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton
                asChild
                isActive={isActive}
                tooltip={item.title}
              >
                <Link href={item.url}>
                  <item.icon />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
