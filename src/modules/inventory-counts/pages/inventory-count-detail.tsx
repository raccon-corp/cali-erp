import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { InventoryCountStatusBadge } from "@/modules/inventory-counts/components/inventory-count-status-badge"
import { useInventoryCount } from "@/modules/inventory-counts/hooks/use-inventory-count"
import { useInventoryCountActions } from "@/modules/inventory-counts/hooks/use-inventory-count-actions"
import type { InventoryCountItem } from "@/modules/inventory-counts/schemas/inventory-count"
import { parseDecimalInput } from "@/lib/parse-decimal"
import { formatDateTime, formatQuantity } from "@/lib/format"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DecimalInput } from "@/components/ui/decimal-input"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import {
  ArrowLeftIcon,
  BanIcon,
  CheckIcon,
  ClipboardListIcon,
  HistoryIcon,
  PlayIcon,
  ScanBarcodeIcon,
} from "lucide-react"

function currentQuantity(
  quantities: Record<string, string>,
  item: InventoryCountItem,
): number {
  const raw = quantities[item.id]
  if (raw !== undefined) {
    return parseDecimalInput(raw)
  }
  return item.countedQuantity ?? 0
}

export function InventoryCountDetailPage() {
  const { countId } = useParams<{ countId: string }>()
  const navigate = useNavigate()
  const { count, loading, error, reload } = useInventoryCount(countId)
  const actions = useInventoryCountActions(reload)

  const [quantities, setQuantities] = React.useState<Record<string, string>>({})
  const [barcode, setBarcode] = React.useState("")
  const [confirmApprove, setConfirmApprove] = React.useState(false)
  const [confirmCancel, setConfirmCancel] = React.useState(false)

  React.useEffect(() => {
    setQuantities({})
  }, [count?.id, count?.status])

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (error || !count) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar inventário</AlertTitle>
        <AlertDescription>{error ?? "Inventário não encontrado."}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  const isCounting = count.status === "counting"

  const setQuantity = (itemId: string, value: string) => {
    setQuantities((prev) => ({ ...prev, [itemId]: value }))
  }

  const handleScan = async () => {
    const term = barcode.trim()
    if (!term) {
      return
    }

    const result = await actions.searchVariant(term)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    const results = result.data
    const lower = term.toLowerCase()
    const variant =
      results.find(
        (v) =>
          v.barcode === term ||
          v.sku.toLowerCase() === lower ||
          v.productCode.toLowerCase() === lower,
      ) ?? (results.length === 1 ? results[0] : null)

    if (!variant) {
      toast.add({
        title: "Produto não encontrado",
        description: "Nenhuma variação corresponde ao código informado.",
        type: "warning",
      })
      return
    }

    const item = count.items.find((i) => i.variantId === variant.variantId)

    if (!item) {
      toast.add({
        title: "Fora do escopo",
        description: "Este produto não faz parte desta contagem.",
        type: "warning",
      })
      return
    }

    const nextValue = currentQuantity(quantities, item) + 1

    setQuantities((prev) => ({ ...prev, [item.id]: String(nextValue) }))
    setBarcode("")

    toast.add({
      title: "Contado",
      description: `${variant.productName} · ${formatQuantity(nextValue)}`,
      type: "info",
    })
  }

  const handleSave = async () => {
    const changedItems = count.items
      .filter((item) => quantities[item.id] !== undefined)
      .map((item) => ({
        countItemId: item.id,
        variantId: item.variantId,
        quantity: parseDecimalInput(quantities[item.id]),
      }))

    if (changedItems.length === 0) {
      toast.add({
        title: "Nada a salvar",
        description: "Nenhuma contagem foi alterada.",
        type: "info",
      })
      return
    }

    const result = await actions.record({ countId: count.id, items: changedItems })

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Contagem salva.",
      type: "success",
    })
  }

  const handleStart = async () => {
    const result = await actions.start(count.id)
    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }
    toast.add({ title: "Sucesso", description: "Contagem iniciada.", type: "success" })
  }

  const handleFinish = async () => {
    const result = await actions.finish(count.id)
    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }
    toast.add({ title: "Sucesso", description: "Contagem finalizada.", type: "success" })
  }

  const handleApprove = async () => {
    const result = await actions.approve(count.id)
    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }
    toast.add({ title: "Sucesso", description: "Ajustes aprovados.", type: "success" })
  }

  const handleCancel = async () => {
    const result = await actions.cancel(count.id)
    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }
    toast.add({ title: "Sucesso", description: "Inventário cancelado.", type: "success" })
  }

  const divergences = count.items.filter(
    (item) => item.divergence !== null && item.divergence !== 0,
  )
  const countedItems = count.items.filter(
    (item) => item.countedQuantity !== null,
  ).length

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/inventario")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
            {count.code}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{count.locationName ?? "Sem local"}</span>
            <span>·</span>
            <span>{count.type === "full" ? "Completo" : "Parcial"}</span>
            {count.blindCount && (
              <>
                <span>·</span>
                <span>Contagem cega</span>
              </>
            )}
            <span>·</span>
            <span>
              {countedItems}/{count.items.length} contados
            </span>
            <InventoryCountStatusBadge status={count.status} />
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          {count.status === "draft" && (
            <Button
              className="flex-1 sm:flex-none"
              onClick={() => void handleStart()}
            >
              <PlayIcon data-icon="inline-start" />
              Iniciar contagem
            </Button>
          )}

          {isCounting && (
            <Button
              variant="secondary"
              className="flex-1 sm:flex-none"
              onClick={() => void handleFinish()}
            >
              <CheckIcon data-icon="inline-start" />
              Finalizar
            </Button>
          )}

          {count.status === "review" && (
            <Button
              className="flex-1 sm:flex-none"
              onClick={() => setConfirmApprove(true)}
            >
              <CheckIcon data-icon="inline-start" />
              Aprovar ajustes
            </Button>
          )}

          {count.status !== "approved" && count.status !== "cancelled" && (
            <Button
              variant="destructive"
              className="flex-1 sm:flex-none"
              onClick={() => setConfirmCancel(true)}
            >
              <BanIcon data-icon="inline-start" />
              Cancelar
            </Button>
          )}
        </div>
      </header>

      <Tabs defaultValue="contagem">
        <TabsList>
          <TabsTrigger value="contagem">Contagem</TabsTrigger>
          <TabsTrigger value="divergencias">Divergências</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="contagem">
          <div className="flex flex-col gap-4">
            {isCounting && (
              <Card tone="info">
                <CardHeader>
                  <CardTitle>Leitura por código de barras</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <Input
                        value={barcode}
                        onChange={(event) => setBarcode(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault()
                            void handleScan()
                          }
                        }}
                        placeholder="Escaneie ou digite código de barras / SKU"
                        autoFocus
                      />
                    </div>
                    <Button onClick={() => void handleScan()}>
                      <ScanBarcodeIcon data-icon="inline-start" />
                      Contar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Itens</CardTitle>
              </CardHeader>
              <CardContent>
                {count.items.length === 0 ? (
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <ClipboardListIcon />
                      </EmptyMedia>
                      <EmptyTitle>Nenhum item no escopo</EmptyTitle>
                      <EmptyDescription>
                        Este inventário não possui itens para contar.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <Table containerClassName="md:max-h-none">
                        <TableHeader>
                          <TableRow>
                            <TableHead>Produto</TableHead>
                            {!count.blindCount && (
                              <TableHead className="text-right">
                                Esperado
                              </TableHead>
                            )}
                            <TableHead className="text-right">Contado</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {count.items.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell>
                                <div className="flex min-w-0 flex-col">
                                  <span className="truncate font-medium">
                                    {item.productName}
                                  </span>
                                  <span className="truncate text-xs text-muted-foreground">
                                    {item.productCode} · {item.sku}
                                    {item.attributes !== "—"
                                      ? ` · ${item.attributes}`
                                      : ""}
                                  </span>
                                </div>
                              </TableCell>
                              {!count.blindCount && (
                                <TableCell className="text-right">
                                  {formatQuantity(item.expectedQuantity)}
                                </TableCell>
                              )}
                              <TableCell className="w-32 text-right">
                                {isCounting ? (
                                  <DecimalInput
                                    value={
                                      quantities[item.id] ??
                                      (item.countedQuantity !== null
                                        ? String(item.countedQuantity)
                                        : "")
                                    }
                                    onValueChange={(value) =>
                                      setQuantity(item.id, value)
                                    }
                                    maxDecimals={3}
                                    placeholder="0"
                                    className="text-right"
                                  />
                                ) : (
                                  <span className="font-medium">
                                    {formatQuantity(
                                      currentQuantity(quantities, item),
                                    )}
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {isCounting && (
                      <div className="flex justify-end">
                        <Button
                          disabled={actions.pending === "record"}
                          onClick={() => void handleSave()}
                        >
                          {actions.pending === "record"
                            ? "Salvando…"
                            : "Salvar contagem"}
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="divergencias">
          <Card>
            <CardHeader>
              <CardTitle>Divergências</CardTitle>
            </CardHeader>
            <CardContent>
              {divergences.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <ClipboardListIcon />
                    </EmptyMedia>
                    <EmptyTitle>Sem divergências</EmptyTitle>
                    <EmptyDescription>
                      Nenhuma diferença entre o esperado e o contado.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="overflow-x-auto">
                  <Table containerClassName="md:max-h-none">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produto</TableHead>
                        <TableHead className="text-right">Esperado</TableHead>
                        <TableHead className="text-right">Contado</TableHead>
                        <TableHead className="text-right">Divergência</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {divergences.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate font-medium">
                                {item.productName}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {item.sku}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {formatQuantity(item.expectedQuantity)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatQuantity(item.countedQuantity ?? 0)}
                          </TableCell>
                          <TableCell
                            className={`text-right font-medium ${(item.divergence ?? 0) < 0 ? "text-destructive" : "text-success"}`}
                          >
                            {formatQuantity(item.divergence ?? 0)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="historico">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de contagens</CardTitle>
            </CardHeader>
            <CardContent>
              {count.entries.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <HistoryIcon />
                    </EmptyMedia>
                    <EmptyTitle>Sem histórico</EmptyTitle>
                    <EmptyDescription>
                      As contagens registradas aparecerão aqui.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="overflow-x-auto">
                  <Table containerClassName="md:max-h-none">
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produto</TableHead>
                        <TableHead className="text-right">Quantidade</TableHead>
                        <TableHead>Data</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {count.entries.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell>
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate font-medium">
                                {entry.productName}
                              </span>
                              <span className="truncate text-xs text-muted-foreground">
                                {entry.sku}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            {formatQuantity(entry.quantity)}
                          </TableCell>
                          <TableCell>{formatDateTime(entry.countedAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={confirmApprove}
        onOpenChange={setConfirmApprove}
        title="Aprovar ajustes de inventário"
        description="As divergências serão aplicadas como movimentos de estoque. Esta ação não poderá ser desfeita."
        confirmLabel="Aprovar ajustes"
        onConfirm={handleApprove}
      />

      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        title="Cancelar inventário"
        description={`Deseja cancelar o inventário ${count.code}?`}
        confirmLabel="Cancelar inventário"
        destructive
        onConfirm={handleCancel}
      />
    </div>
  )
}
