import { PageHeader } from "@/components/page-header"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CompanySettingsForm } from "@/modules/settings/components/company-settings-form"
import { FiscalSettingsForm } from "@/modules/settings/components/fiscal-settings-form"
import { ImportExportTab } from "@/modules/settings/components/import-export-tab"
import { PaymentMethodsTab } from "@/modules/settings/components/payment-methods-tab"
import { PricingSettingsForm } from "@/modules/pricing/components/pricing-settings-form"
import { TaxesTab } from "@/modules/pricing/components/taxes-tab"

export function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Configurações"
        description="Dados da empresa, tributos, pagamentos e integrações."
      />

      <Tabs defaultValue="company">
        <TabsList>
          <TabsTrigger value="company">Empresa</TabsTrigger>
          <TabsTrigger value="taxes">Tributário</TabsTrigger>
          <TabsTrigger value="payments">Pagamentos e taxas</TabsTrigger>
          <TabsTrigger value="pricing">Precificação</TabsTrigger>
          <TabsTrigger value="fiscal">Integrações fiscais</TabsTrigger>
          <TabsTrigger value="io">Importar/Exportar</TabsTrigger>
        </TabsList>

        <TabsContent value="company" className="pt-6">
          <CompanySettingsForm />
        </TabsContent>

        <TabsContent value="taxes" className="pt-6">
          <TaxesTab />
        </TabsContent>

        <TabsContent value="payments" className="pt-6">
          <PaymentMethodsTab />
        </TabsContent>

        <TabsContent value="pricing" className="pt-6">
          <PricingSettingsForm />
        </TabsContent>

        <TabsContent value="fiscal" className="pt-6">
          <FiscalSettingsForm />
        </TabsContent>

        <TabsContent value="io" className="pt-6">
          <ImportExportTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
