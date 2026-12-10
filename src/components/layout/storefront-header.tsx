"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  Flame,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Store,
  User,
  X,
} from "lucide-react";
import { brandConfig } from "@/config/brand";
import { INITIAL_CATEGORIES } from "@/constants/marketplace";
import { getSearchSuggestions } from "@/services/catalog.service";
import { formatCurrency } from "@/lib/utilities/currency";
import { useCartStore } from "@/stores/cart.store";
import { useWishlistStore } from "@/stores/wishlist.store";
import { useRecentlyViewedStore } from "@/stores/recently-viewed.store";
import { useAuth } from "@/features/authentication/auth-context";
import { AnnouncementBar } from "@/components/navigation/AnnouncementBar";
import { CategoryNavbar } from "@/components/navigation/CategoryNavbar";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utilities/cn";

const POPULAR_SEARCHES = [
  "ProMax 17 Pro",
  "Nordic Sofa",
  "Laptop",
  "Linen Shirt",
  "Vitamin C Serum",
];

export function StorefrontHeader() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const { user, signOut } = useAuth();
  const cartItems = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const { recentSearches, recordSearch } = useRecentlyViewedStore();

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTerm(searchTerm), 200);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setShowAccountMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const suggestions = getSearchSuggestions(debouncedTerm);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    recordSearch(q);
    setShowSuggestions(false);
    setMobileMenuOpen(false);
    router.push(`/products?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      <AnnouncementBar collapsed={scrolled} />

      {/* Floating Glassmorphism Navigation Shell */}
      <div
        className={cn(
          "transition-all duration-300",
          scrolled ? "px-2 sm:px-4 pt-2" : "px-0 pt-0"
        )}
      >
        <div
          className={cn(
            "mx-auto text-white transition-all duration-300 border-white/10",
            scrolled
              ? "max-w-7xl rounded-2xl border bg-[#101828]/85 backdrop-blur-xl shadow-[0_12px_40px_rgba(2,6,23,0.45)]"
              : "w-full border-b bg-[#101828]/95 backdrop-blur-lg shadow-[0_8px_30px_rgba(2,6,23,0.25)]"
          )}
        >
          <div
            className={cn(
              "mx-auto flex max-w-7xl items-center gap-3 md:gap-6 px-4 transition-all duration-300",
              scrolled ? "py-2.5" : "py-3.5"
            )}
          >
            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Brand Logo */}
            <Link href="/" className="flex items-center shrink-0 group">
              <BrandLogo
                size={scrolled ? "sm" : "md"}
                className="group-hover:scale-[1.03] transition-transform"
              />
            </Link>

            {/* Center Pill Search Bar */}
            <div ref={searchRef} className="relative flex-1 max-w-2xl mx-auto">
              <form
                onSubmit={handleSearchSubmit}
                className="relative flex items-center rounded-full bg-white/95 text-foreground shadow-sm transition-all duration-200 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary/70 focus-within:shadow-[0_0_24px_rgba(37,99,235,0.35)]"
              >
                <Search className="h-4 w-4 text-muted-foreground ml-4 shrink-0" />
                <input
                  type="search"
                  value={searchTerm}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setShowSuggestions(true);
                  }}
                  placeholder="Search products, brands, and stores..."
                  aria-label="Search products"
                  className="h-10 w-full bg-transparent px-3 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 transition-transform hover:scale-105"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </form>

              <AnimatePresence>
                {showSuggestions && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-0 right-0 top-12 z-50 rounded-2xl border border-border bg-card/98 backdrop-blur-xl text-foreground shadow-2xl p-3 space-y-3"
                  >
                    {debouncedTerm.trim() ? (
                      <>
                        {suggestions.categories.length > 0 && (
                          <div>
                            <p className="text-[11px] font-semibold uppercase text-muted-foreground px-2 mb-1">
                              Categories
                            </p>
                            <div className="flex flex-wrap gap-1.5 px-2">
                              {suggestions.categories.map((cat) => (
                                <Link
                                  key={cat.id}
                                  href={`/products?category=${cat.id}`}
                                  onClick={() => setShowSuggestions(false)}
                                  className="rounded-full bg-secondary px-3 py-1 text-xs font-medium hover:bg-primary hover:text-white transition-colors"
                                >
                                  {cat.name}
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                        <div>
                          <p className="text-[11px] font-semibold uppercase text-muted-foreground px-2 mb-1">
                            Products
                          </p>
                          {suggestions.products.length === 0 ? (
                            <p className="px-2 py-2 text-xs text-muted-foreground">
                              No matching products found. Press Enter to search all items.
                            </p>
                          ) : (
                            <ul className="divide-y divide-border">
                              {suggestions.products.map((prod) => (
                                <li key={prod.productId}>
                                  <Link
                                    href={`/products/${prod.slug}`}
                                    onClick={() => {
                                      recordSearch(prod.title);
                                      setShowSuggestions(false);
                                    }}
                                    className="flex items-center justify-between px-2 py-2 hover:bg-secondary/70 rounded-lg text-sm"
                                  >
                                    <span className="truncate font-medium">
                                      {prod.title}
                                    </span>
                                    <span className="text-xs font-semibold text-primary ml-3 shrink-0">
                                      {formatCurrency(prod.effectivePrice)}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="space-y-2.5 px-1">
                        {recentSearches.length > 0 && (
                          <div>
                            <p className="text-[11px] font-semibold uppercase text-muted-foreground mb-1.5">
                              Recent Searches
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {recentSearches.map((term) => (
                                <button
                                  key={term}
                                  type="button"
                                  onClick={() => {
                                    setSearchTerm(term);
                                    setShowSuggestions(false);
                                    router.push(`/products?q=${encodeURIComponent(term)}`);
                                  }}
                                  className="rounded-full border border-border px-2.5 py-1 text-xs hover:bg-secondary"
                                >
                                  {term}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        <div>
                          <p className="text-[11px] font-semibold uppercase text-muted-foreground mb-1.5">
                            Popular Searches
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {POPULAR_SEARCHES.map((term) => (
                              <button
                                key={term}
                                type="button"
                                onClick={() => {
                                  recordSearch(term);
                                  setSearchTerm(term);
                                  setShowSuggestions(false);
                                  router.push(`/products?q=${encodeURIComponent(term)}`);
                                }}
                                className="rounded-full bg-secondary px-2.5 py-1 text-xs hover:bg-primary hover:text-white transition-colors"
                              >
                                {term}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Circular Glass Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/wishlist"
                aria-label="Wishlist"
                title="Wishlist"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md hover:bg-white/20 hover:-translate-y-0.5 transition-all"
              >
                <Heart className="h-4 w-4" />
                {wishlistCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white shadow-xs">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={openDrawer}
                aria-label="Shopping Cart"
                title="Shopping Cart"
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 backdrop-blur-md hover:bg-white/20 hover:-translate-y-0.5 transition-all"
              >
                <ShoppingCart className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white shadow-xs">
                    {cartCount}
                  </span>
                )}
              </button>

              {user ? (
                <div ref={accountRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAccountMenu((v) => !v)}
                    className="flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3 hover:bg-white/20 transition-all text-xs font-medium"
                  >
                    <User className="h-4 w-4" />
                    <span className="hidden sm:inline max-w-[100px] truncate">
                      {user.displayName}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        showAccountMenu && "rotate-180"
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {showAccountMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 top-11 z-50 w-56 rounded-2xl border border-border bg-card/98 backdrop-blur-xl p-2 text-foreground shadow-2xl text-xs"
                      >
                        <div className="px-3 py-2 border-b border-border mb-1">
                          <p className="font-semibold truncate">{user.displayName}</p>
                          <p className="text-[11px] text-muted-foreground capitalize">
                            Role: {user.role}
                          </p>
                        </div>
                        <Link
                          href="/account"
                          onClick={() => setShowAccountMenu(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-secondary"
                        >
                          <User className="h-3.5 w-3.5 text-primary" /> My Account
                        </Link>
                        <Link
                          href="/account/orders"
                          onClick={() => setShowAccountMenu(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-secondary"
                        >
                          <Package className="h-3.5 w-3.5 text-primary" /> My Orders
                        </Link>
                        <Link
                          href="/wishlist"
                          onClick={() => setShowAccountMenu(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-secondary"
                        >
                          <Heart className="h-3.5 w-3.5 text-pink-500" /> Wishlist
                        </Link>
                        <Link
                          href="/account/settings"
                          onClick={() => setShowAccountMenu(false)}
                          className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-secondary"
                        >
                          <Settings className="h-3.5 w-3.5 text-muted-foreground" /> Settings
                        </Link>
                        {(user.role === "seller" || user.role === "admin") && (
                          <Link
                            href="/seller"
                            onClick={() => setShowAccountMenu(false)}
                            className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-secondary border-t border-border mt-1 pt-2"
                          >
                            <Store className="h-3.5 w-3.5 text-accent" /> Seller Dashboard
                          </Link>
                        )}
                        {user.role === "admin" && (
                          <Link
                            href="/admin"
                            onClick={() => setShowAccountMenu(false)}
                            className="flex items-center gap-2 rounded-xl px-3 py-2 hover:bg-secondary font-semibold text-primary"
                          >
                            Super Admin Panel
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            setShowAccountMenu(false);
                            await signOut();
                            router.push("/");
                          }}
                          className="w-full flex items-center gap-2 text-left rounded-xl px-3 py-2 text-destructive hover:bg-red-50 mt-1 border-t border-border pt-2"
                        >
                          <LogOut className="h-3.5 w-3.5" /> Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  aria-label="Account"
                  className="flex h-9 items-center gap-2 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3.5 hover:bg-white/20 transition-all text-xs font-medium"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">Account</span>
                </Link>
              )}
            </div>
          </div>

          <Suspense fallback={<div className="hidden md:block h-10 border-t border-white/10" />}>
            <CategoryNavbar compact={scrolled} />
          </Suspense>
        </div>
      </div>

      {/* Mobile Horizontally Scrollable Category Strip */}
      <div className="md:hidden bg-[#101828]/95 backdrop-blur-md border-b border-white/10 px-3 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs text-slate-200">
        {INITIAL_CATEGORIES.slice(0, 8).map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.id}`}
            className="whitespace-nowrap rounded-full bg-white/10 px-3 py-1 hover:bg-primary hover:text-white transition-colors"
          >
            {cat.name}
          </Link>
        ))}
        <Link
          href="/flash-deals"
          className="whitespace-nowrap rounded-full bg-accent/20 text-accent px-3 py-1 font-semibold inline-flex items-center gap-1"
        >
          <Flame className="h-3 w-3" /> Flash Deals
        </Link>
      </div>

      {/* Mobile Slide-In Glass Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="relative z-10 w-80 max-w-[85vw] bg-[#101828]/95 backdrop-blur-xl text-white h-full p-5 flex flex-col gap-5 overflow-y-auto border-r border-white/10 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-bold text-lg">{brandConfig.name}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full p-1.5 bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase text-slate-400">
                  Departments
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {INITIAL_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/products?category=${cat.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl px-3 py-2 text-xs font-medium bg-white/5 hover:bg-primary transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-white/10 space-y-2 text-xs">
                <Link
                  href="/flash-deals"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl bg-accent/20 text-accent px-3 py-2.5 font-semibold"
                >
                  Flash Deals
                </Link>
                <Link
                  href="/seller/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl bg-white/10 px-3 py-2.5 font-medium"
                >
                  Sell on {brandConfig.name}
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
