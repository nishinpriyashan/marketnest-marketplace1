"use client";

import { useState } from "react";
import { z } from "zod";
import { Mail } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const emailSchema = z.string().email("Please enter a valid email address");

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = emailSchema.safeParse(email.trim());
    if (!result.success) {
      setError(result.error.issues[0]?.message || "Invalid email");
      return;
    }
    setError(null);
    setEmail("");
    toast({
      title: "Subscribed!",
      description: `You'll receive ${brandConfig.name} flash deal alerts.`,
    });
  }

  return (
    <section className="rounded-2xl bg-navy text-white p-8 md:p-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-lg">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
            <Mail className="h-4 w-4" />
            Newsletter
          </div>
          <h2 className="text-2xl font-bold">
            Get exclusive Sri Lanka flash deals &amp; new store drops
          </h2>
          <p className="text-sm text-slate-300">
            Subscribe for weekly curated offers, seasonal discounts, and verified seller launches.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full md:w-auto md:min-w-[360px] space-y-1.5">
          <div className="flex gap-2">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Newsletter email"
              className="bg-white text-foreground border-0"
            />
            <Button type="submit" variant="accent" className="shrink-0">
              Subscribe
            </Button>
          </div>
          {error && <p className="text-xs text-red-300">{error}</p>}
        </form>
      </div>
    </section>
  );
}
