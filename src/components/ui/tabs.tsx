import * as React from "react"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type TabsValue = TabsPrimitive.Root.Props["value"]
type TabsEventDetails = Parameters<
  NonNullable<TabsPrimitive.Root.Props["onValueChange"]>
>[1]

type TabsContextValue = {
  value: TabsValue
  isMobile: boolean
  onChange: (value: TabsValue) => void
}

const TabsContext = React.createContext<TabsContextValue | null>(null)

function Tabs({
  className,
  orientation = "horizontal",
  value,
  defaultValue,
  onValueChange,
  children,
  ...props
}: TabsPrimitive.Root.Props) {
  const isMobile = useIsMobile()
  const [internalValue, setInternalValue] = React.useState<TabsValue>(defaultValue)

  const currentValue = value !== undefined ? value : internalValue

  const handleValueChange = React.useCallback(
    (nextValue: TabsValue) => {
      if (value === undefined) {
        setInternalValue(nextValue)
      }
    },
    [value],
  )

  const handleChange = React.useCallback(
    (nextValue: TabsValue) => {
      handleValueChange(nextValue)
      onValueChange?.(nextValue, {} as TabsEventDetails)
    },
    [handleValueChange, onValueChange],
  )

  return (
    <TabsContext.Provider
      value={{
        value: currentValue,
        isMobile,
        onChange: handleChange,
      }}
    >
      <TabsPrimitive.Root
        data-slot="tabs"
        data-orientation={orientation}
        orientation={orientation}
        value={currentValue}
        onValueChange={(nextValue, eventDetails) => {
          handleValueChange(nextValue)
          onValueChange?.(nextValue, eventDetails)
        }}
        className={cn(
          "group/tabs flex gap-2 data-horizontal:flex-col",
          className
        )}
        {...props}
      >
        {children}
      </TabsPrimitive.Root>
    </TabsContext.Provider>
  )
}

const tabsListVariants = cva(
  "group/tabs-list no-scrollbar flex w-full items-center justify-center overflow-x-auto rounded-lg p-1.5 text-muted-foreground group-data-horizontal/tabs:h-11 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-secondary/40",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const context = React.useContext(TabsContext)

  if (context?.isMobile) {
    const options = React.Children.toArray(children).flatMap((child) => {
      if (!React.isValidElement(child)) {
        return []
      }

      const childValue = (child.props as { value?: TabsValue }).value

      if (childValue == null) {
        return []
      }

      const labelNode = (child.props as { children?: React.ReactNode }).children
      const label =
        typeof labelNode === "string" ? labelNode : String(childValue)

      return [{ value: childValue, label }]
    })

    const items: Record<string, string> = {}

    for (const option of options) {
      items[String(option.value)] = option.label
    }

    return (
      <Select
        items={items}
        value={context.value}
        onValueChange={(nextValue) => context.onChange(nextValue)}
      >
        <SelectTrigger className="w-full mb-4 text-base font-normal">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={String(option.value)} value={String(option.value)}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    )
  }

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-4 py-1.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-primary/15 data-active:text-foreground dark:data-active:border-primary/30 dark:data-active:bg-primary/15 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
