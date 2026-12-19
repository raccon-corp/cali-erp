import * as React from "react"

import { useNavigate } from "react-router-dom"

import { usePdv } from "@/modules/sales/hooks/use-pdv"
import type {
  KitSaleOption,
  PdvCustomer,
} from "@/modules/sales/hooks/use-pdv"
import type { PdvVariantResult } from "@/modules/sales/repositories/sales-support-repository"
import type { PdvPaymentDraft } from "@/modules/sales/lib/payment"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { formatCurrency, formatPercent } from "@/lib/format"
import { formatDecimalInput, parseDecimalInput } from "@/lib/parse-decimal"
import { paymentFeeAmount, paymentNetAmount } from "@/modules/sales/lib/payment"
import { lineSubtotal, lineTotal } from "@/modules/sales/lib/pdv-cart"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CurrencyInput } from "@/components/ui/currency-input"
import { DecimalInput } from "@/components/ui/decimal-input"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast"
import {
  MinusIcon,
  PlusIcon,
  ShoppingCartIcon,
  TrashIcon,
  WalletIcon,
} from "lucide-react"

export function PdvPage() {
  const navigate = useNavigate()
  const pdv = usePdv()

  const [searchTerm, setSearchTerm] = React.useState("")
  const [variantResults, setVariantResults] = React.useState<PdvVariantResult[]>([])
  const [kitResults, setKitResults] = React.useState<KitSaleOption[]>([])
  const [searching, setSearching] = React.useState(false)

  const [customerSearch, setCustomerSearch] = React.useState("")
  const [customerResults, setCustomerResults] = React.useState<PdvCustomer[]>([])
  const [customerOpen, setCustomerOpen] = React.useState(false)

  const [cartSheetOpen, setCartSheetOpen] = React.useState(false)
  const [discountConfirmOpen, setDiscountConfirmOpen] = React.useState(false)
  const [finalizeError, setFinalizeError] = React.useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(searchTerm, 300)
  const debouncedCustomerSearch = useDebouncedValue(customerSearch, 300)

  // Product/kit search.
  React.useEffect(() => {
    let cancelled = false

    void (async () => {
      setSearching(true)
      const [variants, kits] = await Promise.all([
        pdv.supportRepo.searchVariants(debouncedSearch, pdv.locationId),
        pdv.kitsRepo.searchActiveWithItems(debouncedSearch),
      ])

      if (cancelled) {
        return
      }

      if (!variants.error) {
        setVariantResults(variants.data)
      }
      if (!kits.error) {
        setKitResults(kits.data)
      }
      setSearching(false)
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, pdv.locationId])

  // Customer search.
  React.useEffect(() => {
    if (!customerOpen) {
      return
    }

    let cancelled = false

    void (async () => {
      const result = await pdv.customersRepo.search(debouncedCustomerSearch, 10)

      if (cancelled) {
        return
      }

      if (!result.error) {
        setCustomerResults(
          result.data.map((customer) => ({
            id: customer.id,
            name: customer.name,
            document: customer.document,
          })),
        )
      }
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedCustomerSearch, customerOpen])

  const handleFinalize = async () => {
    setFinalizeError(null)
    const result = await pdv.finalize()

    if (result.error) {
      setFinalizeError(result.message ?? "Não foi possível concluir a venda.")
      return
    }

    toast.add({ title: "Sucesso", description: "Venda confirmada.", type: "success" })

    if (pdv.lastSale) {
      navigate(`/vendas/${pdv.lastSale.saleId}/comprovante`)
    }
  }

  const requestFinalize = () => {
    if (pdv.needsAuthorization) {
      setDiscountConfirmOpen(true)
      return
    }
    void handleFinalize()
  }

  const hasSearchResults = variantResults.length > 0 || kitResults.length > 0

  return (
    <div className="mx-auto flex w-full max-w-none flex-col gap-6">
      {!pdv.cashSession && (
        <Alert>
          <AlertTitle>Nenhum caixa aberto</AlertTitle>
          <AlertDescription>
            Para registrar vendas é necessário abrir uma sessão de caixa.
          </AlertDescription>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate("/vendas/caixa")}
          >
            Abrir caixa
          </Button>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_24rem]">
        {/* Search + cart */}
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar produto ou kit (nome, código, SKU, código de barras)…"
              className="h-11 text-base"
            />
          </div>

          {searching ? (
            <p className="text-sm text-muted-foreground">Buscando…</p>
          ) : searchTerm.trim() && !hasSearchResults ? (
            <p className="text-sm text-muted-foreground">Nenhum resultado.</p>
          ) : (
            <div className="flex flex-col gap-1">
              {variantResults.map((variant) => (
                <button
                  key={`v-${variant.variantId}`}
                  type="button"
                  onClick={() => pdv.addVariant(variant)}
                  className="flex items-center justify-between gap-3 rounded-xl bg-card px-4 py-3 text-left text-sm ring-1 ring-foreground/10 transition hover:bg-muted/50"
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{variant.productName}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {variant.productCode} · {variant.sku}
                      {variant.attributes !== "—" ? ` · ${variant.attributes}` : ""}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="text-xs text-muted-foreground">
                      Estoque: {formatDecimalInput(variant.availableQuantity) || "0"}
                    </span>
                    <span className="font-medium text-primary">
                      {formatCurrency(variant.salePrice)}
                    </span>
                    <PlusIcon className="size-4" />
                  </div>
                </button>
              ))}

              {kitResults.map((kit) => (
                <button
                  key={`k-${kit.id}`}
                  type="button"
                  onClick={() => pdv.addKit(kit)}
                  className="flex items-center justify-between gap-3 rounded-xl bg-card px-4 py-3 text-left text-sm ring-1 ring-foreground/10 transition hover:bg-muted/50"
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{kit.name}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {kit.code} · Kit com {kit.items.length} componentes
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Badge variant="outline">Kit</Badge>
                    <span className="font-medium text-primary">
                      {formatCurrency(kit.salePrice)}
                    </span>
                    <PlusIcon className="size-4" />
                  </div>
                </button>
              ))}
            </div>
          )}

          <CartTable
            lines={pdv.lines}
            onQuantityChange={pdv.setLineQuantity}
            onRemove={pdv.removeLine}
          />
        </div>

        {/* Summary panel */}
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Cliente e vendedor</CardTitle>
            </CardHeader>
            <CardContent>
              {pdv.customer ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">{pdv.customer.name}</span>
                    {pdv.customer.document && (
                      <span className="truncate text-xs text-muted-foreground">
                        {pdv.customer.document}
                      </span>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      pdv.setCustomer(null)
                    }}
                  >
                    Remover
                  </Button>
                </div>
              ) : (
                <Button variant="outline" onClick={() => setCustomerOpen(true)}>
                  Selecionar cliente
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pagamentos</CardTitle>
            </CardHeader>
            <CardContent>
              <PaymentsPanel
                payments={pdv.payments}
                paymentMethods={pdv.paymentMethods}
                accounts={pdv.accounts}
                accountId={pdv.accountId}
                remaining={pdv.remaining}
                total={pdv.total}
                onAdd={pdv.addPayment}
                onUpdate={pdv.updatePayment}
                onRemove={pdv.removePayment}
                onAccountChange={pdv.setAccountId}
              />
            </CardContent>
          </Card>

          <Card tone="primary">
            <CardContent>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(pdv.subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Desconto (itens)</span>
                  <span className="text-destructive">
                    -{formatCurrency(pdv.itemDiscount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">Desconto (venda)</span>
                  <CurrencyInput
                    value={pdv.saleDiscountText}
                    onValueChange={pdv.setSaleDiscountText}
                    className="w-32"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-border/60 pt-2">
                  <span className="font-medium">Total</span>
                  <span className="font-heading text-2xl font-semibold text-primary">
                    {formatCurrency(pdv.total)}
                  </span>
                </div>
                {pdv.remaining > 0 ? (
                  <p className="text-xs text-warning">
                    Falta {formatCurrency(pdv.remaining)} nos pagamentos.
                  </p>
                ) : pdv.remaining < 0 ? (
                  <p className="text-xs text-warning">
                    Pagamentos excedem em {formatCurrency(Math.abs(pdv.remaining))}.
                  </p>
                ) : null}

                {finalizeError && (
                  <Alert variant="destructive">
                    <AlertTitle>Erro</AlertTitle>
                    <AlertDescription>{finalizeError}</AlertDescription>
                  </Alert>
                )}

                <Button
                  size="lg"
                  className="mt-2"
                  disabled={pdv.finalizing || pdv.lines.length === 0}
                  onClick={requestFinalize}
                >
                  {pdv.finalizing ? "Finalizando…" : "Finalizar venda"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile cart sheet */}
      <div className="lg:hidden">
        <Sheet open={cartSheetOpen} onOpenChange={setCartSheetOpen}>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>Carrinho</SheetTitle>
            </SheetHeader>
            <CartTable
              lines={pdv.lines}
              onQuantityChange={pdv.setLineQuantity}
              onRemove={pdv.removeLine}
            />
            <SheetFooter>
              <div className="flex items-center justify-between">
                <span className="font-medium">Total</span>
                <span className="font-heading text-xl font-semibold text-primary">
                  {formatCurrency(pdv.total)}
                </span>
              </div>
              <Button onClick={() => setCartSheetOpen(false)}>Ver resumo</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {/* Customer picker */}
      <CustomerPickerDialog
        open={customerOpen}
        onOpenChange={setCustomerOpen}
        search={customerSearch}
        onSearchChange={setCustomerSearch}
        results={customerResults}
        onSelect={(customer) => {
          pdv.setCustomer(customer)
          setCustomerOpen(false)
        }}
        onQuickAdd={() => navigate("/clientes/novo")}
      />

      <ConfirmDialog
        open={discountConfirmOpen}
        onOpenChange={setDiscountConfirmOpen}
        title="Desconto acima do limite"
        description={`O desconto de ${formatPercent(pdv.saleDiscountPercent)} excede o limite de ${formatPercent(pdv.discountLimitPercent)}. Confirme para autorizar.`}
        confirmLabel="Autorizar"
        destructive
        onConfirm={() => {
          pdv.authorizeDiscount()
          void handleFinalize()
        }}
      />
    </div>
  )
}

function CartTable({
  lines,
  onQuantityChange,
  onRemove,
}: {
  lines: ReturnType<typeof usePdv>["lines"]
  onQuantityChange: (key: string, quantity: number) => void
  onRemove: (key: string) => void
}) {
  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-8 text-center text-muted-foreground">
        <ShoppingCartIcon className="size-8" />
        <p className="text-sm">Carrinho vazio. Busque produtos para adicionar.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <table className="w-full text-sm">
        <thead className="bg-muted text-left">
          <tr>
            <th className="px-3 py-2 font-medium">Item</th>
            <th className="px-3 py-2 font-medium">Qtd.</th>
            <th className="px-3 py-2 text-right font-medium">Subtotal</th>
            <th className="px-3 py-2 text-right font-medium">Desconto</th>
            <th className="px-3 py-2 text-right font-medium">Total</th>
            <th className="px-3 py-2" />
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.key} className="border-t border-border/60">
              <td className="px-3 py-2">
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{line.description}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatCurrency(line.unitPrice)} / un
                  </span>
                </div>
              </td>
              <td className="px-3 py-2">
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Diminuir"
                    onClick={() => onQuantityChange(line.key, line.quantity - 1)}
                  >
                    <MinusIcon />
                  </Button>
                  <DecimalInput
                    value={formatDecimalInput(line.quantity)}
                    onValueChange={(value) =>
                      onQuantityChange(line.key, parseDecimalInput(value))
                    }
                    maxDecimals={3}
                    className="w-16"
                  />
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Aumentar"
                    onClick={() => onQuantityChange(line.key, line.quantity + 1)}
                  >
                    <PlusIcon />
                  </Button>
                </div>
              </td>
              <td className="px-3 py-2 text-right">{formatCurrency(lineSubtotal(line))}</td>
              <td className="px-3 py-2 text-right text-destructive">
                {line.discountAmount > 0 ? `-${formatCurrency(line.discountAmount)}` : "—"}
              </td>
              <td className="px-3 py-2 text-right font-medium">{formatCurrency(lineTotal(line))}</td>
              <td className="px-3 py-2 text-right">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Remover"
                  onClick={() => onRemove(line.key)}
                >
                  <TrashIcon />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function PaymentsPanel({
  payments,
  paymentMethods,
  accounts,
  accountId,
  remaining,
  total,
  onAdd,
  onUpdate,
  onRemove,
  onAccountChange,
}: {
  payments: ReturnType<typeof usePdv>["payments"]
  paymentMethods: ReturnType<typeof usePdv>["paymentMethods"]
  accounts: ReturnType<typeof usePdv>["accounts"]
  accountId: string | null
  remaining: number
  total: number
  onAdd: () => void
  onUpdate: (key: string, patch: Partial<PdvPaymentDraft>) => void
  onRemove: (key: string) => void
  onAccountChange: (id: string | null) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      {payments.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Adicione uma forma de pagamento.
        </p>
      )}

      {payments.map((payment) => (
        <div
          key={payment.key}
          className="flex flex-col gap-2 rounded-xl bg-secondary/40 p-3"
        >
          <div className="flex items-center gap-2">
            <Select
              items={Object.fromEntries(
                paymentMethods.map((method) => [method.id, method.name]),
              )}
              value={payment.paymentMethodId ?? ""}
              onValueChange={(value) =>
                onUpdate(payment.key, { paymentMethodId: value ?? null })
              }
            >
              <SelectTrigger className="flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.id} value={method.id}>
                      {method.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Remover pagamento"
              onClick={() => onRemove(payment.key)}
            >
              <TrashIcon />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Field className="flex-1">
              <FieldLabel>Valor</FieldLabel>
              <CurrencyInput
                value={formatDecimalInput(payment.amount)}
                onValueChange={(value) =>
                  onUpdate(payment.key, { amount: parseDecimalInput(value) })
                }
              />
            </Field>
            {payment.kind === "credit" && (
              <Field className="w-24">
                <FieldLabel>Parcelas</FieldLabel>
                <DecimalInput
                  value={String(payment.installments)}
                  onValueChange={(value) =>
                    onUpdate(payment.key, {
                      installments: Math.max(1, Math.trunc(parseDecimalInput(value) || 1)),
                    })
                  }
                  maxDecimals={0}
                />
              </Field>
            )}
          </div>

          {payment.feePercent > 0 && (
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>
                Taxa {formatPercent(payment.feePercent)}:{" "}
                {formatCurrency(paymentFeeAmount(payment.amount, payment.feePercent))}
              </span>
              <span>
                Líquido: {formatCurrency(paymentNetAmount(payment.amount, payment.feePercent))}
              </span>
            </div>
          )}
        </div>
      ))}

      <div className="flex flex-col gap-2">
        <Field>
          <FieldLabel>Conta financeira</FieldLabel>
          <Select
            items={Object.fromEntries(accounts.map((a) => [a.id, a.name]))}
            value={accountId ?? ""}
            onValueChange={(value) => onAccountChange(value || null)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        {total > 0 && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Restante</span>
            <span>{formatCurrency(remaining)}</span>
          </div>
        )}

        <Button variant="outline" onClick={onAdd}>
          <PlusIcon data-icon="inline-start" />
          Adicionar pagamento
        </Button>
      </div>
    </div>
  )
}

function CustomerPickerDialog({
  open,
  onOpenChange,
  search,
  onSearchChange,
  results,
  onSelect,
  onQuickAdd,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  search: string
  onSearchChange: (value: string) => void
  results: PdvCustomer[]
  onSelect: (customer: PdvCustomer) => void
  onQuickAdd: () => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Selecionar cliente</SheetTitle>
        </SheetHeader>
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar por nome ou documento…"
        />
        <div className="flex max-h-96 flex-col gap-1 overflow-y-auto">
          {results.map((customer) => (
            <button
              key={customer.id}
              type="button"
              onClick={() => onSelect(customer)}
              className="flex flex-col rounded-xl px-3 py-2 text-left text-sm hover:bg-muted"
            >
              <span className="font-medium">{customer.name}</span>
              {customer.document && (
                <span className="text-xs text-muted-foreground">
                  {customer.document}
                </span>
              )}
            </button>
          ))}
        </div>
        <SheetFooter>
          <Button variant="outline" onClick={onQuickAdd}>
            <WalletIcon data-icon="inline-start" />
            Cadastrar novo cliente
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
