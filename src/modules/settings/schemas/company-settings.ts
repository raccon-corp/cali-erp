import { z } from "zod"

import { resultSchema } from "@/lib/result"

const nullableText = (max: number) =>
  z.string().trim().max(max, `Máximo de ${max} caracteres.`).nullable()

const optionalNullableText = (max: number) =>
  z.string().trim().max(max, `Máximo de ${max} caracteres.`).nullable().optional()

export const companySettingsSchema = z.object({
  legalName: nullableText(200),
  tradeName: nullableText(200),
  document: nullableText(20),
  stateRegistration: nullableText(20),
  municipalRegistration: nullableText(20),
  email: nullableText(150),
  phone: nullableText(20),
  zipCode: nullableText(10),
  street: nullableText(200),
  streetNumber: nullableText(20),
  complement: nullableText(100),
  district: nullableText(100),
  city: nullableText(100),
  state: nullableText(2),
  logoUrl: z.string().nullable(),
  interestPercentMonth: z.number(),
  finePercent: z.number(),
  graceDays: z.number(),
  defaultDiscountLimitPercent: z.number(),
  fiscalRegime: nullableText(40),
  fiscalEnvironment: nullableText(20),
  nfeSeries: nullableText(10),
  nfceSeries: nullableText(10),
  fiscalProvider: nullableText(80),
  updatedAt: z.string(),
})

export type CompanySettings = z.infer<typeof companySettingsSchema>

export const companySettingsInputSchema = z.object({
  legalName: optionalNullableText(200),
  tradeName: optionalNullableText(200),
  document: optionalNullableText(20),
  stateRegistration: optionalNullableText(20),
  municipalRegistration: optionalNullableText(20),
  email: optionalNullableText(150),
  phone: optionalNullableText(20),
  zipCode: optionalNullableText(10),
  street: optionalNullableText(200),
  streetNumber: optionalNullableText(20),
  complement: optionalNullableText(100),
  district: optionalNullableText(100),
  city: optionalNullableText(100),
  state: optionalNullableText(2),
  logoUrl: z.string().nullable().optional(),
  interestPercentMonth: z.number().finite().nonnegative().max(1000).optional(),
  finePercent: z.number().finite().nonnegative().max(100).optional(),
  graceDays: z.number().int().nonnegative().max(365).optional(),
  defaultDiscountLimitPercent: z
    .number()
    .finite()
    .nonnegative()
    .max(100)
    .optional(),
  fiscalRegime: optionalNullableText(40),
  fiscalEnvironment: optionalNullableText(20),
  nfeSeries: optionalNullableText(10),
  nfceSeries: optionalNullableText(10),
  fiscalProvider: optionalNullableText(80),
})

export type CompanySettingsInput = z.infer<typeof companySettingsInputSchema>

export const companySettingsResultSchema = resultSchema(companySettingsSchema)

export type CompanySettingsResult = z.infer<typeof companySettingsResultSchema>
