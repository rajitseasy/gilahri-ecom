import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

export default function CartPage() {
  const { sessionId, setCartCount } = useCart();
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const { data: cart, refetch } = trpc.cart.get.useQuery({ sessionId }, { enabled: !!sessionId });
  const updateItem = trpc.cart.updateItem.useMutation({ onSuccess: () => refetch() });
  const validateCoupon = trpc.cart.validateCoupon.useMutation({
    onSuccess: (data) => {
      if (data.valid) { setAppliedCoupon(couponCode.toUpperCase()); toast.success(`Coupon applied! ${data.discountType} discount`); }
      else toast.error("Invalid coupon");
    },
  });

  const items = (cart?.items ?? []) as Array<{ id: number; productId: number; variantId: number | null; quantity: number; unitPrice: string; addedAt: Date; cartId: number }>;
  const subtotal = items.reduce((sum, item) => sum + Number(item.unitPrice) * item.quantity, 0);
  const shipping = subtotal >= 499 ? 0 : 49;
  const total = subtotal + shipping;

  if (!items.length) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <StorefrontNav />
        <div className="container py-20 text-center">
          <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-40" />
          <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground mb-6">Add some products to get started!</p>
          <Button asChild className="btn-press"><Link href="/products">Browse Products</Link></Button>
        </div>
        <StorefrontFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main className="container py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart ({items.length} items)</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map(item => (
                <motion.div key={item.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -100 }}
                  className="flex gap-4 bg-card border border-border rounded-2xl p-4">
                  <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"
                    alt="Product" className="w-20 h-20 object-cover rounded-xl shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm line-clamp-2">Product #{item.productId}</h3>
                    <p className="font-bold mt-1">₹{Number(item.unitPrice).toLocaleString("en-IN")}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-border rounded-lg overflow-hidden">
                        <button onClick={() => { if (item.quantity > 1) updateItem.mutate({ itemId: item.id, quantity: item.quantity - 1 }); }} className="px-2 py-1 hover:bg-muted btn-press"><Minus className="w-3 h-3" /></button>
                        <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                        <button onClick={() => updateItem.mutate({ itemId: item.id, quantity: item.quantity + 1 })} className="px-2 py-1 hover:bg-muted btn-press"><Plus className="w-3 h-3" /></button>
                      </div>
                      <button onClick={() => updateItem.mutate({ itemId: item.id, quantity: 0 })} className="text-destructive hover:text-destructive/80 transition-colors btn-press">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold">₹{(Number(item.unitPrice) * item.quantity).toLocaleString("en-IN")}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-2xl p-6 sticky top-24">
              <h2 className="font-bold text-lg mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className={shipping === 0 ? "text-green-600 font-medium" : ""}>{shipping === 0 ? "FREE" : `₹${shipping}`}</span></div>
                {appliedCoupon && <div className="flex justify-between text-green-600"><span>Coupon ({appliedCoupon})</span><span>Applied ✓</span></div>}
                <div className="border-t border-border pt-3 flex justify-between font-bold text-base">
                  <span>Total</span><span>₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Coupon */}
              {!appliedCoupon && (
                <div className="mt-4">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                      <Input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code" className="pl-8 text-sm h-9" />
                    </div>
                    <Button size="sm" variant="outline" className="btn-press shrink-0 h-9"
                      onClick={() => validateCoupon.mutate({ code: couponCode, cartTotal: subtotal })}
                      disabled={!couponCode || validateCoupon.isPending}>
                      Apply
                    </Button>
                  </div>
                </div>
              )}

              <Button className="w-full mt-4 btn-press" size="lg" asChild>
                <Link href="/checkout">Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
              <Button variant="ghost" className="w-full mt-2 btn-press text-sm" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>

              {subtotal < 499 && (
                <p className="text-xs text-muted-foreground text-center mt-3">
                  Add ₹{(499 - subtotal).toLocaleString("en-IN")} more for free shipping!
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
