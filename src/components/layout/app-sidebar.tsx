import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { getUser } from "@/lib/auth"
import { AppSwitcher } from "./app-switcher"
import { NavModules } from "./nav-modules"
import { NavSecondary } from "./nav-secondary"
import { NavUser } from "./nav-user"

export async function AppSidebar() {
  const user = await getUser()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <a
              href="https://lernen.diy"
              className="flex items-center gap-2 px-2 py-1.5 text-sm font-semibold text-foreground hover:text-primary transition-colors group-data-[collapsible=icon]:justify-center"
            >
              <span className="text-lg">🎓</span>
              <span className="group-data-[collapsible=icon]:hidden">
                lernen.diy
              </span>
            </a>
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
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <NavUser user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
