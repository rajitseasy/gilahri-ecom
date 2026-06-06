import { useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Eye, Link2, MousePointerClick } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";

export default function AdminAnalytics() {
  const [days, setDays] = useState(30);
  const { data: pageViews } = trpc.analytics.pageViews.useQuery({ days });
  const { data: affiliateClicks } = trpc.analytics.affiliateClicks.useQuery({ days });

  const totalViews = (pageViews ?? []).reduce((s, v) => s + v.count, 0);
  const totalClicks = (affiliateClicks ?? []).reduce((s, v) => s + v.count, 0);

  return (
    <AdminLayout title="Analytics">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Overview</h2>
          <Select value={String(days)} onValueChange={v => setDays(Number(v))}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Page Views", value: totalViews, icon: Eye, color: "bg-blue-100 text-blue-600" },
            { label: "Affiliate Clicks", value: totalClicks, icon: MousePointerClick, color: "bg-purple-100 text-purple-600" },
            { label: "Avg Daily Views", value: Math.round(totalViews / days), icon: TrendingUp, color: "bg-green-100 text-green-600" },
            { label: "CTR", value: totalViews > 0 ? `${((totalClicks / totalViews) * 100).toFixed(1)}%` : "0%", icon: BarChart3, color: "bg-amber-100 text-amber-600" },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-2xl p-4">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${stat.color}`}><stat.icon className="w-4 h-4" /></div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Page Views Chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Eye className="w-4 h-4 text-primary" /> Page Views</h3>
          {pageViews?.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={pageViews}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-muted-foreground text-sm text-center py-8">No data yet</p>}
        </motion.div>

        {/* Affiliate Clicks */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><Link2 className="w-4 h-4 text-primary" /> Affiliate Clicks</h3>
          {affiliateClicks?.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={affiliateClicks}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: "12px" }} />
                <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="text-muted-foreground text-sm text-center py-8">No affiliate clicks yet</p>}
        </motion.div>
      </div>
    </AdminLayout>
  );
}
