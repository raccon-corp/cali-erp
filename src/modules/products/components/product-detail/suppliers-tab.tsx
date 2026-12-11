import * as React from "react"

import { formatCurrency } from "@/lib/format"
import {
  parseDecimalInputStrict,
  parseIntegerInputStrict,
} from "@/lib/parse-decimal"
import type { Result } from "@/lib/result"
import { useProductSuppliers } from "@/modules/products/hooks/use-product-suppliers"
import type {
  LinkSupplierInput,
  ProductSupplierLink,
  Supplier,
} from "@/modules/products/schemas/product-supplier"
import type { Variant } from "@/modules/products/schemas/variant"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CurrencyInput } from "@/components/ui/currency-input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { IntegerInput } from "@/components/ui/integer-input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { StarIcon, Trash2Icon, TruckIcon } from "lucide-react"

type ProductSuppliersTabProps = {
  productId: string
  variants: Variant[]
}

function variantLabel(variant: Variant): string {
  const attributes = [variant.color, variant.size, variant.model]
    .filter(Boolean)
    .join(" · ")

  return attributes ? `${variant.sku} (${attributes})` : variant.sku
}

function LinkSupplierDialog({
  variants,
  suppliers,
  link,
  onLinked,
}: {
  variants: Variant[]
  suppliers: Supplier[]
  link: (input: LinkSupplierInput) => Promise<Result<ProductSupplierLink>>
  onLinked: () => void
}) {
  const [open, setOpen] = React.useState(false)
  const [variantId, setVariantId] = React.useState<string>("")
  const [supplierId, setSupplierId] = React.useState<string>("")
  const [supplierSku, setSupplierSku] = React.useState("")
  const [lastCost, setLastCost] = React.useState("")
  const [leadTimeDays, setLeadTimeDays] = React.useState("")
  const [isPreferred, setIsPreferred] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const variantItems: Record<string, string> = Object.fromEntries(
    variants.map((variant) => [variant.id, variantLabel(variant)]),
  )

  const supplierItems: Record<string, string> = Object.fromEntries(
    suppliers.map((supplier) => [
      supplier.id,
      supplier.tradeName ?? supplier.legalName,
    ]),
  )

  const canSubmit = Boolean(variantId && supplierId)

  const reset = () => {
    setVariantId("")
    setSupplierId("")
    setSupplierSku("")
    setLastCost("")
    setLeadTimeDays("")
    setIsPreferred(false)
    setError(null)
  }

  const handleSubmit = async () => {
    const hasLastCost = lastCost.trim().length > 0
    const parsedLastCost = hasLastCost
      ? parseDecimalInputStrict(lastCost)
      : null

    const hasLeadTime = leadTimeDays.trim().length > 0
    const parsedLeadTime = hasLeadTime
      ? parseIntegerInputStrict(leadTimeDays)
      : null

    if (
      (hasLastCost && parsedLastCost === null) ||
      (hasLeadTime && parsedLeadTime === null)
    ) {
      setError("Informe apenas valores numéricos válidos.")
      return
    }

    setPending(true)
    setError(null)

    const result = await link({
      variantId,
      supplierId,
      supplierSku: supplierSku.trim() || null,
      lastCost: parsedLastCost,
      leadTimeDays: parsedLeadTime,
      isPreferred,
    })

    setPending(false)

    if (result.error) {
      setError(result.message)
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Fornecedor vinculado.",
      type: "success",
    })
    reset()
    setOpen(false)
    onLinked()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="secondary">Vincular fornecedor</Button>} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Vincular fornecedor</DialogTitle>
          <DialogDescription>
            Vincule um fornecedor a uma variação deste produto.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field data-invalid={Boolean(error && !variantId)}>
            <FieldLabel>Variação</FieldLabel>
            <Select
              items={variantItems}
              value={variantId || null}
              onValueChange={(value) => setVariantId(value ?? "")}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {variants.map((variant) => (
                    <SelectItem key={variant.id} value={variant.id}>
                      {variantLabel(variant)}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field data-invalid={Boolean(error && !supplierId)}>
            <FieldLabel>Fornecedor</FieldLabel>
            <Select
              items={supplierItems}
              value={supplierId || null}
              onValueChange={(value) => setSupplierId(value ?? "")}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.tradeName ?? supplier.legalName}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel>SKU do fornecedor</FieldLabel>
            <Input
              value={supplierSku}
              onChange={(event) => setSupplierSku(event.target.value)}
              placeholder="SKU no fornecedor"
            />
          </Field>

          <Field>
            <FieldLabel>Último custo</FieldLabel>
            <CurrencyInput
              value={lastCost}
              onValueChange={setLastCost}
              placeholder="0,00"
            />
          </Field>

          <Field>
            <FieldLabel>Lead time (dias)</FieldLabel>
            <IntegerInput
              value={leadTimeDays}
              onValueChange={setLeadTimeDays}
              placeholder="0"
            />
          </Field>

          <Field orientation="horizontal">
            <FieldLabel>Preferencial</FieldLabel>
            <Switch
              checked={isPreferred}
              onCheckedChange={setIsPreferred}
            />
          </Field>

          {error && <FieldError>{error}</FieldError>}
        </FieldGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button disabled={!canSubmit || pending} onClick={() => void handleSubmit()}>
            {pending ? "Aguarde…" : "Vincular"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function ProductSuppliersTab({
  productId,
  variants,
}: ProductSuppliersTabProps) {
  const { links, suppliers, loading, unlink, setPreferred, link, reload } =
    useProductSuppliers(productId)

  const [linkToRemove, setLinkToRemove] =
    React.useState<ProductSupplierLink | null>(null)
  const [removing, setRemoving] = React.useState(false)

  const variantById = new Map(variants.map((variant) => [variant.id, variant]))

  const handleUnlink = async () => {
    if (!linkToRemove) {
      return
    }

    setRemoving(true)
    const result = await unlink(linkToRemove.id)
    setRemoving(false)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Vínculo removido.",
      type: "success",
    })
    setLinkToRemove(null)
  }

  const handleSetPreferred = async (id: string) => {
    const result = await setPreferred(id)

    if (result.error) {
      toast.add({ title: "Erro", description: result.message, type: "error" })
    } else {
      toast.add({
        title: "Sucesso",
        description: "Fornecedor preferencial definido.",
        type: "success",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    )
  }

  if (suppliers.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TruckIcon />
          </EmptyMedia>
          <EmptyTitle>Nenhum fornecedor cadastrado</EmptyTitle>
          <EmptyDescription>
            Nenhum fornecedor cadastrado. O cadastro será habilitado no módulo de
            Compras.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <LinkSupplierDialog
          variants={variants}
          suppliers={suppliers}
          link={link}
          onLinked={reload}
        />
      </div>

      {links.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TruckIcon />
            </EmptyMedia>
            <EmptyTitle>Nenhum fornecedor vinculado</EmptyTitle>
            <EmptyDescription>
              Vincule um fornecedor a uma variação deste produto.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fornecedor</TableHead>
              <TableHead>Variação</TableHead>
              <TableHead>SKU do fornecedor</TableHead>
              <TableHead>Último custo</TableHead>
              <TableHead>Lead time</TableHead>
              <TableHead>Preferencial</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((linkItem) => {
              const variant = variantById.get(linkItem.variantId)

              return (
                <TableRow key={linkItem.id}>
                  <TableCell className="font-medium">
                    {linkItem.supplierName ?? "—"}
                  </TableCell>
                  <TableCell>{variant ? variantLabel(variant) : "—"}</TableCell>
                  <TableCell>{linkItem.supplierSku ?? "—"}</TableCell>
                  <TableCell>
                    {linkItem.lastCost != null
                      ? formatCurrency(linkItem.lastCost)
                      : "—"}
                  </TableCell>
                  <TableCell>
                    {linkItem.leadTimeDays != null
                      ? `${linkItem.leadTimeDays} dias`
                      : "—"}
                  </TableCell>
                  <TableCell>
                    {linkItem.isPreferred && (
                      <Badge variant="primary">Preferencial</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Definir como preferencial"
                        disabled={linkItem.isPreferred}
                        onClick={() => void handleSetPreferred(linkItem.id)}
                      >
                        <StarIcon />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Remover vínculo"
                        onClick={() => setLinkToRemove(linkItem)}
                      >
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      )}

      <AlertDialog
        open={linkToRemove !== null}
        onOpenChange={(open) => {
          if (!open) {
            setLinkToRemove(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover vínculo</AlertDialogTitle>
            <AlertDialogDescription>
              Deseja desvincular este fornecedor do produto?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={removing}
              onClick={() => void handleUnlink()}
            >
              {removing ? "Aguarde…" : "Remover"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
