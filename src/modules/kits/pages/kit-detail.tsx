import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { useKitDetail } from "@/modules/kits/hooks/use-kit-detail"
import { SetKitActiveUseCase } from "@/modules/kits/use-cases/set-kit-active"
import { formatCurrency, formatPercent, formatQuantity } from "@/lib/format"
import { StatCard } from "@/components/stat-card"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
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
  BoxesIcon,
  CircleDollarSignIcon,
  PackageIcon,
  PencilIcon,
  PowerIcon,
  PowerOffIcon,
  WalletIcon,
} from "lucide-react"

export function KitDetailPage() {
  const { kitId } = useParams<{ kitId: string }>()
  const navigate = useNavigate()

  const { kit, loading, error, reload } = useKitDetail(kitId)

  const setActiveUseCase = React.useMemo(() => new SetKitActiveUseCase(), [])
  const [toggling, setToggling] = React.useState(false)
  const [toggleOpen, setToggleOpen] = React.useState(false)

  const handleToggleActive = async () => {
    if (!kit) {
      return
    }

    setToggling(true)
    const result = await setActiveUseCase.execute(kit.id, !kit.isActive)
    setToggling(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: kit.isActive ? "Kit desativado." : "Kit ativado.",
      type: "success",
    })
    setToggleOpen(false)
    reload()
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar kit</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  if (!kit) {
    return null
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/kits")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <PackageIcon className="size-6" />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
              {kit.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{kit.code}</span>
              {kit.isActive ? (
                <Badge variant="success">Ativo</Badge>
              ) : (
                <Badge variant="secondary">Inativo</Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          <Button
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => navigate(`/kits/${kit.id}/editar`)}
          >
            <PencilIcon data-icon="inline-start" />
            Editar
          </Button>
          <AlertDialog open={toggleOpen} onOpenChange={setToggleOpen}>
            <AlertDialogTrigger
              render={
                <Button variant={kit.isActive ? "outline" : "default"} className="flex-1 sm:flex-none">
                  {kit.isActive ? (
                    <PowerOffIcon data-icon="inline-start" />
                  ) : (
                    <PowerIcon data-icon="inline-start" />
                  )}
                  {kit.isActive ? "Desativar" : "Ativar"}
                </Button>
              }
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {kit.isActive ? "Desativar kit" : "Ativar kit"}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {kit.isActive
                    ? `Deseja desativar o kit "${kit.name}"?`
                    : `Deseja ativar o kit "${kit.name}"?`}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  variant={kit.isActive ? "destructive" : "default"}
                  disabled={toggling}
                  onClick={() => void handleToggleActive()}
                >
                  {toggling ? "Aguarde…" : "Confirmar"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Preço de venda"
          value={formatCurrency(kit.salePrice)}
          tone="primary"
          icon={CircleDollarSignIcon}
        />
        <StatCard
          label="Custo total"
          value={formatCurrency(kit.totalCost)}
          tone="warning"
          icon={WalletIcon}
        />
        <StatCard
          label="Margem"
          value={formatPercent(kit.desiredMarginPercent)}
          tone="success"
          icon={BoxesIcon}
        />
        <StatCard
          label="Disponível"
          value={formatQuantity(kit.availableQuantity)}
          tone="info"
          icon={PackageIcon}
        />
      </div>

      {kit.description && (
        <p className="text-sm text-muted-foreground">{kit.description}</p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Componentes</CardTitle>
        </CardHeader>
        <CardContent>
          {kit.items.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <PackageIcon />
                </EmptyMedia>
                <EmptyTitle>Sem componentes</EmptyTitle>
                <EmptyDescription>
                  Este kit não possui componentes cadastrados.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Quantidade</TableHead>
                  <TableHead>Custo médio</TableHead>
                  <TableHead>Custo total</TableHead>
                  <TableHead>Estoque</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kit.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">{item.productName}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {item.productCode} · {item.sku}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{formatQuantity(item.quantity)}</TableCell>
                    <TableCell>{formatCurrency(item.averageCost)}</TableCell>
                    <TableCell>
                      {formatCurrency(item.averageCost * item.quantity)}
                    </TableCell>
                    <TableCell>{formatQuantity(item.availableQuantity)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
