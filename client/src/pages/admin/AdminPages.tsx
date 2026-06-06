import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit2, Trash2, Check, Globe, FileText, Layers } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import SectionBuilder from "@/components/SectionBuilder";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

const EMPTY = { title: "", slug: "", seoTitle: "", seoDescription: "", published: false };

export default function AdminPages() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [sectionPageId, setSectionPageId] = useState<number | null>(null);
  const [sectionPageName, setSectionPageName] = useState("");

  const { data: pages, refetch } = trpc.pages.list.useQuery({ limit: 50 });
  const create = trpc.pages.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Page created!"); } });
  const update = trpc.pages.update.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Page updated!"); } });
  const publish = trpc.pages.publish.useMutation({ onSuccess: () => { refetch(); toast.success("Page published!"); } });
  const del = trpc.pages.delete.useMutation({ onSuccess: () => { refetch(); toast.success("Page deleted"); } });

  const openEdit = (p: any) => { setEditing(p.id); setForm({ title: p.title, slug: p.slug, seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "", published: p.visibility === "public" }); setOpen(true); };
  const handleSave = () => {
    if (editing) update.mutate({ id: editing, title: form.title, slug: form.slug, seoTitle: form.seoTitle, seoDescription: form.seoDescription });
    else create.mutate({ title: form.title, slug: form.slug, seoTitle: form.seoTitle, seoDescription: form.seoDescription });
  };

  return (
    <AdminLayout title="Pages">
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button className="btn-press" onClick={() => { setEditing(null); setForm({ ...EMPTY }); setOpen(true); }}><Plus className="w-4 h-4 mr-2" />New Page</Button>
        </div>
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Title</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Slug</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(pages ?? []).map((p: any, i: number) => (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="font-medium">{p.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">/{p.slug}</td>
                    <td className="px-4 py-3"><Badge variant={p.status === "published" ? "default" : "secondary"} className="text-xs capitalize">{p.status}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 justify-end">
                        {p.status !== "published" && (
                          <Button variant="ghost" size="icon" className="h-7 w-7 btn-press text-green-600" title="Publish" onClick={() => publish.mutate({ id: p.id })}><Globe className="w-3.5 h-3.5" /></Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press" title="Manage sections" onClick={() => { setSectionPageId(p.id); setSectionPageName(p.title); }}><Layers className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press" onClick={() => openEdit(p)}><Edit2 className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press text-destructive hover:text-destructive" onClick={() => { if (confirm("Delete page?")) del.mutate({ id: p.id }); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {!pages?.length && <tr><td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">No pages yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Section Builder Panel */}
      {sectionPageId !== null && (
        <div className="mt-6 bg-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Section Builder — {sectionPageName}</h2>
            <Button variant="outline" size="sm" onClick={() => setSectionPageId(null)}>Close</Button>
          </div>
          <SectionBuilder pageId={sectionPageId} pageName={sectionPageName} />
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Page" : "New Page"}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: f.slug || e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") }))} placeholder="About Us" /></div>
            <div><Label>Slug *</Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="about-us" /></div>

            <div><Label>SEO Title</Label><Input value={form.seoTitle} onChange={e => setForm(f => ({ ...f, seoTitle: e.target.value }))} /></div>
            <div><Label>SEO Description</Label><Input value={form.seoDescription} onChange={e => setForm(f => ({ ...f, seoDescription: e.target.value }))} /></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="flex-1 btn-press" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="flex-1 btn-press" onClick={handleSave} disabled={!form.title || !form.slug}><Check className="w-4 h-4 mr-2" />{editing ? "Update" : "Create"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
