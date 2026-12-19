import { Badge } from "@/components/ui/badge"
import type { PurchaseStatus } from "@/modules/purchases/schemas/purchase-order"

const LABELS: Record<PurchaseStatus, string> = {
  draft: "Rascunho",
  ordered: "Confirmado",
  partially_received: "Receb. parcial",
  received: "Recebido",
  cancelled: "Cancelado",
}

const VARIANTS: Record<
  PurchaseStatus,
  "secondary" | "primary" | "info" | "success" | "destructive"
> = {
  draft: "secondary",
  ordered: "primary",
  partially_received: "info",
  received: "success",
  cancelled: "destructive",
}

export function PurchaseStatusBadge({ status }: { status: PurchaseStatus }) {
  return <Badge variant={VARIANTS[status]}>{LABELS[status]}</Badge>
}
