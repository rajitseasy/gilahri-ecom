import { Link } from "wouter";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";

export default function AccountOrders() {
  const { user, isAuthenticated } = useAuth();
  const { data: orders } = trpc.orders.myOrders.useQuery({ limit: 20 }, { enabled: isAuthenticated });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <StorefrontNav />
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">My Orders</h1>
          <p className="text-muted-foreground mb-6">Please sign in to view your orders.</p>
          <Button asChild><a href={getLoginUrl()}>Sign In</a></Button>
        </div>
        <StorefrontFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main className="container py-10 max-w-3xl">
        <h1 className="text-2xl font-bold mb-6">My Orders</h1>
        {orders?.length ? (
          <div className="space-y-4">
            {orders.map((order: any) => (
              <div key={order.id} className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm font-semibold">{order.orderNumber}</span>
                  <Badge variant="secondary" className="capitalize">{order.status}</Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </div>
                <div className="font-bold mt-1">₹{Number(order.total).toLocaleString("en-IN")}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <p className="mb-4">No orders yet.</p>
            <Button asChild><Link href="/products">Start Shopping</Link></Button>
          </div>
        )}
      </main>
      <StorefrontFooter />
    </div>
  );
}
