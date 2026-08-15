import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LogOut, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { RequireRole } from "@/components/kage/guard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { VEHICLE_TYPES } from "@/lib/kage";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/driver/profile")({
  head: () => ({
    meta: [
      { title: "Rider profile — KAGE Logistics" },
      { name: "description", content: "Update your rider details, vehicle type and plate number." },
      { property: "og:title", content: "Rider profile — KAGE Logistics" },
      { property: "og:description", content: "Update your rider and vehicle details." },
    ],
  }),
  component: () => (
    <RequireRole role="driver">
      <DriverProfile />
    </RequireRole>
  ),
});

function DriverProfile() {
  const { user, profile, refresh, signOut } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleType, setVehicleType] = useState<string>("Motorcycle");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [busy, setBusy] = useState(false);

  const driver = useQuery({
    queryKey: ["driver", user?.id],
    queryFn: async () => (await supabase.from("drivers").select("*").eq("id", user!.id).maybeSingle()).data,
    enabled: !!user,
  });

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setPhone(profile?.phone ?? "");
  }, [profile]);

  useEffect(() => {
    if (driver.data) {
      setVehicleType(driver.data.vehicle_type ?? "Motorcycle");
      setVehicleNumber(driver.data.vehicle_number ?? "");
    }
  }, [driver.data]);

  async function save() {
    if (!user) return;
    setBusy(true);
    const [{ error: e1 }, { error: e2 }] = await Promise.all([
      supabase.from("profiles").update({ full_name: fullName, phone }).eq("id", user.id),
      supabase.from("drivers").upsert({ id: user.id, vehicle_type: vehicleType, vehicle_number: vehicleNumber }),
    ]);
    setBusy(false);
    if (e1 || e2) { toast.error((e1 ?? e2)!.message); return; }
    await refresh();
    void driver.refetch();
    toast.success("Profile updated");
  }

  return (
    <AppShell title="Rider profile">
      <SectionCard className="space-y-4">
        <Field label="Full name" value={fullName} onChange={setFullName} />
        <Field label="Phone" value={phone} onChange={setPhone} />
        <div>
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Vehicle type</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {VEHICLE_TYPES.map((v) => (
              <button
                key={v}
                onClick={() => setVehicleType(v)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold",
                  vehicleType === v ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground",
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <Field label="Plate number" value={vehicleNumber} onChange={setVehicleNumber} />
        <Button className="h-12 w-full font-bold" onClick={save} disabled={busy}>
          <Save className="mr-1 h-4 w-4" /> SAVE CHANGES
        </Button>
      </SectionCard>

      <Button
        variant="secondary"
        className="mt-4 h-12 w-full"
        onClick={async () => {
          await signOut();
          void navigate({ to: "/auth", replace: true });
        }}
      >
        <LogOut className="mr-1 h-4 w-4" /> Log out
      </Button>
    </AppShell>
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
