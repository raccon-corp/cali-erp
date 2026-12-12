import * as React from "react"

import { formatCurrency, formatPercent } from "@/lib/format"
import {
  formatCurrencyInput,
  parseDecimalInputStrict,
} from "@/lib/parse-decimal"
import { usePaymentSimulation } from "@/modules/pricing/hooks/use-payment-simulation"
import type { PaymentMethod } from "@/modules/pricing/schemas/payment-method"
import type { VariantPricing } from "@/modules/pricing/schemas/variant-pricing"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CurrencyInput } from "@/components/ui/currency-input"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { IntegerInput } from "@/components/ui/integer-input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type PaymentSimulationPanelProps = {
  variant: VariantPricing
  methods: PaymentMethod[]
  minMarginPercent: number
}

export function PaymentSimulationPanel({
  variant,
  methods,
  minMarginPercent,
}: PaymentSimulationPanelProps) {
  const { results, loading, simulate } = usePaymentSimulation()

  const activeMethods = methods.filter((method) => method.isActive)

  const [salePrice, setSalePrice] = React.useState(
    formatCurrencyInput(
      variant.salePrice > 0 ? variant.salePrice : variant.suggestedPrice,
    ),
  )
  const [installments, setInstallments] = React.useState("1")

  React.useEffect(() => {
    setSalePrice(
      formatCurrencyInput(
        variant.salePrice > 0 ? variant.salePrice : variant.suggestedPrice,
      ),
    )
  }, [variant])

  const handleSimulate = () => {
    const price = parseDecimalInputStrict(salePrice) ?? 0
    const installmentCount = Number.parseInt(installments, 10)

    if (price <= 0 || Number.isNaN(installmentCount) || installmentCount < 1) {
      return
    }

    void simulate({
      salePrice: price,
      purchaseCost: variant.purchaseCost,
      additionalCost: variant.additionalCost,
      taxRate: variant.taxRate,
      minMarginPercent,
      methodIds: [],
      installments: installmentCount,
    })
  }

  if (activeMethods.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Nenhuma forma de pagamento ativa. Cadastre formas de pagamento para
        simular.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        <Field>
          <FieldLabel>Preço de venda</FieldLabel>
          <CurrencyInput
            value={salePrice}
            onValueChange={setSalePrice}
            placeholder="0,00"
          />
        </Field>

        <Field>
          <FieldLabel>Número de parcelas</FieldLabel>
          <IntegerInput
            value={installments}
            onValueChange={setInstallments}
            placeholder="1"
          />
        </Field>
      </div>

      <div>
        <Button variant="secondary" onClick={handleSimulate} disabled={loading}>
          {loading ? "Calculando…" : "Simular"}
        </Button>
      </div>

      {results.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Forma de pagamento</TableHead>
              <TableHead>Taxa</TableHead>
              <TableHead>Valor líquido</TableHead>
              <TableHead>Parcela</TableHead>
              <TableHead>Margem líquida</TableHead>
              <TableHead>Alerta</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result) => (
              <TableRow key={result.methodId}>
                <TableCell className="font-medium">
                  {result.methodName}
                </TableCell>
                <TableCell>{formatPercent(result.feePercent)}</TableCell>
                <TableCell>{formatCurrency(result.netAmount)}</TableCell>
                <TableCell>{formatCurrency(result.installmentAmount)}</TableCell>
                <TableCell>
                  {formatPercent(result.contributionPercent)}
                </TableCell>
                <TableCell>
                  {result.belowMinMargin ? (
                    <Badge variant="destructive">Abaixo da margem mínima</Badge>
                  ) : (
                    <Badge variant="success">OK</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <FieldDescription>
        A taxa é aplicada sobre o preço informado. A margem líquida considera
        custo, imposto e taxa da forma de pagamento.
      </FieldDescription>
    </div>
  )
}
