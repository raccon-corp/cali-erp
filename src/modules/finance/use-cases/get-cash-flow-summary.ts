import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { roundMoney, sum } from "@/lib/money"
import { FinancialAccountsRepository } from "@/modules/finance/repositories/financial-accounts-repository"
import { FinancialTransactionsRepository } from "@/modules/finance/repositories/financial-transactions-repository"
import type { CashFlowSummary } from "@/modules/finance/schemas/financial-transaction"

export type CashFlowSummaryPeriod = {
  startDate: string | null
  endDate: string | null
}

function settledDate(iso: string): string {
  return iso.slice(0, 10)
}

export class GetCashFlowSummaryUseCase {
  private readonly accountsRepository: FinancialAccountsRepository
  private readonly transactionsRepository: FinancialTransactionsRepository

  constructor(
    accountsRepository: FinancialAccountsRepository = new FinancialAccountsRepository(),
    transactionsRepository: FinancialTransactionsRepository = new FinancialTransactionsRepository(),
  ) {
    this.accountsRepository = accountsRepository
    this.transactionsRepository = transactionsRepository
  }

  async execute(period: CashFlowSummaryPeriod): Promise<Result<CashFlowSummary>> {
    const [accounts, transactions] = await Promise.all([
      this.accountsRepository.list(false),
      this.transactionsRepository.listAllAmounts(),
    ])

    if (accounts.error) {
      return Err(getSupabaseErrorMessage(accounts.error))
    }

    if (transactions.error) {
      return Err(getSupabaseErrorMessage(transactions.error))
    }

    const accountBalances = accounts.data.map((account) => {
      const net = transactions.data.reduce((acc, tx) => {
        if (tx.account_id !== account.id) {
          return acc
        }

        return tx.direction === "in" ? acc + tx.amount : acc - tx.amount
      }, 0)

      return {
        accountId: account.id,
        accountName: account.name,
        balance: roundMoney(account.openingBalance + net),
      }
    })

    const inPeriod = transactions.data.filter((tx) => {
      const date = settledDate(tx.settled_at)
      const afterStart = !period.startDate || date >= period.startDate
      const beforeEnd = !period.endDate || date <= period.endDate
      return afterStart && beforeEnd
    })

    const totalInflow = sum(
      inPeriod.filter((tx) => tx.direction === "in").map((tx) => tx.amount),
    )
    const totalOutflow = sum(
      inPeriod.filter((tx) => tx.direction === "out").map((tx) => tx.amount),
    )

    return Ok({
      totalBalance: sum(accountBalances.map((item) => item.balance)),
      totalInflow,
      totalOutflow,
      accountBalances,
    })
  }
}
