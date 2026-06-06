import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { CreditCard, MapPin, ShoppingBag, ChevronRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";

export default function CheckoutPage() {
  const [, navigate] = useLocation();
  const { sessionId } = useCart();
  const { user } = useAuth();
  const [step, setStep] = useState<"address" | "payment">("address");
  const [address, setAddress] = useState({ name: user?.name ?? "", email: user?.email ?? "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "", country: "India" });
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ id: number; discount: number; type: string } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("cod");

  const { data: cart } = trpc.cart.get.useQuery({ sessionId }, { enabled: !!sessionId });
  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (order) => {
      navigate(`/order-confirmation/${order.orderNumber}`);
    },
    onError: (err) => toast.error(err.message),
  });
  const validateCoupon = trpc.cart.validateCoupon.useMutation({
    onSuccess: (data) => {
      if (data.valid) { setAppliedCoupon({ id: data.couponId, discount: data.discount, type: data.discountType }); toast.success("Coupon applied!"); }
    },
    onError: (err) => toast.error(err.message),
  });

  const items = (cart?.items ?? []) as Array<{ id: number; productId: number; quantity: number; unitPrice: string }>;
  const subtotal = items.reduce((s, i) => s + Number(i.unitPrice) * i.quantity, 0);
  const shipping = subtotal >= 499 ? 0 : 49;
  const discount = appliedCoupon?.discount ?? 0;
  const total = subtotal + shipping - discount;

  const handleOrder = () => {
    createOrder.mutate({
      sessionId,
      guestEmail: !user ? address.email : undefined,
      addressSnapshot: address,
      couponCode: appliedCoupon ? couponCode : undefined,
      notes: paymentMethod,
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main className="container py-8 max-w-5xl">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-2 mb-8">
          {["address", "payment"].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${step === s || (i === 1 && step === "payment") ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{i + 1}</div>
              <span className={`text-sm font-medium capitalize ${step === s ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
              {i === 0 && <ChevronRight className="w-4 h-4 text-muted-foreground" />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            {step === "address" && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-card border border-border rounded-2xl p-6">
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><MapPin className="w-5 h-5 text-primary" /> Delivery Address</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: "name", label: "Full Name", placeholder: "John Doe" },
                    { key: "email", label: "Email", placeholder: "john@example.com", type: "email" },
                    { key: "phone", label: "Phone", placeholder: "+91 9876543210", type: "tel" },
                    { key: "line1", label: "Address Line 1", placeholder: "House/Flat No., Street" },
                    { key: "line2", label: "Address Line 2 (Optional)", placeholder: "Area, Landmark" },
                    { key: "city", label: "City", placeholder: "Mumbai" },
                    { key: "state", label: "State", placeholder: "Maharashtra" },
                    { key: "pincode", label: "PIN Code", placeholder: "400001" },
                  ].map(f => (
                    <div key={f.key} className={f.key === "line1" || f.key === "line2" ? "sm:col-span-2" : ""}>
                      <Label className="text-sm mb-1 block">{f.label}</Label>
                      <Input type={f.type ?? "text"} value={(address as any)[f.key]} onChange={e => setAddress(a => ({ ...a, [f.key]: e.target.value }))}
                        placeholder={f.placeholder} className="h-10" />
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-6 btn-press" size="lg"
                  disabled={!address.name || !address.phone || !address.line1 || !address.city || !address.pincode}
                  onClick={() => setStep("payment")}>
                  Continue to Payment <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            )}

            {step === "payment" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-card border border-border rounded-2xl p-6">
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><CreditCard className="w-5 h-5 text-primary" /> Payment Method</h2>
                <div className="space-y-3">
                  {[
                    { id: "cod", label: "Cash on Delivery", desc: "Pay when you receive" },
                    { id: "upi", label: "UPI", desc: "PhonePe, GPay, Paytm" },
                    { id: "card", label: "Credit / Debit Card", desc: "Visa, Mastercard, RuPay" },
                  ].map(m => (
                    <label key={m.id} className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${paymentMethod === m.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                      <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="accent-primary" />
                      <div>
                        <div className="font-medium text-sm">{m.label}</div>
                        <div className="text-xs text-muted-foreground">{m.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
                <div className="flex gap-3 mt-6">
                  <Button variant="outline" className="btn-press" onClick={() => setStep("address")}>Back</Button>
                  <Button className="flex-1 btn-press" size="lg" onClick={handleOrder} disabled={createOrder.isPending}>
                    <Lock className="w-4 h-4 mr-2" />
                    {createOrder.isPending ? "Placing Order..." : `Place Order · ₹${total.toLocaleString("en-IN")}`}
                  </Button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Summary */}
          <div>
            <div className="bg-card border border-border rounded-2xl p-5 sticky top-24">
              <h3 className="font-bold mb-4 flex items-center gap-2"><ShoppingBag className="w-4 h-4" /> Order Summary</h3>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal ({items.length} items)</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className={shipping === 0 ? "text-green-600" : ""}>{shipping === 0 ? "FREE" : `₹${shipping}`}</span></div>
                {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-₹{discount.toLocaleString("en-IN")}</span></div>}
                <div className="border-t border-border pt-2 flex justify-between font-bold text-base"><span>Total</span><span>₹{total.toLocaleString("en-IN")}</span></div>
              </div>
              {!appliedCoupon && (
                <div className="flex gap-2">
                  <Input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code" className="text-sm h-9" />
                  <Button size="sm" variant="outline" className="btn-press shrink-0 h-9"
                    onClick={() => validateCoupon.mutate({ code: couponCode, cartTotal: subtotal })}
                    disabled={!couponCode || validateCoupon.isPending}>Apply</Button>
                </div>
              )}
              {appliedCoupon && <div className="text-xs text-green-600 font-medium mt-2">✓ Coupon applied — saving ₹{appliedCoupon.discount}</div>}
            </div>
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
