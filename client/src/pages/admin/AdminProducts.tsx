import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Edit2, Trash2, Package, Star, X, Check } from "lucide-react";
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

const EMPTY_FORM = {
  title: "", slug: "", description: "", mode: "direct" as "direct" | "affiliate",
  price: "", compareAtPrice: "", sku: "", stock: 0,
  images: [] as string[], featured: false, active: true, categoryId: undefined as number | undefined,
  seoTitle: "", seoDescription: "", affiliateUrl: "",
};

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [imageInput, setImageInput] = useState("");

  const { data: products, refetch } = trpc.products.list.useQuery({ search: search || undefined, limit: 50 });
  const { data: categories } = trpc.categories.list.useQuery({ activeOnly: false });
  const createProduct = trpc.products.create.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Product created!"); } });
  const updateProduct = trpc.products.update.useMutation({ onSuccess: () => { refetch(); setOpen(false); toast.success("Product updated!"); } });
  const deleteProduct = trpc.products.delete.useMutation({ onSuccess: () => { refetch(); toast.success("Product deleted"); } });

  const openCreate = () => { setEditing(null); setForm({ ...EMPTY_FORM }); setOpen(true); };
  const openEdit = (p: any) => {
    setEditing(p.id);
    setForm({ title: p.title, slug: p.slug, description: p.description ?? "", mode: p.mode, price: String(p.price), compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "", sku: p.sku ?? "", stock: p.stock ?? 0, images: (p.images as string[]) ?? [], featured: p.featured ?? false, active: p.active ?? true, categoryId: p.categoryId ?? undefined, seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "", affiliateUrl: p.affiliateUrl ?? "" });
    setOpen(true);
  };

  const handleSave = () => {
    if (editing) updateProduct.mutate({ id: editing, ...form } as any);
    else createProduct.mutate(form as any);
  };

  const addImage = () => {
    if (imageInput.trim()) { setForm(f => ({ ...f, images: [...f.images, imageInput.trim()] })); setImageInput(""); }
  };

  return (
    <AdminLayout title="Products">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…" className="pl-9" />
          </div>
          <Button className="btn-press shrink-0" onClick={openCreate}><Plus className="w-4 h-4 mr-2" />Add Product</Button>
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Product</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Price</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Stock</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Mode</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(products ?? []).map((p: any, i: number) => (
                  <motion.tr key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden shrink-0">
                          {(p.images as string[])?.[0] ? <img src={(p.images as string[])[0]} alt={p.title} className="w-full h-full object-cover" /> : <Package className="w-5 h-5 m-2.5 text-muted-foreground" />}
                        </div>
                        <div>
                          <div className="font-medium line-clamp-1">{p.title}</div>
                          <div className="text-xs text-muted-foreground">{p.sku ?? "No SKU"}</div>
                        </div>
                        {p.featured && <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">₹{Number(p.price).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">{p.stock ?? "∞"}</td>
                    <td className="px-4 py-3"><Badge variant="outline" className="capitalize text-xs">{p.mode}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={p.active ? "default" : "secondary"} className="text-xs">{p.active ? "Active" : "Draft"}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press" onClick={() => openEdit(p)}><Edit2 className="w-3.5 h-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 btn-press text-destructive hover:text-destructive" onClick={() => { if (confirm("Delete product?")) deleteProduct.mutate({ id: p.id }); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {!products?.length && (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No products yet. Add your first product!</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            <div className="sm:col-span-2"><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: f.slug || e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") }))} placeholder="Product name" /></div>
            <div><Label>Slug *</Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="product-slug" /></div>
            <div><Label>Mode</Label>
              <Select value={form.mode} onValueChange={v => setForm(f => ({ ...f, mode: v as "direct" | "affiliate" }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="direct">Direct Sale</SelectItem><SelectItem value="affiliate">Affiliate</SelectItem></SelectContent>
              </Select>
            </div>
            <div><Label>Price (₹) *</Label><Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="999" /></div>
            <div><Label>Compare At Price (₹)</Label><Input type="number" value={form.compareAtPrice} onChange={e => setForm(f => ({ ...f, compareAtPrice: e.target.value }))} placeholder="1499" /></div>
            <div><Label>SKU</Label><Input value={form.sku} onChange={e => setForm(f => ({ ...f, sku: e.target.value }))} placeholder="SKU-001" /></div>
            <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: Number(e.target.value) }))} placeholder="100" /></div>
            <div><Label>Category</Label>
              <Select value={form.categoryId ? String(form.categoryId) : ""} onValueChange={v => setForm(f => ({ ...f, categoryId: v ? Number(v) : undefined }))}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{(categories ?? []).map((c: any) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {form.mode === "affiliate" && (
              <div className="sm:col-span-2"><Label>Affiliate URL</Label><Input value={form.affiliateUrl} onChange={e => setForm(f => ({ ...f, affiliateUrl: e.target.value }))} placeholder="https://amazon.in/..." /></div>
            )}
            <div className="sm:col-span-2"><Label>Description</Label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Product description..." />
            </div>
            <div className="sm:col-span-2"><Label>Images (CDN URLs)</Label>
              <div className="flex gap-2 mb-2">
                <Input value={imageInput} onChange={e => setImageInput(e.target.value)} placeholder="https://cdn.example.com/image.jpg" onKeyDown={e => e.key === "Enter" && addImage()} />
                <Button type="button" variant="outline" size="sm" className="btn-press shrink-0" onClick={addImage}><Plus className="w-3.5 h-3.5" /></Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.images.map((img, i) => (
                  <div key={i} className="relative group">
                    <img src={img} alt="" className="w-16 h-16 object-cover rounded-lg border border-border" />
                    <button onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-destructive text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            </div>
            <div><Label>SEO Title</Label><Input value={form.seoTitle} onChange={e => setForm(f => ({ ...f, seoTitle: e.target.value }))} /></div>
            <div><Label>SEO Description</Label><Input value={form.seoDescription} onChange={e => setForm(f => ({ ...f, seoDescription: e.target.value }))} /></div>
            <div className="flex items-center gap-3"><Switch checked={form.featured} onCheckedChange={v => setForm(f => ({ ...f, featured: v }))} id="featured" /><Label htmlFor="featured">Featured</Label></div>
            <div className="flex items-center gap-3"><Switch checked={form.active} onCheckedChange={v => setForm(f => ({ ...f, active: v }))} id="active" /><Label htmlFor="active">Active</Label></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" className="btn-press flex-1" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="btn-press flex-1" onClick={handleSave} disabled={!form.title || !form.price || createProduct.isPending || updateProduct.isPending}>
              <Check className="w-4 h-4 mr-2" />{editing ? "Update" : "Create"} Product
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
