import { registerActivity } from "@/infra/audit"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, type Result } from "@/lib/result"
import { roundMoney } from "@/lib/money"
import type { Json } from "@/infra/supabase/database.types"
import { SalesRepository } from "@/modules/sales/repositories/sales-repository"
import {
  registerSaleReturnInputSchema,
  type RegisterSaleReturnInput,
} from "@/modules/sales/schemas/confirm-sale"

export class RegisterSaleReturnUseCase {
  private readonly repository: SalesRepository

  constructor(repository: SalesRepository = new SalesRepository()) {
    this.repository = repository
  }

  async execute(
    input: RegisterSaleReturnInput,
  ): Promise<Result<{ returnId: string }>> {
    const parsed = registerSaleReturnInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados da devolução inválidos.")
    }

    const data = parsed.data
    const actor = await getCurrentActor()

    const codeResult = await this.repository.nextReturnCode()

    if (codeResult.error) {
      return Err(getSupabaseErrorMessage(codeResult.error))
    }

    if (!codeResult.data) {
      return Err("Não foi possível gerar o código da devolução.")
    }

    const payload: Json = {
      sale_id: data.saleId,
      code: codeResult.data,
      reason: data.reason ?? null,
      notes: data.notes ?? null,
      created_by: actor?.id ?? null,
      items: data.items.map((item) => ({
        sale_item_id: item.saleItemId,
        variant_id: item.variantId,
        quantity: item.quantity,
        unit_price: roundMoney(item.unitPrice),
        refund_amount: roundMoney(item.refundAmount),
        restock: item.restock,
      })),
      payments: data.payments.map((payment) => ({
        account_id: payment.accountId,
        payment_method_id: payment.paymentMethodId,
        amount: roundMoney(payment.amount),
      })),
    }

    const result = await this.repository.registerReturn(payload)

    if (result.error) {
      return result
    }

    await registerActivity({
      action: "devolver_venda",
      module: "sales",
      entity: "sale_return",
      entityId: result.data.returnId,
      description: `Devolução ${codeResult.data} registrada.`,
      userId: actor?.id ?? null,
    })

    return result
  }
}
