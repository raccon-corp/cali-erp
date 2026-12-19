import * as React from "react"

import { useNavigate, useParams } from "react-router-dom"

import { usePromotionForm } from "@/modules/kits/hooks/use-promotion-form"
import { useKitOptions } from "@/modules/kits/hooks/use-kit-options"
import { useCategories } from "@/modules/products/hooks/use-categories"
import { VariantPickerDialog } from "@/modules/inventory/components/variant-picker-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CurrencyInput } from "@/components/ui/currency-input"
import { DecimalInput } from "@/components/ui/decimal-input"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { ArrowLeftIcon, PlusIcon, TrashIcon } from "lucide-react"

const KIND_LABELS: Record<string, string> = {
  quantity_discount: "Desconto por quantidade",
  combo: "Combo",
  buy_x_get_y: "Leve X, pague Y",
}

const DISCOUNT_TYPE_LABELS: Record<string, string> = {
  percentage: "Percentual",
  value: "Valor fixo",
}

const ROLE_LABELS: Record<string, string> = {
  required: "Obrigatório",
  reward: "Brinde/recompensa",
}

const TARGET_TYPE_LABELS: Record<string, string> = {
  variant: "Variação",
  kit: "Kit",
  category: "Categoria",
}

export function PromotionFormPage() {
  const { promotionId } = useParams<{ promotionId: string }>()
  const navigate = useNavigate()

  const form = usePromotionForm(promotionId)
  const { kits } = useKitOptions()
  const { categories } = useCategories()

  const [variantPickerOpen, setVariantPickerOpen] = React.useState(false)
  const [itemPickerOpen, setItemPickerOpen] = React.useState(false)
  const [targetType, setTargetType] = React.useState<"variant" | "kit" | "category">(
    "variant",
  )
  const [kitTargetId, setKitTargetId] = React.useState<string>("")
  const [categoryTargetId, setCategoryTargetId] = React.useState<string>("")
  const [itemKind, setItemKind] = React.useState<"variant" | "kit">("variant")
  const [itemRole, setItemRole] = React.useState<"required" | "reward">("required")
  const [itemKitId, setItemKitId] = React.useState<string>("")

  const isEditing = Boolean(promotionId)
  const usesItems = form.kind === "combo" || form.kind === "buy_x_get_y"

  const handleCancel = () => {
    navigate("/kits")
  }

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      return
    }

    toast.add({ title: "Sucesso", description: "Promoção salva.", type: "success" })
    navigate("/kits")
  }

  const handleAddTarget = () => {
    if (targetType === "variant") {
      setVariantPickerOpen(true)
      return
    }

    if (targetType === "kit" && kitTargetId) {
      const kit = kits.find((item) => item.id === kitTargetId)
      if (kit) {
        form.addKitTarget({ id: kit.id, name: kit.name })
      }
      setKitTargetId("")
      return
    }

    if (targetType === "category" && categoryTargetId) {
      const category = categories.find((item) => item.id === categoryTargetId)
      if (category) {
        form.addCategoryTarget(category)
      }
      setCategoryTargetId("")
    }
  }

  const handleAddItem = () => {
    if (itemKind === "variant") {
      setItemPickerOpen(true)
      return
    }

    if (itemKitId) {
      const kit = kits.find((item) => item.id === itemKitId)
      if (kit) {
        form.addItem(itemRole, "kit", kit.id, kit.name)
      }
      setItemKitId("")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Voltar"
          onClick={handleCancel}
        >
          <ArrowLeftIcon />
        </Button>
        <h1 className="border-l-4 border-primary pl-3 font-heading text-2xl font-semibold tracking-wider uppercase">
          {isEditing ? "Editar promoção" : "Nova promoção"}
        </h1>
      </header>

      {form.loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          {form.formError && (
            <Alert variant="destructive">
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{form.formError}</AlertDescription>
            </Alert>
          )}

          <Card tone="primary">
            <CardHeader>
              <CardTitle>Dados gerais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field className="sm:col-span-2 lg:col-span-1">
                  <FieldLabel>Nome</FieldLabel>
                  <Input
                    value={form.name}
                    onChange={(event) => form.setName(event.target.value)}
                    placeholder="Nome da promoção"
                  />
                </Field>
                <Field>
                  <FieldLabel>Tipo</FieldLabel>
                  <Select
                    items={KIND_LABELS}
                    value={form.kind}
                    onValueChange={(value) =>
                      form.setKind((value ?? "quantity_discount") as typeof form.kind)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="quantity_discount">Desconto por quantidade</SelectItem>
                        <SelectItem value="combo">Combo</SelectItem>
                        <SelectItem value="buy_x_get_y">Leve X, pague Y</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Tipo de desconto</FieldLabel>
                  <Select
                    items={DISCOUNT_TYPE_LABELS}
                    value={form.discountType}
                    onValueChange={(value) =>
                      form.setDiscountType((value ?? "percentage") as typeof form.discountType)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="percentage">Percentual</SelectItem>
                        <SelectItem value="value">Valor fixo</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>
                    {form.discountType === "percentage" ? "Desconto (%)" : "Desconto (R$)"}
                  </FieldLabel>
                  {form.discountType === "percentage" ? (
                    <DecimalInput
                      value={form.valueText}
                      onValueChange={form.setValueText}
                      maxDecimals={3}
                    />
                  ) : (
                    <CurrencyInput
                      value={form.valueText}
                      onValueChange={form.setValueText}
                    />
                  )}
                </Field>
                <Field>
                  <FieldLabel>Quantidade mínima</FieldLabel>
                  <DecimalInput
                    value={form.minQuantityText}
                    onValueChange={form.setMinQuantityText}
                    maxDecimals={0}
                  />
                </Field>
                <Field>
                  <FieldLabel>Prioridade</FieldLabel>
                  <DecimalInput
                    value={form.priorityText}
                    onValueChange={form.setPriorityText}
                    maxDecimals={0}
                  />
                </Field>
                <Field>
                  <FieldLabel>Início</FieldLabel>
                  <Input
                    type="date"
                    value={form.startsAt}
                    onChange={(event) => form.setStartsAt(event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>Fim</FieldLabel>
                  <Input
                    type="date"
                    value={form.endsAt}
                    onChange={(event) => form.setEndsAt(event.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel>Limite de usos</FieldLabel>
                  <DecimalInput
                    value={form.maxUsesText}
                    onValueChange={form.setMaxUsesText}
                    maxDecimals={0}
                  />
                </Field>
                <Field>
                  <FieldLabel>Limite por cliente</FieldLabel>
                  <DecimalInput
                    value={form.maxUsesPerCustomerText}
                    onValueChange={form.setMaxUsesPerCustomerText}
                    maxDecimals={0}
                  />
                </Field>
                <Field className="sm:col-span-2">
                  <FieldLabel>Descrição</FieldLabel>
                  <Textarea
                    value={form.description}
                    onChange={(event) => form.setDescription(event.target.value)}
                    placeholder="Descrição opcional"
                  />
                </Field>
              </div>
              <div className="mt-4 flex flex-wrap gap-4">
                <Field orientation="horizontal">
                  <FieldLabel>Ativa</FieldLabel>
                  <Switch
                    checked={form.isActive}
                    onCheckedChange={form.setIsActive}
                  />
                </Field>
                <Field orientation="horizontal">
                  <FieldLabel>Empilhável</FieldLabel>
                  <Switch
                    checked={form.stackable}
                    onCheckedChange={form.setStackable}
                  />
                </Field>
              </div>
            </CardContent>
          </Card>

          <Card tone="info">
            <CardHeader>
              <CardTitle>Alvos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-end gap-3">
                  <Field className="w-44">
                    <FieldLabel>Tipo</FieldLabel>
                    <Select
                      items={TARGET_TYPE_LABELS}
                      value={targetType}
                      onValueChange={(value) =>
                        setTargetType((value ?? "variant") as typeof targetType)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="variant">Variação</SelectItem>
                          <SelectItem value="kit">Kit</SelectItem>
                          <SelectItem value="category">Categoria</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </Field>

                  {targetType === "kit" && (
                    <Field className="min-w-48 flex-1">
                      <FieldLabel>Kit</FieldLabel>
                      <Select
                        items={Object.fromEntries(kits.map((kit) => [kit.id, kit.name]))}
                        value={kitTargetId}
                        onValueChange={(value) => setKitTargetId(value ?? "")}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {kits.map((kit) => (
                              <SelectItem key={kit.id} value={kit.id}>
                                {kit.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  )}

                  {targetType === "category" && (
                    <Field className="min-w-48 flex-1">
                      <FieldLabel>Categoria</FieldLabel>
                      <Select
                        items={Object.fromEntries(
                          categories.map((category) => [category.id, category.name]),
                        )}
                        value={categoryTargetId}
                        onValueChange={(value) => setCategoryTargetId(value ?? "")}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>
                  )}

                  <Button variant="outline" onClick={handleAddTarget}>
                    <PlusIcon data-icon="inline-start" />
                    Adicionar
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {form.targets.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Nenhum alvo selecionado.
                    </p>
                  ) : (
                    form.targets.map((target) => (
                      <Badge key={target.key} variant="secondary" className="gap-1">
                        {TARGET_TYPE_LABELS[target.targetType]}: {target.targetLabel}
                        <button
                          type="button"
                          className="ml-1 opacity-60 hover:opacity-100"
                          onClick={() => form.removeTarget(target.key)}
                          aria-label="Remover alvo"
                        >
                          <TrashIcon className="size-3" />
                        </button>
                      </Badge>
                    ))
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {usesItems && (
            <Card tone="success">
              <CardHeader>
                <CardTitle>Itens da promoção</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-end gap-3">
                    <Field className="w-44">
                      <FieldLabel>Papel</FieldLabel>
                      <Select
                        items={ROLE_LABELS}
                        value={itemRole}
                        onValueChange={(value) =>
                          setItemRole((value ?? "required") as typeof itemRole)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="required">Obrigatório</SelectItem>
                            <SelectItem value="reward">Brinde/recompensa</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Field className="w-36">
                      <FieldLabel>Item</FieldLabel>
                      <Select
                        items={{ variant: "Variação", kit: "Kit" }}
                        value={itemKind}
                        onValueChange={(value) =>
                          setItemKind((value ?? "variant") as typeof itemKind)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="variant">Variação</SelectItem>
                            <SelectItem value="kit">Kit</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    {itemKind === "kit" && (
                      <Field className="min-w-48 flex-1">
                        <FieldLabel>Kit</FieldLabel>
                        <Select
                          items={Object.fromEntries(
                            kits.map((kit) => [kit.id, kit.name]),
                          )}
                          value={itemKitId}
                          onValueChange={(value) => setItemKitId(value ?? "")}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              {kits.map((kit) => (
                                <SelectItem key={kit.id} value={kit.id}>
                                  {kit.name}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </Field>
                    )}

                    <Button variant="outline" onClick={handleAddItem}>
                      <PlusIcon data-icon="inline-start" />
                      Adicionar
                    </Button>
                  </div>

                  {form.items.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Nenhum item adicionado.
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {form.items.map((item) => (
                        <li
                          key={item.key}
                          className="flex flex-wrap items-center gap-3 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
                        >
                          <Badge variant="outline">
                            {ROLE_LABELS[item.role]}
                          </Badge>
                          <span className="min-w-0 flex-1 truncate text-sm">
                            {item.label}
                          </span>
                          <Field className="w-28" orientation="horizontal">
                            <FieldLabel>Qtd.</FieldLabel>
                            <DecimalInput
                              value={item.quantityText}
                              onValueChange={(value) =>
                                form.setItemQuantity(item.key, value)
                              }
                              maxDecimals={3}
                            />
                          </Field>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Remover"
                            onClick={() => form.removeItem(item.key)}
                          >
                            <TrashIcon />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={handleCancel}>
              Cancelar
            </Button>
            <Button
              disabled={form.submitting || form.targets.length === 0}
              onClick={() => void handleSubmit()}
            >
              {form.submitting ? "Salvando…" : "Salvar"}
            </Button>
          </div>
        </>
      )}

      <VariantPickerDialog
        open={variantPickerOpen}
        onOpenChange={setVariantPickerOpen}
        locationId={null}
        onSelect={(variant) => {
          form.addVariantTarget(variant)
          setVariantPickerOpen(false)
        }}
      />

      <VariantPickerDialog
        open={itemPickerOpen}
        onOpenChange={setItemPickerOpen}
        locationId={null}
        onSelect={(variant) => {
          form.addItem(
            itemRole,
            "variant",
            variant.variantId,
            `${variant.productName} (${variant.sku})`,
          )
          setItemPickerOpen(false)
        }}
      />
    </div>
  )
}
