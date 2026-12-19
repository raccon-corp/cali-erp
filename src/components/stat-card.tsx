import * as React from "react"

import { cn } from "cn"

import { Card, CardContent } from "@/components/ui/card"

export type StatCardTone = "primary" | "success" | "warning" | "info"

const toneClasses: Record<StatCardTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  info: "bg-info/10 text-info",
}

type StatCardProps = {
  label: string
  value: string
  tone?: StatCardTone
  icon?: React.ComponentType<{ className?: string }>
}

export function StatCard({
  label,
  value,
  tone = "primary",
  icon: Icon,
}: StatCardProps) {
  return (
    <Card tone={tone}>
      <CardContent className="flex-row items-center gap-3">
        {Icon && (
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center",
              toneClasses[tone],
            )}
          >
            <Icon className="size-5" />
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {label}
          </span>
          <span className="font-heading break-words text-2xl leading-tight font-semibold">
            {value}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
