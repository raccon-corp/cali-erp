import * as React from "react"

import { parseIntegerInputStrict } from "@/lib/parse-decimal"
import type { Result } from "@/lib/result"
import type { Supplier } from "@/modules/purchases/schemas/supplier"
import { CreateSupplierUseCase } from "@/modules/purchases/use-cases/create-supplier"
import { GetSupplierUseCase } from "@/modules/purchases/use-cases/get-supplier"
import { UpdateSupplierUseCase } from "@/modules/purchases/use-cases/update-supplier"

export type SupplierFormFields = {
  legalName: string
  tradeName: string
  document: string
  email: string
  phone: string
  contactName: string
  zipCode: string
  street: string
  streetNumber: string
  complement: string
  district: string
  city: string
  state: string
  paymentTermsDays: string
  notes: string
  isActive: boolean
}

const EMPTY_FIELDS: SupplierFormFields = {
  legalName: "",
  tradeName: "",
  document: "",
  email: "",
  phone: "",
  contactName: "",
  zipCode: "",
  street: "",
  streetNumber: "",
  complement: "",
  district: "",
  city: "",
  state: "",
  paymentTermsDays: "",
  notes: "",
  isActive: true,
}

function toFields(supplier: Supplier): SupplierFormFields {
  return {
    legalName: supplier.legalName,
    tradeName: supplier.tradeName ?? "",
    document: supplier.document ?? "",
    email: supplier.email ?? "",
    phone: supplier.phone ?? "",
    contactName: supplier.contactName ?? "",
    zipCode: supplier.zipCode ?? "",
    street: supplier.street ?? "",
    streetNumber: supplier.streetNumber ?? "",
    complement: supplier.complement ?? "",
    district: supplier.district ?? "",
    city: supplier.city ?? "",
    state: supplier.state ?? "",
    paymentTermsDays: supplier.paymentTermsDays
      ? String(supplier.paymentTermsDays)
      : "",
    notes: supplier.notes ?? "",
    isActive: supplier.isActive,
  }
}

export function useSupplierForm(supplierId?: string) {
  const getUseCase = React.useMemo(() => new GetSupplierUseCase(), [])
  const createUseCase = React.useMemo(() => new CreateSupplierUseCase(), [])
  const updateUseCase = React.useMemo(() => new UpdateSupplierUseCase(), [])

  const [fields, setFields] = React.useState<SupplierFormFields>(EMPTY_FIELDS)
  const [loading, setLoading] = React.useState(Boolean(supplierId))
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<
    Record<string, string>
  >({})

  React.useEffect(() => {
    if (!supplierId) {
      return
    }

    let active = true

    getUseCase.execute(supplierId).then((result) => {
      if (!active) {
        return
      }

      if (result.error) {
        setFormError(result.message)
        setLoading(false)
        return
      }

      setFields(toFields(result.data))
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [getUseCase, supplierId])

  const setField = React.useCallback(
    <K extends keyof SupplierFormFields>(key: K, value: SupplierFormFields[K]) => {
      setFields((prev) => ({ ...prev, [key]: value }))
    },
    [],
  )

  const submit = React.useCallback(async (): Promise<Result<Supplier>> => {
    setFieldErrors({})
    setFormError(null)

    if (!fields.legalName.trim()) {
      setFieldErrors({ legalName: "Informe a razão social." })
      return { error: true, message: "Informe a razão social." }
    }

    const paymentTermsDays = parseIntegerInputStrict(fields.paymentTermsDays)

    if (paymentTermsDays === null) {
      setFieldErrors({ paymentTermsDays: "Informe um número válido de dias." })
      return { error: true, message: "Informe um número válido de dias." }
    }

    setSubmitting(true)

    const input = {
      legalName: fields.legalName,
      tradeName: fields.tradeName || null,
      document: fields.document || null,
      email: fields.email || null,
      phone: fields.phone || null,
      contactName: fields.contactName || null,
      zipCode: fields.zipCode || null,
      street: fields.street || null,
      streetNumber: fields.streetNumber || null,
      complement: fields.complement || null,
      district: fields.district || null,
      city: fields.city || null,
      state: fields.state || null,
      paymentTermsDays,
      notes: fields.notes || null,
      isActive: fields.isActive,
    }

    const result = supplierId
      ? await updateUseCase.execute({ ...input, id: supplierId })
      : await createUseCase.execute(input)

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
    }

    return result
  }, [createUseCase, updateUseCase, fields, supplierId])

  return {
    fields,
    loading,
    submitting,
    formError,
    fieldErrors,
    setField,
    submit,
  }
}
