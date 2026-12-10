import * as React from "react"

import type { MatrixRow, VariantDraft } from "@/modules/products/hooks/use-product-form"
import { Button } from "@/view/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/view/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/view/components/ui/field"
import { Input } from "@/view/components/ui/input"
import { Switch } from "@/view/components/ui/switch"
import { Textarea } from "@/view/components/ui/textarea"
import { PlusIcon, SparklesIcon, Trash2Icon } from "lucide-react"

type VariantEditorProps = {
  variants: VariantDraft[]
  errors: Record<string, string>
  onAddVariant: () => void
  onRemoveVariant: (clientId: string) => void
  onUpdateVariant: (
    clientId: string,
    patch: Partial<Omit<VariantDraft, "clientId" | "id">>,
  ) => void
  onGenerateSku: (clientId: string) => void
  onGenerateBarcode: (clientId: string) => void
  onAppendMatrix: (rows: MatrixRow[]) => void
}

function variantError(
  errors: Record<string, string>,
  clientId: string,
  field: string,
): string | undefined {
  return errors[`variant:${clientId}:${field}`]
}

function splitList(value: string): string[] {
  return value
    .split(/[\s,;]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function VariantRow({
  variant,
  index,
  errors,
  onRemoveVariant,
  onUpdateVariant,
  onGenerateSku,
  onGenerateBarcode,
}: {
  variant: VariantDraft
  index: number
  errors: Record<string, string>
  onRemoveVariant: (clientId: string) => void
  onUpdateVariant: VariantEditorProps["onUpdateVariant"]
  onGenerateSku: (clientId: string) => void
  onGenerateBarcode: (clientId: string) => void
}) {
  const fieldError = (field: string) => variantError(errors, variant.clientId, field)

  return (
    <div className="flex flex-col gap-4 border border-primary/20 bg-secondary/20 p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-primary">
          Variação {index + 1}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Remover variação"
          onClick={() => onRemoveVariant(variant.clientId)}
        >
          <Trash2Icon />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-4 md:grid-cols-3 lg:grid-cols-4">
        <Field>
          <FieldLabel>Cor</FieldLabel>
          <Input
            value={variant.color}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, { color: event.target.value })
            }
            placeholder="Cor"
          />
        </Field>

        <Field>
          <FieldLabel>Tamanho</FieldLabel>
          <Input
            value={variant.size}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, { size: event.target.value })
            }
            placeholder="Tamanho"
          />
        </Field>

        <Field>
          <FieldLabel>Modelo</FieldLabel>
          <Input
            value={variant.model}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, { model: event.target.value })
            }
            placeholder="Modelo"
          />
        </Field>

        <Field data-invalid={Boolean(fieldError("sku"))}>
          <FieldLabel>SKU</FieldLabel>
          <div className="flex gap-2">
            <Input
              value={variant.sku}
              onChange={(event) =>
                onUpdateVariant(variant.clientId, { sku: event.target.value })
              }
              placeholder="SKU"
              aria-invalid={Boolean(fieldError("sku"))}
            />
            <Button
              size="xs"
              variant="outline"
              onClick={() => onGenerateSku(variant.clientId)}
            >
              Gerar
            </Button>
          </div>
          <FieldError>{fieldError("sku")}</FieldError>
        </Field>

        <Field>
          <FieldLabel>Código de barras</FieldLabel>
          <div className="flex gap-2">
            <Input
              value={variant.barcode}
              onChange={(event) =>
                onUpdateVariant(variant.clientId, { barcode: event.target.value })
              }
              placeholder="EAN-13"
            />
            <Button
              size="xs"
              variant="outline"
              onClick={() => onGenerateBarcode(variant.clientId)}
            >
              Gerar
            </Button>
          </div>
        </Field>

        <Field data-invalid={Boolean(fieldError("purchaseCost"))}>
          <FieldLabel>Custo de compra</FieldLabel>
          <Input
            inputMode="decimal"
            value={variant.purchaseCost}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, {
                purchaseCost: event.target.value,
              })
            }
            placeholder="0,00"
            aria-invalid={Boolean(fieldError("purchaseCost"))}
          />
          <FieldError>{fieldError("purchaseCost")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(fieldError("additionalCost"))}>
          <FieldLabel>Custo adicional</FieldLabel>
          <Input
            inputMode="decimal"
            value={variant.additionalCost}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, {
                additionalCost: event.target.value,
              })
            }
            placeholder="0,00"
            aria-invalid={Boolean(fieldError("additionalCost"))}
          />
          <FieldError>{fieldError("additionalCost")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(fieldError("salePrice"))}>
          <FieldLabel>Preço de venda</FieldLabel>
          <Input
            inputMode="decimal"
            value={variant.salePrice}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, {
                salePrice: event.target.value,
              })
            }
            placeholder="0,00"
            aria-invalid={Boolean(fieldError("salePrice"))}
          />
          <FieldError>{fieldError("salePrice")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(fieldError("minPrice"))}>
          <FieldLabel>Preço mínimo</FieldLabel>
          <Input
            inputMode="decimal"
            value={variant.minPrice}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, {
                minPrice: event.target.value,
              })
            }
            placeholder="0,00"
            aria-invalid={Boolean(fieldError("minPrice"))}
          />
          <FieldError>{fieldError("minPrice")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(fieldError("minStock"))}>
          <FieldLabel>Estoque mínimo</FieldLabel>
          <Input
            inputMode="numeric"
            value={variant.minStock}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, {
                minStock: event.target.value,
              })
            }
            placeholder="0"
            aria-invalid={Boolean(fieldError("minStock"))}
          />
          <FieldError>{fieldError("minStock")}</FieldError>
        </Field>

        <Field data-invalid={Boolean(fieldError("maxStock"))}>
          <FieldLabel>Estoque máximo</FieldLabel>
          <Input
            inputMode="numeric"
            value={variant.maxStock}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, {
                maxStock: event.target.value,
              })
            }
            placeholder="0"
            aria-invalid={Boolean(fieldError("maxStock"))}
          />
          <FieldError>{fieldError("maxStock")}</FieldError>
        </Field>

        <Field>
          <FieldLabel>Peso (kg)</FieldLabel>
          <Input
            inputMode="decimal"
            value={variant.weightKg}
            onChange={(event) =>
              onUpdateVariant(variant.clientId, {
                weightKg: event.target.value,
              })
            }
            placeholder="0,000"
          />
        </Field>

        <Field orientation="horizontal" className="col-span-2 lg:col-span-4">
          <FieldLabel>Ativo</FieldLabel>
          <Switch
            checked={variant.isActive}
            onCheckedChange={(checked) =>
              onUpdateVariant(variant.clientId, { isActive: checked })
            }
          />
        </Field>
      </div>
    </div>
  )
}

function GenerateMatrixDialog({
  onAppendMatrix,
}: {
  onAppendMatrix: (rows: MatrixRow[]) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [colors, setColors] = React.useState("")
  const [sizes, setSizes] = React.useState("")
  const [models, setModels] = React.useState("")

  const colorList = splitList(colors)
  const sizeList = splitList(sizes)
  const modelList = splitList(models)

  const canGenerate = colorList.length > 0 || sizeList.length > 0 || modelList.length > 0

  const handleGenerate = () => {
    if (!canGenerate) {
      return
    }

    const colorOptions = colorList.length > 0 ? colorList : [""]
    const sizeOptions = sizeList.length > 0 ? sizeList : [""]
    const modelOptions = modelList.length > 0 ? modelList : [""]

    const rows: MatrixRow[] = []

    for (const color of colorOptions) {
      for (const size of sizeOptions) {
        for (const model of modelOptions) {
          rows.push({ color, size, model })
        }
      }
    }

    onAppendMatrix(rows)
    setColors("")
    setSizes("")
    setModels("")
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="secondary">
            <SparklesIcon data-icon="inline-start" />
            Gerar variações
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Gerar variações</DialogTitle>
          <DialogDescription>
            Informe listas de cores, tamanhos e modelos separados por vírgula,
            espaço ou quebra de linha. As combinações serão geradas automaticamente.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field>
            <FieldLabel>Cores</FieldLabel>
            <Textarea
              value={colors}
              onChange={(event) => setColors(event.target.value)}
              placeholder="Azul, Vermelho, Preto"
            />
          </Field>
          <Field>
            <FieldLabel>Tamanhos</FieldLabel>
            <Textarea
              value={sizes}
              onChange={(event) => setSizes(event.target.value)}
              placeholder="P, M, G"
            />
          </Field>
          <Field>
            <FieldLabel>Modelos</FieldLabel>
            <Textarea
              value={models}
              onChange={(event) => setModels(event.target.value)}
              placeholder="Clássico, Slim"
            />
          </Field>
        </FieldGroup>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button disabled={!canGenerate} onClick={handleGenerate}>
            Gerar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function VariantEditor({
  variants,
  errors,
  onAddVariant,
  onRemoveVariant,
  onUpdateVariant,
  onGenerateSku,
  onGenerateBarcode,
  onAppendMatrix,
}: VariantEditorProps) {
  return (
    <div className="flex flex-col gap-4">
      {variants.map((variant, index) => (
        <VariantRow
          key={variant.clientId}
          variant={variant}
          index={index}
          errors={errors}
          onRemoveVariant={onRemoveVariant}
          onUpdateVariant={onUpdateVariant}
          onGenerateSku={onGenerateSku}
          onGenerateBarcode={onGenerateBarcode}
        />
      ))}

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={onAddVariant}>
          <PlusIcon data-icon="inline-start" />
          Adicionar variação
        </Button>
        <GenerateMatrixDialog onAppendMatrix={onAppendMatrix} />
      </div>
    </div>
  )
}
