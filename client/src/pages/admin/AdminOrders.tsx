import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Eye, ChevronDown } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "secondary", paid: "default", processing: "default", shipped: "outline",
  delivered: "default", cancelled: "destructive", refunded: "destructive",
};

const ORDER_STATUSES = ["pending", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"];

export default function AdminOrders() {
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const { data: orders, refetch } = trpc.orders.adminList.useQuery({ status: statusFilter || undefined, limit: 50 });
  const updateStatus = trpc.orders.updateStatus.useMutation({
    onSuccess: () => { refetch(); toast.success("Order status updated"); setSelectedOrder(null); },
  });

  return (
    <AdminLayout title="Orders">
      <div className="space-y-4">
        <div className="flex gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44"><SelectValue placeholder="All statuses" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Statuses</SelectItem>
              {ORDER_STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Order #</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Customer</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Total</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(orders ?? []).map((order: any, i: number) => (
                  <motion.tr key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{order.orderNumber}</td>
                    <td className="px-4 py-3">{order.guestEmail ?? `User #${order.userId}`}</td>
                    <td className="px-4 py-3 font-semibold">₹{Number(order.total).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_COLORS[order.status] ?? "secondary"} className="capitalize text-xs">{order.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground text-xs">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="icon" className="h-7 w-7 btn-press float-right" onClick={() => setSelectedOrder(order)}>
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
                {!orders?.length && (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No orders found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Order Detail Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Order {selectedOrder?.orderNumber}</DialogTitle></DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><div className="text-muted-foreground">Customer</div><div className="font-medium">{selectedOrder.guestEmail ?? `User #${selectedOrder.userId}`}</div></div>
                <div><div className="text-muted-foreground">Total</div><div className="font-bold">₹{Number(selectedOrder.total).toLocaleString("en-IN")}</div></div>
                <div><div className="text-muted-foreground">Subtotal</div><div>₹{Number(selectedOrder.subtotal).toLocaleString("en-IN")}</div></div>
                <div><div className="text-muted-foreground">Shipping</div><div>₹{Number(selectedOrder.shippingAmount ?? 0).toLocaleString("en-IN")}</div></div>
                {selectedOrder.couponCode && <div><div className="text-muted-foreground">Coupon</div><div className="font-mono">{selectedOrder.couponCode}</div></div>}
              </div>

              {selectedOrder.addressSnapshot && (
                <div className="bg-muted/50 rounded-xl p-3 text-sm">
                  <div className="font-medium mb-1">Delivery Address</div>
                  <div className="text-muted-foreground">{Object.values(selectedOrder.addressSnapshot as Record<string, string>).filter(Boolean).join(", ")}</div>
                </div>
              )}

              <div>
                <div className="text-sm font-medium mb-2">Update Status</div>
                <div className="flex flex-wrap gap-2">
                  {ORDER_STATUSES.map(s => (
                    <Button key={s} size="sm" variant={selectedOrder.status === s ? "default" : "outline"} className="btn-press capitalize text-xs h-7"
                      onClick={() => updateStatus.mutate({ id: selectedOrder.id, status: s as any })}
                      disabled={updateStatus.isPending}>{s}</Button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
