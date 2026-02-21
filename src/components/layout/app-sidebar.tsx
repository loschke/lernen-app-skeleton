import Image from "next/image"
import Link from "next/link"

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { AppSwitcher } from "./app-switcher"
import { NavModules } from "./nav-modules"
import { NavSecondary } from "./nav-secondary"

export async function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip="Dashboard">
              <Link href="/dashboard">
                <Image
                  src="/images/Signet-LernenDiy_dark.png"
                  alt="lernen.diy"
                  width={24}
                  height={24}
                  className="shrink-0"
                  priority
                />
                <Image
                  src="/images/Logo-LernenDiy_transparent-dark.png"
                  alt="lernen.diy"
                  width={120}
                  height={28}
                  className="h-6 w-auto shrink-0"
                  priority
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          <SidebarMenuItem>
            <AppSwitcher />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <NavModules />
        <NavSecondary />
      </SidebarContent>
    </Sidebar>
  )
}
