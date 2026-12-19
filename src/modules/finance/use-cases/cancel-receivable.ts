import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { ReceivablesRepository } from "@/modules/finance/repositories/receivables-repository"

export class CancelReceivableUseCase {
  private readonly repository: ReceivablesRepository

  constructor(repository: ReceivablesRepository = new ReceivablesRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<void>> {
    const { data, error: findError } = await this.repository.findById(id)

    if (findError) {
      return Err(getSupabaseErrorMessage(findError))
    }

    if (!data) {
      return Err("Conta a receber não encontrada.")
    }

    const hasPaid = data.installments.some((item) => item.paidAmount > 0)

    if (hasPaid) {
      return Err("Não é possível cancelar uma conta com parcelas recebidas.")
    }

    const actor = await getCurrentActor()

    const { error } = await this.repository.cancel(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    await registerActivity({
      action: "cancel",
      module: "finance",
      entity: "receivable",
      entityId: id,
      description: `Cancelamento da conta ${data.code}`,
      userId: actor?.id ?? null,
    })

    return Ok(undefined)
  }
}
