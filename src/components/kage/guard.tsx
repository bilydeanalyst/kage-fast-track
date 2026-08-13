import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useAuth, homePathForRole, type AppRole } from "@/lib/auth";

export function RequireRole({ role, children }: { role: AppRole | AppRole[]; children: ReactNode }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const allowed = Array.isArray(role) ? role : [role];

  useEffect(() => {
    if (auth.loading) return;
    if (!auth.session) {
      void navigate({ to: "/auth", replace: true });
      return;
    }
    if (auth.role && !allowed.includes(auth.role)) {
      void navigate({ to: homePathForRole(auth.role), replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.loading, auth.session, auth.role]);

  if (auth.loading || !auth.session || (auth.role && !allowed.includes(auth.role))) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  return <>{children}</>;
}

export function CenteredSpinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="kage-card px-4 py-10 text-center">
      <p className="font-semibold">{title}</p>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    </div>
  );
}
