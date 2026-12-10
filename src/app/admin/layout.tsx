"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bell,
  Boxes,
  CheckSquare,
  ExternalLink,
  FileSpreadsheet,
  FolderTree,
  LayoutDashboard,
  Menu,
  Package,
  Receipt,
  ScrollText,
  Settings,
  ShoppingCart,
  Star,
  Store,
  Tag,
  Users,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useAuth } from "@/features/authentication/auth-context";
import { RequireRole } from "@/components/auth/require-role";
import { cn } from "@/lib/utilities/cn";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/sellers", label: "Sellers", icon: Store },
  { href: "/admin/seller-applications", label: "Seller Applications", icon: CheckSquare },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/payments", label: "Payment Verification", icon: Receipt },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/promotions", label: "Promotions", icon: Tag },
  { href: "/admin/analytics", label: "Platform Analytics", icon: BarChart3 },
  { href: "/admin/activity", label: "Customer Activity", icon: Activity },
  { href: "/admin/reports", label: "Reports", icon: FileSpreadsheet },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <RequireRole allowedRoles={["admin"]}>
      <div className="min-h-screen flex bg-background">
        {/* Collapsible Sidebar */}
        <aside
          className={cn(
            "shrink-0 bg-navy text-slate-200 flex flex-col transition-all duration-200",
            collapsed ? "w-16" : "w-64"
          )}
        >
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            {!collapsed && (
              <div>
                <span className="font-bold text-white block">
                  {brandConfig.name}
                </span>
                <span className="text-[10px] text-accent font-semibold uppercase">
                  Super Admin
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-label="Toggle sidebar"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>

          <nav
            aria-label="Admin Navigation"
            className="flex-1 p-2 space-y-0.5 overflow-y-auto"
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                    active
                      ? "bg-primary text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-border bg-card px-6 flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-foreground">
              Marketplace Control Center
            </span>
            <div className="flex items-center gap-4 text-xs">
              <Link
                href="/"
                className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
              >
                Storefront <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/admin/notifications"
                className="text-muted-foreground hover:text-foreground"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
              </Link>
              <span className="font-medium text-primary">
                {user?.displayName || "Admin"}
              </span>
            </div>
          </header>

          <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </RequireRole>
  );
}
