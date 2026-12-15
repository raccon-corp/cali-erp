import * as React from "react"

import { toast } from "@/components/ui/toast"

export function useBelowMinimumToast(
  belowMinimumCount: number | undefined,
  onView: () => void,
) {
  const lastNotifiedRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    if (belowMinimumCount === undefined || belowMinimumCount <= 0) {
      lastNotifiedRef.current = null
      return
    }

    if (lastNotifiedRef.current === belowMinimumCount) {
      return
    }

    lastNotifiedRef.current = belowMinimumCount
    toast.add({
      type: "warning",
      title: "Estoque abaixo do mínimo",
      description: `${belowMinimumCount} posição(ões) abaixo do estoque mínimo configurado.`,
      actionProps: { children: "Ver", onClick: onView },
    })
  }, [belowMinimumCount, onView])
}
