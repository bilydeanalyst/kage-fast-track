import { Link } from "@tanstack/react-router";
import { SectionCard } from "./shell";
import { StatusBadge } from "./status";
import { formatNaira } from "@/lib/kage";
import type { Order } from "@/lib/data";

export function JobCard({ order }: { order: Order }) {
  return (
    <Link to="/driver/delivery/$orderId" params={{ orderId: order.id }} className="block">
      <SectionCard>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-sm font-bold">#{order.order_number}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">From {order.pickup_address}</p>
            <p className="truncate text-xs text-muted-foreground">To {order.destination_address}</p>
          </div>
          <div className="text-right">
            <StatusBadge status={order.status} />
            <p className="mt-2 text-sm font-bold text-primary">{formatNaira(order.delivery_fee)}</p>
          </div>
        </div>
      </SectionCard>
    </Link>
  );
}
