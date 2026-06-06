import { motion } from "framer-motion";
import { ShoppingCart, Package, TrendingUp, Users, ArrowUp, ArrowDown, Link2, Tag, Eye } from "lucide-react";
import { Link } from "wouter";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function StatCard({ title, value, change, icon: Icon, color, delay = 0 }: any) {
  const positive = change >= 0;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="bg-card border border-border rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium ${positive ? "text-green-600" : "text-destructive"}`}>
          {positive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
          {Math.abs(change)}%
        </div>
      </div>
      <div className="text-2xl font-bold mb-0.5">{value}</div>
      <div className="text-sm text-muted-foreground">{title}</div>
    </motion.div>
  );
}

export default function AdminDashboard() {
  const { data: orders } = trpc.orders.adminList.useQuery({ limit: 5 });
  const { data: products } = trpc.products.list.useQuery({ limit: 100 });
  const { data: analytics } = trpc.analytics.pageViews.useQuery({ days: 30 });

  const totalRevenue = (orders ?? []).reduce((s: number, o: any) => s + Number(o.total ?? 0), 0);
  const totalOrders = orders?.length ?? 0;
  const totalProducts = products?.length ?? 0;

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString("en-IN")}`} change={12} icon={TrendingUp} color="bg-primary/10 text-primary" delay={0} />
          <StatCard title="Total Orders" value={totalOrders} change={8} icon={ShoppingCart} color="bg-green-100 text-green-600" delay={0.05} />
          <StatCard title="Products" value={totalProducts} change={3} icon={Package} color="bg-amber-100 text-amber-600" delay={0.1} />
          <StatCard title="Page Views" value={analytics?.reduce((s, v) => s + v.count, 0) ?? 0} change={15} icon={Eye} color="bg-purple-100 text-purple-600" delay={0.15} />
        </div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-2xl p-5">
          <h2 className="font-semibold mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: "Add Product", href: "/admin/products", icon: Package },
              { label: "New Affiliate Link", href: "/admin/affiliate", icon: Link2 },
              { label: "Create Coupon", href: "/admin/coupons", icon: Tag },
              { label: "New Page", href: "/admin/pages", icon: Tag },
            ].map(a => (
              <Button key={a.href} variant="outline" size="sm" className="btn-press" asChild>
                <Link href={a.href}><a.icon className="w-3.5 h-3.5 mr-1.5" />{a.label}</Link>
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Recent Orders */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Orders</h2>
            <Button variant="ghost" size="sm" className="btn-press text-xs" asChild>
              <Link href="/admin/orders">View All</Link>
            </Button>
          </div>
          {orders?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-muted-foreground font-medium">Order #</th>
                    <th className="text-left py-2 text-muted-foreground font-medium">Customer</th>
                    <th className="text-left py-2 text-muted-foreground font-medium">Total</th>
                    <th className="text-left py-2 text-muted-foreground font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order: any) => (
                    <tr key={order.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="py-2.5 font-mono text-xs">{order.orderNumber}</td>
                      <td className="py-2.5">{order.guestEmail ?? `User #${order.userId}`}</td>
                      <td className="py-2.5 font-semibold">₹{Number(order.total).toLocaleString("en-IN")}</td>
                      <td className="py-2.5">
                        <Badge variant={order.status === "delivered" ? "default" : order.status === "cancelled" ? "destructive" : "secondary"} className="text-xs capitalize">
                          {order.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm text-center py-8">No orders yet</p>
          )}
        </motion.div>
      </div>
    </AdminLayout>
  );
}
