import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full p-0.5 outline-none after:absolute after:-inset-x-3 after:-inset-y-3 focus-visible:shadow-focus data-[size=default]:h-5 data-[size=default]:w-9 data-[size=sm]:h-3.5 data-[size=sm]:w-6 data-checked:bg-primary data-unchecked:bg-input data-disabled:cursor-not-allowed data-disabled:bg-hover",
          // touch: the control is a 56x44 box and the 36x20 track is drawn inside it, so the hit area measures 44
          size === 'default' &&
            'touch:data-[size=default]:h-11 touch:data-[size=default]:w-14 touch:px-3 touch:after:hidden touch:bg-transparent! touch:before:absolute touch:before:inset-x-2.5 touch:before:inset-y-3 touch:before:rounded-full touch:before:bg-input touch:data-checked:before:bg-primary touch:data-disabled:before:bg-hover',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none relative block rounded-full bg-surface transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-2.5 data-checked:translate-x-full data-unchecked:translate-x-0"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
