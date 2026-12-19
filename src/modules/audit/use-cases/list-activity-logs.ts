import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { ActivityLogsRepository } from "@/modules/audit/repositories/activity-logs-repository"
import {
  activityLogFiltersSchema,
  type ActivityLogFilters,
  type ActivityLogPage,
} from "@/modules/audit/schemas/activity-log"

export class ListActivityLogsUseCase {
  private readonly repository: ActivityLogsRepository

  constructor(
    repository: ActivityLogsRepository = new ActivityLogsRepository(),
  ) {
    this.repository = repository
  }

  async execute(filters: ActivityLogFilters): Promise<Result<ActivityLogPage>> {
    const parsed = activityLogFiltersSchema.safeParse(filters)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Filtros inválidos.")
    }

    const data = parsed.data
    const { data: items, total, error } = await this.repository.list({
      module: data.module,
      entity: data.entity,
      action: data.action,
      description: data.description,
      startDate: data.startDate,
      endDate: data.endDate,
      page: data.page,
      pageSize: data.pageSize,
    })

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok({
      items,
      total,
      page: data.page,
      pageSize: data.pageSize,
    })
  }
}
