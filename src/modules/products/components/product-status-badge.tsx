import { Badge } from "@/view/components/ui/badge"

export function ProductStatusBadge({ isActive }: { isActive: boolean }) {
  if (isActive) {
    return <Badge variant="success">Ativo</Badge>
  }

  return <Badge variant="secondary">Inativo</Badge>
}
