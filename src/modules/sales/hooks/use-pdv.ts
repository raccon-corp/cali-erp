import * as React from "react"

import { parseDecimalInput } from "@/lib/parse-decimal"
import { roundMoney } from "@/lib/money"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { GetCompanySettingsUseCase } from "@/modules/settings/use-cases/get-company-settings"
import { EvaluatePromotionsUseCase } from "@/modules/kits/use-cases/evaluate-promotions"
import { ConfirmSaleUseCase } from "@/modules/sales/use-cases/confirm-sale"
import { GetOpenCashSessionUseCase } from "@/modules/sales/use-cases/get-open-cash-session"
import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import { SalesSupportRepository } from "@/modules/sales/repositories/sales-support-repository"
import type { PdvVariantResult } from "@/modules/sales/repositories/sales-support-repository"
import type { PaymentMethodOption } from "@/modules/sales/repositories/sales-support-repository"
import { KitsRepository } from "@/modules/kits/repositories/kits-repository"
import {
  cartSubtotal,
  cartItemDiscount,
  cartTotal,
  computeKitComponents,
  lineSubtotal,
  lineTotal,
  type PdvCartLine,
} from "@/modules/sales/lib/pdv-cart"
import {
  feePercentFor,
  paymentFeeAmount,
  paymentNetAmount,
  paymentsRemaining,
  type PdvPaymentDraft,
} from "@/modules/sales/lib/payment"
import type { CashSessionDetail } from "@/modules/sales/schemas/cash-session"
import type { PromotionApplication } from "@/modules/kits/schemas/promotion-evaluation"

export type KitSaleOption = {
  id: string
  code: string
  name: string
  salePrice: number
  items: { variantId: string; quantity: number }[]
}

export type PdvCustomer = {
  id: string
  name: string
  document: string | null
}

let cartKeyCounter = 0

function nextKey(prefix: string): string {
  cartKeyCounter += 1
  return `${prefix}-${cartKeyCounter}-${Date.now()}`
}

export function usePdv() {
  const supportRepo = React.useMemo(() => new SalesSupportRepository(), [])
  const kitsRepo = React.useMemo(() => new KitsRepository(), [])
  const customersRepo = React.useMemo(() => new CustomersRepository(), [])
  const confirmUseCase = React.useMemo(() => new ConfirmSaleUseCase(), [])
  const evaluateUseCase = React.useMemo(() => new EvaluatePromotionsUseCase(), [])
  const getOpenSessionUseCase = React.useMemo(
    () => new GetOpenCashSessionUseCase(),
    [],
  )
  const getSettingsUseCase = React.useMemo(() => new GetCompanySettingsUseCase(), [])

  const [lines, setLines] = React.useState<PdvCartLine[]>([])
  const [customer, setCustomer] = React.useState<PdvCustomer | null>(null)
  const [saleDiscountText, setSaleDiscountText] = React.useState("")
  const [saleDiscountAuthorized, setSaleDiscountAuthorized] = React.useState(false)
  const [payments, setPayments] = React.useState<PdvPaymentDraft[]>([])
  const [accountId, setAccountId] = React.useState<string | null>(null)
  const [locationId, setLocationId] = React.useState<string | null>(null)
  const [cashSession, setCashSession] = React.useState<CashSessionDetail | null>(null)
  const [promotions, setPromotions] = React.useState<PromotionApplication[]>([])
  const [discountLimitPercent, setDiscountLimitPercent] = React.useState(0)
  const [finalizing, setFinalizing] = React.useState(false)
  const [lastSale, setLastSale] = React.useState<{ saleId: string; code: string } | null>(null)

  const [paymentMethods, setPaymentMethods] = React.useState<PaymentMethodOption[]>([])
  const [accounts, setAccounts] = React.useState<{ id: string; name: string }[]>([])
  const [actorId, setActorId] = React.useState<string | null>(null)

  // Boot: session, settings, payment methods, accounts.
  React.useEffect(() => {
    void (async () => {
      const [sessionResult, settingsResult, methods, accountsResult, actor] =
        await Promise.all([
          getOpenSessionUseCase.execute(),
          getSettingsUseCase.execute(),
          supportRepo.listPaymentMethods(),
          supportRepo.listAccounts(),
          getCurrentActor(),
        ])

      setActorId(actor?.id ?? null)

      if (!sessionResult.error && sessionResult.data) {
        setCashSession(sessionResult.data)
        setLocationId(sessionResult.data.locationId)
        setAccountId(sessionResult.data.accountId)
      }

      if (!settingsResult.error) {
        setDiscountLimitPercent(settingsResult.data.defaultDiscountLimitPercent)
      }

      if (!methods.error) {
        setPaymentMethods(
          methods.data.filter((method) => method.isActive),
        )
      }

      if (!accountsResult.error && accountsResult.data.length > 0) {
        setAccounts(
          accountsResult.data.map((account) => ({
            id: account.id,
            name: account.name,
          })),
        )

        const hasSessionAccount =
          !sessionResult.error && Boolean(sessionResult.data?.accountId)

        if (!hasSessionAccount) {
          setAccountId(accountsResult.data[0].id)
        }
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const saleDiscount = parseDecimalInput(saleDiscountText)
  const subtotal = cartSubtotal(lines)
  const itemDiscount = cartItemDiscount(lines)
  const total = cartTotal(lines, saleDiscount)
  const paymentTotal = roundMoney(
    payments.reduce((acc, payment) => acc + payment.amount, 0),
  )
  const remaining = paymentsRemaining(payments, total)
  const saleDiscountPercent =
    subtotal > 0 ? roundMoney((saleDiscount / subtotal) * 100) : 0

  const needsAuthorization =
    discountLimitPercent > 0 &&
    saleDiscountPercent > discountLimitPercent &&
    !saleDiscountAuthorized

  // Re-evaluate promotions whenever the cart changes.
  React.useEffect(() => {
    let cancelled = false

    void (async () => {
      const result = await evaluateUseCase.execute({
        lines: lines.map((line) => ({
          lineKey: line.key,
          itemType: line.itemType,
          variantId: line.variantId,
          kitId: line.kitId,
          categoryId: null,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
        })),
        customerId: customer?.id ?? null,
      })

      if (cancelled || result.error) {
        return
      }

      setPromotions(result.data)
      applyPromotionDiscounts(result.data)
    })()

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines.map((line) => `${line.key}:${line.quantity}`).join(","), customer?.id])

  function applyPromotionDiscounts(applications: PromotionApplication[]): void {
    setLines((prev) =>
      prev.map((line) => {
        let discount = 0
        let promotionId: string | null = null

        for (const application of applications) {
          for (const lineApp of application.lines) {
            if (lineApp.lineKey === line.key) {
              discount = roundMoney(discount + lineApp.discountAmount)
              promotionId = promotionId ?? application.promotionId
            }
          }
        }

        const capped = Math.min(discount, lineSubtotal(line))

        return {
          ...line,
          discountAmount: capped,
          promotionId,
          originalUnitPrice:
            capped > 0 ? line.originalUnitPrice ?? line.unitPrice : null,
        }
      }),
    )
  }

  const addVariant = React.useCallback((variant: PdvVariantResult) => {
    setLines((prev) => {
      const existing = prev.find(
        (line) => line.itemType === "variant" && line.variantId === variant.variantId,
      )

      if (existing) {
        return prev.map((line) =>
          line.key === existing.key ? { ...line, quantity: line.quantity + 1 } : line,
        )
      }

      return [
        ...prev,
        {
          key: nextKey("v"),
          itemType: "variant",
          variantId: variant.variantId,
          kitId: null,
          description: `${variant.productName}${variant.attributes !== "—" ? ` (${variant.attributes})` : ""}`,
          unitPrice: variant.salePrice,
          quantity: 1,
          discountAmount: 0,
          originalUnitPrice: null,
          promotionId: null,
          components: [{ variantId: variant.variantId, quantity: 1 }],
          stockAvailable: variant.availableQuantity,
        },
      ]
    })
  }, [])

  const addKit = React.useCallback((kit: KitSaleOption) => {
    setLines((prev) => [
      ...prev,
      {
        key: nextKey("k"),
        itemType: "kit",
        variantId: null,
        kitId: kit.id,
        description: kit.name,
        unitPrice: kit.salePrice,
        quantity: 1,
        discountAmount: 0,
        originalUnitPrice: null,
        promotionId: null,
        components: computeKitComponents(kit, 1),
        stockAvailable: Number.POSITIVE_INFINITY,
      },
    ])
  }, [])

  const setLineQuantity = React.useCallback((key: string, quantity: number) => {
    setLines((prev) =>
      prev.map((line) => {
        if (line.key !== key) {
          return line
        }

        const nextQuantity = Math.max(1, quantity)

        return {
          ...line,
          quantity: nextQuantity,
          components:
            line.itemType === "kit" && line.kitId
              ? computeKitComponents(
                  { items: line.components.map((c) => ({ variantId: c.variantId, quantity: c.quantity / (line.quantity || 1) })) },
                  nextQuantity,
                )
              : line.components.map((c) => ({ ...c, quantity: nextQuantity })),
        }
      }),
    )
  }, [])

  const removeLine = React.useCallback((key: string) => {
    setLines((prev) => prev.filter((line) => line.key !== key))
  }, [])

  const addPayment = React.useCallback(() => {
    const method = paymentMethods[0]

    if (!method) {
      return
    }

    setPayments((prev) => [
      ...prev,
      {
        key: nextKey("p"),
        paymentMethodId: method.id,
        kind: method.kind,
        methodName: method.name,
        amount: Math.max(0, total - prev.reduce((acc, p) => acc + p.amount, 0)),
        installments: 1,
        feePercent: feePercentFor(method, 1),
        maxInstallments: method.maxInstallments,
      },
    ])
  }, [paymentMethods, total])

  const updatePayment = React.useCallback(
    (key: string, patch: Partial<PdvPaymentDraft>) => {
      setPayments((prev) =>
        prev.map((payment) => {
          if (payment.key !== key) {
            return payment
          }

          const next = { ...payment, ...patch }

          if (patch.paymentMethodId) {
            const method = paymentMethods.find(
              (item) => item.id === patch.paymentMethodId,
            )

            if (method) {
              next.kind = method.kind
              next.methodName = method.name
              next.maxInstallments = method.maxInstallments
              next.feePercent = feePercentFor(method, next.installments)
            }
          }

          if (patch.installments) {
            const method = paymentMethods.find(
              (item) => item.id === next.paymentMethodId,
            )

            if (method) {
              next.installments = Math.min(
                Math.max(1, patch.installments),
                method.maxInstallments,
              )
              next.feePercent = feePercentFor(method, next.installments)
            }
          }

          if (patch.amount != null) {
            next.amount = roundMoney(patch.amount)
          }

          return next
        }),
      )
    },
    [paymentMethods],
  )

  const removePayment = React.useCallback((key: string) => {
    setPayments((prev) => prev.filter((payment) => payment.key !== key))
  }, [])

  const authorizeDiscount = React.useCallback(() => {
    setSaleDiscountAuthorized(true)
  }, [])

  const resetCart = React.useCallback(() => {
    setLines([])
    setCustomer(null)
    setSaleDiscountText("")
    setSaleDiscountAuthorized(false)
    setPayments([])
    setPromotions([])
  }, [])

  const finalize = React.useCallback(async (): Promise<{
    error: boolean
    message?: string
  }> => {
    if (lines.length === 0) {
      return { error: true, message: "Adicione ao menos um item." }
    }

    if (!locationId) {
      return { error: true, message: "Selecione um local de estoque." }
    }

    if (Math.abs(remaining) > 0.009) {
      return {
        error: true,
        message: "O total dos pagamentos deve ser igual ao total da venda.",
      }
    }

    // Pré-checagem de estoque (RN-009) para variações.
    for (const line of lines) {
      if (
        line.itemType === "variant" &&
        Number.isFinite(line.stockAvailable) &&
        line.quantity > line.stockAvailable
      ) {
        return {
          error: true,
          message: `Estoque insuficiente para "${line.description}".`,
        }
      }
    }

    setFinalizing(true)

    const result = await confirmUseCase.execute({
      cashSessionId: cashSession?.id ?? null,
      locationId,
      customerId: customer?.id ?? null,
      saleDate: new Date().toISOString(),
      subtotal,
      discountAmount: roundMoney(itemDiscount + saleDiscount),
      discountAuthorizedBy: saleDiscountAuthorized ? actorId : null,
      total,
      notes: null,
      items: lines.map((line, index) => ({
        itemType: line.itemType,
        variantId: line.variantId,
        kitId: line.kitId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        discountAmount: line.discountAmount,
        total: lineTotal(line),
        promotionId: line.promotionId,
        originalUnitPrice: line.originalUnitPrice,
        sortOrder: index,
        components: line.components,
      })),
      payments: payments.map((payment) => ({
        paymentMethodId: payment.paymentMethodId,
        kind: payment.kind,
        amount: payment.amount,
        installments: payment.installments,
        feePercent: payment.feePercent,
        feeAmount: paymentFeeAmount(payment.amount, payment.feePercent),
        netAmount: paymentNetAmount(payment.amount, payment.feePercent),
        description: null,
      })),
      accountId,
    })

    setFinalizing(false)

    if (result.error) {
      return { error: true, message: result.message }
    }

    setLastSale(result.data)
    resetCart()

    return { error: false }
  }, [
    lines,
    locationId,
    remaining,
    confirmUseCase,
    cashSession,
    customer,
    subtotal,
    itemDiscount,
    saleDiscount,
    saleDiscountAuthorized,
    total,
    payments,
    accountId,
    resetCart,
  ])

  return {
    lines,
    customer,
    saleDiscountText,
    saleDiscountAuthorized,
    payments,
    accountId,
    locationId,
    cashSession,
    promotions,
    discountLimitPercent,
    finalizing,
    lastSale,
    paymentMethods,
    accounts,
    subtotal,
    itemDiscount,
    saleDiscount,
    saleDiscountPercent,
    total,
    paymentTotal,
    remaining,
    needsAuthorization,
    setCustomer,
    setSaleDiscountText,
    setAccountId,
    setLocationId,
    setLines,
    addVariant,
    addKit,
    setLineQuantity,
    removeLine,
    addPayment,
    updatePayment,
    removePayment,
    authorizeDiscount,
    resetCart,
    finalize,
    supportRepo,
    kitsRepo,
    customersRepo,
  }
}
