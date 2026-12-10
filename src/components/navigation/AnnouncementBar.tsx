"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Phone, Sparkles } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { cn } from "@/lib/utilities/cn";

const ANNOUNCEMENTS = [
  {
    text: "FLASH DEALS · UP TO 20% OFF SELECTED TECH",
    cta: "Shop Now",
    href: "/flash-deals",
  },
  {
    text: "ISLANDWIDE DELIVERY ACROSS ALL 25 DISTRICTS",
    cta: "Explore",
    href: "/products",
  },
  {
    text: "OPEN YOUR VERIFIED ONLINE STORE ON MARKETNEST",
    cta: "Get Started",
    href: "/seller/register",
  },
];

export function AnnouncementBar({ collapsed = false }: { collapsed?: boolean }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((i) => (i + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const current = ANNOUNCEMENTS[idx]!;

  return (
    <div
      className={cn(
        "overflow-hidden transition-all duration-300 border-b border-white/10 bg-[#090f1e]/95 text-white",
        collapsed ? "max-h-0 opacity-0 border-b-0" : "max-h-10 opacity-100"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px]">
        <div className="flex-1 min-w-0 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.22 }}
              className="flex items-center gap-2 truncate"
            >
              <Sparkles className="h-3 w-3 text-accent shrink-0" />
              <span className="font-semibold tracking-wide text-slate-100 truncate">
                {current.text}
              </span>
              <Link
                href={current.href}
                className="font-semibold text-accent hover:text-orange-300 underline underline-offset-2 shrink-0"
              >
                {current.cta}
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="hidden sm:flex items-center gap-4 text-slate-300 shrink-0 ml-4">
          <Link
            href="/seller/register"
            className="hover:text-white inline-flex items-center gap-1 font-medium transition-colors"
          >
            Sell on {brandConfig.name}
            <ArrowUpRight className="h-3 w-3 text-accent" />
          </Link>
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Phone className="h-3 w-3 text-blue-400" />
            {brandConfig.supportPhone}
          </span>
        </div>
      </div>
    </div>
  );
}
