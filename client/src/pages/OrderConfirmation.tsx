import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { CheckCircle, Package, ArrowRight, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { trpc } from "@/lib/trpc";

export default function OrderConfirmation() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { data: order } = trpc.orders.getByNumber.useQuery({ orderNumber: orderNumber ?? "" }, { enabled: !!orderNumber });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main className="container py-16 max-w-2xl text-center">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}>
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h1 className="text-3xl font-bold mb-2">Order Placed Successfully!</h1>
          <p className="text-muted-foreground mb-2">Thank you for your order. We'll send you a confirmation soon.</p>
          {orderNumber && <p className="font-mono text-sm bg-muted px-4 py-2 rounded-lg inline-block mb-6">Order #{orderNumber}</p>}
          {order && (
            <div className="bg-card border border-border rounded-2xl p-6 text-left mb-6">
              <h2 className="font-semibold mb-3 flex items-center gap-2"><Package className="w-4 h-4 text-primary" /> Order Details</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Status</span><span className="capitalize font-medium">{order.status}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-bold">₹{Number(order.total).toLocaleString("en-IN")}</span></div>
                {order.guestEmail && <div className="flex justify-between"><span className="text-muted-foreground">Email</span><span>{order.guestEmail}</span></div>}
              </div>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button className="btn-press" asChild>
              <Link href="/account/orders">Track Order <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
            <Button variant="outline" className="btn-press" asChild>
              <Link href="/"><Home className="w-4 h-4 mr-2" /> Continue Shopping</Link>
            </Button>
          </div>
        </motion.div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
