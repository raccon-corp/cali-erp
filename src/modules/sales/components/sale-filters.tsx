import type {
  CustomerOption,
  PaymentMethodOption,
} from "@/modules/sales/hooks/use-sales-options"
import type { SalesStatusFilter } from "@/modules/sales/hooks/use-sales"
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

const STATUS_LABELS: Record<string, string> = {
  all: "Todos",
  confirmed: "Confirmadas",
  cancelled: "Canceladas",
  returned: "Devolvidas",
  partially_returned: "Devolução parcial",
}

type SaleFiltersBarProps = {
  search: string
  status: SalesStatusFilter
  startDate: string
  endDate: string
  customerId: string | null
  paymentMethodId: string | null
  customers: CustomerOption[]
  paymentMethods: PaymentMethodOption[]
  onSearchChange: (value: string) => void
  onStatusChange: (value: SalesStatusFilter) => void
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  onCustomerChange: (value: string | null) => void
  onPaymentMethodChange: (value: string | null) => void
}

const NO_SELECT = "__none__"

export function SaleFiltersBar({
  search,
  status,
  startDate,
  endDate,
  customerId,
  paymentMethodId,
  customers,
  paymentMethods,
  onSearchChange,
  onStatusChange,
  onStartDateChange,
  onEndDateChange,
  onCustomerChange,
  onPaymentMethodChange,
}: SaleFiltersBarProps) {
  return (
    <div className="grid grid-cols-1 items-end gap-x-4 gap-y-4 rounded-xl bg-secondary/40 p-4 ring-1 ring-primary/10 sm:grid-cols-2 lg:grid-cols-3">
      <Field>
        <FieldLabel>Busca</FieldLabel>
        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Código da venda"
        />
      </Field>

      <Field>
        <FieldLabel>Status</FieldLabel>
        <Select
          items={STATUS_LABELS}
          value={status}
          onValueChange={(value) =>
            onStatusChange((value ?? "all") as SalesStatusFilter)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="confirmed">Confirmadas</SelectItem>
              <SelectItem value="cancelled">Canceladas</SelectItem>
              <SelectItem value="returned">Devolvidas</SelectItem>
              <SelectItem value="partially_returned">Devolução parcial</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Cliente</FieldLabel>
        <Select
          items={Object.fromEntries(
            customers.map((customer) => [customer.id, customer.name]),
          )}
          value={customerId ?? NO_SELECT}
          onValueChange={(value) =>
            onCustomerChange(value && value !== NO_SELECT ? value : null)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={NO_SELECT}>Todos</SelectItem>
              {customers.map((customer) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Forma de pagamento</FieldLabel>
        <Select
          items={Object.fromEntries(
            paymentMethods.map((method) => [method.id, method.name]),
          )}
          value={paymentMethodId ?? NO_SELECT}
          onValueChange={(value) =>
            onPaymentMethodChange(value && value !== NO_SELECT ? value : null)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value={NO_SELECT}>Todas</SelectItem>
              {paymentMethods.map((method) => (
                <SelectItem key={method.id} value={method.id}>
                  {method.name}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <Field>
        <FieldLabel>Início</FieldLabel>
        <Input
          type="date"
          value={startDate}
          onChange={(event) => onStartDateChange(event.target.value)}
        />
      </Field>

      <Field>
        <FieldLabel>Fim</FieldLabel>
        <Input
          type="date"
          value={endDate}
          onChange={(event) => onEndDateChange(event.target.value)}
        />
      </Field>
    </div>
  )
}
