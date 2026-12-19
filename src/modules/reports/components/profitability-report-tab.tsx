import { CircleDollarSignIcon, PercentIcon, WalletIcon } from "lucide-react"

import { StatCard } from "@/components/stat-card"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Empty } from "@/components/ui/empty"
import { formatCurrency, formatPercent } from "@/lib/format"
import { ReportExportButtons } from "@/modules/reports/components/report-export-buttons"
import { ReportState } from "@/modules/reports/components/report-state"
import type { ProfitabilityReport } from "@/modules/reports/schemas/reports"

type ProfitabilityReportTabProps = {
  data: ProfitabilityReport | null
  loading: boolean
  error: string | null
  onReload: () => void
}

export function ProfitabilityReportTab({
  data,
  loading,
  error,
  onReload,
}: ProfitabilityReportTabProps) {
  return (
    <ReportState loading={loading} error={error} onReload={onReload}>
      {data ? (
        <div className="flex flex-col gap-4">
          <ReportExportButtons
            filename="relatorio-rentabilidade"
            rows={[
              ...data.byProduct.map((row) => ({
                Agrupamento: "Produto",
                Item: row.name,
                Receita: row.revenue,
                Custo: row.cost,
                Lucro: row.profit,
                Margem: row.marginPercent,
              })),
              ...data.byCategory.map((row) => ({
                Agrupamento: "Categoria",
                Item: row.name,
                Receita: row.revenue,
                Custo: row.cost,
                Lucro: row.profit,
                Margem: row.marginPercent,
              })),
            ]}
          />

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Receita"
              value={formatCurrency(data.summary.revenue)}
              tone="primary"
              icon={CircleDollarSignIcon}
            />
            <StatCard
              label="Custo"
              value={formatCurrency(data.summary.cost)}
              tone="warning"
              icon={WalletIcon}
            />
            <StatCard
              label="Lucro"
              value={formatCurrency(data.summary.profit)}
              tone="success"
              icon={WalletIcon}
            />
            <StatCard
              label="Margem"
              value={formatPercent(data.summary.marginPercent)}
              tone="info"
              icon={PercentIcon}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Por produto</CardTitle>
              </CardHeader>
              <CardContent>
                {data.byProduct.length === 0 ? (
                  <Empty>Nenhum item vendido no período.</Empty>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Produto</TableHead>
                        <TableHead className="text-right">Receita</TableHead>
                        <TableHead className="text-right">Custo</TableHead>
                        <TableHead className="text-right">Lucro</TableHead>
                        <TableHead className="text-right">Margem</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.byProduct.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{row.name}</TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.revenue)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.cost)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.profit)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatPercent(row.marginPercent)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Por categoria</CardTitle>
              </CardHeader>
              <CardContent>
                {data.byCategory.length === 0 ? (
                  <Empty>Nenhum item vendido no período.</Empty>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Categoria</TableHead>
                        <TableHead className="text-right">Receita</TableHead>
                        <TableHead className="text-right">Custo</TableHead>
                        <TableHead className="text-right">Lucro</TableHead>
                        <TableHead className="text-right">Margem</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.byCategory.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{row.name}</TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.revenue)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.cost)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.profit)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatPercent(row.marginPercent)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Empty>Nenhum dado disponível.</Empty>
      )}
    </ReportState>
  )
}
