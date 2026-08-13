import { cn } from "@/lib/utils";
import { STATUS_LABEL, TRACKING_STEPS, statusStepIndex, type OrderStatus } from "@/lib/kage";
import { Check } from "lucide-react";

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const tone =
    status === "DELIVERED"
      ? "bg-primary/15 text-primary"
      : status === "CANCELLED"
        ? "bg-destructive/15 text-destructive"
        : "bg-warning/15 text-warning";
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide", tone, className)}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function StatusTimeline({ status }: { status: OrderStatus }) {
  const current = statusStepIndex(status);
  if (status === "CANCELLED") {
    return <p className="text-sm font-semibold text-destructive">This delivery was cancelled.</p>;
  }
  return (
    <ol className="space-y-0">
      {TRACKING_STEPS.map((step, i) => {
        const done = i <= current;
        const isLast = i === TRACKING_STEPS.length - 1;
        return (
          <li key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[10px]",
                  done ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-muted-foreground",
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
              {!isLast && <span className={cn("min-h-8 w-0.5 flex-1", i < current ? "bg-primary" : "bg-border")} />}
            </div>
            <div className={cn("pb-6", isLast && "pb-0")}>
              <p className={cn("text-sm font-semibold", done ? "text-foreground" : "text-muted-foreground")}>
                {STATUS_LABEL[step]}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function ProgressDots({ status }: { status: OrderStatus }) {
  const current = statusStepIndex(status);
  return (
    <div className="flex gap-1.5">
      {TRACKING_STEPS.map((s, i) => (
        <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= current ? "bg-primary" : "bg-border")} />
      ))}
    </div>
  );
}
