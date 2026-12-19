import * as React from "react"

import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"

import { AccountDialog } from "@/modules/finance/components/account-dialog"
import { ManualTransactionDialog } from "@/modules/finance/components/manual-transaction-dialog"
import { TransferDialog } from "@/modules/finance/components/transfer-dialog"
import { WithdrawalDialog } from "@/modules/finance/components/withdrawal-dialog"
import { useCashFlow } from "@/modules/finance/hooks/use-cash-flow"
import { useFinancialAccounts } from "@/modules/finance/hooks/use-financial-accounts"
import { useFinancialCategories } from "@/modules/finance/hooks/use-financial-categories"
import { SetFinancialAccountActiveUseCase } from "@/modules/finance/use-cases/set-financial-account-active"
import { formatCurrency, formatDateTime } from "@/lib/format"
import {
  ACCOUNT_KIND_LABELS,
  ORIGIN_LABELS,
  type FinancialOrigin,
} from "@/modules/finance/lib/financial-labels"
import type { FinancialAccount } from "@/modules/finance/schemas/financial-account"
import type { FinancialTransaction } from "@/modules/finance/schemas/financial-transaction"
import type { CashFlowProjection } from "@/modules/finance/schemas/financial-transaction"
import {
  ArrowRightLeftIcon,
  BanknoteIcon,
  LandmarkIcon,
  PencilIcon,
  PlusIcon,
  PowerIcon,
  PowerOffIcon,
  WalletIcon,
} from "lucide-react"

const ORIGIN_OPTIONS: FinancialOrigin[] = [
  "sale",
  "sale_return",
  "purchase",
  "payable",
  "receivable",
  "card_settlement",
  "transfer",
  "withdrawal",
  "manual",
  "adjustment",
  "opening",
  "closing",
]

const ALL = "__all__"

function getVisiblePages(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: Array<number | "ellipsis"> = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) {
    pages.push("ellipsis")
  }

  for (let page = start; page <= end; page++) {
    pages.push(page)
  }

  if (end < total - 1) {
    pages.push("ellipsis")
  }

  pages.push(total)

  return pages
}

export function CashFlowPage() {
  const cashFlow = useCashFlow()
  const { accounts, reload: reloadAccounts } = useFinancialAccounts(true)
  const { categories } = useFinancialCategories()

  const [tab, setTab] = React.useState("movimentacoes")
  const [manualOpen, setManualOpen] = React.useState(false)
  const [accountOpen, setAccountOpen] = React.useState(false)
  const [editingAccount, setEditingAccount] =
    React.useState<FinancialAccount | null>(null)
  const [transferOpen, setTransferOpen] = React.useState(false)
  const [withdrawalOpen, setWithdrawalOpen] = React.useState(false)

  const totalPages = Math.max(1, Math.ceil(cashFlow.total / cashFlow.pageSize))

  const handleSaved = () => {
    cashFlow.reload()
    reloadAccounts()
  }

  const openNewAccount = () => {
    setEditingAccount(null)
    setAccountOpen(true)
  }

  const openEditAccount = (account: FinancialAccount) => {
    setEditingAccount(account)
    setAccountOpen(true)
  }

  const activeAccounts = accounts.filter((account) => account.isActive)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Fluxo de caixa"
        description="Movimentações, contas, transferências e projeção."
        actions={
          <>
            <Button variant="outline" onClick={() => setTransferOpen(true)}>
              <ArrowRightLeftIcon data-icon="inline-start" />
              Transferir
            </Button>
            <Button variant="secondary" onClick={() => setWithdrawalOpen(true)}>
              <BanknoteIcon data-icon="inline-start" />
              Retirada
            </Button>
            <Button onClick={() => setManualOpen(true)}>
              <PlusIcon data-icon="inline-start" />
              Nova movimentação
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Saldo total"
          value={cashFlow.summary ? formatCurrency(cashFlow.summary.totalBalance) : "—"}
          tone="primary"
          icon={WalletIcon}
        />
        <StatCard
          label="Entradas do período"
          value={cashFlow.summary ? formatCurrency(cashFlow.summary.totalInflow) : "—"}
          tone="success"
        />
        <StatCard
          label="Saídas do período"
          value={cashFlow.summary ? formatCurrency(cashFlow.summary.totalOutflow) : "—"}
          tone="warning"
        />
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(String(value))}>
        <TabsList>
          <TabsTrigger value="movimentacoes">Movimentações</TabsTrigger>
          <TabsTrigger value="contas">Contas financeiras</TabsTrigger>
          <TabsTrigger value="transferencias">Transferências e retiradas</TabsTrigger>
          <TabsTrigger value="projecao">Projeção</TabsTrigger>
        </TabsList>

        <TabsContent value="movimentacoes">
          <MovementsTab
            cashFlow={cashFlow}
            accounts={activeAccounts}
            categories={categories}
            totalPages={totalPages}
          />
        </TabsContent>

        <TabsContent value="contas">
          <AccountsTab
            accounts={accounts}
            onNew={openNewAccount}
            onEdit={openEditAccount}
            onChanged={reloadAccounts}
            balanceByAccount={cashFlow.summary?.accountBalances ?? []}
          />
        </TabsContent>

        <TabsContent value="transferencias">
          <TransfersTab
            accounts={activeAccounts}
            onTransfer={() => setTransferOpen(true)}
            onWithdrawal={() => setWithdrawalOpen(true)}
          />
        </TabsContent>

        <TabsContent value="projecao">
          <ProjectionTab
            loading={cashFlow.loading}
            projection={cashFlow.projection}
          />
        </TabsContent>
      </Tabs>

      <ManualTransactionDialog
        open={manualOpen}
        onOpenChange={setManualOpen}
        accounts={activeAccounts}
        categories={categories}
        onSaved={handleSaved}
      />

      <AccountDialog
        open={accountOpen}
        onOpenChange={setAccountOpen}
        account={editingAccount}
        onSaved={handleSaved}
      />

      <TransferDialog
        open={transferOpen}
        onOpenChange={setTransferOpen}
        accounts={activeAccounts}
        onSaved={handleSaved}
      />

      <WithdrawalDialog
        open={withdrawalOpen}
        onOpenChange={setWithdrawalOpen}
        accounts={activeAccounts}
        onSaved={handleSaved}
      />
    </div>
  )
}

function MovementsTab({
  cashFlow,
  accounts,
  categories,
  totalPages,
}: {
  cashFlow: ReturnType<typeof useCashFlow>
  accounts: FinancialAccount[]
  categories: { id: string; name: string }[]
  totalPages: number
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-5">
        <Field>
          <FieldLabel>Conta</FieldLabel>
          <Select
            items={Object.fromEntries(
              [
                [ALL, "Todas"],
                ...accounts.map((account) => [account.id, account.name]),
              ] as [string, string][],
            )}
            value={cashFlow.accountId ?? ALL}
            onValueChange={(value) =>
              cashFlow.setAccountId(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todas</SelectItem>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Origem</FieldLabel>
          <Select
            items={Object.fromEntries(
              [
                [ALL, "Todas"],
                ...ORIGIN_OPTIONS.map((origin) => [origin, ORIGIN_LABELS[origin]]),
              ] as [string, string][],
            )}
            value={cashFlow.origin ?? ALL}
            onValueChange={(value) =>
              cashFlow.setOrigin(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todas</SelectItem>
                {ORIGIN_OPTIONS.map((origin) => (
                  <SelectItem key={origin} value={origin}>
                    {ORIGIN_LABELS[origin]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Categoria</FieldLabel>
          <Select
            items={Object.fromEntries(
              [
                [ALL, "Todas"],
                ...categories.map((category) => [category.id, category.name]),
              ] as [string, string][],
            )}
            value={cashFlow.categoryId ?? ALL}
            onValueChange={(value) =>
              cashFlow.setCategoryId(value && value !== ALL ? value : null)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value={ALL}>Todas</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Início</FieldLabel>
          <Input
            type="date"
            value={cashFlow.periodStart}
            onChange={(event) => cashFlow.setPeriodStart(event.target.value)}
          />
        </Field>

        <Field>
          <FieldLabel>Fim</FieldLabel>
          <Input
            type="date"
            value={cashFlow.periodEnd}
            onChange={(event) => cashFlow.setPeriodEnd(event.target.value)}
          />
        </Field>
      </div>

      {cashFlow.loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : cashFlow.error ? (
        <Alert variant="destructive">
          <AlertTitle>Erro ao carregar movimentações</AlertTitle>
          <AlertDescription>{cashFlow.error}</AlertDescription>
          <AlertAction>
            <Button size="sm" variant="outline" onClick={cashFlow.reload}>
              Tentar novamente
            </Button>
          </AlertAction>
        </Alert>
      ) : cashFlow.items.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WalletIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma movimentação</EmptyTitle>
            <EmptyDescription>
              Ajuste os filtros ou registre uma nova movimentação.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <TransactionsTable items={cashFlow.items} />
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text="Anterior"
                  onClick={(event) => {
                    event.preventDefault()
                    if (cashFlow.page > 1) {
                      cashFlow.setPage(cashFlow.page - 1)
                    }
                  }}
                />
              </PaginationItem>
              {getVisiblePages(cashFlow.page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={item}>
                    <PaginationLink
                      isActive={item === cashFlow.page}
                      onClick={(event) => {
                        event.preventDefault()
                        cashFlow.setPage(item)
                      }}
                    >
                      {item}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}
              <PaginationItem>
                <PaginationNext
                  text="Próxima"
                  onClick={(event) => {
                    event.preventDefault()
                    if (cashFlow.page < totalPages) {
                      cashFlow.setPage(cashFlow.page + 1)
                    }
                  }}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </>
      )}
    </div>
  )
}

function TransactionsTable({ items }: { items: FinancialTransaction[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Data</TableHead>
          <TableHead>Conta</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead>Categoria</TableHead>
          <TableHead>Origem</TableHead>
          <TableHead className="text-right">Valor</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.id}>
            <TableCell>{formatDateTime(item.settledAt)}</TableCell>
            <TableCell>{item.accountName}</TableCell>
            <TableCell className="max-w-xs truncate">
              {item.description ?? "—"}
            </TableCell>
            <TableCell>{item.categoryName ?? "—"}</TableCell>
            <TableCell>
              <Badge variant="secondary">{ORIGIN_LABELS[item.origin]}</Badge>
            </TableCell>
            <TableCell
              className={
                item.direction === "in"
                  ? "text-right font-medium text-success"
                  : "text-right font-medium text-destructive"
              }
            >
              {item.direction === "in" ? "+" : "−"}
              {formatCurrency(item.amount)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function AccountsTab({
  accounts,
  onNew,
  onEdit,
  onChanged,
  balanceByAccount,
}: {
  accounts: FinancialAccount[]
  onNew: () => void
  onEdit: (account: FinancialAccount) => void
  onChanged: () => void
  balanceByAccount: { accountId: string; accountName: string; balance: number }[]
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {balanceByAccount.map((item) => (
          <Card key={item.accountId} tone="primary">
            <CardHeader>
              <CardTitle>{item.accountName}</CardTitle>
            </CardHeader>
            <CardContent>
              <span className="font-heading text-xl font-semibold">
                {formatCurrency(item.balance)}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Banco/Agência/Conta</TableHead>
                <TableHead>Saldo inicial</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((account) => (
                <AccountRow
                  key={account.id}
                  account={account}
                  onEdit={() => onEdit(account)}
                  onChanged={onChanged}
                />
              ))}
            </TableBody>
          </Table>
          <div className="mt-4">
            <Button variant="outline" onClick={onNew}>
              <PlusIcon data-icon="inline-start" />
              Nova conta
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function AccountRow({
  account,
  onEdit,
  onChanged,
}: {
  account: FinancialAccount
  onEdit: () => void
  onChanged: () => void
}) {
  const setActiveUseCase = React.useMemo(
    () => new SetFinancialAccountActiveUseCase(),
    [],
  )
  const [pending, setPending] = React.useState(false)

  const handleToggle = async () => {
    setPending(true)
    const result = await setActiveUseCase.execute(account.id, !account.isActive)
    setPending(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: account.isActive ? "Conta desativada." : "Conta ativada.",
      type: "success",
    })
    onChanged()
  }

  const detail =
    [account.bank, account.agency, account.accountNumber]
      .filter(Boolean)
      .join(" / ") || "—"

  return (
    <TableRow>
      <TableCell>
        <div className="flex flex-col">
          <span className="font-medium">{account.name}</span>
          {account.pixKey && (
            <span className="text-xs text-muted-foreground">
              Pix: {account.pixKey}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell>{ACCOUNT_KIND_LABELS[account.kind]}</TableCell>
      <TableCell>{detail}</TableCell>
      <TableCell>{formatCurrency(account.openingBalance)}</TableCell>
      <TableCell>
        {account.isActive ? (
          <Badge variant="success">Ativa</Badge>
        ) : (
          <Badge variant="secondary">Inativa</Badge>
        )}
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Editar"
            onClick={onEdit}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={account.isActive ? "Desativar" : "Ativar"}
            disabled={pending}
            onClick={() => void handleToggle()}
          >
            {account.isActive ? <PowerOffIcon /> : <PowerIcon />}
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}

function TransfersTab({
  accounts,
  onTransfer,
  onWithdrawal,
}: {
  accounts: FinancialAccount[]
  onTransfer: () => void
  onWithdrawal: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Transferência entre contas</CardTitle>
        </CardHeader>
        <CardContent className="items-start gap-4">
          <p className="text-sm text-muted-foreground">
            Movimente recursos entre contas sem alterar o saldo total. Cria uma
            saída na conta de origem e uma entrada na conta de destino.
          </p>
          <Button onClick={onTransfer} disabled={accounts.length < 2}>
            <ArrowRightLeftIcon data-icon="inline-start" />
            Nova transferência
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Retirada</CardTitle>
        </CardHeader>
        <CardContent className="items-start gap-4">
          <p className="text-sm text-muted-foreground">
            Registre uma saída de recursos (ex.: retirada de sócio), reduzindo o
            saldo da conta selecionada.
          </p>
          <Button variant="secondary" onClick={onWithdrawal}>
            <BanknoteIcon data-icon="inline-start" />
            Nova retirada
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

function ProjectionTab({
  loading,
  projection,
}: {
  loading: boolean
  projection: CashFlowProjection | null
}) {
  if (loading && !projection) {
    return <Skeleton className="h-40 w-full" />
  }

  if (!projection) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <LandmarkIcon />
          </EmptyMedia>
          <EmptyTitle>Sem dados de projeção</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Saldo atual"
          value={formatCurrency(projection.currentBalance)}
          tone="primary"
          icon={WalletIcon}
        />
        <StatCard
          label="A receber"
          value={formatCurrency(projection.openReceivables)}
          tone="success"
        />
        <StatCard
          label="A pagar"
          value={formatCurrency(projection.openPayables)}
          tone="warning"
        />
        <StatCard
          label="Saldo projetado"
          value={formatCurrency(projection.projectedBalance)}
          tone="info"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Projeção por vencimento</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Período</TableHead>
                <TableHead className="text-right">Entradas</TableHead>
                <TableHead className="text-right">Saídas</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projection.byPeriod.map((item) => (
                <TableRow key={item.period}>
                  <TableCell>{item.period}</TableCell>
                  <TableCell className="text-right text-success">
                    {formatCurrency(item.expectedInflow)}
                  </TableCell>
                  <TableCell className="text-right text-destructive">
                    {formatCurrency(item.expectedOutflow)}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(item.balance)}
                  </TableCell>
                </TableRow>
              ))}
              {projection.byPeriod.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    Nenhuma parcela em aberto.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
