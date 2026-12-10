"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Cpu,
  Flame,
  Heart,
  Laptop,
  LayoutGrid,
  Shirt,
  Smartphone,
  Sofa,
  Sparkles,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { CategoryMegaMenu } from "@/components/navigation/CategoryMegaMenu";
import { cn } from "@/lib/utilities/cn";

const QUICK_ICONS: Record<string, LucideIcon> = {
  Cpu,
  Smartphone,
  Laptop,
  Shirt,
  UserCheck,
  Sparkles,
  Sofa,
  Heart,
};

const COMPACT_LABELS: Record<string, string> = {
  "computers-laptops": "Computers",
  "beauty-personal-care": "Beauty",
  "mens-fashion": "Men's",
  "womens-fashion": "Women's",
};

export function CategoryNavbar({ compact = false }: { compact?: boolean }) {
  const [megaOpen, setMegaOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const activeCategory = searchParams.get("category");
  const isFlash =
    pathname === "/flash-deals" || searchParams.get("flash") === "true";

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div
      className={cn(
        "hidden md:block border-t border-white/10 transition-all duration-300",
        compact ? "py-1.5" : "py-2"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 text-xs">
        {/* All Categories Glass Pill */}
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMegaOpen((v) => !v)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold border transition-all duration-200",
              megaOpen
                ? "bg-primary border-primary text-white shadow-[0_0_18px_rgba(37,99,235,0.45)]"
                : "bg-primary/15 border-primary/40 text-blue-100 hover:bg-primary/25 hover:border-primary/60"
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            All Categories
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform duration-200",
                megaOpen && "rotate-180"
              )}
            />
          </button>

          <AnimatePresence>
            {megaOpen && (
              <CategoryMegaMenu onClose={() => setMegaOpen(false)} />
            )}
          </AnimatePresence>
        </div>

        {/* Scrollbar-free Glass Category Dock */}
        <nav
          aria-label="Category Navigation"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1"
        >
          {INITIAL_CATEGORIES.slice(0, 8).map((cat) => {
            const Icon = QUICK_ICONS[cat.icon] || Cpu;
            const isActive = activeCategory === cat.id;
            const label = COMPACT_LABELS[cat.id] || cat.name;
            return (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className={cn(
                  "group relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-medium transition-all duration-200",
                  isActive
                    ? "bg-white/12 text-white shadow-[0_0_12px_rgba(37,99,235,0.25)]"
                    : "text-slate-300 hover:text-white hover:bg-white/8"
                )}
              >
                <Icon className="h-3.5 w-3.5 opacity-80 group-hover:text-blue-300 transition-colors" />
                <span>{label}</span>
                {isActive && (
                  <motion.span
                    layoutId="active-cat-pill"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary"
                  />
                )}
              </Link>
            );
          })}

          <Link
            href="/flash-deals"
            className={cn(
              "relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-semibold transition-all duration-200 ml-auto shrink-0",
              isFlash
                ? "bg-accent/25 text-orange-200 border border-accent/40"
                : "text-accent hover:bg-accent/15"
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            <Flame className="h-3.5 w-3.5" />
            Flash Deals
          </Link>
        </nav>
      </div>
    </div>
  );
}
