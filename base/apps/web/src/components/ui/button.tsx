import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex active:not-disabled:scale-97 shrink-0 items-center justify-center rounded-md border border-transparent text-base font-medium whitespace-nowrap transition-colors ease-out outline-none select-none focus-visible:shadow-focus disabled:pointer-events-none disabled:text-disabled aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary text-primary-foreground hover:border-primary-hover hover:bg-primary-hover disabled:border-border disabled:bg-hover",
        outline: "border-control-edge bg-surface text-foreground hover:bg-hover aria-expanded:bg-hover disabled:border-border disabled:bg-surface",
        secondary: "border-control-edge bg-surface text-foreground hover:bg-hover aria-expanded:bg-hover disabled:border-border disabled:bg-surface",
        ghost: "text-muted-foreground hover:bg-hover hover:text-foreground aria-expanded:bg-hover aria-expanded:text-foreground",
        destructive: "border-destructive bg-destructive text-primary-foreground disabled:border-border disabled:bg-hover",
        link: "text-primary underline underline-offset-2 hover:bg-hover",
      },
      size: {
        default: "h-control min-w-16 gap-2 px-3",
        xs: "h-6 gap-1 px-2 text-xs touch:h-control [&_svg:not([class*='size-'])]:size-3",
        sm: "h-control gap-1 px-2",
        lg: "h-control gap-2 px-4",
        icon: "size-control",
        "icon-xs": "size-6 touch:size-control [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-control",
        "icon-lg": "size-control",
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
