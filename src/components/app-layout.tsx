import { Outlet } from "react-router-dom"
import { AppSidebar } from "@/components/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { assetUrl } from "@/lib/asset-url"

export function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-20 flex min-h-14 shrink-0 items-center gap-2 border-b border-primary/15 bg-secondary/40 px-3 pt-[env(safe-area-inset-top)] backdrop-blur sm:px-4">
          <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-primary" />
          <SidebarTrigger />
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex aspect-square shrink-0 items-center justify-center rounded-lg bg-sidebar-primary">
              <img
                src={assetUrl("icon.png")}
                alt="CALIMAN"
                className="size-7"
              />
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold">CALIMAN</span>
              <span className="truncate text-xs text-muted-foreground">ERP</span>
            </div>
          </div>
        </header>
        <div className="flex flex-1 justify-center p-3 sm:p-4 lg:p-6">
          <div className="w-full min-w-0 max-w-6xl">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
