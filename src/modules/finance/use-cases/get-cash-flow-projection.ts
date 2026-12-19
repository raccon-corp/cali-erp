import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney, sum } from "@/lib/money"
import { FinancialAccountsRepository } from "@/modules/finance/repositories/financial-accounts-repository"
import { FinancialTransactionsRepository } from "@/modules/finance/repositories/financial-transactions-repository"
import { PayablesRepository } from "@/modules/finance/repositories/payables-repository"
import { ReceivablesRepository } from "@/modules/finance/repositories/receivables-repository"
import type { CashFlowProjection } from "@/modules/finance/schemas/financial-transaction"

function monthOf(date: string): string {
  return date.slice(0, 7)
}

export class GetCashFlowProjectionUseCase {
  private readonly accountsRepository: FinancialAccountsRepository
  private readonly transactionsRepository: FinancialTransactionsRepository
  private readonly payablesRepository: PayablesRepository
  private readonly receivablesRepository: ReceivablesRepository

  constructor(
    accountsRepository: FinancialAccountsRepository = new FinancialAccountsRepository(),
    transactionsRepository: FinancialTransactionsRepository = new FinancialTransactionsRepository(),
    payablesRepository: PayablesRepository = new PayablesRepository(),
    receivablesRepository: ReceivablesRepository = new ReceivablesRepository(),
  ) {
    this.accountsRepository = accountsRepository
    this.transactionsRepository = transactionsRepository
    this.payablesRepository = payablesRepository
    this.receivablesRepository = receivablesRepository
  }

  async execute(): Promise<Result<CashFlowProjection>> {
    const [accounts, transactions, payableInstallments, receivableInstallments] =
      await Promise.all([
        this.accountsRepository.list(false),
        this.transactionsRepository.listAllAmounts(),
        this.payablesRepository.listOpenInstallments(),
        this.receivablesRepository.listOpenInstallments(),
      ])

    if (accounts.error) {
      return Err(getSupabaseErrorMessage(accounts.error))
    }

    if (transactions.error) {
      return Err(getSupabaseErrorMessage(transactions.error))
    }

    if (payableInstallments.error) {
      return Err(getSupabaseErrorMessage(payableInstallments.error))
    }

    if (receivableInstallments.error) {
      return Err(getSupabaseErrorMessage(receivableInstallments.error))
    }

    const currentBalance = sum(
      accounts.data.map((account) => {
        const net = transactions.data.reduce((acc, tx) => {
          if (tx.account_id !== account.id) {
            return acc
          }

          return tx.direction === "in" ? acc + tx.amount : acc - tx.amount
        }, 0)

        return account.openingBalance + net
      }),
    )

    const openReceivables = sum(
      receivableInstallments.data.map((item) => item.remaining),
    )
    const openPayables = sum(
      payableInstallments.data.map((item) => item.remaining),
    )

    const periods = new Map<string, { inflow: number; outflow: number }>()

    for (const item of receivableInstallments.data) {
      const period = monthOf(item.due_date)
      const current = periods.get(period) ?? { inflow: 0, outflow: 0 }
      current.inflow = roundMoney(current.inflow + item.remaining)
      periods.set(period, current)
    }

    for (const item of payableInstallments.data) {
      const period = monthOf(item.due_date)
      const current = periods.get(period) ?? { inflow: 0, outflow: 0 }
      current.outflow = roundMoney(current.outflow + item.remaining)
      periods.set(period, current)
    }

    const byPeriod = Array.from(periods.entries())
      .map(([period, values]) => ({
        period,
        expectedInflow: values.inflow,
        expectedOutflow: values.outflow,
        balance: roundMoney(values.inflow - values.outflow),
      }))
      .sort((a, b) => a.period.localeCompare(b.period))

    return Ok({
      currentBalance: roundMoney(currentBalance),
      openReceivables: roundMoney(openReceivables),
      openPayables: roundMoney(openPayables),
      projectedBalance: roundMoney(
        currentBalance + openReceivables - openPayables,
      ),
      byPeriod,
    })
  }
}
