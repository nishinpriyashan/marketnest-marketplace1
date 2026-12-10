"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCartStore } from "@/stores/cart.store";
import { formatCurrency } from "@/lib/utilities/currency";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCartStore();

  if (!isDrawerOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <aside
        aria-label="Shopping Cart"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-primary" />
            <h2 className="text-base font-semibold">
              Shopping Cart ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-12 w-12 text-muted-foreground/40 mb-3" />
              <p className="font-medium text-foreground">Your cart is empty</p>
              <p className="text-sm text-muted-foreground mt-1">
                Explore Sri Lanka&apos;s top stores and add items to your cart.
              </p>
              <Link href="/products" onClick={closeDrawer} className="mt-5">
                <Button>Browse Products</Button>
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId || "base"}`}
                className="flex gap-3 rounded-xl border border-border p-3 bg-background/50"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-secondary">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-xs text-muted-foreground">
                      No image
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="text-sm font-medium text-foreground hover:text-primary line-clamp-2"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.storeName}
                    {item.variantLabel ? ` • ${item.variantLabel}` : ""}
                  </p>
                  <p className="text-sm font-semibold text-primary mt-1">
                    {formatCurrency(item.unitPrice)}
                  </p>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-border bg-card">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity - 1
                          )
                        }
                        className="p-1.5 text-muted-foreground hover:text-foreground"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.variantId,
                            item.quantity + 1
                          )
                        }
                        className="p-1.5 text-muted-foreground hover:text-foreground"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variantId)}
                      className="text-muted-foreground hover:text-destructive p-1"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-5 space-y-3 bg-card">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-lg font-bold text-foreground">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Delivery fees &amp; bank-transfer details are calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link href="/products" onClick={closeDrawer}>
                <Button variant="outline" className="w-full">
                  Keep Shopping
                </Button>
              </Link>
              <Link href="/checkout" onClick={closeDrawer}>
                <Button className="w-full">Checkout</Button>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
