import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Bell, ChevronRight, LifeBuoy, LogOut, MapPin, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AppShell, SectionCard } from "@/components/kage/shell";
import { RequireRole } from "@/components/kage/guard";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { uploadFile } from "@/lib/data";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — KAGE Logistics" },
      { name: "description", content: "Manage your KAGE profile, saved addresses, notification settings and support." },
      { property: "og:title", content: "Your profile — KAGE Logistics" },
      { property: "og:description", content: "Manage your KAGE account details and preferences." },
    ],
  }),
  component: () => (
    <RequireRole role={["customer", "admin"]}>
      <ProfilePage />
    </RequireRole>
  ),
});

function ProfilePage() {
  const { profile, user, refresh, signOut } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setPhone(profile?.phone ?? "");
  }, [profile]);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? window.localStorage.getItem("kage:notifications") : null;
    if (stored) setNotifications(stored === "1");
  }, []);

  async function save() {
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName, phone }).eq("id", user.id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    await refresh();
    toast.success("Profile updated");
  }

  async function changePhoto(file: File) {
    if (!user) return;
    try {
      const path = await uploadFile(user.id, file, "avatars");
      await supabase.from("profiles").update({ avatar_url: path }).eq("id", user.id);
      await refresh();
      toast.success("Profile photo updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
  }

  async function handleSignOut() {
    await signOut();
    void navigate({ to: "/auth", replace: true });
  }

  const initials = (profile?.full_name || "K").slice(0, 1).toUpperCase();

  return (
    <AppShell title="Profile">
      <SectionCard className="flex items-center gap-4">
        <label className="relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-full bg-primary/15 font-display text-xl font-bold text-primary">
          {initials}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && changePhoto(e.target.files[0])}
          />
        </label>
        <div className="min-w-0">
          <p className="truncate font-semibold">{profile?.full_name || "KAGE customer"}</p>
          <p className="truncate text-sm text-muted-foreground">{profile?.email}</p>
          <p className="mt-1 text-xs text-primary">Tap photo to change</p>
        </div>
      </SectionCard>

      <SectionCard className="mt-3 space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Full name</Label>
          <Input className="h-12 bg-background" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">Phone</Label>
          <Input className="h-12 bg-background" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <Button className="h-12 w-full font-bold" onClick={save} disabled={busy}>
          <Save className="mr-1 h-4 w-4" /> SAVE CHANGES
        </Button>
      </SectionCard>

      <SectionCard className="mt-3 divide-y divide-border p-0">
        <NavRow to="/addresses" icon={MapPin} label="Saved addresses" />
        <NavRow to="/notifications" icon={Bell} label="Notifications" />
        <NavRow to="/support" icon={LifeBuoy} label="Help & support" />
        <div className="flex items-center justify-between px-4 py-4">
          <span className="text-sm font-medium">Delivery update alerts</span>
          <Switch
            checked={notifications}
            onCheckedChange={(v) => {
              setNotifications(v);
              window.localStorage.setItem("kage:notifications", v ? "1" : "0");
              toast.success(v ? "In-app alerts on" : "In-app alerts off");
            }}
          />
        </div>
      </SectionCard>

      <Button variant="secondary" className="mt-4 h-12 w-full" onClick={handleSignOut}>
        <LogOut className="mr-1 h-4 w-4" /> Log out
      </Button>
    </AppShell>
  );
}

function NavRow({ to, icon: Icon, label }: { to: string; icon: typeof MapPin; label: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-4 py-4">
      <Icon className="h-4 w-4 text-primary" />
      <span className="flex-1 text-sm font-medium">{label}</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
}
