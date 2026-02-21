"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  useSidebar,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { primaryModules } from "@/config/navigation"
import { cn } from "@/lib/utils"

export function NavModules() {
  const pathname = usePathname()
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Module</SidebarGroupLabel>
      <SidebarMenu>
        {primaryModules.map((item) => {
          const isActive = pathname === item.url

          // Collapsed: Compact icon button with tooltip
          if (isCollapsed) {
            return (
              <SidebarMenuItem key={item.url}>
                <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                  <Link href={item.url}>
                    <span className="flex size-4 items-center justify-center text-base leading-none">
                      {item.emoji}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          }

          // Expanded: Card layout with emoji, title, description
          return (
            <SidebarMenuItem key={item.url}>
              <Link
                href={item.url}
                className={cn(
                  "flex flex-col gap-1.5 rounded-lg border p-3 transition-all hover:bg-sidebar-accent",
                  isActive
                    ? "border-primary bg-sidebar-accent shadow-sm"
                    : "border-sidebar-border hover:border-sidebar-accent-foreground/20"
                )}
              >
                <div className="flex items-start justify-between">
                  <span className="flex size-8 items-center justify-center rounded-md bg-sidebar-accent text-xl leading-none">
                    {item.emoji}
                  </span>
                  {item.badge && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      {item.badge}
                    </Badge>
                  )}
                </div>
                <div>
                  <span
                    className={cn(
                      "text-sm font-semibold leading-tight",
                      isActive && "text-primary"
                    )}
                  >
                    {item.title}
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                    {item.description}
                  </p>
                </div>
              </Link>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
