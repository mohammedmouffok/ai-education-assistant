import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export function Progress({ className, value = 0, indicatorClassName, ...props }) {
  return <ProgressPrimitive.Root className={cn("relative h-2 w-full overflow-hidden rounded-full bg-slate-100", className)} value={value} {...props}>
    <ProgressPrimitive.Indicator className={cn("h-full w-full flex-1 rounded-full bg-indigo-600 transition-transform", indicatorClassName)} style={{ transform: `translateX(-${100 - Math.max(0, Math.min(100, value))}%)` }} />
  </ProgressPrimitive.Root>;
}
