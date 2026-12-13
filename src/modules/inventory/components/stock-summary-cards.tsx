import { formatCurrency, formatQuantity } from "@/lib/format"
import { StatCard } from "@/modules/products/components/stat-card"
import type { StockSummary } from "@/modules/inventory/schemas/stock-summary"
import {
  BoxesIcon,
  LockIcon,
  TriangleAlertIcon,
  WalletIcon,
} from "lucide-react"

export function StockSummaryCards({
  summary,
  onBelowMinimumClick,
}: {
  summary: StockSummary | null
  onBelowMinimumClick: () => void
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Itens em estoque"
        value={summary ? formatQuantity(summary.totalQuantity) : "—"}
        tone="primary"
        icon={BoxesIcon}
      />
      <StatCard
        label="Valor em estoque"
        value={summary ? formatCurrency(summary.totalValue) : "—"}
        tone="success"
        icon={WalletIcon}
      />
      <StatCard
        label="Reservado"
        value={summary ? formatQuantity(summary.reservedQuantity) : "—"}
        tone="info"
        icon={LockIcon}
      />
      <button
        type="button"
        onClick={onBelowMinimumClick}
        className="text-left"
      >
        <StatCard
          label="Abaixo do mínimo"
          value={summary ? String(summary.belowMinimumCount) : "—"}
          tone="warning"
          icon={TriangleAlertIcon}
        />
      </button>
    </div>
  )
}
