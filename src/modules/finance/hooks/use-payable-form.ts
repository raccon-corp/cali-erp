import * as React from "react"

import { Err, Ok, type Result } from "@/lib/result"
import { splitInstallments } from "@/lib/money"
import {
  formatCurrencyInput,
  formatIntegerInput,
  parseDecimalInputStrict,
  parseIntegerInputStrict,
} from "@/lib/parse-decimal"
import { addMonthsIso, todayIso } from "@/modules/finance/lib/financial-status"
import { CreatePayableUseCase } from "@/modules/finance/use-cases/create-payable"
import { UpdatePayableUseCase } from "@/modules/finance/use-cases/update-payable"
import { GetPayableUseCase } from "@/modules/finance/use-cases/get-payable"
import type { PayableInstallment } from "@/modules/finance/schemas/payable"

export type PayableInstallmentDraft = {
  number: number
  dueDate: string
  amount: number
}

function buildInstallments(
  total: number,
  count: number,
  firstDueDate: string,
): PayableInstallmentDraft[] {
  const { values } = splitInstallments(total, count)

  return values.map((amount, index) => ({
    number: index + 1,
    dueDate: addMonthsIso(firstDueDate, index),
    amount,
  }))
}

export function usePayableForm(payableId?: string) {
  const createUseCase = React.useMemo(() => new CreatePayableUseCase(), [])
  const updateUseCase = React.useMemo(() => new UpdatePayableUseCase(), [])
  const getUseCase = React.useMemo(() => new GetPayableUseCase(), [])

  const [supplierId, setSupplierId] = React.useState<string | null>(null)
  const [categoryId, setCategoryId] = React.useState<string | null>(null)
  const [description, setDescription] = React.useState("")
  const [documentDate, setDocumentDate] = React.useState("")
  const [competenceDate, setCompetenceDate] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [total, setTotal] = React.useState("")
  const [installmentsCount, setInstallmentsCount] = React.useState("1")
  const [firstDueDate, setFirstDueDate] = React.useState(todayIso())
  const [existingInstallments, setExistingInstallments] = React.useState<
    PayableInstallment[]
  >([])
  const [existingTotalAmount, setExistingTotalAmount] = React.useState(0)
  const [loading, setLoading] = React.useState(Boolean(payableId))
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)

  const isEditing = Boolean(payableId)

  React.useEffect(() => {
    if (!payableId) {
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)

    getUseCase.execute(payableId).then((result) => {
      if (!active) {
        return
      }

      if (result.error) {
        setFormError(result.message)
        setLoading(false)
        return
      }

      const payable = result.data

      setSupplierId(payable.supplierId)
      setCategoryId(payable.categoryId)
      setDescription(payable.description ?? "")
      setDocumentDate(payable.documentDate ?? "")
      setCompetenceDate(payable.competenceDate ?? "")
      setNotes(payable.notes ?? "")
      setTotal(formatCurrencyInput(payable.totalAmount))
      setInstallmentsCount(formatIntegerInput(payable.installments.length))
      setFirstDueDate(payable.installments[0]?.dueDate ?? todayIso())
      setExistingInstallments(payable.installments)
      setExistingTotalAmount(payable.totalAmount)
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [payableId, getUseCase])

  const previewInstallments = React.useMemo<PayableInstallmentDraft[]>(() => {
    if (isEditing) {
      return existingInstallments.map((item) => ({
        number: item.number,
        dueDate: item.dueDate,
        amount: item.amount,
      }))
    }

    const totalNumber = parseDecimalInputStrict(total) ?? 0
    const count = parseIntegerInputStrict(installmentsCount)

    if (totalNumber <= 0 || !count || count < 1 || !firstDueDate) {
      return []
    }

    return buildInstallments(totalNumber, count, firstDueDate)
  }, [isEditing, existingInstallments, total, installmentsCount, firstDueDate])

  const submit = React.useCallback(async (): Promise<Result<{ id: string }>> => {
    setSubmitting(true)
    setFormError(null)

    if (isEditing && payableId) {
      const result = await updateUseCase.execute({
        id: payableId,
        supplierId,
        categoryId,
        description: description.trim() || null,
        documentDate: documentDate || null,
        competenceDate: competenceDate || null,
        notes: notes.trim() || null,
        totalAmount: existingTotalAmount,
        installments: existingInstallments.map((item) => ({
          number: item.number,
          dueDate: item.dueDate,
          amount: item.amount,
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

    const result = await createUseCase.execute({
      supplierId,
      categoryId,
      description: description.trim() || null,
      documentDate: documentDate || null,
      competenceDate: competenceDate || null,
      notes: notes.trim() || null,
      totalAmount: totalNumber,
      installments: buildInstallments(totalNumber, count, firstDueDate),
    })

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return Err(result.message)
    }

    return Ok({ id: result.data.id })
  }, [
    isEditing,
    payableId,
    createUseCase,
    updateUseCase,
    supplierId,
    categoryId,
    description,
    documentDate,
    competenceDate,
    notes,
    total,
    installmentsCount,
    firstDueDate,
    existingInstallments,
    existingTotalAmount,
  ])

  return {
    isEditing,
    supplierId,
    setSupplierId,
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
