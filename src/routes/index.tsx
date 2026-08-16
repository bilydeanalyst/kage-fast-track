import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Clock, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KageMark } from "@/components/kage/brand";
import { useAuth, homePathForRole } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KAGE Logistics — Fast. Reliable. Local." },
      {
        name: "description",
        content:
          "KAGE Logistics runs same-day deliveries across Lagos: documents, parcels, food and errands, tracked end to end.",
      },
      { property: "og:title", content: "KAGE Logistics — Fast. Reliable. Local." },
      {
        property: "og:description",
        content: "KAGE Logistics runs same-day deliveries across Lagos: documents, parcels, food and errands, tracked end to end.",
      },
    ],
  }),
  component: Splash,
});

function Splash() {
  const { loading, session, role } = useAuth();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready && !loading && session) {
      void navigate({ to: homePathForRole(role), replace: true });
    }
  }, [ready, loading, session, role, navigate]);

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-background px-6 py-12">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-md">
        <KageMark size="lg" />
        <h1 className="mt-10 font-display text-6xl font-extrabold leading-[0.95] tracking-tight">
          KAGE
          <br />
          <span className="text-primary">LOGISTICS</span>
        </h1>
        <p className="mt-5 text-sm font-bold uppercase tracking-[0.35em] text-muted-foreground">
          Fast. Reliable. Local.
        </p>
        <p className="mt-6 max-w-sm text-base text-muted-foreground">
          Same-day deliveries across Lagos — documents, parcels, errands and more.
        </p>

        <div className="mt-10 grid grid-cols-3 gap-3">
          {[
            { icon: Zap, label: "Same-day" },
            { icon: Clock, label: "Live status" },
            { icon: ShieldCheck, label: "Verified riders" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="kage-card px-3 py-4 text-center">
              <Icon className="mx-auto h-5 w-5 text-primary" />
              <p className="mt-2 text-xs font-semibold text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-md space-y-3 pt-12">
        <Button
          size="lg"
          className="h-14 w-full text-base font-extrabold tracking-wide"
          onClick={() => navigate({ to: session ? homePathForRole(role) : "/onboarding" })}
        >
          ORDER NOW <ArrowRight className="ml-1 h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          className="h-12 w-full text-muted-foreground"
          onClick={() => navigate({ to: "/auth" })}
        >
          I already have an account
        </Button>
      </div>
    </div>
  );
}
