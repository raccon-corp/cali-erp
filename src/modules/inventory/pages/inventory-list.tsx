import * as React from "react"

import { useSearchParams } from "react-router-dom"

import { PageHeader } from "@/components/page-header"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StockLocationsDialog } from "@/modules/inventory/components/stock-locations-dialog"
import { StockMovementDialog } from "@/modules/inventory/components/stock-movement-dialog"
import { StockMovementsTab } from "@/modules/inventory/components/stock-movements-tab"
import { StockPositionsTab } from "@/modules/inventory/components/stock-positions-tab"
import { StockReservationsTab } from "@/modules/inventory/components/stock-reservations-tab"
import { StockSummaryCards } from "@/modules/inventory/components/stock-summary-cards"
import { StockTransferDialog } from "@/modules/inventory/components/stock-transfer-dialog"
import { StockTransfersTab } from "@/modules/inventory/components/stock-transfers-tab"
import { useStockLocations } from "@/modules/inventory/hooks/use-stock-locations"
import { useStockPositions } from "@/modules/inventory/hooks/use-stock-positions"
import { useStockSummary } from "@/modules/inventory/hooks/use-stock-summary"
import { useCategories } from "@/modules/products/hooks/use-categories"
import type { StockPosition } from "@/modules/inventory/schemas/stock-position"
import type { StockVariantSearchResult } from "@/modules/inventory/schemas/stock-variant"
import {
  ArrowRightLeftIcon,
  PackagePlusIcon,
  TriangleAlertIcon,
  WarehouseIcon,
} from "lucide-react"

const TAB_VALUES = ["posicao", "movimentacoes", "transferencias", "reservas"] as const

type TabValue = (typeof TAB_VALUES)[number]

function toVariantResult(position: StockPosition): StockVariantSearchResult {
  return {
    variantId: position.variantId,
    productId: position.productId,
    productName: position.productName,
    productCode: position.productCode,
    sku: position.sku,
    barcode: position.barcode,
    attributes: position.attributes,
    isActive: position.variantActive,
    purchaseCost: 0,
    averageCost: position.averageCost,
    quantity: position.quantity,
    reservedQuantity: position.reservedQuantity,
    minStock: position.minStock,
  }
}

export function InventoryPage() {
  const [searchParams] = useSearchParams()
  const { locations } = useStockLocations()
  const { summary, reload: reloadSummary } = useStockSummary()
  const { categories } = useCategories()
  const positions = useStockPositions()

  const tabParam = searchParams.get("tab")
  const [tab, setTab] = React.useState<TabValue>(
    TAB_VALUES.includes(tabParam as TabValue)
      ? (tabParam as TabValue)
      : "posicao",
  )

  const [movementOpen, setMovementOpen] = React.useState(false)
  const [movementInitial, setMovementInitial] = React.useState<{
    locationId?: string
    variant?: StockVariantSearchResult
  } | null>(null)
  const [transferOpen, setTransferOpen] = React.useState(false)
  const [locationsOpen, setLocationsOpen] = React.useState(false)
  const [movementVariantId, setMovementVariantId] = React.useState<string | null>(
    null,
  )

  const handleSaved = () => {
    reloadSummary()
    positions.reload()
  }

  const openNewMovement = () => {
    setMovementInitial(null)
    setMovementOpen(true)
  }

  const openMoveFor = (position: StockPosition) => {
    setMovementInitial({
      locationId: position.locationId,
      variant: toVariantResult(position),
    })
    setMovementOpen(true)
  }

  const openHistoryFor = (position: StockPosition) => {
    setMovementVariantId(position.variantId)
    setTab("movimentacoes")
  }

  const openTransfer = () => {
    setTransferOpen(true)
  }

  const showBelowMinimum = () => {
    positions.setStatus("below_min")
    setTab("posicao")
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Estoque"
        description="Posição, movimentações, transferências e reservas."
        actions={
          <>
            <Button variant="secondary" onClick={() => setLocationsOpen(true)}>
              <WarehouseIcon data-icon="inline-start" />
              Locais
            </Button>
            <Button variant="outline" onClick={openTransfer}>
              <ArrowRightLeftIcon data-icon="inline-start" />
              Transferir
            </Button>
            <Button onClick={openNewMovement}>
              <PackagePlusIcon data-icon="inline-start" />
              Nova movimentação
            </Button>
          </>
        }
      />

      <StockSummaryCards
        summary={summary}
        onBelowMinimumClick={showBelowMinimum}
      />

      {summary && summary.belowMinimumCount > 0 && (
        <Alert>
          <TriangleAlertIcon />
          <AlertTitle>Estoque abaixo do mínimo</AlertTitle>
          <AlertDescription>
            {summary.belowMinimumCount} posição(ões) abaixo do estoque mínimo
            configurado.
          </AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={showBelowMinimum}>
              Ver
            </Button>
          </AlertAction>
        </Alert>
      )}

      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (typeof value === "string" && TAB_VALUES.includes(value as TabValue)) {
            setTab(value as TabValue)
          }
        }}
      >
        <TabsList>
          <TabsTrigger value="posicao">Posição</TabsTrigger>
          <TabsTrigger value="movimentacoes">Movimentações</TabsTrigger>
          <TabsTrigger value="transferencias">Transferências</TabsTrigger>
          <TabsTrigger value="reservas">Reservas</TabsTrigger>
        </TabsList>

        <TabsContent value="posicao">
          <StockPositionsTab
            positions={positions}
            locations={locations}
            categories={categories}
            onMove={openMoveFor}
            onHistory={openHistoryFor}
            onTransfer={openTransfer}
          />
        </TabsContent>

        <TabsContent value="movimentacoes">
          <StockMovementsTab variantId={movementVariantId} />
        </TabsContent>

        <TabsContent value="transferencias">
          <StockTransfersTab />
        </TabsContent>

        <TabsContent value="reservas">
          <StockReservationsTab />
        </TabsContent>
      </Tabs>

      <StockMovementDialog
        open={movementOpen}
        onOpenChange={setMovementOpen}
        locations={locations}
        initial={movementInitial}
        onSaved={handleSaved}
      />

      <StockTransferDialog
        open={transferOpen}
        onOpenChange={setTransferOpen}
        locations={locations}
        onSaved={handleSaved}
      />

      <StockLocationsDialog
        open={locationsOpen}
        onOpenChange={setLocationsOpen}
      />
    </div>
  )
}
