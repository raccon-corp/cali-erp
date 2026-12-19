import { Badge } from "@/components/ui/badge"
import type { InventoryCountStatus } from "@/modules/inventory-counts/schemas/inventory-count"

const LABELS: Record<InventoryCountStatus, string> = {
  draft: "Rascunho",
  counting: "Contando",
  review: "Revisão",
  approved: "Aprovado",
  cancelled: "Cancelado",
}

const VARIANTS: Record<
  InventoryCountStatus,
  "secondary" | "info" | "warning" | "success" | "destructive"
> = {
  draft: "secondary",
  counting: "info",
  review: "warning",
  approved: "success",
  cancelled: "destructive",
}

export function InventoryCountStatusBadge({
  status,
}: {
  status: InventoryCountStatus
}) {
  return <Badge variant={VARIANTS[status]}>{LABELS[status]}</Badge>
}
