import { Outlet } from "react-router-dom"
import { AppSidebar } from "@/view/components/app-sidebar"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/view/components/ui/sidebar"

export function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="relative flex h-14 shrink-0 items-center gap-2 border-b border-primary/15 bg-secondary/40 px-4">
          <span className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-primary" />
          <SidebarTrigger />
        </header>
        <div className="flex flex-1 justify-center p-6">
          <div className="w-full max-w-6xl">
            <Outlet />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
