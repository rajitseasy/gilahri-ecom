import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit2, Check, FolderOpen } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const EMPTY = { slug: "", name: "", description: "", imageUrl: "", active: true };

export default function AdminCategories() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY });

  const { data: categories, refetch } = trpc.categories.list.useQuery({ activeOnly: false });
  const create = trpc.categories.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Category created!"); } });
  const update = trpc.categories.update.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Category updated!"); } });

  const openEdit = (c: any) => { setEditing(c.id); setForm({ slug: c.slug, name: c.name, description: c.description ?? "", imageUrl: c.imageUrl ?? "", active: c.active ?? true }); setOpen(true); };
  const handleSave = () => {
    if (editing) update.mutate({ id: editing, ...form });
    else create.mutate(form);
  };

  return (
    <AdminLayout title="Categories">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button className="btn-press" onClick={() => { setEditing(null); setForm({ ...EMPTY }); setOpen(true); }}><Plus className="w-4 h-4 mr-2" />Add Category</Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(categories ?? []).map((c: any, i: number) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-muted overflow-hidden shrink-0">
                {c.imageUrl ? <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" /> : <FolderOpen className="w-6 h-6 m-3 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-muted-foreground">/{c.slug}</div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={c.active ? "default" : "secondary"} className="text-xs">{c.active ? "Active" : "Hidden"}</Badge>
                <Button variant="ghost" size="icon" className="h-7 w-7 btn-press" onClick={() => openEdit(c)}><Edit2 className="w-3.5 h-3.5" /></Button>
              </div>
            </motion.div>
          ))}
          {!categories?.length && <div className="col-span-3 text-center py-12 text-muted-foreground">No categories yet</div>}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? "Edit Category" : "Add Category"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div><Label>Name *</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: f.slug || e.target.value.toLowerCase().replace(/\s+/g, "-") }))} placeholder="Electronics" /></div>
            <div><Label>Slug *</Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="electronics" /></div>
            <div><Label>Description</Label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
            <div><Label>Image URL</Label><Input value={form.imageUrl} onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))} placeholder="https://cdn.example.com/cat.jpg" /></div>
            <div className="flex items-center gap-3"><Switch checked={form.active} onCheckedChange={v => setForm(f => ({ ...f, active: v }))} /><Label>Active / Visible</Label></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1 btn-press" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="flex-1 btn-press" onClick={handleSave} disabled={!form.name || !form.slug}><Check className="w-4 h-4 mr-2" />{editing ? "Update" : "Create"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
