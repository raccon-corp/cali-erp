import { useLocation, useNavigate } from "react-router-dom"

import { PriceAdjustmentForm } from "@/modules/pricing/components/price-adjustment-form"
import { Button } from "@/components/ui/button"
import { ArrowLeftIcon } from "lucide-react"

const SELECTED_VARIANTS_KEY = "cali:pricing:selected-variants"

function readSelectedIds(state: unknown): string[] {
  const routeState = state as { selectedIds?: string[] } | null

  if (Array.isArray(routeState?.selectedIds)) {
    return routeState.selectedIds
  }

  try {
    const stored = sessionStorage.getItem(SELECTED_VARIANTS_KEY)

    if (stored) {
      const parsed = JSON.parse(stored) as unknown

      if (Array.isArray(parsed)) {
        return parsed.filter((id): id is string => typeof id === "string")
      }
    }
  } catch {
    // ignora falhas de leitura
  }

  return []
}

function clearSelectedIds() {
  try {
    sessionStorage.removeItem(SELECTED_VARIANTS_KEY)
  } catch {
    // ignora falhas de escrita
  }
}

export function PriceAdjustmentPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const selectedIds = readSelectedIds(location.state)

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/precos")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold tracking-wider uppercase">
            Reajuste de preços
          </h1>
          <p className="text-sm text-muted-foreground">
            Aplique um reajuste em lote com prévia antes de confirmar.
          </p>
        </div>
      </header>

      <PriceAdjustmentForm
        selectedIds={selectedIds}
        onCancel={() => navigate("/precos")}
        onApplied={() => {
          clearSelectedIds()
          navigate("/precos?tab=adjustments", { replace: true })
        }}
      />
    </div>
  )
}
