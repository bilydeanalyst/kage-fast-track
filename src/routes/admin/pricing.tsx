import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { RequireRole } from "@/components/kage/guard";
import { fetchPricing } from "@/lib/data";
import { supabase } from "@/integrations/supabase/client";
import { formatNaira } from "@/lib/kage";

export const Route = createFileRoute("/admin/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — KAGE admin" },
      { name: "description", content: "Tune the base fee, per-kilometre rate, package surcharges and service fee." },
      { property: "og:title", content: "Pricing — KAGE admin" },
      { property: "og:description", content: "Tune KAGE delivery pricing rules." },
    ],
  }),
  component: () => (
    <RequireRole role="admin">
      <AdminPricing />
    </RequireRole>
  ),
});

function AdminPricing() {
  const pricing = useQuery({ queryKey: ["pricing"], queryFn: fetchPricing });
  const [base, setBase] = useState("0");
  const [perKm, setPerKm] = useState("0");
  const [service, setService] = useState("0");
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pricing.data) return;
    setBase(String(pricing.data.base_fee));
    setPerKm(String(pricing.data.per_km_fee));
    setService(String(pricing.data.service_fee));
    setSizes(pricing.data.size_fees);
  }, [pricing.data]);

  async function save() {
    setBusy(true);
    const { error } = await supabase
      .from("pricing_config")
      .update({
        base_fee: Number(base),
        per_km_fee: Number(perKm),
        service_fee: Number(service),
        size_fees: sizes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Pricing updated");
    void pricing.refetch();
  }

  const sample = Number(base) + Number(perKm) * 8 + Number(service);

  return (
    <AppShell title="Pricing">
      <SectionCard className="space-y-4">
        <Field label="Base fee (₦)" value={base} onChange={setBase} />
        <Field label="Per kilometre (₦)" value={perKm} onChange={setPerKm} />
        <Field label="Service fee (₦)" value={service} onChange={setService} />
      </SectionCard>

      <SectionCard className="mt-3 space-y-4">
        <p className="font-display text-sm font-bold uppercase tracking-wide">Package surcharges</p>
        {Object.keys(sizes).map((k) => (
          <Field
            key={k}
            label={k}
            value={String(sizes[k])}
            onChange={(v) => setSizes({ ...sizes, [k]: Number(v) })}
          />
        ))}
      </SectionCard>

      <SectionCard className="mt-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Sample 8km delivery</p>
        <p className="mt-1 font-display text-2xl font-bold text-primary">{formatNaira(sample)}</p>
      </SectionCard>

      <Button className="mt-4 h-12 w-full font-bold" onClick={save} disabled={busy}>
        <Save className="mr-1 h-4 w-4" /> SAVE PRICING
      </Button>
    </AppShell>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      <Input className="h-12 bg-background" inputMode="numeric" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
