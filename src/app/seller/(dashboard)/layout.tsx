"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  ExternalLink,
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
  ShoppingCart,
  Star,
  Store,
  Tag,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { RequireRole } from "@/components/auth/require-role";
import { cn } from "@/lib/utilities/cn";

const SELLER_NAV = [
  { href: "/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/seller/store", label: "My Store", icon: Store },
  { href: "/seller/products", label: "Products", icon: Package },
  { href: "/seller/products/new", label: "Add Product", icon: PlusCircle },
  { href: "/seller/inventory", label: "Inventory", icon: Boxes },
  { href: "/seller/orders", label: "Orders", icon: ShoppingCart },
  { href: "/seller/analytics", label: "Sales Analytics", icon: BarChart3 },
  { href: "/seller/discounts", label: "Discounts", icon: Tag },
  { href: "/seller/reviews", label: "Customer Reviews", icon: Star },
  { href: "/seller/settings", label: "Store Settings", icon: Settings },
];

export default function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <RequireRole allowedRoles={["seller", "admin"]}>
      <div className="min-h-screen flex flex-col md:flex-row bg-background">
        <aside className="w-full md:w-64 shrink-0 bg-navy text-slate-200 flex flex-col">
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <div>
              <span className="font-bold text-white text-lg block">
                {brandConfig.name}
              </span>
              <span className="text-[11px] text-slate-400">Seller Portal</span>
            </div>
            <Link
              href="/"
              title="View Storefront"
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10"
            >
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>

          <nav
            aria-label="Seller Navigation"
            className="flex-1 p-3 space-y-1 overflow-y-auto"
          >
            {SELLER_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-primary text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </RequireRole>
  );
}
