import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { KageMark } from "@/components/kage/brand";
import { useAuth, homePathForRole } from "@/lib/auth";
import { VEHICLE_TYPES } from "@/lib/kage";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — KAGE Logistics" },
      { name: "description", content: "Sign in or create a KAGE Logistics account to book and track deliveries in Lagos." },
      { property: "og:title", content: "Sign in — KAGE Logistics" },
      { property: "og:description", content: "Book and track same-day deliveries across Lagos." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { session, role, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [forgot, setForgot] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [accountType, setAccountType] = useState<"customer" | "driver">("customer");
  const [vehicleType, setVehicleType] = useState<string>("Motorcycle");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [sentConfirm, setSentConfirm] = useState(false);

  useEffect(() => {
    if (!loading && session) void navigate({ to: homePathForRole(role), replace: true });
  }, [loading, session, role, navigate]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    alert("URL: " + import.meta.env.VITE_SUPABASE_URL);

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    toast.error(JSON.stringify(error));
alert(JSON.stringify(error, Object.getOwnPropertyNames(error)));

    toast.success("Welcome back to KAGE");
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fullName,
          phone,
          account_type: accountType,
          vehicle_type: vehicleType,
          vehicle_number: vehicleNumber,
        },
      },
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    if (!data.session) {
      setSentConfirm(true);
      return;
    }
    toast.success("Account created");
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Password reset link sent to your email");
    setForgot(false);
  }

  async function handleGoogle() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    setBusy(false);
    if (result.error) { toast.error("Google sign-in failed. Try email instead."); return; }
  }

  if (sentConfirm) {
    return (
      <Wrapper>
        <h1 className="font-display text-3xl font-extrabold">Check your email</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We sent a confirmation link to <span className="text-foreground">{email}</span>. Confirm it to activate your
          KAGE account
          {accountType === "driver" ? ". Driver accounts also need administrator approval before you can take jobs." : "."}
        </p>
        <Button className="mt-6 w-full" variant="secondary" onClick={() => setSentConfirm(false)}>
          Back to sign in
        </Button>
      </Wrapper>
    );
  }

  if (forgot) {
    return (
      <Wrapper>
        <h1 className="font-display text-3xl font-extrabold">Reset password</h1>
        <p className="mt-2 text-sm text-muted-foreground">We'll email you a secure reset link.</p>
        <form className="mt-6 space-y-4" onSubmit={handleForgot}>
          <Field label="Email" value={email} onChange={setEmail} type="email" required />
          <Button type="submit" className="h-12 w-full font-bold" disabled={busy}>
            SEND RESET LINK
          </Button>
          <Button type="button" variant="ghost" className="w-full" onClick={() => setForgot(false)}>
            Back
          </Button>
        </form>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <h1 className="font-display text-3xl font-extrabold">
        {mode === "login" ? "Welcome back" : "Create your account"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">Fast. Reliable. Local.</p>

      <Tabs value={mode} onValueChange={(v) => setMode(v as "login" | "signup")} className="mt-6">
        <TabsList className="grid w-full grid-cols-2 bg-surface">
          <TabsTrigger value="login">Sign in</TabsTrigger>
          <TabsTrigger value="signup">Sign up</TabsTrigger>
        </TabsList>

        <TabsContent value="login">
          <form className="space-y-4 pt-5" onSubmit={handleLogin}>
            <Field label="Email" value={email} onChange={setEmail} type="email" required />
            <Field label="Password" value={password} onChange={setPassword} type="password" required />
            <button type="button" className="text-sm text-primary" onClick={() => setForgot(true)}>
              Forgot password?
            </button>
            <Button type="submit" className="h-12 w-full font-bold" disabled={busy}>
              SIGN IN
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="signup">
          <form className="space-y-4 pt-5" onSubmit={handleSignup}>
            <Field label="Full name" value={fullName} onChange={setFullName} required />
            <Field label="Phone number" value={phone} onChange={setPhone} required />
            <Field label="Email" value={email} onChange={setEmail} type="email" required />
            <Field label="Password" value={password} onChange={setPassword} type="password" required />

            <div>
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">Account type</Label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["customer", "driver"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAccountType(t)}
                    className={
                      "rounded-xl border px-3 py-3 text-sm font-semibold capitalize transition-colors " +
                      (accountType === t
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-surface text-muted-foreground")
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
              {accountType === "driver" ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  Driver accounts require administrator approval before jobs can be accepted.
                </p>
              ) : null}
            </div>

            {accountType === "driver" ? (
              <>
                <div>
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">Vehicle type</Label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {VEHICLE_TYPES.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVehicleType(v)}
                        className={
                          "rounded-full border px-3 py-1.5 text-xs font-semibold " +
                          (vehicleType === v
                            ? "border-primary bg-primary/15 text-primary"
                            : "border-border bg-surface text-muted-foreground")
                        }
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <Field label="Vehicle registration number" value={vehicleNumber} onChange={setVehicleNumber} />
              </>
            ) : null}

            <Button type="submit" className="h-12 w-full font-bold" disabled={busy}>
              CREATE ACCOUNT
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
      </div>
      <Button variant="secondary" className="h-12 w-full font-semibold" onClick={handleGoogle} disabled={busy}>
        Continue with Google
      </Button>
    </Wrapper>
  );
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto w-full max-w-md">
        <KageMark size="lg" />
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      <Input
        className="h-12 bg-surface"
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
