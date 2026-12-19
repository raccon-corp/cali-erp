"use client"

import * as React from "react"
import { Link } from "react-router-dom"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { assetUrl } from "@/lib/asset-url"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  PackageIcon,
  ShoppingCartIcon,
  TagIcon,
  WarehouseIcon,
  LayoutDashboardIcon,
  ShoppingBagIcon,
  GiftIcon,
  WalletIcon,
  UsersIcon,
  ClipboardListIcon,
  BarChart3Icon,
  SettingsIcon,
  ScrollTextIcon,
} from "lucide-react"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "Produtos",
      url: "/produtos",
      icon: <PackageIcon />,
    },
    {
      title: "Preços",
      url: "/precos",
      icon: <TagIcon />,
    },
    {
      title: "Estoque",
      url: "/estoque",
      icon: <WarehouseIcon />,
    },
    {
      title: "Compras",
      url: "/compras",
      icon: <ShoppingCartIcon />,
    },
    {
      title: "Vendas",
      url: "#",
      icon: <ShoppingBagIcon />,
      items: [
        { title: "Vendas", url: "/vendas" },
        { title: "PDV", url: "/vendas/pdv" },
        { title: "Caixa", url: "/vendas/caixa" },
      ],
    },
    {
      title: "Kits e promoções",
      url: "#",
      icon: <GiftIcon />,
      items: [
        { title: "Kits", url: "/kits" },
        { title: "Promoções", url: "/kits?tab=promocoes" },
      ],
    },
    {
      title: "Financeiro",
      url: "#",
      icon: <WalletIcon />,
      items: [
        { title: "Fluxo de caixa", url: "/financeiro" },
        { title: "Contas a pagar", url: "/financeiro/contas-a-pagar" },
        { title: "Contas a receber", url: "/financeiro/contas-a-receber" },
      ],
    },
    {
      title: "Clientes",
      url: "/clientes",
      icon: <UsersIcon />,
    },
    {
      title: "Inventário",
      url: "/inventario",
      icon: <ClipboardListIcon />,
    },
    {
      title: "Relatórios",
      url: "/relatorios",
      icon: <BarChart3Icon />,
    },
    {
      title: "Configurações",
      url: "/configuracoes",
      icon: <SettingsIcon />,
    },
    {
      title: "Auditoria",
      url: "/auditoria",
      icon: <ScrollTextIcon />,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <Link to="/" className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex aspect-square shrink-0 items-center justify-center rounded-lg bg-sidebar-primary">
            <img
              src={assetUrl("icon.png")}
              alt="CALIMAN"
              className="size-7 transition-[width,height] group-data-[collapsible=icon]:size-5"
            />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-semibold">CALIMAN</span>
            <span className="truncate text-xs text-muted-foreground">ERP</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
