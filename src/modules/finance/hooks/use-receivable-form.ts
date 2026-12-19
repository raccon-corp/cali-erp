import * as React from "react"

import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney, roundPercent, splitInstallments } from "@/lib/money"
import {
  formatCurrencyInput,
  formatIntegerInput,
  parseDecimalInputStrict,
  parseIntegerInputStrict,
} from "@/lib/parse-decimal"
import {
  addDaysIso,
  addMonthsIso,
  todayIso,
} from "@/modules/finance/lib/financial-status"
import type { ReceivableKind } from "@/modules/finance/lib/financial-labels"
import { CreateReceivableUseCase } from "@/modules/finance/use-cases/create-receivable"
import { UpdateReceivableUseCase } from "@/modules/finance/use-cases/update-receivable"
import { GetReceivableUseCase } from "@/modules/finance/use-cases/get-receivable"
import type { ReceivableInstallment } from "@/modules/finance/schemas/receivable"

export type ReceivableInstallmentDraft = {
  number: number
  kind: ReceivableKind
  dueDate: string
  expectedSettlementDate: string | null
  amount: number
  feePercent: number
  feeAmount: number
  netAmount: number
}

function buildInstallments(
  total: number,
  count: number,
  firstDueDate: string,
  kind: ReceivableKind,
  feePercent: number,
): ReceivableInstallmentDraft[] {
  const { values } = splitInstallments(total, count)

  return values.map((amount, index) => {
    const dueDate = addMonthsIso(firstDueDate, index)
    const feeAmount = roundMoney(amount * (feePercent / 100))
    const netAmount = roundMoney(amount - feeAmount)

    return {
      number: index + 1,
      kind,
      dueDate,
      expectedSettlementDate:
        kind === "credit" ? addDaysIso(dueDate, 30) : null,
      amount,
      feePercent,
      feeAmount,
      netAmount,
    }
  })
}

export function useReceivableForm(receivableId?: string) {
  const createUseCase = React.useMemo(() => new CreateReceivableUseCase(), [])
  const updateUseCase = React.useMemo(() => new UpdateReceivableUseCase(), [])
  const getUseCase = React.useMemo(() => new GetReceivableUseCase(), [])

  const [customerId, setCustomerId] = React.useState<string | null>(null)
  const [categoryId, setCategoryId] = React.useState<string | null>(null)
  const [description, setDescription] = React.useState("")
  const [documentDate, setDocumentDate] = React.useState("")
  const [competenceDate, setCompetenceDate] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [kind, setKind] = React.useState<ReceivableKind>("cash")
  const [feePercent, setFeePercent] = React.useState("")
  const [total, setTotal] = React.useState("")
  const [installmentsCount, setInstallmentsCount] = React.useState("1")
  const [firstDueDate, setFirstDueDate] = React.useState(todayIso())
  const [existingInstallments, setExistingInstallments] = React.useState<
    ReceivableInstallment[]
  >([])
  const [existingTotalAmount, setExistingTotalAmount] = React.useState(0)
  const [loading, setLoading] = React.useState(Boolean(receivableId))
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const isEditing = Boolean(receivableId)

  React.useEffect(() => {
    if (!receivableId) {
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)

    getUseCase.execute(receivableId).then((result) => {
      if (!active) {
        return
      }

      if (result.error) {
        setFormError(result.message)
        setLoading(false)
        return
      }

      const receivable = result.data

      setCustomerId(receivable.customerId)
      setCategoryId(receivable.categoryId)
      setDescription(receivable.description ?? "")
      setDocumentDate(receivable.documentDate ?? "")
      setCompetenceDate(receivable.competenceDate ?? "")
      setNotes(receivable.notes ?? "")
      setTotal(formatCurrencyInput(receivable.totalAmount))
      setInstallmentsCount(formatIntegerInput(receivable.installments.length))
      setFirstDueDate(receivable.installments[0]?.dueDate ?? todayIso())
      setExistingInstallments(receivable.installments)
      setExistingTotalAmount(receivable.totalAmount)
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [receivableId, getUseCase])

  const previewInstallments = React.useMemo<ReceivableInstallmentDraft[]>(() => {
    if (isEditing) {
      return existingInstallments.map((item) => ({
        number: item.number,
        kind: item.kind,
        dueDate: item.dueDate,
        expectedSettlementDate: item.expectedSettlementDate,
        amount: item.amount,
        feePercent: item.feePercent,
        feeAmount: item.feeAmount,
        netAmount: item.netAmount,
      }))
    }

    const totalNumber = parseDecimalInputStrict(total) ?? 0
    const count = parseIntegerInputStrict(installmentsCount)
    const fee = parseDecimalInputStrict(feePercent) ?? 0

    if (totalNumber <= 0 || !count || count < 1 || !firstDueDate) {
      return []
    }

    return buildInstallments(totalNumber, count, firstDueDate, kind, fee)
  }, [
    isEditing,
    existingInstallments,
    total,
    installmentsCount,
    firstDueDate,
    kind,
    feePercent,
  ])

  const submit = React.useCallback(async (): Promise<Result<{ id: string }>> => {
    setSubmitting(true)
    setFormError(null)

    if (isEditing && receivableId) {
      const result = await updateUseCase.execute({
        id: receivableId,
        customerId,
        categoryId,
        description: description.trim() || null,
        documentDate: documentDate || null,
        competenceDate: competenceDate || null,
        notes: notes.trim() || null,
        totalAmount: existingTotalAmount,
        installments: existingInstallments.map((item) => ({
          number: item.number,
          kind: item.kind,
          dueDate: item.dueDate,
          expectedSettlementDate: item.expectedSettlementDate,
          amount: item.amount,
          feePercent: item.feePercent,
          feeAmount: item.feeAmount,
          netAmount: item.netAmount,
        })),
      })

      setSubmitting(false)

      if (result.error) {
        setFormError(result.message)
        return Err(result.message)
      }

      return Ok({ id: result.data.id })
    }

    const totalNumber = parseDecimalInputStrict(total)
    if (totalNumber === null || totalNumber <= 0) {
      setFormError("Informe um valor total válido.")
      setSubmitting(false)
      return Err("Informe um valor total válido.")
    }

    const count = parseIntegerInputStrict(installmentsCount)
    if (count === null || count < 1) {
      setFormError("Informe a quantidade de parcelas.")
      setSubmitting(false)
      return Err("Informe a quantidade de parcelas.")
    }

    if (!firstDueDate) {
      setFormError("Informe o vencimento da primeira parcela.")
      setSubmitting(false)
      return Err("Informe o vencimento da primeira parcela.")
    }

    const fee = parseDecimalInputStrict(feePercent) ?? 0

    const result = await createUseCase.execute({
      customerId,
      categoryId,
      description: description.trim() || null,
      documentDate: documentDate || null,
      competenceDate: competenceDate || null,
      notes: notes.trim() || null,
      totalAmount: totalNumber,
      installments: buildInstallments(
        totalNumber,
        count,
        firstDueDate,
        kind,
        roundPercent(fee),
      ),
    })

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return Err(result.message)
    }

    return Ok({ id: result.data.id })
  }, [
    isEditing,
    receivableId,
    createUseCase,
    updateUseCase,
    customerId,
    categoryId,
    description,
    documentDate,
    competenceDate,
    notes,
    kind,
    feePercent,
    total,
    installmentsCount,
    firstDueDate,
    existingInstallments,
    existingTotalAmount,
  ])

  return {
    isEditing,
    customerId,
    setCustomerId,
    categoryId,
    setCategoryId,
    description,
    setDescription,
    documentDate,
    setDocumentDate,
    competenceDate,
    setCompetenceDate,
    notes,
    setNotes,
    kind,
    setKind,
    feePercent,
    setFeePercent,
    total,
    setTotal,
    installmentsCount,
    setInstallmentsCount,
    firstDueDate,
    setFirstDueDate,
    previewInstallments,
    loading,
    formError,
    submitting,
    submit,
  }
}
