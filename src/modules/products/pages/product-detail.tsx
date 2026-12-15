import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { ProductStatusBadge } from "@/modules/products/components/product-status-badge"
import { ProductHistoryTab } from "@/modules/products/components/product-detail/history-tab"
import { ProductImagesTab } from "@/modules/products/components/product-detail/images-tab"
import { ProductOverviewTab } from "@/modules/products/components/product-detail/overview-tab"
import { ProductSuppliersTab } from "@/modules/products/components/product-detail/suppliers-tab"
import { useProduct } from "@/modules/products/hooks/use-product"
import { SetProductActiveUseCase } from "@/modules/products/use-cases/set-product-active"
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
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"
import {
  ArrowLeftIcon,
  ImageIcon,
  PackageIcon,
  PencilIcon,
  PowerIcon,
  PowerOffIcon,
} from "lucide-react"

export function ProductDetailPage() {
  const { productId } = useParams<{ productId: string }>()
  const navigate = useNavigate()

  const { product, loading, error, reload } = useProduct(productId)

  const setProductActiveUseCase = React.useMemo(
    () => new SetProductActiveUseCase(),
    [],
  )
  const [toggling, setToggling] = React.useState(false)
  const [toggleOpen, setToggleOpen] = React.useState(false)

  const handleToggleActive = async () => {
    if (!product) {
      return
    }

    setToggling(true)
    const result = await setProductActiveUseCase.execute(
      product.id,
      !product.isActive,
    )
    setToggling(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: product.isActive ? "Produto desativado." : "Produto ativado.",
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
    if (error === "Produto não encontrado.") {
      return (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PackageIcon />
            </EmptyMedia>
            <EmptyTitle>Produto não encontrado</EmptyTitle>
            <EmptyDescription>
              O produto que você procura não existe ou foi removido.
            </EmptyDescription>
          </EmptyHeader>
          <Button variant="outline" onClick={() => navigate("/produtos")}>
            Voltar para produtos
          </Button>
        </Empty>
      )
    }

    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar produto</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  if (!product) {
    return null
  }

  const primaryImage =
    product.images.find((image) => image.isPrimary) ?? product.images[0]

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate("/produtos")}
        >
          <ArrowLeftIcon />
        </Button>

        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
          {primaryImage?.url ? (
            <img
              src={primaryImage.url}
              alt={product.name}
              className="size-14 rounded-lg object-cover ring-1 ring-foreground/10"
            />
          ) : (
            <div className="flex size-14 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <ImageIcon className="size-6" />
            </div>
          )}

          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>{product.code}</span>
              {product.categoryName && (
                <>
                  <span>·</span>
                  <span>{product.categoryName}</span>
                </>
              )}
              <ProductStatusBadge isActive={product.isActive} />
            </div>
          </div>
        </div>

        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:flex-nowrap">
          <Button
            variant="outline"
            className="flex-1 sm:flex-none"
            onClick={() => navigate(`/produtos/${product.id}/editar`)}
          >
            <PencilIcon data-icon="inline-start" />
            Editar
          </Button>

          <AlertDialog open={toggleOpen} onOpenChange={setToggleOpen}>
            <AlertDialogTrigger
              render={
                <Button
                  variant={product.isActive ? "outline" : "default"}
                  className="flex-1 sm:flex-none"
                >
                  {product.isActive ? (
                    <PowerOffIcon data-icon="inline-start" />
                  ) : (
                    <PowerIcon data-icon="inline-start" />
                  )}
                  {product.isActive ? "Desativar" : "Ativar"}
                </Button>
              }
            />
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  {product.isActive ? "Desativar produto" : "Ativar produto"}
                </AlertDialogTitle>
                <AlertDialogDescription>
                  {product.isActive
                    ? `Deseja desativar o produto "${product.name}"?`
                    : `Deseja ativar o produto "${product.name}"?`}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  variant={product.isActive ? "destructive" : "default"}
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

      <Tabs defaultValue="variants">
        <TabsList>
          <TabsTrigger value="variants">Variações</TabsTrigger>
          <TabsTrigger value="images">Imagens</TabsTrigger>
          <TabsTrigger value="suppliers">Fornecedores</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
        </TabsList>
        <TabsContent value="variants">
          <ProductOverviewTab product={product} />
        </TabsContent>
        <TabsContent value="images">
          <ProductImagesTab productId={product.id} />
        </TabsContent>
        <TabsContent value="suppliers">
          <ProductSuppliersTab
            productId={product.id}
            variants={product.variants}
          />
        </TabsContent>
        <TabsContent value="history">
          <ProductHistoryTab productId={product.id} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
