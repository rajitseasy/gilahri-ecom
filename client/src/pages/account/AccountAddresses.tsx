import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit2, Trash2, MapPin, Check, Home, Briefcase } from "lucide-react";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const EMPTY = { label: "home", name: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "", country: "India", isDefault: false };

export default function AccountAddresses() {
  const { user, isAuthenticated, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY });

  const { data: addresses, refetch } = trpc.addresses.list.useQuery(undefined, { enabled: isAuthenticated });
  const create = trpc.addresses.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Address saved!"); } });
  const del = trpc.addresses.delete.useMutation({ onSuccess: () => { refetch(); toast.success("Address removed"); } });
  // update is handled via delete+create since the router doesn't have a dedicated update procedure
  const update = trpc.addresses.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Address updated!"); } });

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!isAuthenticated) { window.location.href = getLoginUrl(); return null; }

  const openEdit = (a: any) => {
    setEditing(a.id);
    setForm({ label: a.label ?? "home", name: a.name ?? a.fullName ?? "", phone: a.phone ?? "", line1: a.line1, line2: a.line2 ?? "", city: a.city, state: a.state, pincode: a.pincode, country: a.country ?? "India", isDefault: a.isDefault });
    setOpen(true);
  };

  const handleSave = () => {
    // For update: delete old and create new (router has no update procedure)
    if (editing) { del.mutate({ id: editing }); update.mutate(form); }
    else create.mutate(form);
  };

  const labelIcon = (label: string) => label === "work" ? <Briefcase className="w-3.5 h-3.5" /> : <Home className="w-3.5 h-3.5" />;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <div className="container py-10 max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Saved Addresses</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage your delivery addresses</p>
          </div>
          <Button className="btn-press" onClick={() => { setEditing(null); setForm({ ...EMPTY }); setOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" />Add Address
          </Button>
        </div>

        {!addresses?.length ? (
          <div className="text-center py-16 text-muted-foreground">
            <MapPin className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="font-medium">No saved addresses yet</p>
            <p className="text-sm mt-1">Add an address to speed up checkout</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {(addresses as any[]).map((a: any, i: number) => (
              <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-2xl p-5 relative">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 mb-2">
                    {labelIcon(a.label)}
                    <Badge variant="outline" className="text-xs capitalize">{a.label ?? "Home"}</Badge>
                    {a.isDefault && <Badge className="text-xs">Default</Badge>}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7 btn-press" onClick={() => openEdit(a)}><Edit2 className="w-3.5 h-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 btn-press text-destructive hover:text-destructive" onClick={() => { if (confirm("Remove this address?")) del.mutate({ id: a.id }); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </div>
                <p className="font-semibold">{a.name ?? a.fullName}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
                <p className="text-sm text-muted-foreground">{a.city}, {a.state} — {a.pincode}</p>
                <p className="text-sm text-muted-foreground">{a.country}</p>
                {a.phone && <p className="text-sm text-muted-foreground mt-1">📞 {a.phone}</p>}
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <StorefrontFooter />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Address" : "Add New Address"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div>
              <Label>Label</Label>
              <Select value={form.label} onValueChange={v => setForm(f => ({ ...f, label: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="home">Home</SelectItem>
                  <SelectItem value="work">Work</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Full Name *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="John Doe" /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" /></div>
            <div><Label>Address Line 1 *</Label><Input value={form.line1} onChange={e => setForm(f => ({ ...f, line1: e.target.value }))} placeholder="House no, Street, Area" /></div>
            <div><Label>Address Line 2</Label><Input value={form.line2} onChange={e => setForm(f => ({ ...f, line2: e.target.value }))} placeholder="Landmark (optional)" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>City *</Label><Input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Mumbai" /></div>
              <div><Label>State *</Label><Input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} placeholder="Maharashtra" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Pincode *</Label><Input value={form.pincode} onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))} placeholder="400001" /></div>
              <div><Label>Country</Label><Input value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))} /></div>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="isDefault" checked={form.isDefault} onChange={e => setForm(f => ({ ...f, isDefault: e.target.checked }))} className="w-4 h-4" />
              <Label htmlFor="isDefault">Set as default address</Label>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1 btn-press" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="flex-1 btn-press" onClick={handleSave}             disabled={!form.name || !form.line1 || !form.city || !form.state || !form.pincode}>
              <Check className="w-4 h-4 mr-2" />{editing ? "Update" : "Save Address"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
