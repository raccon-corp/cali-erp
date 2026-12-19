import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import type { AbcSettings } from "@/modules/reports/schemas/report-filters"
import type { AbcReport } from "@/modules/reports/schemas/reports"

const CLASS_VARIANTS: Record<"A" | "B" | "C", "success" | "info" | "secondary"> = {
  A: "success",
  B: "info",
  C: "secondary",
}

type AbcReportTabProps = {
  data: AbcReport | null
  settings: AbcSettings
  loading: boolean
  error: string | null
  onReload: () => void
  onCriteriaChange: (criteria: AbcSettings["criteria"]) => void
  onLimitAChange: (value: number) => void
  onLimitBChange: (value: number) => void
}

export function AbcReportTab({
  data,
  settings,
  loading,
  error,
  onReload,
  onCriteriaChange,
  onLimitAChange,
  onLimitBChange,
}: AbcReportTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-3 print:hidden">
        <Field>
          <FieldLabel>Critério</FieldLabel>
          <Select
            items={{ revenue: "Faturamento", margin: "Margem" }}
            value={settings.criteria}
            onValueChange={(value) =>
              onCriteriaChange((value as AbcSettings["criteria"]) ?? "revenue")
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="revenue">Faturamento</SelectItem>
                <SelectItem value="margin">Margem</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Limite A (%)</FieldLabel>
          <Input
            type="number"
            min={0}
            max={100}
            value={settings.limitA}
            onChange={(event) =>
              onLimitAChange(Number(event.target.value) || 0)
            }
          />
        </Field>

        <Field>
          <FieldLabel>Limite B (%)</FieldLabel>
          <Input
            type="number"
            min={0}
            max={100}
            value={settings.limitB}
            onChange={(event) =>
              onLimitBChange(Number(event.target.value) || 0)
            }
          />
        </Field>
      </div>

      <ReportState loading={loading} error={error} onReload={onReload}>
        {data ? (
          <div className="flex flex-col gap-4">
            <ReportExportButtons
              filename="curva-abc"
              rows={data.items.map((item) => ({
                SKU: item.sku,
                Produto: item.name,
                Valor: item.value,
                "Valor acumulado": item.accumulatedValue,
                "% acumulado": item.accumulatedPercent,
                Classe: item.classification,
              }))}
            />

            <Card>
              <CardHeader>
                <CardTitle>Curva ABC — {data.criteria === "revenue" ? "Faturamento" : "Margem"}</CardTitle>
              </CardHeader>
              <CardContent>
                {data.items.length === 0 ? (
                  <Empty>Nenhum item para classificar no período.</Empty>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>SKU</TableHead>
                        <TableHead>Produto</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                        <TableHead className="text-right">Acumulado</TableHead>
                        <TableHead className="text-right">% acumulado</TableHead>
                        <TableHead className="text-right">Classe</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.sku}</TableCell>
                          <TableCell>{item.name}</TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.value)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(item.accumulatedValue)}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatPercent(item.accumulatedPercent)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge variant={CLASS_VARIANTS[item.classification]}>
                              {item.classification}
                            </Badge>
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
    </div>
  )
}
