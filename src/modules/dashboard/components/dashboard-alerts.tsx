import { TriangleAlertIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatCurrency, formatDate, formatQuantity } from "@/lib/format"
import type { DashboardData } from "@/modules/dashboard/schemas/dashboard"

type DashboardAlertsProps = {
  alerts: DashboardData["alerts"]
}

function EmptyRow({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>
}

export function DashboardAlerts({ alerts }: DashboardAlertsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TriangleAlertIcon className="size-4 text-warning" />
            Estoque abaixo do mínimo
          </CardTitle>
        </CardHeader>
        <CardContent>
          {alerts.belowMinimum.length === 0 ? (
            <EmptyRow text="Nenhum item abaixo do mínimo." />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {alerts.belowMinimum.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <span className="min-w-0 flex-1 truncate text-sm">
                    <span className="font-medium">{item.productName}</span>{" "}
                    <span className="text-muted-foreground">({item.sku})</span>
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {formatQuantity(item.quantity)} / {formatQuantity(item.minStock)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TriangleAlertIcon className="size-4 text-warning" />
            Contas a pagar (vencendo/vencidas)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {alerts.payablesDue.length === 0 ? (
            <EmptyRow text="Nenhuma conta vencendo ou vencida." />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {alerts.payablesDue.map((item) => (
                <li key={item.id} className="flex flex-col gap-0.5 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 flex-1 truncate text-sm">
                      <span className="font-medium">{item.code}</span>{" "}
                      <span className="text-muted-foreground">
                        {item.description ?? "—"}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Vencimento {formatDate(item.dueDate)}</span>
                    {item.overdueDays > 0 ? (
                      <Badge variant="destructive">
                        Vencida há {item.overdueDays}d
                      </Badge>
                    ) : item.overdueDays === 0 ? (
                      <Badge variant="warning">Vence hoje</Badge>
                    ) : (
                      <Badge variant="secondary">
                        Vence em {Math.abs(item.overdueDays)}d
                      </Badge>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TriangleAlertIcon className="size-4 text-destructive" />
            Contas a receber em atraso
          </CardTitle>
        </CardHeader>
        <CardContent>
          {alerts.receivablesOverdue.length === 0 ? (
            <EmptyRow text="Nenhuma conta a receber em atraso." />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {alerts.receivablesOverdue.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {item.code}
                      {item.customerName ? ` — ${item.customerName}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Vencimento {formatDate(item.dueDate)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-medium">
                      {formatCurrency(item.amount)}
                    </span>
                    <Badge variant="destructive">
                      {item.overdueDays}d atraso
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TriangleAlertIcon className="size-4 text-info" />
            Recebíveis de cartão pendentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {alerts.cardReceivablesPending.length === 0 ? (
            <EmptyRow text="Nenhum recebível de cartão pendente." />
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {alerts.cardReceivablesPending.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {item.code}
                      {item.customerName ? ` — ${item.customerName}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.expectedSettlementDate
                        ? `Previsão ${formatDate(item.expectedSettlementDate)}`
                        : "Sem previsão de liquidação"}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-medium">
                    {formatCurrency(item.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
