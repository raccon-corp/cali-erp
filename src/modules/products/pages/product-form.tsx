import { useNavigate, useParams } from "react-router-dom"

import { GeneralFields } from "@/modules/products/components/product-form/general-fields"
import { VariantEditor } from "@/modules/products/components/product-form/variant-editor"
import { useCategories } from "@/modules/products/hooks/use-categories"
import { useProductForm } from "@/modules/products/hooks/use-product-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { ArrowLeftIcon } from "lucide-react"

export function ProductFormPage() {
  const { productId } = useParams<{ productId: string }>()
  const navigate = useNavigate()
  const { categories } = useCategories()

  const form = useProductForm(productId)

  const isEditing = Boolean(productId)

  const handleCancel = () => {
    if (isEditing && productId) {
      navigate(`/produtos/${productId}`)
      return
    }

    navigate("/produtos")
  }

  const handleSubmit = async () => {
    const result = await form.submit()

    if (result.error) {
      return
    }

    toast.add({
      title: "Sucesso",
      description: "Produto salvo.",
      type: "success",
    })
    navigate(`/produtos/${result.data.id}`)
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
          {isEditing ? "Editar produto" : "Novo produto"}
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
              <GeneralFields
                general={form.general}
                categories={categories}
                errors={form.fieldErrors}
                onFieldChange={form.setGeneralField}
              />
            </CardContent>
          </Card>

          <Card tone="info">
            <CardHeader>
              <CardTitle>Variações</CardTitle>
            </CardHeader>
            <CardContent>
              <VariantEditor
                variants={form.variants}
                errors={form.fieldErrors}
                onAddVariant={form.addVariant}
                onRemoveVariant={form.removeVariant}
                onUpdateVariant={form.updateVariant}
                onGenerateSku={form.generateSkuFor}
                onGenerateBarcode={form.generateBarcodeFor}
                onAppendMatrix={form.appendMatrix}
              />
            </CardContent>
          </Card>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={handleCancel}>
              Cancelar
            </Button>
            <Button
              disabled={form.submitting}
              onClick={() => void handleSubmit()}
            >
              {form.submitting ? "Salvando…" : "Salvar"}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
