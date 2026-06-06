import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, Eye, MousePointerClick, ShoppingCart, DollarSign, AlertTriangle, Tag, Package, BarChart3 } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

function StatCard({ icon: Icon, label, value, sub, color = "bg-primary/10 text-primary" }: { icon: any; label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
    </motion.div>
  );
}

export default function AdminAnalytics() {
  const [days, setDays] = useState(30);

  const { data: pageViews } = trpc.analytics.pageViews.useQuery({ days });
  const { data: revenue } = trpc.analytics.revenue.useQuery({ days });
  const { data: topProducts } = trpc.analytics.topProducts.useQuery({ limit: 8 });
  const { data: affiliateClicks } = trpc.analytics.affiliateClicks.useQuery({ days });
  const { data: funnel } = trpc.analytics.conversionFunnel.useQuery({ days });
  const { data: couponPerf } = trpc.analytics.couponPerformance.useQuery();
  const { data: brokenRedirects } = trpc.analytics.brokenRedirects.useQuery();

  const totalRevenue = (revenue as any[] ?? []).reduce((s: number, r: any) => s + Number(r.revenue ?? 0), 0);
  const totalOrders = (revenue as any[] ?? []).reduce((s: number, r: any) => s + Number(r.orders ?? 0), 0);
  const totalViews = (pageViews as any[] ?? []).reduce((s: number, r: any) => s + Number(r.count ?? 0), 0);
  const totalClicks = (affiliateClicks as any[] ?? []).reduce((s: number, r: any) => s + Number(r.count ?? 0), 0);

  const funnelSteps = funnel ? [
    { name: "Page Views", value: funnel.views, fill: "#7c3aed" },
    { name: "Cart Adds", value: funnel.cartAdds, fill: "#a855f7" },
    { name: "Checkouts", value: funnel.checkouts, fill: "#c084fc" },
    { name: "Orders", value: funnel.orders, fill: "#e879f9" },
  ] : [];

  return (
    <AdminLayout title="Analytics">
      <div className="space-y-6">
        {/* Period Selector */}
        <div className="flex justify-end">
          <Select value={String(days)} onValueChange={v => setDays(Number(v))}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Eye} label="Page Views" value={totalViews.toLocaleString()} sub={`Last ${days} days`} />
          <StatCard icon={MousePointerClick} label="Affiliate Clicks" value={totalClicks.toLocaleString()} sub={`Last ${days} days`} color="bg-purple-500/10 text-purple-500" />
          <StatCard icon={ShoppingCart} label="Orders" value={totalOrders.toLocaleString()} sub={`Last ${days} days`} color="bg-blue-500/10 text-blue-500" />
          <StatCard icon={DollarSign} label="Revenue" value={`₹${totalRevenue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`} sub={`Last ${days} days`} color="bg-green-500/10 text-green-500" />
        </div>

        {/* Revenue Trend */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Revenue Trend</h3>
          {(revenue as any[])?.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenue as any[]}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Line type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">No revenue data yet</div>}
        </motion.div>

        {/* Page Views + Affiliate Clicks */}
        <div className="grid lg:grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Eye className="w-4 h-4 text-primary" />Page Views</h3>
            {(pageViews as any[])?.length ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={pageViews as any[]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="count" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">No data yet</div>}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><MousePointerClick className="w-4 h-4 text-purple-500" />Affiliate Clicks by Slug</h3>
            {(affiliateClicks as any[])?.length ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={(affiliateClicks as any[]).slice(0, 8)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis type="category" dataKey="slug" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} width={80} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="count" fill="#a855f7" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">No clicks yet</div>}
          </motion.div>
        </div>

        {/* Conversion Funnel */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-primary" />Conversion Funnel</h3>
          {funnelSteps.length && funnelSteps[0].value > 0 ? (
            <div className="flex items-end gap-4 h-[160px]">
              {funnelSteps.map((step) => {
                const maxVal = funnelSteps[0].value;
                const pct = maxVal > 0 ? (step.value / maxVal) * 100 : 0;
                return (
                  <div key={step.name} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-xs font-semibold">{step.value.toLocaleString()}</span>
                    <div className="w-full rounded-t-xl transition-all" style={{ height: `${Math.max(pct, 5)}%`, backgroundColor: step.fill }} />
                    <span className="text-xs text-muted-foreground text-center leading-tight">{step.name}</span>
                  </div>
                );
              })}
            </div>
          ) : <div className="h-[160px] flex items-center justify-center text-muted-foreground text-sm">No funnel data yet</div>}
        </motion.div>

        {/* Top Products + Coupon Performance */}
        <div className="grid lg:grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Package className="w-4 h-4 text-blue-500" />Top Products</h3>
            {(topProducts as any[])?.length ? (
              <div className="space-y-2.5">
                {(topProducts as any[]).map((p: any, i: number) => (
                  <div key={p.id ?? i} className="flex items-center justify-between text-sm">
                    <span className="truncate max-w-[160px] text-muted-foreground">{p.name}</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-muted-foreground">{p.orders ?? 0} orders</span>
                      <span className="font-semibold text-green-500">₹{Number(p.revenue ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <div className="text-muted-foreground text-sm py-8 text-center">No product data yet</div>}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><Tag className="w-4 h-4 text-amber-500" />Coupon Performance</h3>
            {(couponPerf as any[])?.length ? (
              <div className="space-y-2.5">
                {(couponPerf as any[]).slice(0, 8).map((c: any, i: number) => (
                  <div key={c.code ?? i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-mono text-xs px-1.5">{c.code}</Badge>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-muted-foreground">{c.redemptions} uses</span>
                      <span className="font-semibold text-amber-500">₹{Number(c.totalDiscount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <div className="text-muted-foreground text-sm py-8 text-center">No coupon data yet</div>}
          </motion.div>
        </div>

        {/* Broken Redirects */}
        {(brokenRedirects as any[])?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="bg-card border border-destructive/40 rounded-2xl p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-4 h-4" />Broken Affiliate Redirects
              <Badge variant="destructive" className="ml-auto text-xs">{(brokenRedirects as any[]).length} broken</Badge>
            </h3>
            <div className="space-y-2">
              {(brokenRedirects as any[]).slice(0, 10).map((r: any, i: number) => (
                <div key={r.slug ?? i} className="flex items-center justify-between text-sm">
                  <span className="font-mono text-xs text-muted-foreground">/go/{r.slug}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-destructive font-medium text-xs">{r.clicks} clicks lost</span>
                    <span className="text-xs text-muted-foreground">{r.lastClick ? new Date(r.lastClick).toLocaleDateString("en-IN") : "—"}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </AdminLayout>
  );
}
