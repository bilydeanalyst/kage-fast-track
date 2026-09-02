import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { offerToNearestRider } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function RideOfferCard({ offer, onDone }: { offer: { id: string; order_id: string; rider_id: string }; onDone: () => void }) {
  const [busy, setBusy] = useState(false);

  async function accept() {
    setBusy(true);
    try {
      await supabase.from("ride_offers").update({ status: "ACCEPTED" }).eq("id", offer.id);
      await supabase.from("orders").update({ driver_id: offer.rider_id, rider_id: offer.rider_id }).eq("id", offer.order_id);
      toast.success("Job accepted!");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not accept");
    } finally {
      setBusy(false);
    }
  }

  async function reject() {
    setBusy(true);
    try {
      await supabase.from("ride_offers").update({ status: "REJECTED" }).eq("id", offer.id);
      const { data: order } = await supabase.from("orders").select("pickup_latitude, pickup_longitude").eq("id", offer.order_id).single();
      if (order) {
        await offerToNearestRider(offer.order_id, order.pickup_latitude, order.pickup_longitude, [offer.rider_id]);
      }
      toast.success("Job declined");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not decline");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-xl border p-4 bg-background">
      <p className="font-semibold mb-3">New delivery request</p>
      <div className="flex gap-2">
        <Button className="flex-1" onClick={accept} disabled={busy}>Accept</Button>
        <Button variant="outline" className="flex-1" onClick={reject} disabled={busy}>Decline</Button>
      </div>
    </div>
  );
}
