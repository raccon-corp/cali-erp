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
import { formatQuantity } from "@/lib/format"
import { ReportExportButtons } from "@/modules/reports/components/report-export-buttons"
import { ReportState } from "@/modules/reports/components/report-state"
import type { TurnoverReport } from "@/modules/reports/schemas/reports"

type TurnoverReportTabProps = {
  data: TurnoverReport | null
  loading: boolean
  error: string | null
  onReload: () => void
}

export function TurnoverReportTab({
  data,
  loading,
  error,
  onReload,
}: TurnoverReportTabProps) {
  return (
    <ReportState loading={loading} error={error} onReload={onReload}>
      {data ? (
        <div className="flex flex-col gap-4">
          <ReportExportButtons
            filename="giro-estoque"
            rows={data.items.map((item) => ({
              SKU: item.sku,
              Produto: item.name,
              Categoria: item.categoryName ?? "—",
              "Estoque médio": item.averageStock,
              "Quantidade vendida": item.quantitySold,
              Giro: item.turnover,
              "Cobertura (dias)": item.coverageDays ?? "—",
            }))}
          />

          <Card>
            <CardHeader>
              <CardTitle>Giro de estoque — {data.days} dia(s)</CardTitle>
            </CardHeader>
            <CardContent>
              {data.items.length === 0 ? (
                <Empty>Nenhuma variação encontrada.</Empty>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>SKU</TableHead>
                      <TableHead>Produto</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead className="text-right">Estoque médio</TableHead>
                      <TableHead className="text-right">Qtd. vendida</TableHead>
                      <TableHead className="text-right">Giro</TableHead>
                      <TableHead className="text-right">Cobertura (dias)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.sku}</TableCell>
                        <TableCell>{item.name}</TableCell>
                        <TableCell>{item.categoryName ?? "—"}</TableCell>
                        <TableCell className="text-right">
                          {formatQuantity(item.averageStock)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatQuantity(item.quantitySold)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatQuantity(item.turnover)}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.coverageDays === null
                            ? "—"
                            : formatQuantity(item.coverageDays)}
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
