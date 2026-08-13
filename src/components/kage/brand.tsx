import { cn } from "@/lib/utils";

export function KageMark({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const dim = size === "lg" ? "h-14 w-14 text-2xl" : size === "sm" ? "h-8 w-8 text-sm" : "h-10 w-10 text-lg";
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-xl bg-primary font-display font-extrabold text-primary-foreground",
        dim,
        className,
      )}
    >
      K
    </span>
  );
}

export function KageWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-lg font-extrabold tracking-tight", className)}>
      KAGE <span className="text-primary">LOGISTICS</span>
    </span>
  );
}
