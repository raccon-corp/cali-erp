import { z } from "zod"

import { resultSchema } from "@/lib/result"

export const supplierSchema = z.object({
  id: z.string(),
  legalName: z.string(),
  tradeName: z.string().nullable(),
  document: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  contactName: z.string().nullable(),
  zipCode: z.string().nullable(),
  street: z.string().nullable(),
  streetNumber: z.string().nullable(),
  complement: z.string().nullable(),
  district: z.string().nullable(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  paymentTermsDays: z.number(),
  notes: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export type Supplier = z.infer<typeof supplierSchema>

export const supplierInputSchema = z.object({
  legalName: z
    .string()
    .trim()
    .min(1, "Informe a razão social.")
    .max(200, "A razão social deve ter no máximo 200 caracteres."),
  tradeName: z.string().trim().max(200).nullable().optional(),
  document: z.string().trim().max(20).nullable().optional(),
  email: z.string().trim().max(150).nullable().optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  contactName: z.string().trim().max(120).nullable().optional(),
  zipCode: z.string().trim().max(10).nullable().optional(),
  street: z.string().trim().max(200).nullable().optional(),
  streetNumber: z.string().trim().max(20).nullable().optional(),
  complement: z.string().trim().max(100).nullable().optional(),
  district: z.string().trim().max(100).nullable().optional(),
  city: z.string().trim().max(100).nullable().optional(),
  state: z.string().trim().max(2).nullable().optional(),
  paymentTermsDays: z.number().int().min(0).optional(),
  notes: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
})

export type SupplierInput = z.infer<typeof supplierInputSchema>

export const updateSupplierInputSchema = supplierInputSchema.extend({
  id: z.string(),
})

export type UpdateSupplierInput = z.infer<typeof updateSupplierInputSchema>

export const supplierListResultSchema = resultSchema(supplierSchema.array())

export type SupplierListResult = z.infer<typeof supplierListResultSchema>

export const supplierResultSchema = resultSchema(supplierSchema)

export type SupplierResult = z.infer<typeof supplierResultSchema>
