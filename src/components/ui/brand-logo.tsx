import { brandConfig } from "@/config/brand";
import { cn } from "@/lib/utilities/cn";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({ className, size = "md" }: BrandLogoProps) {
  const heightClass =
    size === "lg" ? "h-14" : size === "sm" ? "h-9" : "h-11";

  return (
    <div
      className={cn(
        "inline-flex items-center overflow-hidden rounded-xl border border-white/15 bg-[#040b24] shadow-sm shrink-0",
        heightClass,
        className
      )}
    >
      <img
        src="/images/brand/marketnest-logo.jpg"
        alt={`${brandConfig.name} – ${brandConfig.tagline}`}
        className="h-full w-auto object-contain"
      />
    </div>
  );
}
