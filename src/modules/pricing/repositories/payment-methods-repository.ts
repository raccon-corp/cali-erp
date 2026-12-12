import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type {
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/infra/supabase/database.types"
import type { PaymentMethod } from "@/modules/pricing/schemas/payment-method"

type PaymentMethodRow = Tables<"payment_methods">

function toPaymentMethod(row: PaymentMethodRow): PaymentMethod {
  return {
    id: row.id,
    name: row.name,
    feePercent: row.fee_percent,
    maxInstallments: row.max_installments,
    isActive: row.is_active,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export class PaymentMethodsRepository {
  async list(): Promise<{
    data: PaymentMethod[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("payment_methods")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true })

    return { data: (data ?? []).map(toPaymentMethod), error }
  }

  async create(
    input: TablesInsert<"payment_methods">,
  ): Promise<{ data: PaymentMethod | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("payment_methods")
      .insert(input)
      .select("*")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toPaymentMethod(data), error: null }
  }

  async update(
    id: string,
    patch: TablesUpdate<"payment_methods">,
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

    return { data: toPaymentMethod(data), error: null }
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

    return { data: toPaymentMethod(data), error: null }
  }
}
