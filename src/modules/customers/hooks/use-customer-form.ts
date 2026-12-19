import * as React from "react"

import { CustomersRepository } from "@/modules/customers/repositories/customers-repository"
import { CreateCustomerUseCase } from "@/modules/customers/use-cases/create-customer"
import { UpdateCustomerUseCase } from "@/modules/customers/use-cases/update-customer"
import type {
  Customer,
  CustomerType,
} from "@/modules/customers/schemas/customer"

export type CustomerFormState = {
  type: CustomerType
  name: string
  tradeName: string
  document: string
  email: string
  phone: string
  mobile: string
  birthDate: string
  zipCode: string
  street: string
  streetNumber: string
  complement: string
  district: string
  city: string
  state: string
  notes: string
  isActive: boolean
}

const EMPTY: CustomerFormState = {
  type: "person",
  name: "",
  tradeName: "",
  document: "",
  email: "",
  phone: "",
  mobile: "",
  birthDate: "",
  zipCode: "",
  street: "",
  streetNumber: "",
  complement: "",
  district: "",
  city: "",
  state: "",
  notes: "",
  isActive: true,
}

export function useCustomerForm(customerId: string | undefined) {
  const repository = React.useMemo(() => new CustomersRepository(), [])
  const createUseCase = React.useMemo(() => new CreateCustomerUseCase(), [])
  const updateUseCase = React.useMemo(() => new UpdateCustomerUseCase(), [])

  const [form, setForm] = React.useState<CustomerFormState>(EMPTY)
  const [loading, setLoading] = React.useState(Boolean(customerId))
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!customerId) {
      return
    }

    let cancelled = false

    void (async () => {
      setLoading(true)

      const { data, error } = await repository.findById(customerId)

      if (cancelled) {
        return
      }

      if (error || !data) {
        setFormError("Cliente não encontrado.")
        setLoading(false)
        return
      }

      setForm(toFormState(data))
      setLoading(false)
    })()

    return () => {
      cancelled = true
    }
  }, [customerId, repository])

  const setField = React.useCallback(
    <K extends keyof CustomerFormState>(key: K, value: CustomerFormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }))
    },
    [],
  )

  const submit = React.useCallback(async (): Promise<{ error: boolean }> => {
    setSubmitting(true)
    setFormError(null)

    const input = {
      type: form.type,
      name: form.name,
      tradeName: form.tradeName || null,
      document: form.document || null,
      email: form.email || null,
      phone: form.phone || null,
      mobile: form.mobile || null,
      birthDate: form.birthDate || null,
      zipCode: form.zipCode || null,
      street: form.street || null,
      streetNumber: form.streetNumber || null,
      complement: form.complement || null,
      district: form.district || null,
      city: form.city || null,
      state: form.state || null,
      notes: form.notes || null,
      isActive: form.isActive,
    }

    const result = customerId
      ? await updateUseCase.execute({ id: customerId, ...input })
      : await createUseCase.execute(input)

    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return { error: true }
    }

    return { error: false }
  }, [form, customerId, createUseCase, updateUseCase])

  return { form, setField, loading, submitting, formError, submit }
}

function toFormState(customer: Customer): CustomerFormState {
  return {
    type: customer.type,
    name: customer.name,
    tradeName: customer.tradeName ?? "",
    document: customer.document ?? "",
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    mobile: customer.mobile ?? "",
    birthDate: customer.birthDate ?? "",
    zipCode: customer.zipCode ?? "",
    street: customer.street ?? "",
    streetNumber: customer.streetNumber ?? "",
    complement: customer.complement ?? "",
    district: customer.district ?? "",
    city: customer.city ?? "",
    state: customer.state ?? "",
    notes: customer.notes ?? "",
    isActive: customer.isActive,
  }
}
