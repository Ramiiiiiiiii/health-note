import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// docs/design.md 3장 "버튼 종류" · 4장 상태. 누르는 것은 모두 최소 64px(tap).
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-sm rounded-button border-2 text-center font-semibold transition-colors outline-none select-none focus-visible:ring-4 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground active:bg-primary-strong",
        outline: "border-border bg-surface text-foreground active:bg-muted",
        secondary: "border-line-strong bg-surface text-foreground active:bg-primary-soft",
        ghost: "border-transparent font-normal text-muted-foreground active:bg-muted",
        destructive: "border-transparent bg-danger text-white active:bg-danger/85",
      },
      size: {
        default: "min-h-tap px-lg py-md text-title",
        lg: "min-h-24 px-lg py-lg text-headline",
        sm: "min-h-tap px-md py-sm text-body",
        key: "min-h-20 text-headline tabular-nums",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
