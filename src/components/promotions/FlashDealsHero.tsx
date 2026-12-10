"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Flame, Zap } from "lucide-react";
import { FlashCountdown } from "@/components/storefront/flash-countdown";
import { Button } from "@/components/ui/button";

export function FlashDealsHero({ expiresAtIso }: { expiresAtIso: string }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#090d16] via-[#14213d] to-[#3b1506] text-white p-8 md:p-12 border border-white/10 shadow-xl">
      <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent/25 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/20 border border-accent/40 px-3.5 py-1 text-xs font-semibold text-orange-200">
            <Flame className="h-3.5 w-3.5 text-accent" />
            Limited-Time Sri Lanka Drops
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
            Flash Deals &amp; Mega Drops
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Real-time discounted prices from verified Sri Lankan sellers. Grab limited stock before the promotional window closes.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link href="#ending-soon">
              <Button variant="accent" size="lg" className="rounded-full px-6">
                <Zap className="h-4 w-4" /> Shop Active Deals{" "}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-white/15 bg-black/30 backdrop-blur-md p-5 space-y-2 text-center shrink-0">
          <p className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold">
            Current Cycle Ends In
          </p>
          <FlashCountdown expiresAtIso={expiresAtIso} />
        </div>
      </motion.div>
    </section>
  );
}
