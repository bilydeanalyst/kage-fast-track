import type { ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, Home, Package, MapPin, User, LayoutDashboard, Truck, History, Users, Bike, Tag, Settings, Wallet, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, homePathForRole, type AppRole } from "@/lib/auth";
import { KageWordmark } from "./brand";

type NavItem = { to: string; label: string; icon: typeof Home };

const CUSTOMER_NAV: NavItem[] = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/orders", label: "Orders", icon: Package },
  { to: "/track", label: "Track", icon: MapPin },
  { to: "/profile", label: "Profile", icon: User },
];

const DRIVER_NAV: NavItem[] = [
  { to: "/driver", label: "Dashboard", icon: LayoutDashboard },
  { to: "/driver/deliveries", label: "Deliveries", icon: Truck },
  { to: "/driver/history", label: "History", icon: History },
  { to: "/driver/profile", label: "Profile", icon: User },
];

const ADMIN_NAV: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/orders", label: "Orders", icon: Package },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/drivers", label: "Drivers", icon: Bike },
  { to: "/admin/payments", label: "Payments", icon: Wallet },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/pricing", label: "Pricing", icon: Tag },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function navForRole(role: AppRole | null) {
  if (role === "admin") return ADMIN_NAV;
  if (role === "driver") return DRIVER_NAV;
  return CUSTOMER_NAV;
}

export function AppShell({
  title,
  subtitle,
  children,
  back,
  action,
  nav = true,
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  back?: boolean;
  action?: ReactNode;
  nav?: boolean;
}) {
  const { role } = useAuth();
  const navigate = useNavigate();
  const items = navForRole(role);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <header className="kage-safe-top sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
        <div className="kage-safe-x mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          {back ? (
            <button
              onClick={() => navigate({ to: homePathForRole(role) })}
              aria-label="Back"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-foreground"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            {title ? (
              <>
                <h1 className="truncate text-lg font-bold">{title}</h1>
                {subtitle ? <p className="truncate text-sm text-muted-foreground">{subtitle}</p> : null}
              </>
            ) : (
              <KageWordmark />
            )}
          </div>
          {action}
        </div>
      </header>

      <main
        className={cn(
          "kage-safe-x mx-auto max-w-5xl px-4 pt-5",
          nav ? "pb-[calc(7rem+env(safe-area-inset-bottom,0px))]" : "pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))]",
        )}
      >
        {children}
      </main>

      {nav ? (
        <nav className="kage-safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur">
          <div className="kage-safe-x mx-auto flex max-w-5xl items-stretch justify-between gap-1 overflow-x-auto px-2 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {items.map((item) => {
              const active = pathname === item.to || (item.to !== "/admin" && item.to !== "/driver" && pathname.startsWith(item.to));
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex min-w-[58px] flex-1 shrink-0 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] font-semibold transition-colors",
                    active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}
    </div>
  );
}

export function SectionCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("kage-card p-4", className)}>{children}</div>;
}
