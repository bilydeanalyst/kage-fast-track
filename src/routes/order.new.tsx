import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Crosshair, ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { RequireRole } from "@/components/kage/guard";
import { useAuth } from "@/lib/auth";
import { fetchPricing, uploadFile } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";
import {
  PACKAGE_SIZES,
  PACKAGE_TYPES,
  calculateFee,
  estimateDistanceKm,
  estimateMinutes,
  formatNaira,
} from "@/lib/kage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/order/new")({
  head: () => ({
    meta: [
      { title: "Book a delivery — KAGE Logistics" },
      { name: "description", content: "Create a KAGE delivery: pickup, destination, package details and instant fee estimate." },
      { property: "og:title", content: "Book a delivery — KAGE Logistics" },
      { property: "og:description", content: "Create a KAGE delivery in four simple steps." },
    ],
  }),
  component: () => (
    <RequireRole role="customer">
      <NewOrder />
    </RequireRole>
  ),
});

const STEPS = ["Pickup", "Destination", "Package", "Summary"];

function NewOrder() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState<"pickup" | "destination" | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);

  const [form, setForm] = useState({
    pickup_address: "",
    pickup_contact_name: profile?.full_name ?? "",
    pickup_phone: profile?.phone ?? "",
    pickup_latitude: null as number | null,
    pickup_longitude: null as number | null,
    destination_address: "",
    recipient_name: "",
    recipient_phone: "",
    destination_latitude: null as number | null,
    destination_longitude: null as number | null,
    package_type: "Document",
    package_description: "",
    package_size: "Small",
    special_instructions: "",
  });

  const set = (k: keyof typeof form, v: string | number | null) => setForm((f) => ({ ...f, [k]: v }));

  const pricing = useQuery({ queryKey: ["pricing"], queryFn: fetchPricing });

  const distance = useMemo(
    () => estimateDistanceKm(form.pickup_address, form.destination_address),
    [form.pickup_address, form.destination_address],
  );
  const fee = pricing.data ? calculateFee(pricing.data, distance, form.package_type) : 0;

  function useCurrentLocation(which: "pickup" | "destination") {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast.error("Location is not available on this device");
      return;
    }
    setLocating(which);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(null);
        const { latitude, longitude } = pos.coords;
        if (which === "pickup") {
          setForm((f) => ({
            ...f,
            pickup_latitude: latitude,
            pickup_longitude: longitude,
            pickup_address: f.pickup_address || `Current location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
          }));
        } else {
          setForm((f) => ({
            ...f,
            destination_latitude: latitude,
            destination_longitude: longitude,
            destination_address:
              f.destination_address || `Current location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
          }));
        }
        toast.success("Location captured");
      },
      () => {
        setLocating(null);
        toast.error("Could not read your location");
      },
    );
  }

  function canContinue() {
    if (step === 0) return form.pickup_address && form.pickup_contact_name && form.pickup_phone;
    if (step === 1) return form.destination_address && form.recipient_name && form.recipient_phone;
    if (step === 2) return !!form.package_type;
    return true;
  }

  async function submit() {
    alert("User: " + JSON.stringify(user));

    if (!user) return;
    setBusy(true);
    try {
      let photoPath: string | null = null;
      if (photo) photoPath = await uploadFile(user.id, photo, "packages");
      alert("About to insert, fee: " + fee + ", distance: " + distance);


      const { data, error } = await supabase
        .from("orders")
        .insert({
          ...form,
          customer_id: user.id,
          package_photo: photoPath,
          distance_km: distance,
          delivery_fee: fee,
          status: "CONFIRMED",
        })
        .select()
        .single();
      if (error) throw error;

      await supabase.from("payments").insert({
        order_id: data.id,
        customer_id: user.id,
        amount: fee,
        method: "PAY_ON_DELIVERY",
        status: "PENDING",
      });
      await supabase.from("notifications").insert({
        user_id: user.id,
        order_id: data.id,
        title: `Delivery ${data.order_number}`,
        body: "Your delivery has been confirmed.",
      });

      toast.success("Delivery placed");
      void navigate({ to: "/order/$orderId", params: { orderId: data.id }, search: { placed: true } });
    } catch (e) {
    
    } finally {toast.error(e instanceof Error ? e.message : "Could not place your delivery");
alert(JSON.stringify(e, Object.getOwnPropertyNames(e)));

      setBusy(false);
    }
  }

  return (
    <AppShell title="New delivery" subtitle={`Step ${step + 1} of 4 — ${STEPS[step]}`} back>
      <div className="mb-5 flex gap-1.5">
        {STEPS.map((s, i) => (
          <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-primary" : "bg-border")} />
        ))}
      </div>

      {step === 0 && (
        <SectionCard className="space-y-4">
          <Field label="Pickup address" value={form.pickup_address} onChange={(v) => set("pickup_address", v)} />
          <LocationButton onClick={() => useCurrentLocation("pickup")} busy={locating === "pickup"} />
          <Field label="Pickup contact name" value={form.pickup_contact_name} onChange={(v) => set("pickup_contact_name", v)} />
          <Field label="Pickup phone number" value={form.pickup_phone} onChange={(v) => set("pickup_phone", v)} />
        </SectionCard>
      )}

      {step === 1 && (
        <SectionCard className="space-y-4">
          <Field label="Delivery address" value={form.destination_address} onChange={(v) => set("destination_address", v)} />
          <LocationButton onClick={() => useCurrentLocation("destination")} busy={locating === "destination"} />
          <Field label="Recipient name" value={form.recipient_name} onChange={(v) => set("recipient_name", v)} />
          <Field label="Recipient phone number" value={form.recipient_phone} onChange={(v) => set("recipient_phone", v)} />
        </SectionCard>
      )}

      {step === 2 && (
        <SectionCard className="space-y-4">
          <div>
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Package type</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {PACKAGE_TYPES.map((t) => (
                <Chip key={t} active={form.package_type === t} onClick={() => set("package_type", t)}>
                  {t}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Approximate size</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {PACKAGE_SIZES.map((s) => (
                <Chip key={s} active={form.package_size === s} onClick={() => set("package_size", s)}>
                  {s}
                </Chip>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Package description</Label>
            <Textarea
              className="bg-background"
              value={form.package_description}
              onChange={(e) => set("package_description", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Special instructions</Label>
            <Textarea
              className="bg-background"
              value={form.special_instructions}
              onChange={(e) => set("special_instructions", e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Package photo (optional)</Label>
            <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
              <ImagePlus className="h-4 w-4 text-primary" />
              {photo ? photo.name : "Upload a photo"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
        </SectionCard>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <SectionCard className="space-y-3 text-sm">
            <Row label="Pickup" value={form.pickup_address} />
            <Row label="Destination" value={form.destination_address} />
            <Row label="Recipient" value={`${form.recipient_name} · ${form.recipient_phone}`} />
            <Row label="Package" value={`${form.package_type} · ${form.package_size}`} />
            <Row label="Estimated distance" value={`${distance} km`} />
            <Row label="Estimated delivery time" value={`${estimateMinutes(distance)} mins`} />
          </SectionCard>
          <SectionCard className="kage-gradient">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Estimated delivery fee</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-primary">{formatNaira(fee)}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Calculated from the admin pricing settings (base fee + per-km + package category + service fee). Payment is
              collected on delivery for now.
            </p>
          </SectionCard>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        {step > 0 && (
          <Button variant="secondary" className="h-12 flex-1" onClick={() => setStep(step - 1)} disabled={busy}>
            Back
          </Button>
        )}
        {step < 3 ? (
          <Button className="h-12 flex-1 font-bold" onClick={() => setStep(step + 1)} disabled={!canContinue()}>
            CONTINUE
          </Button>
        ) : (
          <Button className="h-12 flex-1 font-bold" onClick={submit} disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "CONFIRM DELIVERY"}
          </Button>
        )}
      </div>
    </AppShell>
  );
}

function LocationButton({ onClick, busy }: { onClick: () => void; busy: boolean }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2 text-sm font-semibold text-primary">
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crosshair className="h-4 w-4" />}
      Use my current location
    </button>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      <Input className="h-12 bg-background" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-semibold",
        active ? "border-primary bg-primary/15 text-primary" : "border-border bg-background text-muted-foreground",
      )}
    >
      {children}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="max-w-[60%] text-right font-medium">{value || "—"}</span>
    </div>
  );
}
