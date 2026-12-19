import * as React from "react"

import { formatPercent } from "@/lib/format"
import { usePaymentMethods } from "@/modules/settings/hooks/use-payment-methods"
import { SetPaymentMethodActiveUseCase } from "@/modules/settings/use-cases/set-payment-method-active"
import { PaymentMethodDialog } from "@/modules/settings/components/payment-method-dialog"
import { paymentMethodKindLabel } from "@/modules/settings/lib/payment-method-kind"
import type { PaymentMethod } from "@/modules/settings/schemas/payment-method"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import {
  CreditCardIcon,
  PencilIcon,
  PlusIcon,
  PowerIcon,
  PowerOffIcon,
} from "lucide-react"

function TogglePaymentMethodActiveAction({
  method,
  onChanged,
}: {
  method: PaymentMethod
  onChanged: () => void
}) {
  const setActiveUseCase = React.useMemo(
    () => new SetPaymentMethodActiveUseCase(),
    [],
  )
  const [pending, setPending] = React.useState(false)

  const handleToggle = async () => {
    setPending(true)
    const result = await setActiveUseCase.execute(method.id, !method.isActive)
    setPending(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: method.isActive
        ? "Forma de pagamento desativada."
        : "Forma de pagamento ativada.",
      type: "success",
    })
    onChanged()
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={method.isActive ? "Desativar" : "Ativar"}
      disabled={pending}
      onClick={() => void handleToggle()}
    >
      {method.isActive ? <PowerOffIcon /> : <PowerIcon />}
    </Button>
  )
}

export function PaymentMethodsTab() {
  const { methods, loading, reload } = usePaymentMethods()
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<PaymentMethod | null>(null)

  const handleNew = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const handleEdit = (method: PaymentMethod) => {
    setEditing(method)
    setDialogOpen(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button onClick={handleNew}>
          <PlusIcon data-icon="inline-start" />
          Nova forma de pagamento
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : methods.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CreditCardIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhuma forma de pagamento</EmptyTitle>
            <EmptyDescription>
              Cadastre formas de pagamento e suas taxas por parcela.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Taxa</TableHead>
              <TableHead>Máx. parcelas</TableHead>
              <TableHead>Faixas</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {methods.map((method) => (
              <TableRow key={method.id}>
                <TableCell className="font-medium">{method.name}</TableCell>
                <TableCell>{paymentMethodKindLabel(method.kind)}</TableCell>
                <TableCell>{formatPercent(method.feePercent)}</TableCell>
                <TableCell>{method.maxInstallments}</TableCell>
                <TableCell>{method.feeTiers.length}</TableCell>
                <TableCell>
                  {method.isActive ? (
                    <Badge variant="success">Ativo</Badge>
                  ) : (
                    <Badge variant="secondary">Inativo</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Editar"
                      onClick={() => handleEdit(method)}
                    >
                      <PencilIcon />
                    </Button>
                    <TogglePaymentMethodActiveAction
                      method={method}
                      onChanged={reload}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <PaymentMethodDialog
        editing={editing}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSaved={reload}
      />
    </div>
  )
}
