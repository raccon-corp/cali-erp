import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables } from "@/infra/supabase/database.types"
import type { ActivityLog } from "@/modules/audit/schemas/activity-log"

type Row = Tables<"activity_logs">

function toActivityLog(row: Row): ActivityLog {
  return {
    id: row.id,
    userId: row.user_id,
    action: row.action,
    module: row.module,
    entity: row.entity,
    entityId: row.entity_id,
    description: row.description,
    createdAt: row.created_at,
  }
}

export type ActivityLogQuery = {
  module?: string
  entity?: string
  action?: string
  description?: string
  startDate?: string
  endDate?: string
  page: number
  pageSize: number
}

export class ActivityLogsRepository {
  async list(query: ActivityLogQuery): Promise<{
    data: ActivityLog[]
    total: number
    error: PostgrestError | null
  }> {
    let builder = supabase
      .from("activity_logs")
      .select("*", { count: "exact" })

    if (query.module) {
      builder = builder.ilike("module", `%${query.module}%`)
    }

    if (query.entity) {
      builder = builder.ilike("entity", `%${query.entity}%`)
    }

    if (query.action) {
      builder = builder.ilike("action", `%${query.action}%`)
    }

    if (query.description) {
      builder = builder.ilike("description", `%${query.description}%`)
    }

    if (query.startDate) {
      builder = builder.gte("created_at", `${query.startDate}T00:00:00.000Z`)
    }

    if (query.endDate) {
      builder = builder.lte("created_at", `${query.endDate}T23:59:59.999Z`)
    }

    const from = (query.page - 1) * query.pageSize
    const to = from + query.pageSize - 1

    const { data, error, count } = await builder
      .order("created_at", { ascending: false })
      .range(from, to)

    return { data: (data ?? []).map(toActivityLog), total: count ?? 0, error }
  }
}
