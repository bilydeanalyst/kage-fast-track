import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function SearchingForRider({ orderId, hasDriver }: { orderId: string; hasDriver: boolean }) {
  const [status, setStatus] = useState<"searching" | "accepted" | "none">("none");

  useEffect(() => {
    if (hasDriver) {
      setStatus("accepted");
      return;
    }

    const check = async () => {
      const { data } = await supabase
        .from("ride_offers")
        .select("status")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data?.status === "ACCEPTED") setStatus("accepted");
      else if (data?.status === "PENDING") setStatus("searching");
      else setStatus("searching");
    };

    check();
    const interval = setInterval(check, 4000);
    return () => clearInterval(interval);
  }, [orderId, hasDriver]);

  if (status === "accepted" || hasDriver) return null;

  return (
    <div className="rounded-xl border p-4 bg-background flex items-center gap-3">
      <div className="h-3 w-3 rounded-full bg-primary animate-pulse" />
      <p className="text-sm font-medium">Searching for a nearby rider...</p>
    </div>
  );
}
