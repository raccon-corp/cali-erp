import type {
  ManualMovementType,
  MovementDirection,
  MovementOrigin,
  StockMovementType,
} from "@/modules/inventory/schemas/stock-movement"

export const movementTypeLabels: Record<StockMovementType, string> = {
  entry: "Entrada",
  exit: "Saída",
  transfer_in: "Entrada (transferência)",
  transfer_out: "Saída (transferência)",
  loss: "Perda",
  damage: "Avaria",
  return: "Devolução",
  adjustment: "Ajuste",
  inventory: "Inventário",
}

export const manualMovementTypeLabels: Record<ManualMovementType, string> = {
  entry: "Entrada",
  exit: "Saída",
  loss: "Perda",
  damage: "Avaria",
  return: "Devolução",
  adjustment: "Ajuste",
}

export const originLabels: Record<MovementOrigin, string> = {
  purchase: "Compra",
  return: "Devolução",
  adjustment: "Ajuste",
  inventory: "Inventário",
  transfer: "Transferência",
  manual: "Manual",
  sale: "Venda",
  sale_return: "Devolução de venda",
}

export const transferStatusLabels: Record<string, string> = {
  draft: "Rascunho",
  in_transit: "Em trânsito",
  completed: "Concluída",
  cancelled: "Cancelada",
}

export const reservationStatusLabels: Record<string, string> = {
  active: "Ativa",
  consumed: "Consumida",
  released: "Liberada",
  expired: "Expirada",
}

export const locationKindLabels: Record<string, string> = {
  store: "Loja",
  warehouse: "Depósito",
  other: "Outro",
}

export function movementTypeLabel(type: string): string {
  return movementTypeLabels[type as StockMovementType] ?? type
}

export function manualMovementTypeLabel(type: string): string {
  return manualMovementTypeLabels[type as ManualMovementType] ?? type
}

export function originLabel(origin: string): string {
  return originLabels[origin as MovementOrigin] ?? origin
}

export function transferStatusLabel(status: string): string {
  return transferStatusLabels[status] ?? status
}

export function reservationStatusLabel(status: string): string {
  return reservationStatusLabels[status] ?? status
}

export function locationKindLabel(kind: string): string {
  return locationKindLabels[kind] ?? kind
}

export function directionLabel(direction: MovementDirection): string {
  return direction === 1 ? "Entrada" : "Saída"
}
