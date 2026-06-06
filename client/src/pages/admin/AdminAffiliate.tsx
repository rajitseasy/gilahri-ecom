import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit2, Trash2, Link2, Check, X, ExternalLink } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const EMPTY = { slug: "", title: "", targetUrl: "", description: "", active: true, campaign: "", appendUtm: false };

export default function AdminAffiliate() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY });

  const { data: links, refetch } = trpc.affiliate.list.useQuery({ limit: 50 });
  const create = trpc.affiliate.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Link created!"); } });
  const update = trpc.affiliate.update.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Link updated!"); } });
  const del = trpc.affiliate.delete.useMutation({ onSuccess: () => { refetch(); toast.success("Link deleted"); } });

  const openEdit = (l: any) => { setEditing(l.id); setForm({ slug: l.slug, title: l.title, targetUrl: l.targetUrl, description: l.description ?? "", active: l.active, campaign: l.campaign ?? "", appendUtm: l.appendUtm ?? false }); setOpen(true); };
  const handleSave = () => { if (editing) update.mutate({ id: editing, ...form }); else create.mutate(form); };

  return (
    <AdminLayout title="Affiliate Links">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button className="btn-press" onClick={() => { setEditing(null); setForm({ ...EMPTY }); setOpen(true); }}><Plus className="w-4 h-4 mr-2" />New Link</Button>
        </div>
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Slug</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Target</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Clicks</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(links ?? []).map((l: any, i: number) => (
                  <motion.tr key={l.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-primary">/go/{l.slug}</td>
                    <td className="px-4 py-3 font-medium">{l.title}</td>
                    <td className="px-4 py-3 max-w-xs">
                      <a href={l.targetUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 truncate">
                        <span className="truncate">{l.targetUrl}</span><ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                    <td className="px-4 py-3">{l.clickCount ?? 0}</td>
                    <td className="px-4 py-3"><Badge variant={l.active ? "default" : "secondary"} className="text-xs">{l.active ? "Active" : "Inactive"}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 justify-end">
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press" onClick={() => openEdit(l)}><Edit2 className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press text-destructive hover:text-destructive" onClick={() => { if (confirm("Delete?")) del.mutate({ id: l.id }); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {!links?.length && <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No affiliate links yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Edit Link" : "New Affiliate Link"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div><Label>Slug * <span className="text-muted-foreground text-xs">(used in /go/slug)</span></Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="product-name" /></div>
            <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Product Name on Amazon" /></div>
            <div><Label>Target URL *</Label><Input value={form.targetUrl} onChange={e => setForm(f => ({ ...f, targetUrl: e.target.value }))} placeholder="https://amazon.in/..." /></div>
            <div><Label>Campaign Tag</Label><Input value={form.campaign} onChange={e => setForm(f => ({ ...f, campaign: e.target.value }))} placeholder="summer-sale" /></div>
            <div className="flex items-center gap-3"><Switch checked={form.appendUtm} onCheckedChange={v => setForm(f => ({ ...f, appendUtm: v }))} /><Label>Append UTM Parameters</Label></div>
            <div className="flex items-center gap-3"><Switch checked={form.active} onCheckedChange={v => setForm(f => ({ ...f, active: v }))} /><Label>Active</Label></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1 btn-press" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="flex-1 btn-press" onClick={handleSave} disabled={!form.slug || !form.title || !form.targetUrl}><Check className="w-4 h-4 mr-2" />{editing ? "Update" : "Create"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
