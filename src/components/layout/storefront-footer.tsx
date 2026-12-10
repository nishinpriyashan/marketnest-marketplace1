import Link from "next/link";
import { brandConfig } from "@/config/brand";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { BrandLogo } from "@/components/ui/brand-logo";

export function StorefrontFooter() {
  return (
    <footer className="bg-navy text-slate-300 mt-16">
      <div className="mx-auto max-w-7xl px-4 py-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Link href="/" className="inline-block">
            <BrandLogo size="md" />
          </Link>
          <p className="text-xs leading-relaxed text-slate-400">
            {brandConfig.tagline} {brandConfig.description}
          </p>
          <p className="text-xs text-slate-400">
            Support: {brandConfig.supportEmail} • {brandConfig.supportPhone}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Shop Categories</h3>
          <ul className="space-y-2 text-xs">
            {INITIAL_CATEGORIES.slice(0, 6).map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/products?category=${cat.id}`}
                  className="hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Marketplace</h3>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/products" className="hover:text-white">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/products?flash=true" className="hover:text-white">
                Flash Deals
              </Link>
            </li>
            <li>
              <Link href="/seller/register" className="hover:text-white">
                Become a Seller
              </Link>
            </li>
            <li>
              <Link href="/auth/login" className="hover:text-white">
                Customer Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">
            Payments &amp; Trust
          </h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>Verified Bank Transfer &amp; Deposit</li>
            <li>Admin-Verified Payment Receipts</li>
            <li>Islandwide Sri Lanka Delivery</li>
            <li>Currency: {brandConfig.defaultCurrency}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 py-4 text-xs text-slate-400">
          <p>
            © 2026 {brandConfig.name}. All rights reserved.
          </p>
          <p>Region: Sri Lanka ({brandConfig.defaultCurrency})</p>
        </div>
      </div>
    </footer>
  );
}
