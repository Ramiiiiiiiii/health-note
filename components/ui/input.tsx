import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

// docs/design.md 4장 입력칸: 흰 바탕(테두리 없음) → 누르면 주색 2px → 오류면 위험색
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "min-h-tap w-full min-w-0 rounded-button border-2 border-transparent bg-surface px-md text-body text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary disabled:opacity-50 aria-invalid:border-danger",
        className
      )}
      {...props}
    />
  )
}

export { Input }
