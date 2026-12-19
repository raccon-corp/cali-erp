import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const customerTypeSchema = z.enum(["person", "company"])

export type CustomerType = z.infer<typeof customerTypeSchema>

export const customerSegmentRefSchema = z.object({
  id: z.string(),
  name: z.string(),
})

export type CustomerSegmentRef = z.infer<typeof customerSegmentRefSchema>

export const customerSchema = z.object({
  id: z.string(),
  code: z.string(),
  type: customerTypeSchema,
  name: z.string(),
  tradeName: z.string().nullable(),
  document: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  mobile: z.string().nullable(),
  birthDate: z.string().nullable(),
  zipCode: z.string().nullable(),
  street: z.string().nullable(),
  streetNumber: z.string().nullable(),
  complement: z.string().nullable(),
  district: z.string().nullable(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  notes: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type Customer = z.infer<typeof customerSchema>

export const customerListItemSchema = customerSchema.extend({
  segments: z.array(customerSegmentRefSchema),
})

export type CustomerListItem = z.infer<typeof customerListItemSchema>

export const customerFiltersSchema = z.object({
  search: z.string().default(""),
  type: z.enum(["all", "person", "company"]).default("all"),
  status: z.enum(["all", "active", "inactive"]).default("all"),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).default(20),
})

export type CustomerFilters = z.infer<typeof customerFiltersSchema>

const optionalNullableText = (max: number) =>
  z.string().trim().max(max, `Máximo de ${max} caracteres.`).nullable().optional()

export const customerInputSchema = z.object({
  type: customerTypeSchema,
  name: z.string().trim().min(1, "Informe o nome.").max(200, "Máximo de 200 caracteres."),
  tradeName: optionalNullableText(200),
  document: optionalNullableText(20),
  email: optionalNullableText(150),
  phone: optionalNullableText(20),
  mobile: optionalNullableText(20),
  birthDate: z.string().nullable().optional(),
  zipCode: optionalNullableText(10),
  street: optionalNullableText(200),
  streetNumber: optionalNullableText(20),
  complement: optionalNullableText(100),
  district: optionalNullableText(100),
  city: optionalNullableText(100),
  state: optionalNullableText(2),
  notes: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
})

export type CustomerInput = z.infer<typeof customerInputSchema>

export const updateCustomerInputSchema = customerInputSchema.extend({
  id: z.string(),
})

export type UpdateCustomerInput = z.infer<typeof updateCustomerInputSchema>

export const customerSegmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  isActive: z.boolean(),
  memberCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type CustomerSegment = z.infer<typeof customerSegmentSchema>

export const customerSegmentInputSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome do segmento.").max(120, "Máximo de 120 caracteres."),
  description: z.string().trim().max(500, "Máximo de 500 caracteres.").nullable().optional(),
  isActive: z.boolean().optional(),
})

export type CustomerSegmentInput = z.infer<typeof customerSegmentInputSchema>

export const updateCustomerSegmentInputSchema = customerSegmentInputSchema.extend({
  id: z.string(),
})

export type UpdateCustomerSegmentInput = z.infer<
  typeof updateCustomerSegmentInputSchema
>

export const customerNoteSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  note: z.string(),
  createdBy: z.string().nullable(),
  createdAt: z.string(),
})

export type CustomerNote = z.infer<typeof customerNoteSchema>

export const customerPurchaseSchema = z.object({
  saleId: z.string(),
  code: z.string(),
  saleDate: z.string(),
  total: z.number(),
  status: z.string(),
})

export type CustomerPurchase = z.infer<typeof customerPurchaseSchema>

export const customerIndicatorsSchema = z.object({
  totalSpent: z.number(),
  purchasesCount: z.number(),
  averageTicket: z.number(),
  lastPurchaseAt: z.string().nullable(),
})

export type CustomerIndicators = z.infer<typeof customerIndicatorsSchema>

export const customerDetailSchema = customerSchema.extend({
  segments: z.array(customerSegmentRefSchema),
  observations: z.array(customerNoteSchema),
  purchases: z.array(customerPurchaseSchema),
  indicators: customerIndicatorsSchema,
})

export type CustomerDetail = z.infer<typeof customerDetailSchema>

export const customerListResultSchema = resultSchema(
  z.object({
    items: z.array(customerListItemSchema),
    total: z.number(),
  }),
)

export type CustomerListResult = z.infer<typeof customerListResultSchema>

export const customerResultSchema = resultSchema(customerSchema)

export type CustomerResult = z.infer<typeof customerResultSchema>

export const customerDetailResultSchema = resultSchema(customerDetailSchema)

export type CustomerDetailResult = z.infer<typeof customerDetailResultSchema>

export const customerSegmentListResultSchema = resultSchema(
  customerSegmentSchema.array(),
)

export type CustomerSegmentListResult = z.infer<
  typeof customerSegmentListResultSchema
>
