import { useSearchParams } from "react-router-dom"

import { PageHeader } from "@/components/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AbcReportTab } from "@/modules/reports/components/abc-report-tab"
import { DreReportTab } from "@/modules/reports/components/dre-report-tab"
import { NoMovementReportTab } from "@/modules/reports/components/no-movement-report-tab"
import { ProfitabilityReportTab } from "@/modules/reports/components/profitability-report-tab"
import { ReportFiltersBar } from "@/modules/reports/components/report-filters"
import { SalesReportTab } from "@/modules/reports/components/sales-report-tab"
import { TurnoverReportTab } from "@/modules/reports/components/turnover-report-tab"
import { isReportTab, useReports } from "@/modules/reports/hooks/use-reports"

export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = isReportTab(searchParams.get("tab"))
  const report = useReports(tab)

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value }, { replace: true })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Relatórios"
        description="Vendas, rentabilidade, Curva ABC, giro de estoque e DRE gerencial."
      />

      <ReportFiltersBar
        filters={report.filters}
        locations={report.locations}
        onPresetChange={report.setPreset}
        onStartDateChange={report.setStartDate}
        onEndDateChange={report.setEndDate}
        onLocationChange={report.setLocationId}
      />

      <Tabs
        value={tab}
        onValueChange={(value) => handleTabChange(String(value))}
      >
        <TabsList className="print:hidden">
          <TabsTrigger value="sales">Vendas</TabsTrigger>
          <TabsTrigger value="profitability">Rentabilidade</TabsTrigger>
          <TabsTrigger value="abc">Curva ABC</TabsTrigger>
          <TabsTrigger value="turnover">Giro de estoque</TabsTrigger>
          <TabsTrigger value="no-movement">Sem movimentação</TabsTrigger>
          <TabsTrigger value="dre">DRE gerencial</TabsTrigger>
        </TabsList>

        <TabsContent value="sales">
          <SalesReportTab
            data={report.data?.kind === "sales" ? report.data.data : null}
            loading={report.loading}
            error={report.error}
            onReload={report.reload}
          />
        </TabsContent>

        <TabsContent value="profitability">
          <ProfitabilityReportTab
            data={
              report.data?.kind === "profitability" ? report.data.data : null
            }
            loading={report.loading}
            error={report.error}
            onReload={report.reload}
          />
        </TabsContent>

        <TabsContent value="abc">
          <AbcReportTab
            data={report.data?.kind === "abc" ? report.data.data : null}
            settings={report.abcSettings}
            loading={report.loading}
            error={report.error}
            onReload={report.reload}
            onCriteriaChange={report.setAbcCriteria}
            onLimitAChange={report.setAbcLimitA}
            onLimitBChange={report.setAbcLimitB}
          />
        </TabsContent>

        <TabsContent value="turnover">
          <TurnoverReportTab
            data={report.data?.kind === "turnover" ? report.data.data : null}
            loading={report.loading}
            error={report.error}
            onReload={report.reload}
          />
        </TabsContent>

        <TabsContent value="no-movement">
          <NoMovementReportTab
            data={
              report.data?.kind === "no-movement" ? report.data.data : null
            }
            loading={report.loading}
            error={report.error}
            onReload={report.reload}
          />
        </TabsContent>

        <TabsContent value="dre">
          <DreReportTab
            data={report.data?.kind === "dre" ? report.data.data : null}
            settings={report.dreSettings}
            loading={report.loading}
            error={report.error}
            onReload={report.reload}
            onBasisChange={report.setDreBasis}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
