import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { registerActivity } from "@/infra/audit"
import { Err, Ok, type Result } from "@/lib/result"
import { PayablesRepository } from "@/modules/finance/repositories/payables-repository"

export class CancelPayableUseCase {
  private readonly repository: PayablesRepository

  constructor(repository: PayablesRepository = new PayablesRepository()) {
    this.repository = repository
  }

  async execute(id: string): Promise<Result<void>> {
    const { data, error: findError } = await this.repository.findById(id)

    if (findError) {
      return Err(getSupabaseErrorMessage(findError))
    }

    if (!data) {
      return Err("Conta a pagar não encontrada.")
    }

    const hasPaid = data.installments.some((item) => item.paidAmount > 0)

    if (hasPaid) {
      return Err("Não é possível cancelar uma conta com parcelas pagas.")
    }

    const actor = await getCurrentActor()

    const { error } = await this.repository.cancel(id)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    await registerActivity({
      action: "cancel",
      module: "finance",
      entity: "payable",
      entityId: id,
      description: `Cancelamento da conta ${data.code}`,
      userId: actor?.id ?? null,
    })

    return Ok(undefined)
  }
}
