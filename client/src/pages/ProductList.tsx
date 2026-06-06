import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, Grid3X3, List, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

function ProductCard({ product, index, view }: { product: any; index: number; view: "grid" | "list" }) {
  const { setCartCount, cartCount } = useCart();
  const addToCart = trpc.cart.addItem.useMutation({
    onSuccess: () => { setCartCount(cartCount + 1); toast.success("Added to cart!"); },
  });
  const images = Array.isArray(product.images) ? product.images : [];
  const img = images[0] ?? "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop";
  const price = product.price ? `₹${Number(product.price).toLocaleString("en-IN")}` : null;
  const compareAt = product.compareAtPrice ? `₹${Number(product.compareAtPrice).toLocaleString("en-IN")}` : null;
  const discount = product.price && product.compareAtPrice ? Math.round((1 - Number(product.price) / Number(product.compareAtPrice)) * 100) : null;

  if (view === "list") {
    return (
      <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }}
        className="flex gap-4 bg-card border border-border rounded-2xl overflow-hidden card-hover p-4">
        <Link href={`/products/${product.slug}`} className="shrink-0">
          <img src={img} alt={product.title} className="w-24 h-24 object-cover rounded-xl" />
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-semibold hover:text-primary transition-colors line-clamp-1">{product.title}</h3>
          </Link>
          {product.brand && <p className="text-xs text-muted-foreground">{product.brand}</p>}
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{product.description}</p>
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-2">
              {price && <span className="font-bold">{price}</span>}
              {compareAt && <span className="text-xs text-muted-foreground line-through">{compareAt}</span>}
              {discount && <Badge className="bg-destructive text-destructive-foreground text-xs">-{discount}%</Badge>}
            </div>
            {product.mode === "direct" ? (
              <Button size="sm" className="btn-press" onClick={() => addToCart.mutate({ productId: product.id, quantity: 1, unitPrice: String(product.price ?? 0) })} disabled={addToCart.isPending}>
                <ShoppingBag className="w-3 h-3 mr-1" /> Add to Cart
              </Button>
            ) : (
              <Button size="sm" variant="outline" className="btn-press" asChild>
                <a href={product.affiliateUrl ?? "#"} target="_blank" rel="noopener noreferrer">Buy Now <ArrowRight className="w-3 h-3 ml-1" /></a>
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }}
      className="group bg-card border border-border rounded-2xl overflow-hidden card-hover">
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img src={img} alt={product.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
          {discount && <div className="absolute top-3 left-3"><Badge className="bg-destructive text-destructive-foreground text-xs font-bold">-{discount}%</Badge></div>}
        </div>
      </Link>
      <div className="p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-semibold text-sm leading-snug mb-1 line-clamp-2 hover:text-primary transition-colors">{product.title}</h3>
        </Link>
        {product.brand && <p className="text-xs text-muted-foreground mb-2">{product.brand}</p>}
        <div className="flex items-center justify-between mt-3">
          <div>
            {price && <span className="font-bold text-foreground">{price}</span>}
            {compareAt && <span className="text-xs text-muted-foreground line-through ml-2">{compareAt}</span>}
          </div>
          {product.mode === "direct" ? (
            <Button size="sm" className="btn-press h-8 text-xs" onClick={() => addToCart.mutate({ productId: product.id, quantity: 1, unitPrice: String(product.price ?? 0) })} disabled={addToCart.isPending}>
              <ShoppingBag className="w-3 h-3 mr-1" /> Add
            </Button>
          ) : (
            <Button size="sm" variant="outline" className="btn-press h-8 text-xs" asChild>
              <a href={product.affiliateUrl ?? "#"} target="_blank" rel="noopener noreferrer">Buy <ArrowRight className="w-3 h-3 ml-1" /></a>
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function ProductList() {
  const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [categoryId, setCategoryId] = useState<number | undefined>(params.get("categoryId") ? Number(params.get("categoryId")) : undefined);
  const [sortBy, setSortBy] = useState("default");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(0);
  const limit = 20;

  const { data: categories } = trpc.categories.list.useQuery({ activeOnly: true });
  const { data: products, isLoading } = trpc.products.list.useQuery({
    status: "active", search: search || undefined, categoryId,
    featured: params.get("featured") === "true" ? true : undefined,
    limit, offset: page * limit,
  });

  const trackView = trpc.analytics.trackPageView.useMutation();
  useEffect(() => { trackView.mutate({ path: "/products" }); }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-1">
            {categoryId ? categories?.find(c => c.id === categoryId)?.name ?? "Products" : "All Products"}
          </h1>
          <p className="text-muted-foreground">{products?.length ?? 0} products found</p>
        </div>
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-56 shrink-0">
            <div className="bg-card border border-border rounded-2xl p-4 sticky top-24">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><SlidersHorizontal className="w-4 h-4" /> Filters</h3>
              <div className="mb-4">
                <label className="text-xs text-muted-foreground mb-1 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} placeholder="Search..."
                    className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
              </div>
              {categories && categories.length > 0 && (
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">Category</label>
                  <div className="space-y-1">
                    <button onClick={() => { setCategoryId(undefined); setPage(0); }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!categoryId ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`}>
                      All Categories
                    </button>
                    {categories.map(cat => (
                      <button key={cat.id} onClick={() => { setCategoryId(cat.id); setPage(0); }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${categoryId === cat.id ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`}>
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4 gap-4">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40 h-9 text-sm"><SelectValue placeholder="Sort by" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                  <SelectItem value="newest">Newest First</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex items-center gap-1 ml-auto">
                <Button variant={view === "grid" ? "default" : "ghost"} size="icon" className="h-9 w-9 btn-press" onClick={() => setView("grid")}><Grid3X3 className="w-4 h-4" /></Button>
                <Button variant={view === "list" ? "default" : "ghost"} size="icon" className="h-9 w-9 btn-press" onClick={() => setView("list")}><List className="w-4 h-4" /></Button>
              </div>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden">
                    <div className="skeleton aspect-square" />
                    <div className="p-4 space-y-2"><div className="skeleton h-4 w-3/4" /><div className="skeleton h-4 w-1/2" /></div>
                  </div>
                ))}
              </div>
            ) : products?.length ? (
              <>
                <div className={view === "grid" ? "grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4" : "space-y-3"}>
                  {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} view={view} />)}
                </div>
                <div className="flex justify-center gap-2 mt-8">
                  {page > 0 && <Button variant="outline" onClick={() => setPage(p => p - 1)} className="btn-press">Previous</Button>}
                  {products.length === limit && <Button variant="outline" onClick={() => setPage(p => p + 1)} className="btn-press">Next</Button>}
                </div>
              </>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p className="font-medium">No products found</p>
                <p className="text-sm mt-1">Try adjusting your filters or search term</p>
                <Button className="mt-4" onClick={() => { setSearch(""); setCategoryId(undefined); }}>Clear Filters</Button>
              </div>
            )}
          </div>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
