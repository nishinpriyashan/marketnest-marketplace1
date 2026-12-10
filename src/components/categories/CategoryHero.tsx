"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import type { CategoryPageConfig } from "@/constants/categories-config";
import { Button } from "@/components/ui/button";

export function CategoryHero({ config }: { config: CategoryPageConfig }) {
  return (
    <section
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${config.gradientClass} text-white p-7 md:p-11 border border-white/10 shadow-xl`}
    >
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full blur-3xl opacity-30"
        style={{ backgroundColor: config.accentColor }}
      />

      <div className="relative z-10 grid md:grid-cols-12 items-center gap-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="md:col-span-8 space-y-3"
        >
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-slate-300"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/products" className="hover:text-white">
              Marketplace
            </Link>
            {config.id !== "all" && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="text-white font-medium">{config.name}</span>
              </>
            )}
          </nav>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-200 backdrop-blur-xs">
            <Sparkles className="h-3 w-3 text-accent" />
            {config.eyebrow}
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            {config.headline}
          </h1>
          <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
            {config.description}
          </p>

          <div className="pt-1 flex flex-wrap gap-3">
            <Link href="/flash-deals">
              <Button
                size="sm"
                className="rounded-full bg-white text-navy hover:bg-slate-100 font-semibold px-5"
              >
                View Flash Deals <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </motion.div>

        {config.heroImage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="hidden md:flex md:col-span-4 justify-end"
          >
            <div className="h-48 w-48 rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-white/5 rotate-3 hover:rotate-0 transition-transform duration-500">
              <img
                src={config.heroImage}
                alt={config.name}
                className="h-full w-full object-cover"
              />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
