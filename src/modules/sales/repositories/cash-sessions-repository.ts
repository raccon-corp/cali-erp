import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Json } from "@/infra/supabase/database.types"
import type { Result } from "@/lib/result"
import { Ok, Err } from "@/lib/result"
import { rpcErrorMessage } from "@/modules/sales/lib/rpc-error"
import type {
  CashMovement,
  CashSession,
  CashSessionDetail,
} from "@/modules/sales/schemas/cash-session"

type SessionRow = {
  id: string
  code: string
  location_id: string | null
  account_id: string | null
  opened_at: string
  opening_amount: number
  expected_amount: number
  closing_amount: number
  difference: number
  status: "open" | "closed"
  closed_at: string | null
  notes: string | null
  stock_locations: { name: string } | null
}

type MovementRow = {
  id: string
  cash_session_id: string
  type: "opening" | "sale" | "sale_return" | "cash_in" | "cash_out" | "closing" | "adjustment"
  amount: number
  description: string | null
  sale_id: string | null
  payment_method_id: string | null
  created_at: string
  payment_methods: { name: string; kind: string } | null
}

function toSession(row: SessionRow): CashSession {
  return {
    id: row.id,
    code: row.code,
    locationId: row.location_id,
    locationName: row.stock_locations?.name ?? null,
    accountId: row.account_id,
    openedAt: row.opened_at,
    openingAmount: row.opening_amount,
    expectedAmount: row.expected_amount,
    closingAmount: row.closing_amount,
    difference: row.difference,
    status: row.status,
    closedAt: row.closed_at,
    notes: row.notes,
  }
}

function toMovement(row: MovementRow): CashMovement {
  return {
    id: row.id,
    cashSessionId: row.cash_session_id,
    type: row.type,
    amount: row.amount,
    description: row.description,
    saleId: row.sale_id,
    paymentMethodId: row.payment_method_id,
    paymentMethodName: row.payment_methods?.name ?? null,
    paymentMethodKind: row.payment_methods?.kind ?? null,
    createdAt: row.created_at,
  }
}

const MOVEMENT_SELECT = "*, payment_methods(name, kind)"

export class CashSessionsRepository {
  async nextCode(): Promise<{ data: string | null; error: PostgrestError | null }> {
    const { data, error } = await supabase.rpc("next_code", {
      p_entity: "cash_session",
      p_prefix: "CX-",
    })

    return { data: typeof data === "string" ? data : null, error }
  }

  async list(): Promise<{
    data: CashSession[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("cash_sessions")
      .select("*, stock_locations(name)")
      .order("opened_at", { ascending: false })
      .limit(50)

    if (error) {
      return { data: [], error }
    }

    return {
      data: ((data ?? []) as unknown as SessionRow[]).map(toSession),
      error: null,
    }
  }

  async findOpen(): Promise<{
    data: CashSessionDetail | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("cash_sessions")
      .select("*, stock_locations(name)")
      .eq("status", "open")
      .order("opened_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      return { data: null, error }
    }

    if (!data) {
      return { data: null, error: null }
    }

    const session = toSession(data as unknown as SessionRow)
    const movements = await this.loadMovements(session.id)

    if (movements.error) {
      return { data: null, error: movements.error }
    }

    return { data: { ...session, movements: movements.data }, error: null }
  }

  async findById(id: string): Promise<{
    data: CashSessionDetail | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("cash_sessions")
      .select("*, stock_locations(name)")
      .eq("id", id)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    const session = toSession(data as unknown as SessionRow)
    const movements = await this.loadMovements(session.id)

    if (movements.error) {
      return { data: null, error: movements.error }
    }

    return { data: { ...session, movements: movements.data }, error: null }
  }

  private async loadMovements(sessionId: string): Promise<{
    data: CashMovement[]
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("cash_session_movements")
      .select(MOVEMENT_SELECT)
      .eq("cash_session_id", sessionId)
      .order("created_at", { ascending: true })

    if (error) {
      return { data: [], error }
    }

    return {
      data: ((data ?? []) as unknown as MovementRow[]).map(toMovement),
      error: null,
    }
  }

  async create(input: {
    code: string
    locationId: string | null
    accountId: string | null
    openingAmount: number
    openedBy: string | null
  }): Promise<{ data: CashSession | null; error: PostgrestError | null }> {
    const { data, error } = await supabase
      .from("cash_sessions")
      .insert({
        code: input.code,
        location_id: input.locationId,
        account_id: input.accountId,
        opening_amount: input.openingAmount,
        expected_amount: input.openingAmount,
        opened_by: input.openedBy,
        status: "open",
      })
      .select("*, stock_locations(name)")
      .single()

    if (error || !data) {
      return { data: null, error }
    }

    await supabase.from("cash_session_movements").insert({
      cash_session_id: data.id,
      type: "opening",
      amount: input.openingAmount,
      description: "Abertura de caixa",
      created_by: input.openedBy,
    })

    return {
      data: toSession(data as unknown as SessionRow),
      error: null,
    }
  }

  async registerMovement(input: {
    sessionId: string
    type: "cash_in" | "cash_out"
    amount: number
    description: string | null
    createdBy: string | null
  }): Promise<{ error: PostgrestError | null }> {
    const { error } = await supabase.from("cash_session_movements").insert({
      cash_session_id: input.sessionId,
      type: input.type,
      amount: input.type === "cash_out" ? -Math.abs(input.amount) : Math.abs(input.amount),
      description: input.description,
      created_by: input.createdBy,
    })

    return { error }
  }

  async close(payload: Json): Promise<Result<{ difference: number }>> {
    const { data, error } = await supabase.rpc("close_cash_session", {
      p_payload: payload,
    })

    if (error) {
      return Err(rpcErrorMessage(error))
    }

    const result = (data ?? {}) as { difference?: number }

    return Ok({ difference: result.difference ?? 0 })
  }
}
