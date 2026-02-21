"use client"

import Image from "next/image"
import Link from "next/link"
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar } from "@/components/ui/sidebar"

export function SidebarLogo() {
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton asChild size="lg" tooltip="Dashboard">
          <Link href="/dashboard" className={isCollapsed ? "flex justify-center" : ""}>
            {isCollapsed ? (
              <Image
                src="/images/Signet-LernenDiy_dark.png"
                alt="lernen.diy"
                width={24}
                height={24}
                className="shrink-0"
                priority
              />
            ) : (
              <Image
                src="/images/Logo-LernenDiy_transparent-dark.png"
                alt="lernen.diy"
                width={120}
                height={28}
                className="h-6 w-auto shrink-0"
                priority
              />
            )}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
