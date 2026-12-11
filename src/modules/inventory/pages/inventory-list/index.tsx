import { PageHeader } from "@/view/components/page-header"

export function InventoryPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Estoque"
        description="Entradas, saídas e movimentações de estoque."
      />
    </div>
  )
}
