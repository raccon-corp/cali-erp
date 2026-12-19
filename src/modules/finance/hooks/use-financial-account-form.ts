import * as React from "react"

import { Err, Ok, type Result } from "@/lib/result"
import {
  formatCurrencyInput,
  formatIntegerInput,
  parseDecimalInputStrict,
  parseIntegerInputStrict,
} from "@/lib/parse-decimal"
import { CreateFinancialAccountUseCase } from "@/modules/finance/use-cases/create-financial-account"
import { UpdateFinancialAccountUseCase } from "@/modules/finance/use-cases/update-financial-account"
import type { AccountKind } from "@/modules/finance/lib/financial-labels"
import type { FinancialAccount } from "@/modules/finance/schemas/financial-account"

export function useFinancialAccountForm(existing: FinancialAccount | null) {
  const createUseCase = React.useMemo(
    () => new CreateFinancialAccountUseCase(),
    [],
  )
  const updateUseCase = React.useMemo(
    () => new UpdateFinancialAccountUseCase(),
    [],
  )

  const [name, setName] = React.useState("")
  const [kind, setKind] = React.useState<AccountKind>("other")
  const [bank, setBank] = React.useState("")
  const [agency, setAgency] = React.useState("")
  const [accountNumber, setAccountNumber] = React.useState("")
  const [pixKey, setPixKey] = React.useState("")
  const [openingBalance, setOpeningBalance] = React.useState("")
  const [isActive, setIsActive] = React.useState(true)
  const [sortOrder, setSortOrder] = React.useState("")
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const reset = React.useCallback(() => {
    if (existing) {
      setName(existing.name)
      setKind(existing.kind)
      setBank(existing.bank ?? "")
      setAgency(existing.agency ?? "")
      setAccountNumber(existing.accountNumber ?? "")
      setPixKey(existing.pixKey ?? "")
      setOpeningBalance(formatCurrencyInput(existing.openingBalance))
      setIsActive(existing.isActive)
      setSortOrder(formatIntegerInput(existing.sortOrder))
    } else {
      setName("")
      setKind("other")
      setBank("")
      setAgency("")
      setAccountNumber("")
      setPixKey("")
      setOpeningBalance("")
      setIsActive(true)
      setSortOrder("")
    }
    setFormError(null)
  }, [existing])

  React.useEffect(() => {
    reset()
  }, [reset])

  const submit = React.useCallback(async (): Promise<Result<{ id: string }>> => {
    setSubmitting(true)
    setFormError(null)

    const opening = parseDecimalInputStrict(openingBalance)
    if (opening === null) {
      setFormError("Informe um saldo inicial válido.")
      setSubmitting(false)
      return Err("Informe um saldo inicial válido.")
    }

    const order = parseIntegerInputStrict(sortOrder)
    if (order === null) {
      setFormError("Informe uma ordem válida.")
      setSubmitting(false)
      return Err("Informe uma ordem válida.")
    }

    const input = {
      name,
      kind,
      bank: bank.trim() || null,
      agency: agency.trim() || null,
      accountNumber: accountNumber.trim() || null,
      pixKey: pixKey.trim() || null,
      openingBalance: opening,
      isActive,
      sortOrder: order,
    }

    const result = existing
      ? await updateUseCase.execute({ ...input, id: existing.id })
      : await createUseCase.execute(input)

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return Err(result.message)
    }

    return Ok({ id: result.data.id })
  }, [
    existing,
    createUseCase,
    updateUseCase,
    name,
    kind,
    bank,
    agency,
    accountNumber,
    pixKey,
    openingBalance,
    isActive,
    sortOrder,
  ])

  return {
    name,
    setName,
    kind,
    setKind,
    bank,
    setBank,
    agency,
    setAgency,
    accountNumber,
    setAccountNumber,
    pixKey,
    setPixKey,
    openingBalance,
    setOpeningBalance,
    isActive,
    setIsActive,
    sortOrder,
    setSortOrder,
    submitting,
    formError,
    submit,
    reset,
  }
}
