import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type {
  PaymentMethod,
  PaymentMethodFeeTier,
} from "@/modules/settings/schemas/payment-method"

type PaymentMethodRow = Tables<"payment_methods">
type FeeTierRow = Tables<"payment_method_fee_tiers">

export type FeeTierInsert = {
  minInstallments: number
  maxInstallments: number | null
  feePercent: number
}

function toFeeTier(row: FeeTierRow): PaymentMethodFeeTier {
  return {
    id: row.id,
    minInstallments: row.min_installments,
    maxInstallments: row.max_installments,
    feePercent: row.fee_percent,
  }
}

function toPaymentMethod(
  row: PaymentMethodRow,
  feeTiers: PaymentMethodFeeTier[],
): PaymentMethod {
  return {
    id: row.id,
    name: row.name,
    kind: row.kind,
    feePercent: row.fee_percent,
    maxInstallments: row.max_installments,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    feeTiers,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export class PaymentMethodsRepository {
  private async listTiers(
    paymentMethodId: string,
  ): Promise<PaymentMethodFeeTier[]> {
    const { data } = await supabase
      .from("payment_method_fee_tiers")
      .select("*")
      .eq("payment_method_id", paymentMethodId)
      .order("min_installments", { ascending: true })

    return (data ?? []).map(toFeeTier)
  }

  private async replaceTiers(
    paymentMethodId: string,
    tiers: FeeTierInsert[],
  ): Promise<{
    data: PaymentMethodFeeTier[]
    error: PostgrestError | null
  }> {
    const { error: deleteError } = await supabase
      .from("payment_method_fee_tiers")
      .delete()
      .eq("payment_method_id", paymentMethodId)

    if (deleteError) {
      return { data: [], error: deleteError }
    }

    if (tiers.length === 0) {
      return { data: [], error: null }
    }

    const { data, error } = await supabase
      .from("payment_method_fee_tiers")
      .insert(
        tiers.map((tier) => ({
          payment_method_id: paymentMethodId,
          min_installments: tier.minInstallments,
          max_installments: tier.maxInstallments,
          fee_percent: tier.feePercent,
        })),
      )
      .select("*")

    return { data: (data ?? []).map(toFeeTier), error }
  }

  async list(): Promise<{
    data: PaymentMethod[]
    error: PostgrestError | null
  }> {
    const [methodsResult, tiersResult] = await Promise.all([
      supabase
        .from("payment_methods")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("payment_method_fee_tiers")
        .select("*")
        .order("min_installments", { ascending: true }),
    ])

    if (methodsResult.error) {
      return { data: [], error: methodsResult.error }
    }

    const tiersByMethod = new Map<string, PaymentMethodFeeTier[]>()

    for (const row of tiersResult.data ?? []) {
      const list = tiersByMethod.get(row.payment_method_id) ?? []
      list.push(toFeeTier(row))
      tiersByMethod.set(row.payment_method_id, list)
    }

    const data = (methodsResult.data ?? []).map((row) =>
      toPaymentMethod(row, tiersByMethod.get(row.id) ?? []),
    )

    return { data, error: null }
  }

  async nameExists(
    name: string,
    ignoreId?: string,
  ): Promise<{ data: boolean; error: PostgrestError | null }> {
    let query = supabase
      .from("payment_methods")
      .select("id")
      .ilike("name", name.trim())

    if (ignoreId) {
      query = query.neq("id", ignoreId)
    }

    const { data, error } = await query

    return { data: (data ?? []).length > 0, error }
  }

  async create(
    input: TablesInsert<"payment_methods">,
    tiers: FeeTierInsert[],
  ): Promise<{ data: PaymentMethod | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("payment_methods")
      .insert(input)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    const replaced = await this.replaceTiers(data.id, tiers)

    return { data: toPaymentMethod(data, replaced.data), error: replaced.error }
  }

  async update(
    id: string,
    patch: TablesUpdate<"payment_methods">,
    tiers: FeeTierInsert[],
  ): Promise<{ data: PaymentMethod | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("payment_methods")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    const replaced = await this.replaceTiers(data.id, tiers)

    return { data: toPaymentMethod(data, replaced.data), error: replaced.error }
  }

  async setActive(
    id: string,
    isActive: boolean,
  ): Promise<{ data: PaymentMethod | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("payment_methods")
      .update({ is_active: isActive })
      .eq("id", id)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    const tiers = await this.listTiers(data.id)

    return { data: toPaymentMethod(data, tiers), error: null }
  }
}
