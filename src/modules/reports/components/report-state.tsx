import type { ReactNode } from "react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type ReportStateProps = {
  loading: boolean
  error: string | null
  onReload: () => void
  children: ReactNode
}

export function ReportState({
  loading,
  error,
  onReload,
  children,
}: ReportStateProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Erro ao carregar relatório</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
        <AlertAction>
          <Button size="sm" variant="outline" onClick={onReload}>
            Tentar novamente
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  return <>{children}</>
}
