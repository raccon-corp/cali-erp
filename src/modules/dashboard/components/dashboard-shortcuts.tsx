import { useNavigate } from "react-router-dom"
import { ReceiptIcon, ShoppingCartIcon, WalletIcon, WarehouseIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export function DashboardShortcuts() {
  const navigate = useNavigate()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Atalhos</CardTitle>
      </CardHeader>
      <CardContent className="flex-row flex-wrap">
        <Button onClick={() => navigate("/vendas/pdv")}>
          <ShoppingCartIcon data-icon="inline-start" />
          Novo PDV
        </Button>
        <Button variant="secondary" onClick={() => navigate("/financeiro/contas-a-pagar")}>
          <WalletIcon data-icon="inline-start" />
          Contas a pagar
        </Button>
        <Button variant="secondary" onClick={() => navigate("/financeiro/contas-a-receber")}>
          <ReceiptIcon data-icon="inline-start" />
          Contas a receber
        </Button>
        <Button variant="secondary" onClick={() => navigate("/estoque")}>
          <WarehouseIcon data-icon="inline-start" />
          Estoque
        </Button>
      </CardContent>
    </Card>
  )
}
