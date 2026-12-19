import { Badge } from "@/components/ui/badge"

import { effectiveStatus } from "@/modules/finance/lib/financial-status"
import {
  FINANCIAL_STATUS_LABELS,
  type FinancialStatus,
} from "@/modules/finance/lib/financial-labels"

type BadgeVariant =
  | "success"
  | "warning"
  | "info"
  | "destructive"
  | "secondary"

const VARIANT: Record<FinancialStatus, BadgeVariant> = {
  open: "info",
  partial: "warning",
  paid: "success",
  overdue: "destructive",
  cancelled: "secondary",
}

const PAID_LABEL: Record<"payable" | "receivable", string> = {
  payable: "Pago",
  receivable: "Recebido",
}

export function FinancialStatusBadge({
  status,
  dueDate,
  mode = "payable",
}: {
  status: FinancialStatus
  dueDate?: string | null
  mode?: "payable" | "receivable"
}) {
  const effective = effectiveStatus(status, dueDate ?? null)
  const label =
    effective === "paid" ? PAID_LABEL[mode] : FINANCIAL_STATUS_LABELS[effective]

  return <Badge variant={VARIANT[effective]}>{label}</Badge>
}
