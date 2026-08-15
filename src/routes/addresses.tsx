import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { CenteredSpinner, EmptyState, RequireRole } from "@/components/kage/guard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/addresses")({
  head: () => ({
    meta: [
      { title: "Saved addresses — KAGE Logistics" },
      { name: "description", content: "Save home, office and other frequent pickup or delivery locations." },
      { property: "og:title", content: "Saved addresses — KAGE Logistics" },
      { property: "og:description", content: "Save your frequent pickup and delivery locations." },
    ],
  }),
  component: () => (
    <RequireRole role={["customer", "admin"]}>
      <AddressesPage />
    </RequireRole>
  ),
});

const LABELS = ["Home", "Office", "Other"];

function AddressesPage() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ label: "Home", address: "", contact_name: "", phone: "" });

  const addresses = useQuery({
    queryKey: ["addresses", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("addresses").select("*").order("created_at");
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });

  async function save() {
    if (!user) return;
    if (!form.address) { toast.error("Enter an address"); return; }
    const payload = { ...form, user_id: user.id };
    const { error } = editing
      ? await supabase.from("addresses").update(payload).eq("id", editing)
      : await supabase.from("addresses").insert(payload);
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Address updated" : "Address saved");
    setOpen(false);
    setEditing(null);
    setForm({ label: "Home", address: "", contact_name: "", phone: "" });
    void addresses.refetch();
  }

  async function remove(id: string) {
    const { error } = await supabase.from("addresses").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Address deleted");
    void addresses.refetch();
  }

  return (
    <AppShell
      title="Saved addresses"
      action={
        <Button size="sm" onClick={() => setOpen((v) => !v)}>
          <Plus className="h-4 w-4" />
        </Button>
      }
    >
      {open ? (
        <SectionCard className="mb-4 space-y-4">
          <div>
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">Label</Label>
            <div className="mt-2 flex gap-2">
              {LABELS.map((l) => (
                <button
                  key={l}
                  onClick={() => setForm({ ...form, label: l })}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold",
                    form.label === l ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <LabeledInput label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} />
          <LabeledInput label="Contact name" value={form.contact_name} onChange={(v) => setForm({ ...form, contact_name: v })} />
          <LabeledInput label="Phone number" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
          <Button className="h-12 w-full font-bold" onClick={save}>
            {editing ? "UPDATE ADDRESS" : "SAVE ADDRESS"}
          </Button>
        </SectionCard>
      ) : null}

      {addresses.isLoading ? (
        <CenteredSpinner />
      ) : (addresses.data ?? []).length === 0 ? (
        <EmptyState title="No saved addresses" description="Add home, office or any frequent location." />
      ) : (
        <div className="space-y-3">
          {(addresses.data ?? []).map((a) => (
            <SectionCard key={a.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-primary">{a.label}</p>
                  <p className="mt-1 text-sm">{a.address}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {a.contact_name} {a.phone ? `· ${a.phone}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setEditing(a.id);
                      setForm({ label: a.label, address: a.address, contact_name: a.contact_name ?? "", phone: a.phone ?? "" });
                      setOpen(true);
                    }}
                  >
                    Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(a.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </SectionCard>
          ))}
        </div>
      )}
    </AppShell>
  );
}

function LabeledInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      <Input className="h-12 bg-background" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
