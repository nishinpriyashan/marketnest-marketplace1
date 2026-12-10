"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Car,
  Cpu,
  Dumbbell,
  Flame,
  Gamepad2,
  Heart,
  Laptop,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sofa,
  Sparkles,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";
import { formatCurrency } from "@/lib/utilities/currency";

const ICONS: Record<string, LucideIcon> = {
  Cpu,
  Smartphone,
  Laptop,
  Shirt,
  UserCheck,
  Sparkles,
  Sofa,
  Heart,
  Dumbbell,
  BookOpen,
  Gamepad2,
  ShoppingBasket,
  Car,
};

interface CategoryMegaMenuProps {
  onClose: () => void;
}

export function CategoryMegaMenu({ onClose }: CategoryMegaMenuProps) {
  const popularProducts = DEV_SEED_PRODUCTS.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="absolute left-0 top-11 z-50 w-[min(92vw,880px)] rounded-2xl border border-border bg-card/98 backdrop-blur-xl p-6 text-foreground shadow-2xl"
    >
      <div className="grid gap-6 md:grid-cols-12">
        {/* Left: All 13 Categories Grid */}
        <div className="md:col-span-7 space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Marketplace Departments
            </h3>
            <Link
              href="/products"
              onClick={onClose}
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              Browse All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {INITIAL_CATEGORIES.map((cat) => {
              const Icon = ICONS[cat.icon] || Cpu;
              return (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.id}`}
                  onClick={onClose}
                  className="group flex items-center gap-2.5 rounded-xl p-2 hover:bg-secondary/80 transition-colors"
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cat.tintClass} text-navy group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-medium group-hover:text-primary truncate">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Popular Products & Flash Promo */}
        <div className="md:col-span-5 flex flex-col justify-between gap-4 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-5">
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Trending Now
            </h3>
            <div className="space-y-2">
              {popularProducts.map((p) => (
                <Link
                  key={p.productId}
                  href={`/products/${p.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-secondary/70 transition-colors"
                >
                  {p.images[0] && (
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      className="h-11 w-11 rounded-lg object-cover bg-secondary shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{p.title}</p>
                    <p className="text-[11px] font-bold text-primary">
                      {formatCurrency(p.effectivePrice)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/flash-deals"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-navy to-navy-secondary p-3.5 text-white flex items-center justify-between hover:opacity-95 transition-opacity"
          >
            <div>
              <p className="text-xs font-bold flex items-center gap-1.5 text-accent">
                <Flame className="h-4 w-4" /> Flash Deals
              </p>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Up to 20% off flagship tech
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-white" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
