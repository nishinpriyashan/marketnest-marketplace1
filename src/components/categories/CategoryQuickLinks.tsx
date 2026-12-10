"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CategoryPageConfig } from "@/constants/categories-config";

export function CategoryQuickLinks({ config }: { config: CategoryPageConfig }) {
  if (config.subcategories.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {config.subcategories.map((sub) => (
        <Link
          key={sub.label}
          href={sub.query ? `/products?${sub.query}` : "/products"}
          className="group flex items-center justify-between rounded-2xl border border-border/80 bg-card px-4 py-3 text-xs font-semibold hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-md transition-all"
        >
          <span className="truncate">{sub.label}</span>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
        </Link>
      ))}
    </div>
  );
}
