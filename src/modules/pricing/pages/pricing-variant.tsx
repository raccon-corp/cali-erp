import { useNavigate, useParams } from "react-router-dom"

import { PaymentSimulationPanel } from "@/modules/pricing/components/payment-simulation-panel"
import { PriceHistoryTable } from "@/modules/pricing/components/price-history-table"
import { PricingForm } from "@/modules/pricing/components/pricing-form"
import { PricingStatusBadge } from "@/modules/pricing/components/pricing-status-badge"
import { usePaymentMethods } from "@/modules/pricing/hooks/use-payment-methods"
import { usePricingSettings } from "@/modules/pricing/hooks/use-pricing-settings"
import { useTaxes } from "@/modules/pricing/hooks/use-taxes"
import { useVariantPricing } from "@/modules/pricing/hooks/use-variant-pricing"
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
import { ArrowLeftIcon, TagIcon } from "lucide-react"

export function PricingVariantPage() {
  const { variantId } = useParams<{ variantId: string }>()
  const navigate = useNavigate()

  const { variant, loading, error, reload } = useVariantPricing(variantId)
  const { taxes } = useTaxes()
  const { methods } = usePaymentMethods()
  const { settings } = usePricingSettings()

  const minMarginPercent = settings?.minMarginPercent ?? 0

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    )
  }

  if (error || !variant) {
    if (error === "Variação não encontrada.") {
      return (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TagIcon />
            </EmptyMedia>
            <EmptyTitle>Variação não encontrada</EmptyTitle>
            <EmptyDescription>
              A variação que você procura não existe ou foi removida.
            </EmptyDescription>
          </EmptyHeader>
          <Button variant="outline" onClick={() => navigate("/precos")}>
            Voltar para preços
          </Button>
        </Empty>
      )
    }

    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar variação</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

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
          <h1 className="font-heading truncate text-2xl font-semibold tracking-wider uppercase">
            {variant.productName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{variant.sku}</span>
            {variant.attributes !== "—" && (
              <>
                <span>·</span>
                <span>{variant.attributes}</span>
              </>
            )}
            {variant.categoryName && (
              <>
                <span>·</span>
                <span>{variant.categoryName}</span>
              </>
            )}
            <PricingStatusBadge status={variant.status} />
          </div>
        </div>
      </header>

      <Tabs defaultValue="pricing">
        <TabsList>
          <TabsTrigger value="pricing">Precificação</TabsTrigger>
          <TabsTrigger value="simulation">Simulação</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
        </TabsList>
        <TabsContent value="pricing" className="pt-6">
          <PricingForm
            variant={variant}
            taxes={taxes}
            minMarginPercent={minMarginPercent}
            onSaved={reload}
          />
        </TabsContent>
        <TabsContent value="simulation" className="pt-6">
          <PaymentSimulationPanel
            variant={variant}
            methods={methods}
            minMarginPercent={minMarginPercent}
          />
        </TabsContent>
        <TabsContent value="history" className="pt-6">
          <PriceHistoryTable variantId={variant.variantId} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
