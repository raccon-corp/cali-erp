import * as React from "react"

import { z } from "zod"

import { Err, Ok, type Result } from "@/lib/result"
import {
  formatCurrencyInput,
  formatDecimalInput,
  formatIntegerInput,
  parseDecimalInputStrict,
  parseIntegerInputStrict,
} from "@/lib/parse-decimal"
import { CreateProductUseCase } from "@/modules/products/use-cases/create-product"
import { GenerateBarcodeUseCase } from "@/modules/products/use-cases/generate-barcode"
import { GenerateSkuUseCase } from "@/modules/products/use-cases/generate-sku"
import { GetProductUseCase } from "@/modules/products/use-cases/get-product"
import { UpdateProductUseCase } from "@/modules/products/use-cases/update-product"
import {
  createProductInputSchema,
  updateProductInputSchema,
} from "@/modules/products/schemas/product"

export type GeneralDraft = {
  code: string
  name: string
  categoryId: string | null
  brand: string
  unit: string
  description: string
  isActive: boolean
}

export type VariantDraft = {
  clientId: string
  id?: string
  sku: string
  barcode: string
  color: string
  size: string
  model: string
  purchaseCost: string
  additionalCost: string
  salePrice: string
  minPrice: string
  minStock: string
  maxStock: string
  weightKg: string
  isActive: boolean
}

export type MatrixRow = {
  color: string
  size: string
  model: string
}

const DEFAULT_GENERAL: GeneralDraft = {
  code: "",
  name: "",
  categoryId: null,
  brand: "",
  unit: "UN",
  description: "",
  isActive: true,
}

function createEmptyVariant(partial: Partial<VariantDraft> = {}): VariantDraft {
  return {
    clientId: crypto.randomUUID(),
    sku: "",
    barcode: "",
    color: "",
    size: "",
    model: "",
    purchaseCost: "",
    additionalCost: "",
    salePrice: "",
    minPrice: "",
    minStock: "",
    maxStock: "",
    weightKg: "",
    isActive: true,
    ...partial,
  }
}

export function useProductForm(productId?: string) {
  const createProductUseCase = React.useMemo(() => new CreateProductUseCase(), [])
  const updateProductUseCase = React.useMemo(() => new UpdateProductUseCase(), [])
  const getProductUseCase = React.useMemo(() => new GetProductUseCase(), [])
  const generateSkuUseCase = React.useMemo(() => new GenerateSkuUseCase(), [])
  const generateBarcodeUseCase = React.useMemo(() => new GenerateBarcodeUseCase(), [])

  const [general, setGeneral] = React.useState<GeneralDraft>(DEFAULT_GENERAL)
  const [variants, setVariants] = React.useState<VariantDraft[]>(() => [
    createEmptyVariant(),
  ])
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({})
  const [formError, setFormError] = React.useState<string | null>(null)
  const [submitting, setSubmitting] = React.useState(false)
  const [loading, setLoading] = React.useState(Boolean(productId))

  React.useEffect(() => {
    if (!productId) {
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)

    getProductUseCase.execute(productId).then((result) => {
      if (!active) {
        return
      }

      if (result.error) {
        setFormError(result.message)
        setLoading(false)
        return
      }

      const product = result.data

      setGeneral({
        code: product.code,
        name: product.name,
        categoryId: product.categoryId,
        brand: product.brand ?? "",
        unit: product.unit,
        description: product.description ?? "",
        isActive: product.isActive,
      })

      setVariants(
        product.variants.map((variant) => ({
          clientId: crypto.randomUUID(),
          id: variant.id,
          sku: variant.sku,
          barcode: variant.barcode ?? "",
          color: variant.color ?? "",
          size: variant.size ?? "",
          model: variant.model ?? "",
          purchaseCost: formatCurrencyInput(variant.purchaseCost),
          additionalCost: formatCurrencyInput(variant.additionalCost),
          salePrice: formatCurrencyInput(variant.salePrice),
          minPrice: formatCurrencyInput(variant.minPrice),
          minStock: formatIntegerInput(variant.minStock),
          maxStock: formatIntegerInput(variant.maxStock),
          weightKg:
            variant.weightKg != null ? formatDecimalInput(variant.weightKg) : "",
          isActive: variant.isActive,
        })),
      )

      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [productId, getProductUseCase])

  const setGeneralField = React.useCallback(
    <K extends keyof GeneralDraft>(field: K, value: GeneralDraft[K]) => {
      setGeneral((prev) => ({ ...prev, [field]: value }))
      setFieldErrors((prev) => {
        if (!(field in prev)) {
          return prev
        }
        const next = { ...prev }
        delete next[field]
        return next
      })
    },
    [],
  )

  const addVariant = React.useCallback(() => {
    setVariants((prev) => [...prev, createEmptyVariant()])
  }, [])

  const removeVariant = React.useCallback((clientId: string) => {
    setVariants((prev) => {
      if (prev.length <= 1) {
        return prev
      }
      return prev.filter((variant) => variant.clientId !== clientId)
    })
  }, [])

  const updateVariant = React.useCallback(
    (clientId: string, patch: Partial<Omit<VariantDraft, "clientId" | "id">>) => {
      setVariants((prev) =>
        prev.map((variant) =>
          variant.clientId === clientId ? { ...variant, ...patch } : variant,
        ),
      )

      setFieldErrors((prev) => {
        const next = { ...prev }
        let changed = false

        for (const field of Object.keys(patch)) {
          const key = `variant:${clientId}:${field}`

          if (key in next) {
            delete next[key]
            changed = true
          }
        }

        return changed ? next : prev
      })
    },
    [],
  )

  const clearVariantFieldError = React.useCallback(
    (clientId: string, field: string) => {
      const key = `variant:${clientId}:${field}`
      setFieldErrors((prev) => {
        if (!(key in prev)) {
          return prev
        }
        const next = { ...prev }
        delete next[key]
        return next
      })
    },
    [],
  )

  const generateSkuFor = React.useCallback(
    async (clientId: string) => {
      const variant = variants.find((item) => item.clientId === clientId)

      if (!variant) {
        return
      }

      const code = general.code.trim()

      if (!code) {
        setFieldErrors((prev) => ({
          ...prev,
          [`variant:${clientId}:sku`]: "Informe o código do produto primeiro.",
        }))
        return
      }

      const result = await generateSkuUseCase.execute({
        productCode: code,
        color: variant.color || null,
        size: variant.size || null,
        model: variant.model || null,
      })

      if (result.error) {
        setFormError(result.message)
        return
      }

      updateVariant(clientId, { sku: result.data })
      clearVariantFieldError(clientId, "sku")
    },
    [variants, general.code, generateSkuUseCase, updateVariant, clearVariantFieldError],
  )

  const generateBarcodeFor = React.useCallback(
    async (clientId: string) => {
      const result = await generateBarcodeUseCase.execute()

      if (result.error) {
        setFormError(result.message)
        return
      }

      updateVariant(clientId, { barcode: result.data })
      clearVariantFieldError(clientId, "barcode")
    },
    [generateBarcodeUseCase, updateVariant, clearVariantFieldError],
  )

  const appendMatrix = React.useCallback(
    async (rows: MatrixRow[]) => {
      const code = general.code.trim()
      const nextVariants: VariantDraft[] = []

      for (const row of rows) {
        let sku = ""

        if (code) {
          const result = await generateSkuUseCase.execute({
            productCode: code,
            color: row.color || null,
            size: row.size || null,
            model: row.model || null,
          })

          if (!result.error) {
            sku = result.data
          }
        }

        nextVariants.push(
          createEmptyVariant({
            sku,
            color: row.color,
            size: row.size,
            model: row.model,
          }),
        )
      }

      if (nextVariants.length > 0) {
        setVariants((prev) => [...prev, ...nextVariants])
      }
    },
    [general.code, generateSkuUseCase],
  )

  const submit = React.useCallback(async (): Promise<Result<{ id: string }>> => {
    setSubmitting(true)
    setFieldErrors({})
    setFormError(null)

    const numericErrors: Record<string, string> = {}

    const readDecimal = (clientId: string, field: string, rawValue: string) => {
      const parsed = parseDecimalInputStrict(rawValue)

      if (parsed === null) {
        numericErrors[`variant:${clientId}:${field}`] =
          "Informe um valor numérico válido."
        return 0
      }

      return parsed
    }

    const readInteger = (clientId: string, field: string, rawValue: string) => {
      const parsed = parseIntegerInputStrict(rawValue)

      if (parsed === null) {
        numericErrors[`variant:${clientId}:${field}`] =
          "Informe um número inteiro válido."
        return 0
      }

      return parsed
    }

    const inputVariants = variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku.trim(),
      barcode: variant.barcode.trim() || null,
      color: variant.color.trim() || null,
      size: variant.size.trim() || null,
      model: variant.model.trim() || null,
      purchaseCost: readDecimal(
        variant.clientId,
        "purchaseCost",
        variant.purchaseCost,
      ),
      additionalCost: readDecimal(
        variant.clientId,
        "additionalCost",
        variant.additionalCost,
      ),
      salePrice: readDecimal(variant.clientId, "salePrice", variant.salePrice),
      minPrice: readDecimal(variant.clientId, "minPrice", variant.minPrice),
      minStock: readInteger(variant.clientId, "minStock", variant.minStock),
      maxStock: readInteger(variant.clientId, "maxStock", variant.maxStock),
      weightKg: variant.weightKg.trim()
        ? readDecimal(variant.clientId, "weightKg", variant.weightKg)
        : null,
      isActive: variant.isActive,
    }))

    const base = {
      categoryId: general.categoryId,
      code: general.code.trim(),
      name: general.name.trim(),
      description: general.description.trim() || null,
      brand: general.brand.trim() || null,
      unit: general.unit,
      isActive: general.isActive,
      variants: inputVariants,
    }

    const mapIssues = (issues: z.ZodIssue[]) => {
      const errors: Record<string, string> = {}

      for (const issue of issues) {
        const path = issue.path

        if (path[0] === "variants") {
          const index = typeof path[1] === "number" ? path[1] : 0
          const field = path[2]
          const variant = variants[index]

          if (variant && typeof field === "string") {
            errors[`variant:${variant.clientId}:${field}`] = issue.message
          }
        } else if (typeof path[0] === "string") {
          errors[path[0]] = issue.message
        }
      }

      return { errors, message: issues[0]?.message ?? "Dados inválidos." }
    }

    const fail = (errors: Record<string, string>, message: string) => {
      setFieldErrors(errors)
      setFormError(message)
      setSubmitting(false)
      return Err(message)
    }

    if (Object.keys(numericErrors).length > 0) {
      return fail(numericErrors, "Corrija os valores numéricos inválidos.")
    }

    if (productId) {
      const parsed = updateProductInputSchema.safeParse({ ...base, id: productId })

      if (!parsed.success) {
        const { errors, message } = mapIssues(parsed.error.issues)
        return fail(errors, message)
      }

      const result = await updateProductUseCase.execute(parsed.data)
      setSubmitting(false)

      if (result.error) {
        setFormError(result.message)
        return Err(result.message)
      }

      return Ok({ id: result.data.id })
    }

    const parsed = createProductInputSchema.safeParse(base)

    if (!parsed.success) {
      const { errors, message } = mapIssues(parsed.error.issues)
      return fail(errors, message)
    }

    const result = await createProductUseCase.execute(parsed.data)
    setSubmitting(false)

    if (result.error) {
      setFormError(result.message)
      return Err(result.message)
    }

    return Ok({ id: result.data.id })
  }, [productId, createProductUseCase, updateProductUseCase, general, variants])

  return {
    general,
    setGeneralField,
    variants,
    addVariant,
    removeVariant,
    updateVariant,
    generateSkuFor,
    generateBarcodeFor,
    appendMatrix,
    fieldErrors,
    formError,
    submitting,
    loading,
    submit,
  }
}
