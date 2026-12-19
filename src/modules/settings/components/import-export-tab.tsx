import * as React from "react"

import { ExportDataUseCase } from "@/modules/settings/use-cases/export-data"
import { ImportCustomersUseCase } from "@/modules/settings/use-cases/import-customers"
import { ImportSuppliersUseCase } from "@/modules/settings/use-cases/import-suppliers"
import type { ImportSummary } from "@/modules/settings/use-cases/import-customers"
import {
  exportSpreadsheetFile,
  parseSpreadsheetFile,
  type ExportFormat,
} from "@/modules/settings/lib/import-export"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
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
import { toast } from "@/components/ui/toast"
import { DownloadIcon, UploadIcon } from "lucide-react"

type ExportEntity = "products" | "customers" | "suppliers"
type ImportEntity = "customers" | "suppliers"

const EXPORT_ENTITY_OPTIONS: Array<{ value: ExportEntity; label: string }> = [
  { value: "products", label: "Produtos" },
  { value: "customers", label: "Clientes" },
  { value: "suppliers", label: "Fornecedores" },
]

const IMPORT_ENTITY_OPTIONS: Array<{ value: ImportEntity; label: string }> = [
  { value: "customers", label: "Clientes" },
  { value: "suppliers", label: "Fornecedores" },
]

const EXPORT_ENTITY_ITEMS = EXPORT_ENTITY_OPTIONS.reduce<Record<string, string>>(
  (acc, option) => {
    acc[option.value] = option.label
    return acc
  },
  {},
)

const IMPORT_ENTITY_ITEMS = IMPORT_ENTITY_OPTIONS.reduce<Record<string, string>>(
  (acc, option) => {
    acc[option.value] = option.label
    return acc
  },
  {},
)

const FORMAT_ITEMS: Record<string, string> = {
  xlsx: "XLSX",
  csv: "CSV",
}

export function ImportExportTab() {
  const exportUseCase = React.useMemo(() => new ExportDataUseCase(), [])
  const importCustomersUseCase = React.useMemo(
    () => new ImportCustomersUseCase(),
    [],
  )
  const importSuppliersUseCase = React.useMemo(
    () => new ImportSuppliersUseCase(),
    [],
  )

  const [exportEntity, setExportEntity] = React.useState<ExportEntity>("products")
  const [exportFormat, setExportFormat] = React.useState<ExportFormat>("xlsx")
  const [exporting, setExporting] = React.useState(false)

  const [importEntity, setImportEntity] = React.useState<ImportEntity>("customers")
  const [importing, setImporting] = React.useState(false)
  const [importResult, setImportResult] = React.useState<ImportSummary | null>(
    null,
  )
  const [importError, setImportError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleExport = async () => {
    setExporting(true)
    const result = await exportUseCase.execute(exportEntity)
    setExporting(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    exportSpreadsheetFile(result.data.rows, result.data.filename, exportFormat)

    toast.add({
      title: "Sucesso",
      description: "Arquivo exportado.",
      type: "success",
    })
  }

  const handleImportFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    setImporting(true)
    setImportError(null)
    setImportResult(null)

    try {
      const rows = await parseSpreadsheetFile(file)

      if (rows.length === 0) {
        setImportError("O arquivo não contém linhas para importar.")
        return
      }

      const result =
        importEntity === "customers"
          ? await importCustomersUseCase.execute(rows)
          : await importSuppliersUseCase.execute(rows)

      if (result.error) {
        setImportError(result.message)
        return
      }

      setImportResult(result.data)
      toast.add({
        title: "Importação concluída",
        description: `${result.data.imported} registro(s) importados, ${result.data.errors.length} com erro.`,
        type: result.data.errors.length > 0 ? "warning" : "success",
      })
    } catch (error) {
      setImportError(
        error instanceof Error ? error.message : "Não foi possível importar.",
      )
    } finally {
      setImporting(false)

      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Exportar dados</CardTitle>
          <CardDescription>
            Gere arquivos XLSX ou CSV com os dados cadastrados.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
            <Field>
              <FieldLabel>Dados</FieldLabel>
              <Select
                items={EXPORT_ENTITY_ITEMS}
                value={exportEntity}
                onValueChange={(value) =>
                  setExportEntity((value as ExportEntity) ?? "products")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {EXPORT_ENTITY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Formato</FieldLabel>
              <Select
                items={FORMAT_ITEMS}
                value={exportFormat}
                onValueChange={(value) =>
                  setExportFormat((value as ExportFormat) ?? "xlsx")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="xlsx">XLSX</SelectItem>
                    <SelectItem value="csv">CSV</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Button
              disabled={exporting}
              onClick={() => void handleExport()}
              className="sm:justify-self-start"
            >
              <DownloadIcon data-icon="inline-start" />
              {exporting ? "Exportando…" : "Exportar"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Importar dados</CardTitle>
          <CardDescription>
            Importe clientes ou fornecedores a partir de XLSX/CSV. Registros com
            documento já cadastrado são ignorados e reportados.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
            <Field>
              <FieldLabel>Tipo</FieldLabel>
              <Select
                items={IMPORT_ENTITY_ITEMS}
                value={importEntity}
                onValueChange={(value) =>
                  setImportEntity((value as ImportEntity) ?? "customers")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {IMPORT_ENTITY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel>Arquivo (XLSX ou CSV)</FieldLabel>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(event) => void handleImportFile(event)}
              />
              <Button
                type="button"
                variant="outline"
                disabled={importing}
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadIcon data-icon="inline-start" />
                {importing ? "Importando…" : "Selecionar arquivo"}
              </Button>
            </Field>
          </div>

          {importError && (
            <Alert variant="destructive">
              <AlertTitle>Erro na importação</AlertTitle>
              <AlertDescription>{importError}</AlertDescription>
            </Alert>
          )}

          {importResult && (
            <div className="flex flex-col gap-3">
              <Alert variant="default">
                <AlertTitle>Resultado</AlertTitle>
                <AlertDescription>
                  {importResult.imported} de {importResult.total} registro(s)
                  importados com sucesso.
                </AlertDescription>
              </Alert>

              {importResult.errors.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Linha</TableHead>
                      <TableHead>Erro</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {importResult.errors.map((error) => (
                      <TableRow key={`${error.row}-${error.message}`}>
                        <TableCell>{error.row}</TableCell>
                        <TableCell>{error.message}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
