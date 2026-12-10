"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  ExternalLink,
  Heart,
  LayoutDashboard,
  MapPin,
  Menu,
  Package,
  Receipt,
  Settings,
  Star,
  User,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/features/authentication/auth-context";
import { RequireRole } from "@/components/auth/require-role";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utilities/cn";

const CUSTOMER_NAV = [
  { href: "/account", label: "Dashboard", icon: LayoutDashboard },
  { href: "/account/orders", label: "My Orders", icon: Package },
  { href: "/account/receipts", label: "Payment Receipts", icon: Receipt },
  { href: "/account/wishlist", label: "My Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Saved Addresses", icon: MapPin },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/account/recently-viewed", label: "Recently Viewed", icon: Clock },
  { href: "/account/reviews", label: "My Reviews", icon: Star },
  { href: "/account/profile", label: "My Profile", icon: User },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

function CustomerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentNav =
    CUSTOMER_NAV.find((n) => n.href === pathname)?.label || "Dashboard";

  return (
    <RequireRole allowedRoles={["customer", "seller", "admin"]}>
      <div className="min-h-screen flex bg-background">
        {/* Desktop Collapsible Dark Navy Sidebar */}
        <aside
          className={cn(
            "hidden md:flex shrink-0 flex-col bg-navy text-slate-300 transition-all duration-200",
            collapsed ? "w-[72px]" : "w-64"
          )}
        >
          <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between">
            {!collapsed && (
              <Link href="/" className="inline-block">
                <BrandLogo size="sm" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label="Toggle sidebar"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              {collapsed ? (
                <ChevronsRight className="h-4 w-4" />
              ) : (
                <ChevronsLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav
            aria-label="Customer Dashboard"
            className="flex-1 p-3 space-y-1 overflow-y-auto"
          >
            {CUSTOMER_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-white/10 text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary" />
                  )}
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t border-white/10">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-slate-300 hover:bg-white/10"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Back to Storefront</span>}
            </Link>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 w-64 bg-navy text-slate-200 flex flex-col p-4 space-y-2">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="font-bold text-white">{brandConfig.name}</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="text-xs text-slate-400"
                >
                  Close
                </button>
              </div>
              {CUSTOMER_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs hover:bg-white/10"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </aside>
          </div>
        )}

        {/* Right Main Content Column */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 bg-card border-b border-border px-4 md:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="md:hidden rounded-lg p-1.5 border border-border"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <h2 className="text-lg font-bold tracking-tight text-foreground">
                {currentNav}
              </h2>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/account/notifications"
                aria-label="Notifications"
                className="relative rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              >
                <Bell className="h-4 w-4" />
              </Link>
              <Link
                href="/account/profile"
                className="flex items-center gap-2.5 rounded-full border border-border bg-background/60 py-1 pl-1.5 pr-3 hover:bg-secondary transition-colors"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {(user?.displayName || "C").charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-semibold">{user?.displayName || "Customer"}</p>
                  <p className="text-[10px] text-muted-foreground truncate max-w-[140px]">
                    {user?.email || ""}
                  </p>
                </div>
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </RequireRole>
  );
}

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-muted-foreground">
          Loading dashboard...
        </div>
      }
    >
      <CustomerShell>{children}</CustomerShell>
    </Suspense>
  );
}
