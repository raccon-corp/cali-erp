import { PageHeader } from "@/view/components/page-header"

export function PurchasesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Compras"
        description="Pedidos de compra, fornecedores e recebimentos."
      />
    </div>
  )
}
