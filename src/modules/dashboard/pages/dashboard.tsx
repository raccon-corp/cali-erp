import {
  BanknoteIcon,
  BoxesIcon,
  CircleDollarSignIcon,
  CreditCardIcon,
  PercentIcon,
  ReceiptIcon,
  ShoppingCartIcon,
  TriangleAlertIcon,
  WalletIcon,
} from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency, formatPercent, formatQuantity } from "@/lib/format"
import { DashboardAlerts } from "@/modules/dashboard/components/dashboard-alerts"
import { DashboardChart } from "@/modules/dashboard/components/dashboard-charts"
import { DashboardFiltersBar } from "@/modules/dashboard/components/dashboard-filters"
import { DashboardShortcuts } from "@/modules/dashboard/components/dashboard-shortcuts"
import { useDashboard } from "@/modules/dashboard/hooks/use-dashboard"

export function DashboardPage() {
  const dashboard = useDashboard()
  const data = dashboard.data

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dashboard"
        description="Visão geral de vendas, financeiro e estoque."
      />

      <DashboardFiltersBar
        filters={dashboard.filters}
        locations={dashboard.locations}
        onPresetChange={dashboard.setPreset}
        onStartDateChange={dashboard.setStartDate}
        onEndDateChange={dashboard.setEndDate}
        onLocationChange={dashboard.setLocationId}
      />

      {dashboard.loading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-24 w-full" />
          ))}
        </div>
      ) : dashboard.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar dashboard</AlertTitle>
          <AlertDescription>{dashboard.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={dashboard.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatCard
              label="Faturamento"
              value={formatCurrency(data.sales.revenue)}
              tone="primary"
              icon={CircleDollarSignIcon}
            />
            <StatCard
              label="Vendas"
              value={formatQuantity(data.sales.count)}
              tone="info"
              icon={ReceiptIcon}
            />
            <StatCard
              label="Ticket médio"
              value={formatCurrency(data.sales.averageTicket)}
              tone="success"
              icon={ShoppingCartIcon}
            />
            <StatCard
              label="Resultado"
              value={formatCurrency(data.sales.profit)}
              tone="warning"
              icon={BanknoteIcon}
            />
            <StatCard
              label="Margem"
              value={formatPercent(data.sales.marginPercent)}
              tone="info"
              icon={PercentIcon}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <DashboardChart series={data.series} />
            </div>
            <div className="flex flex-col gap-3">
              <StatCard
                label="Saldo total das contas"
                value={formatCurrency(data.financial.totalBalance)}
                tone="primary"
                icon={WalletIcon}
              />
              <StatCard
                label="Total a receber"
                value={formatCurrency(data.financial.totalReceivable)}
                tone="success"
                icon={BanknoteIcon}
              />
              <StatCard
                label="Total a pagar"
                value={formatCurrency(data.financial.totalPayable)}
                tone="warning"
                icon={CreditCardIcon}
              />
              <StatCard
                label="Vencidos"
                value={formatCurrency(
                  data.financial.overdueReceivable + data.financial.overduePayable,
                )}
                tone="warning"
                icon={TriangleAlertIcon}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard
              label="Valor em estoque"
              value={formatCurrency(data.stock.totalValue)}
              tone="primary"
              icon={BoxesIcon}
            />
            <StatCard
              label="Abaixo do mínimo"
              value={formatQuantity(data.stock.belowMinimumCount)}
              tone="warning"
              icon={TriangleAlertIcon}
            />
            <StatCard
              label="Sem movimentação"
              value={formatQuantity(data.stock.withoutMovementCount)}
              tone="info"
              icon={BoxesIcon}
            />
          </div>

          <DashboardAlerts alerts={data.alerts} />

          <DashboardShortcuts />
        </>
      ) : null}
    </div>
  )
}
