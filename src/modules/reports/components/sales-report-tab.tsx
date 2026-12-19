import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { CircleDollarSignIcon, PackageIcon, ReceiptIcon, ShoppingCartIcon } from "lucide-react"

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
import { formatCurrency, formatQuantity } from "@/lib/format"
import { ReportExportButtons } from "@/modules/reports/components/report-export-buttons"
import { ReportState } from "@/modules/reports/components/report-state"
import type { SalesReport } from "@/modules/reports/schemas/reports"

type SalesReportTabProps = {
  data: SalesReport | null
  loading: boolean
  error: string | null
  onReload: () => void
}

export function SalesReportTab({
  data,
  loading,
  error,
  onReload,
}: SalesReportTabProps) {
  return (
    <ReportState loading={loading} error={error} onReload={onReload}>
      {data ? (
        <div className="flex flex-col gap-4">
          <ReportExportButtons
            filename="relatorio-vendas"
            rows={[
              ...data.byProduct.map((row) => ({
                Agrupamento: "Produto",
                Item: row.name,
                Quantidade: row.quantity,
                Receita: row.revenue,
                Custo: row.cost,
                Lucro: row.profit,
              })),
              ...data.byCategory.map((row) => ({
                Agrupamento: "Categoria",
                Item: row.name,
                Quantidade: row.quantity,
                Receita: row.revenue,
                Custo: row.cost,
                Lucro: row.profit,
              })),
            ]}
          />

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Faturamento"
              value={formatCurrency(data.summary.revenue)}
              tone="primary"
              icon={CircleDollarSignIcon}
            />
            <StatCard
              label="Vendas"
              value={formatQuantity(data.summary.count)}
              tone="info"
              icon={ReceiptIcon}
            />
            <StatCard
              label="Ticket médio"
              value={formatCurrency(data.summary.averageTicket)}
              tone="success"
              icon={ShoppingCartIcon}
            />
            <StatCard
              label="Itens vendidos"
              value={formatQuantity(data.summary.quantity)}
              tone="warning"
              icon={PackageIcon}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Faturamento por dia</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={data.series}
                    margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => formatCurrency(Number(value))}
                      width={90}
                    />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      name="Faturamento"
                      stroke="var(--primary)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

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
                        <TableHead className="text-right">Qtd.</TableHead>
                        <TableHead className="text-right">Receita</TableHead>
                        <TableHead className="text-right">Lucro</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.byProduct.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{row.name}</TableCell>
                          <TableCell className="text-right">
                            {formatQuantity(row.quantity)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.revenue)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.profit)}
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
                        <TableHead className="text-right">Qtd.</TableHead>
                        <TableHead className="text-right">Receita</TableHead>
                        <TableHead className="text-right">Lucro</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.byCategory.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{row.name}</TableCell>
                          <TableCell className="text-right">
                            {formatQuantity(row.quantity)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.revenue)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.profit)}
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
                <CardTitle>Por vendedor</CardTitle>
              </CardHeader>
              <CardContent>
                {data.bySeller.length === 0 ? (
                  <Empty>Nenhuma venda no período.</Empty>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Vendedor</TableHead>
                        <TableHead className="text-right">Vendas</TableHead>
                        <TableHead className="text-right">Receita</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.bySeller.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{row.name}</TableCell>
                          <TableCell className="text-right">
                            {formatQuantity(row.count)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.revenue)}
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
                <CardTitle>Por cliente</CardTitle>
              </CardHeader>
              <CardContent>
                {data.byCustomer.length === 0 ? (
                  <Empty>Nenhuma venda no período.</Empty>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Cliente</TableHead>
                        <TableHead className="text-right">Vendas</TableHead>
                        <TableHead className="text-right">Receita</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.byCustomer.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{row.name}</TableCell>
                          <TableCell className="text-right">
                            {formatQuantity(row.count)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(row.revenue)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Por forma de pagamento</CardTitle>
            </CardHeader>
            <CardContent>
              {data.byPayment.length === 0 ? (
                <Empty>Nenhum pagamento no período.</Empty>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Forma de pagamento</TableHead>
                      <TableHead className="text-right">Pagamentos</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.byPayment.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell className="text-right">
                          {formatQuantity(row.count)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(row.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Empty>Nenhum dado disponível.</Empty>
      )}
    </ReportState>
  )
}
