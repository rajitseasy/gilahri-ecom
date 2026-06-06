import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit2, Trash2, Check, Tag } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const EMPTY = { code: "", description: "", discountType: "percentage" as "percentage" | "fixed" | "free_shipping", discountValue: "", minOrderAmount: "", maxDiscountAmount: "", usageLimitGlobal: "", usageLimitPerUser: "", active: true };

export default function AdminCoupons() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY });

  const { data: coupons, refetch } = trpc.coupons.list.useQuery({ limit: 50 });
  const create = trpc.coupons.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Coupon created!"); } });
  const update = trpc.coupons.update.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Coupon updated!"); } });
  const deactivate = trpc.coupons.update.useMutation({ onSuccess: () => { refetch(); toast.success("Coupon deactivated"); } });

  const openEdit = (c: any) => { setEditing(c.id); setForm({ code: c.code, description: c.description ?? "", discountType: c.discountType, discountValue: String(c.discountValue), minOrderAmount: c.minOrderAmount ? String(c.minOrderAmount) : "", maxDiscountAmount: c.maxDiscountAmount ? String(c.maxDiscountAmount) : "", usageLimitGlobal: c.usageLimitGlobal ? String(c.usageLimitGlobal) : "", usageLimitPerUser: c.usageLimitPerUser ? String(c.usageLimitPerUser) : "", active: c.active }); setOpen(true); };
  const handleSave = () => {
    const payload = { ...form, discountValue: form.discountValue, minOrderAmount: form.minOrderAmount || undefined, maxDiscountAmount: form.maxDiscountAmount || undefined, usageLimitGlobal: form.usageLimitGlobal ? Number(form.usageLimitGlobal) : undefined, usageLimitPerUser: form.usageLimitPerUser ? Number(form.usageLimitPerUser) : undefined };
    if (editing) update.mutate({ id: editing, ...payload } as any);
    else create.mutate(payload as any);
  };

  return (
    <AdminLayout title="Coupons">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button className="btn-press" onClick={() => { setEditing(null); setForm({ ...EMPTY }); setOpen(true); }}><Plus className="w-4 h-4 mr-2" />Create Coupon</Button>
        </div>
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Code</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Discount</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Min Order</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Used</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(coupons ?? []).map((c: any, i: number) => (
                  <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-primary">{c.code}</td>
                    <td className="px-4 py-3">
                      {c.discountType === "percentage" ? `${c.discountValue}%` : c.discountType === "fixed" ? `₹${c.discountValue}` : "Free Shipping"}
                    </td>
                    <td className="px-4 py-3">{c.minOrderAmount ? `₹${c.minOrderAmount}` : "—"}</td>
                    <td className="px-4 py-3">{c.usageCount ?? 0}{c.usageLimitGlobal ? ` / ${c.usageLimitGlobal}` : ""}</td>
                    <td className="px-4 py-3"><Badge variant={c.active ? "default" : "secondary"} className="text-xs">{c.active ? "Active" : "Inactive"}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press" onClick={() => openEdit(c)}><Edit2 className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press text-destructive hover:text-destructive" onClick={() => { if (confirm("Deactivate coupon?")) deactivate.mutate({ id: c.id, active: false }); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {!coupons?.length && <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No coupons yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Coupon" : "Create Coupon"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div><Label>Code *</Label><Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="SAVE20" /></div>
            <div><Label>Description</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="20% off on all orders" /></div>
            <div><Label>Discount Type</Label>
              <Select value={form.discountType} onValueChange={v => setForm(f => ({ ...f, discountType: v as any }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                  <SelectItem value="free_shipping">Free Shipping</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.discountType !== "free_shipping" && <div><Label>Discount Value *</Label><Input type="number" value={form.discountValue} onChange={e => setForm(f => ({ ...f, discountValue: e.target.value }))} placeholder={form.discountType === "percentage" ? "20" : "100"} /></div>}
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Min Order (₹)</Label><Input type="number" value={form.minOrderAmount} onChange={e => setForm(f => ({ ...f, minOrderAmount: e.target.value }))} placeholder="500" /></div>
              <div><Label>Max Discount (₹)</Label><Input type="number" value={form.maxDiscountAmount} onChange={e => setForm(f => ({ ...f, maxDiscountAmount: e.target.value }))} placeholder="200" /></div>
              <div><Label>Total Usage Limit</Label><Input type="number" value={form.usageLimitGlobal} onChange={e => setForm(f => ({ ...f, usageLimitGlobal: e.target.value }))} placeholder="100" /></div>
              <div><Label>Per User Limit</Label><Input type="number" value={form.usageLimitPerUser} onChange={e => setForm(f => ({ ...f, usageLimitPerUser: e.target.value }))} placeholder="1" /></div>
            </div>
            <div className="flex items-center gap-3"><Switch checked={form.active} onCheckedChange={v => setForm(f => ({ ...f, active: v }))} /><Label>Active</Label></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1 btn-press" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="flex-1 btn-press" onClick={handleSave} disabled={!form.code || create.isPending || update.isPending}><Check className="w-4 h-4 mr-2" />{editing ? "Update" : "Create"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
