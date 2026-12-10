import { ToastProvider } from "@/components/ui/toast";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll-provider";
import { StorefrontHeader } from "@/components/layout/storefront-header";
import { StorefrontFooter } from "@/components/layout/storefront-footer";
import { CartDrawer } from "@/components/cart/cart-drawer";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <SmoothScrollProvider>
        <div className="min-h-screen flex flex-col">
          <StorefrontHeader />
          <main className="flex-1">{children}</main>
          <StorefrontFooter />
          <CartDrawer />
        </div>
      </SmoothScrollProvider>
    </ToastProvider>
  );
}
