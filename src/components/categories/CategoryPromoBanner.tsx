import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { CategoryPageConfig } from "@/constants/categories-config";
import { Button } from "@/components/ui/button";

export function CategoryPromoBanner({ config }: { config: CategoryPageConfig }) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-navy to-navy-secondary text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
      <div className="space-y-1">
        <p className="text-xs font-semibold text-accent inline-flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4" /> MarketNest Verified
        </p>
        <h3 className="text-lg font-bold">{config.promoTitle}</h3>
        <p className="text-xs text-slate-300">{config.promoSubtitle}</p>
      </div>
      <Link href="/flash-deals" className="shrink-0">
        <Button size="sm" variant="accent" className="rounded-full px-5">
          Explore Deals <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </Link>
    </div>
  );
}
