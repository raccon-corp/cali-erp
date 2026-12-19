import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { useSaleDetail } from "@/modules/sales/hooks/use-sale-detail"
import { GetCompanySettingsUseCase } from "@/modules/settings/use-cases/get-company-settings"
import type { CompanySettings } from "@/modules/settings/schemas/company-settings"
import { formatCurrency, formatDateTime, formatQuantity } from "@/lib/format"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeftIcon, PrinterIcon } from "lucide-react"

export function SaleReceiptPage() {
  const { saleId } = useParams<{ saleId: string }>()
  const navigate = useNavigate()

  const { sale, loading, error, reload } = useSaleDetail(saleId)
  const [settings, setSettings] = React.useState<CompanySettings | null>(null)

  React.useEffect(() => {
    void new GetCompanySettingsUseCase().execute().then((result) => {
      if (!result.error) {
        setSettings(result.data)
      }
    })
  }, [])

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar venda</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={reload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  if (!sale) {
    return null
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={() => navigate(`/vendas/${sale.id}`)}
        >
          <ArrowLeftIcon />
        </Button>
        <h1 className="font-heading text-xl font-semibold tracking-wider uppercase">
          Comprovante
        </h1>
        <div className="ml-auto">
          <Button onClick={() => window.print()}>
            <PrinterIcon data-icon="inline-start" />
            Imprimir
          </Button>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl rounded-xl bg-card p-8 ring-1 ring-foreground/10 print:ring-0">
        <div className="flex flex-col items-center gap-1 border-b border-border/60 pb-4 text-center">
          <h2 className="font-heading text-2xl font-semibold uppercase">
            {settings?.tradeName ?? settings?.legalName ?? "CALIMAN"}
          </h2>
          {settings?.legalName && settings?.tradeName !== settings?.legalName && (
            <p className="text-xs text-muted-foreground">{settings.legalName}</p>
          )}
          <p className="text-xs text-muted-foreground">
            {settings?.document ? `CNPJ: ${settings.document}` : ""}
          </p>
          <p className="text-xs text-muted-foreground">
            {[
              settings?.street,
              settings?.streetNumber,
              settings?.district,
              settings?.city,
              settings?.state,
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>

        <div className="flex flex-col gap-2 py-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Comprovante</span>
            <span className="font-medium">{sale.code}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Data</span>
            <span>{formatDateTime(sale.saleDate)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Cliente</span>
            <span>{sale.customerName ?? "Consumidor final"}</span>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/60 text-left text-xs text-muted-foreground">
              <th className="py-2 font-medium">Item</th>
              <th className="py-2 text-right font-medium">Qtd.</th>
              <th className="py-2 text-right font-medium">Unit.</th>
              <th className="py-2 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item) => (
              <tr key={item.id} className="border-b border-border/40">
                <td className="py-2">{item.description}</td>
                <td className="py-2 text-right">{formatQuantity(item.quantity)}</td>
                <td className="py-2 text-right">{formatCurrency(item.unitPrice)}</td>
                <td className="py-2 text-right font-medium">
                  {formatCurrency(item.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex flex-col gap-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatCurrency(sale.subtotal)}</span>
          </div>
          {sale.discountAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Desconto</span>
              <span>-{formatCurrency(sale.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-border/60 pt-2 text-base font-semibold">
            <span>Total</span>
            <span>{formatCurrency(sale.total)}</span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-1 border-t border-border/60 pt-3 text-sm">
          <p className="font-medium">Pagamento</p>
          {sale.payments.map((payment) => (
            <div key={payment.id} className="flex justify-between">
              <span>
                {payment.methodName}
                {payment.installments > 1 ? ` (${payment.installments}x)` : ""}
              </span>
              <span>{formatCurrency(payment.amount)}</span>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Obrigado pela preferência!
        </p>
      </div>
    </div>
  )
}
