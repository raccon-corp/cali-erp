import { Badge } from "@/components/ui/badge"
import {
  movementTypeLabel,
  originLabel,
  reservationStatusLabel,
  transferStatusLabel,
} from "@/modules/inventory/lib/stock-labels"

export function MovementTypeBadge({
  type,
  direction,
  reversed,
  isReversal,
}: {
  type: string
  direction?: 1 | -1
  reversed?: boolean
  isReversal?: boolean
}) {
  const base = isReversal
    ? `Estorno de ${movementTypeLabel(type)}`
    : movementTypeLabel(type)

  const suffix =
    type === "adjustment" && direction
      ? direction === 1
        ? " (+) "
        : " (−) "
      : ""

  return (
    <Badge variant={isReversal ? "outline" : reversed ? "secondary" : "default"}>
      {base}
      {suffix}
    </Badge>
  )
}

export function OriginBadge({ origin }: { origin: string }) {
  return <Badge variant="ghost">{originLabel(origin)}</Badge>
}

export function TransferStatusBadge({ status }: { status: string }) {
  const variant =
    status === "completed"
      ? "success"
      : status === "cancelled"
        ? "destructive"
        : status === "in_transit"
          ? "info"
          : "secondary"

  return <Badge variant={variant}>{transferStatusLabel(status)}</Badge>
}

export function ReservationStatusBadge({ status }: { status: string }) {
  const variant =
    status === "active"
      ? "info"
      : status === "consumed"
        ? "success"
        : status === "expired"
          ? "warning"
          : "secondary"

  return <Badge variant={variant}>{reservationStatusLabel(status)}</Badge>
}

export function PositionStatusBadge({
  belowMinimum,
  quantity,
}: {
  belowMinimum: boolean
  quantity: number
}) {
  if (belowMinimum) {
    return <Badge variant="warning">Abaixo do mínimo</Badge>
  }

  if (quantity <= 0) {
    return <Badge variant="secondary">Zerado</Badge>
  }

  return <Badge variant="success">OK</Badge>
}
