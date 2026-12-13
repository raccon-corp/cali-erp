import { z } from "zod"

export const stockPositionStatusSchema = z.enum(["all", "below_min", "zero"])

export type StockPositionStatus = z.infer<typeof stockPositionStatusSchema>

export const stockPositionFiltersSchema = z.object({
  search: z.string().default(""),
  locationId: z.string().nullable().default(null),
  categoryId: z.string().nullable().default(null),
  status: stockPositionStatusSchema.default("all"),
  activeOnly: z.boolean().default(false),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).default(20),
})

export type StockPositionFilters = z.infer<typeof stockPositionFiltersSchema>

export const stockMovementFiltersSchema = z.object({
  search: z.string().default(""),
  locationId: z.string().nullable().default(null),
  type: z.string().nullable().default(null),
  origin: z.string().nullable().default(null),
  dateFrom: z.string().nullable().default(null),
  dateTo: z.string().nullable().default(null),
  variantId: z.string().nullable().default(null),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).default(20),
})

export type StockMovementFilters = z.infer<typeof stockMovementFiltersSchema>

export const stockTransferFiltersSchema = z.object({
  locationId: z.string().nullable().default(null),
  status: z.string().nullable().default(null),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).default(20),
})

export type StockTransferFilters = z.infer<typeof stockTransferFiltersSchema>

export const stockReservationFiltersSchema = z.object({
  search: z.string().default(""),
  locationId: z.string().nullable().default(null),
  status: z.string().nullable().default(null),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).default(20),
})

export type StockReservationFilters = z.infer<typeof stockReservationFiltersSchema>
