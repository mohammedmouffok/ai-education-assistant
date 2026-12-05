import { cn } from "@/lib/utils";

const fieldBase =
  "w-full min-w-0 rounded-lg border border-border bg-card px-3 text-base text-foreground shadow-xs transition-colors duration-150 outline-none placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-600 aria-invalid:ring-red-600/20 dark:aria-invalid:border-red-400 md:text-sm";

function Input({ className, type = "text", ...props }) {
  return <input type={type} data-slot="input" className={cn(fieldBase, "h-11", className)} {...props} />;
}

export { Input, fieldBase };
