import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { simulatePayment } from "@/modules/pricing/lib/pricing-calculator"
import { PaymentMethodsRepository } from "@/modules/pricing/repositories/payment-methods-repository"
import {
  type PaymentSimulationInput,
  type PaymentSimulationResult,
  paymentSimulationInputSchema,
} from "@/modules/pricing/schemas/payment-simulation"

export class SimulatePaymentMethodsUseCase {
  private readonly repository: PaymentMethodsRepository

  constructor(
    repository: PaymentMethodsRepository = new PaymentMethodsRepository(),
  ) {
    this.repository = repository
  }

  async execute(
    input: PaymentSimulationInput,
  ): Promise<Result<PaymentSimulationResult[]>> {
    const parsed = paymentSimulationInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(parsed.error.issues[0]?.message ?? "Dados da simulação inválidos.")
    }

    const { data: methods, error } = await this.repository.list()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    const activeMethods = methods.filter((method) => method.isActive)

    const selected = activeMethods.filter(
      (method) =>
        parsed.data.methodIds.length === 0 ||
        parsed.data.methodIds.includes(method.id),
    )

    const results = selected.map((method) => {
      const installments = Math.min(
        parsed.data.installments,
        method.maxInstallments,
      )

      const simulation = simulatePayment(
        parsed.data.salePrice,
        parsed.data.purchaseCost,
        parsed.data.additionalCost,
        parsed.data.taxRate,
        parsed.data.minMarginPercent,
        method.feePercent,
        installments,
      )

      return {
        methodId: method.id,
        methodName: method.name,
        feePercent: method.feePercent,
        maxInstallments: method.maxInstallments,
        feeAmount: simulation.feeAmount,
        netAmount: simulation.netAmount,
        installmentAmount: simulation.installmentAmount,
        contributionAmount: simulation.contributionAmount,
        contributionPercent: simulation.contributionPercent,
        belowMinMargin: simulation.belowMinMargin,
      }
    })

    return Ok(results)
  }
}
