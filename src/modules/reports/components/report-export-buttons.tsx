import { DownloadIcon, PrinterIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { exportRowsToExcel } from "@/modules/reports/lib/export"

type ReportExportButtonsProps = {
  filename: string
  rows: Array<Record<string, unknown>>
}

export function ReportExportButtons({ filename, rows }: ReportExportButtonsProps) {
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Button variant="secondary" onClick={() => exportRowsToExcel(rows, filename)}>
        <DownloadIcon data-icon="inline-start" />
        Excel
      </Button>
      <Button variant="secondary" onClick={() => window.print()}>
        <PrinterIcon data-icon="inline-start" />
        PDF
      </Button>
    </div>
  )
}
