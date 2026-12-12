import { Badge } from "@/components/ui/badge"
import type { VariantPricingStatus } from "@/modules/pricing/schemas/variant-pricing"

type BadgeVariant =
  | "success"
  | "warning"
  | "destructive"
  | "secondary"

const CONFIG: Record<VariantPricingStatus, { label: string; variant: BadgeVariant }> = {
  ok: { label: "OK", variant: "success" },
  sem_preco: { label: "Sem preço", variant: "warning" },
  abaixo_minimo: { label: "Abaixo do mínimo", variant: "destructive" },
  inativo: { label: "Inativo", variant: "secondary" },
}

export function PricingStatusBadge({ status }: { status: VariantPricingStatus }) {
  const config = CONFIG[status]

  return <Badge variant={config.variant}>{config.label}</Badge>
}
