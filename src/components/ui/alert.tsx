import { cn } from "@/lib/utils";

export function Alert({
  className,
  variant = "info",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "info" | "warn" | "danger" | "success";
}) {
  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 text-sm",
        variant === "info" && "border-sky-500/30 bg-sky-500/10 text-sky-200",
        variant === "warn" && "border-amber-500/30 bg-amber-500/10 text-amber-200",
        variant === "danger" && "border-rose-500/30 bg-rose-500/10 text-rose-200",
        variant === "success" && "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
        className
      )}
      {...props}
    />
  );
}
