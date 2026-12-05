import { cn } from "@/lib/utils";
import { fieldBase } from "@/components/ui/input";

function Textarea({ className, ...props }) {
  return <textarea data-slot="textarea" className={cn(fieldBase, "min-h-11 py-2.5 leading-relaxed", className)} {...props} />;
}

export { Textarea };
