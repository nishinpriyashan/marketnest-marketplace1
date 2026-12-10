"use client";

import { useEffect, useState } from "react";

interface FlashCountdownProps {
  /** ISO expiration timestamp for the flash promotion */
  expiresAtIso: string;
}

export function FlashCountdown({ expiresAtIso }: FlashCountdownProps) {
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    const targetMs = new Date(expiresAtIso).getTime();
    const update = () => {
      const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      setRemainingSeconds(diff);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [expiresAtIso]);

  const total = remainingSeconds ?? 0;
  const hrs = String(Math.floor(total / 3600)).padStart(2, "0");
  const mins = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const secs = String(total % 60).padStart(2, "0");

  return (
    <div
      aria-label="Flash deal countdown"
      className="inline-flex items-center gap-1.5 text-xs font-bold"
    >
      <span className="text-[11px] font-medium text-muted-foreground mr-1 hidden sm:inline">
        Ends in
      </span>
      <span className="rounded-md bg-navy px-2 py-1 text-white tabular-nums">
        {hrs}
      </span>
      <span className="text-navy">:</span>
      <span className="rounded-md bg-navy px-2 py-1 text-white tabular-nums">
        {mins}
      </span>
      <span className="text-navy">:</span>
      <span className="rounded-md bg-accent px-2 py-1 text-white tabular-nums">
        {secs}
      </span>
    </div>
  );
}
