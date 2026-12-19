import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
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
import { formatCurrency } from "@/lib/format"
import { ReportExportButtons } from "@/modules/reports/components/report-export-buttons"
import { ReportState } from "@/modules/reports/components/report-state"
import type { DreSettings } from "@/modules/reports/schemas/report-filters"
import type { DreReport } from "@/modules/reports/schemas/reports"

type DreReportTabProps = {
  data: DreReport | null
  settings: DreSettings
  loading: boolean
  error: string | null
  onReload: () => void
  onBasisChange: (basis: DreSettings["basis"]) => void
}

export function DreReportTab({
  data,
  settings,
  loading,
  error,
  onReload,
  onBasisChange,
}: DreReportTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-3 print:hidden">
        <Field>
          <FieldLabel>Base</FieldLabel>
          <Select
            items={{ competence: "Competência", cash: "Caixa" }}
            value={settings.basis}
            onValueChange={(value) =>
              onBasisChange((value as DreSettings["basis"]) ?? "competence")
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="competence">Competência</SelectItem>
                <SelectItem value="cash">Caixa</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </div>

      <ReportState loading={loading} error={error} onReload={onReload}>
        {data ? (
          <div className="flex flex-col gap-4">
            <ReportExportButtons
              filename="dre-gerencial"
              rows={data.lines.map((line) => ({
                Descrição: line.label,
                Valor: line.value,
              }))}
            />

            <Card>
              <CardHeader>
                <CardTitle>
                  DRE gerencial — {data.basis === "competence" ? "Competência" : "Caixa"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Descrição</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.lines.map((line) => (
                      <TableRow
                        key={line.label}
                        className={
                          line.kind === "total"
                            ? "font-bold"
                            : line.kind === "subtotal"
                              ? "font-medium"
                              : undefined
                        }
                      >
                        <TableCell>{line.label}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(line.value)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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
