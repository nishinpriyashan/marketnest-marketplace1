"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { DEV_SEED_PRODUCTS } from "@/constants/dev-seed";
import { formatCurrency } from "@/lib/utilities/currency";
import { Button } from "@/components/ui/button";

const Hero3DScene = dynamic(
  () => import("@/components/storefront/hero-3d-scene"),
  {
    ssr: false,
    loading: () => <HeroStaticFallback />,
  }
);

function HeroStaticFallback() {
  const headphonesImg = DEV_SEED_PRODUCTS[3]?.images[0];
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative flex items-center justify-center gap-4">
        <div className="h-52 w-44 rounded-2xl overflow-hidden border border-white/15 shadow-2xl -rotate-6 bg-navy-secondary/80">
          <img
            src="/images/hero/hero-tech.webp"
            alt="Flagship Tech"
            className="h-full w-full object-cover"
          />
        </div>
        {headphonesImg && (
          <div className="h-52 w-44 rounded-2xl overflow-hidden border border-white/15 shadow-2xl rotate-6 translate-y-4 bg-navy-secondary/80">
            <img
              src={headphonesImg}
              alt="Wireless Studio Audio"
              className="h-full w-full object-cover"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function subscribeViewport(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function getShouldEnable3D() {
  return (
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    window.innerWidth >= 768
  );
}

export function CinematicHero() {
  const enable3D = useSyncExternalStore(
    subscribeViewport,
    getShouldEnable3D,
    () => false
  );

  return (
    <section className="relative overflow-hidden rounded-3xl bg-[#040918] text-white shadow-2xl border border-white/10">
      {/* Cosmic Horizon Glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.28),transparent_55%),radial-gradient(ellipse_at_bottom_center,rgba(59,130,246,0.35),transparent_60%)]" />
      <div className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 h-44 w-[120%] rounded-[100%] border-t border-blue-400/40 bg-gradient-to-t from-blue-600/20 to-transparent blur-sm" />

      <div className="relative z-10 grid lg:grid-cols-12 items-center gap-6 px-6 py-10 md:px-12 md:py-14 min-h-[430px] md:min-h-[490px]">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:col-span-6 space-y-5"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-medium text-blue-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            Sri Lanka&apos;s Next-Gen Multi-Vendor Marketplace
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06]">
            Upgrade <br />
            Your World.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-md leading-relaxed">
            Discover flagship electronics, handcrafted living, and contemporary fashion from verified Sri Lankan stores — priced transparently in LKR.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/products">
              <Button
                size="lg"
                className="rounded-full bg-white text-navy hover:bg-slate-100 px-7 font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
              >
                Shop Now <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/products?flash=true">
              <Button
                variant="outline"
                size="lg"
                className="rounded-full border-white/25 bg-white/5 text-white hover:bg-white/15 px-6"
              >
                Explore Flash Deals
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Right Interactive 3D Showcase */}
        <div className="lg:col-span-6 h-[270px] sm:h-[320px] lg:h-[380px] w-full relative">
          {enable3D ? <Hero3DScene /> : <HeroStaticFallback />}
        </div>
      </div>

      {/* Bottom Spec Bar (inspired by editorial showcase) */}
      <div className="relative z-10 border-t border-white/10 bg-black/25 backdrop-blur-md px-6 md:px-12 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
        <span className="inline-flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Verified Sellers • Admin-Verified Bank Transfers • Islandwide Delivery
        </span>
        <span className="font-mono text-[11px] text-slate-200">
          FEATURED DROP | FROM {formatCurrency(4200)}
        </span>
      </div>
    </section>
  );
}
