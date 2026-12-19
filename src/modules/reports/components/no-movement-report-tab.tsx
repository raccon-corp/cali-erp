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
import { formatDate } from "@/lib/format"
import { ReportExportButtons } from "@/modules/reports/components/report-export-buttons"
import { ReportState } from "@/modules/reports/components/report-state"
import type { NoMovementReport } from "@/modules/reports/schemas/reports"

type NoMovementReportTabProps = {
  data: NoMovementReport | null
  loading: boolean
  error: string | null
  onReload: () => void
}

export function NoMovementReportTab({
  data,
  loading,
  error,
  onReload,
}: NoMovementReportTabProps) {
  return (
    <ReportState loading={loading} error={error} onReload={onReload}>
      {data ? (
        <div className="flex flex-col gap-4">
          <ReportExportButtons
            filename="sem-movimentacao"
            rows={data.items.map((item) => ({
              SKU: item.sku,
              Produto: item.name,
              Categoria: item.categoryName ?? "—",
              "Última movimentação": item.lastMovementDate ?? "—",
            }))}
          />

          <Card>
            <CardHeader>
              <CardTitle>Produtos sem movimentação</CardTitle>
            </CardHeader>
            <CardContent>
              {data.items.length === 0 ? (
                <Empty>Todos os itens tiveram movimentação no período.</Empty>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU</TableHead>
                      <TableHead>Produto</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Última movimentação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.sku}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.categoryName ?? "—"}</TableCell>
                        <TableCell>
                          {item.lastMovementDate
                            ? formatDate(item.lastMovementDate)
                            : "—"}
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
