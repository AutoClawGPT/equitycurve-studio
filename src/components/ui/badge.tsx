import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "success" | "warn" | "danger" | "outline";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant === "default" && "bg-zinc-800 text-zinc-200",
        variant === "success" && "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30",
        variant === "warn" && "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30",
        variant === "danger" && "bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30",
        variant === "outline" && "border border-zinc-700 text-zinc-300",
        className
      )}
      {...props}
    />
  );
}
