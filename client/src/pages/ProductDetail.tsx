import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { ShoppingBag, ArrowRight, ChevronLeft, Star, Shield, Truck, RotateCcw, Share2, Heart, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [selectedImg, setSelectedImg] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<number | undefined>();
  const { setCartCount, cartCount, sessionId } = useCart();

  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({ slug: slug ?? "" }, { enabled: !!slug });
  const { data: variants } = trpc.products.variants.useQuery({ productId: product?.id ?? 0 }, { enabled: !!product?.id });

  const addToCart = trpc.cart.addItem.useMutation({
    onSuccess: () => { setCartCount(cartCount + quantity); toast.success(`${quantity} item(s) added to cart!`); },
    onError: () => toast.error("Failed to add to cart"),
  });

  const trackView = trpc.analytics.trackPageView.useMutation();
  useEffect(() => { if (slug) trackView.mutate({ path: `/products/${slug}` }); }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <StorefrontNav />
        <div className="container py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="skeleton aspect-square rounded-2xl" />
            <div className="space-y-4">
              <div className="skeleton h-8 w-3/4" />
              <div className="skeleton h-6 w-1/4" />
              <div className="skeleton h-24 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <StorefrontNav />
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
          <Button asChild><Link href="/products">Back to Products</Link></Button>
        </div>
        <StorefrontFooter />
      </div>
    );
  }

  const images = Array.isArray(product.images) ? product.images : [];
  const displayImages = images.length > 0 ? images : ["https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop"];
  const price = product.price ? Number(product.price) : null;
  const compareAt = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discount = price && compareAt ? Math.round((1 - price / compareAt) * 100) : null;
  const tags = Array.isArray(product.tags) ? product.tags : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main className="container py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
          <span>/</span>
          <span className="text-foreground line-clamp-1">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Images */}
          <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted mb-3">
              <img src={displayImages[selectedImg]} alt={product.title} className="w-full h-full object-cover" />
              {discount && (
                <div className="absolute top-4 left-4">
                  <Badge className="bg-destructive text-destructive-foreground font-bold text-sm px-3 py-1">-{discount}% OFF</Badge>
                </div>
              )}
            </div>
            {displayImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {displayImages.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImg(i)}
                    className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${selectedImg === i ? "border-primary" : "border-transparent"}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Details */}
          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
            {product.brand && <p className="text-sm text-muted-foreground mb-1 uppercase tracking-wider">{product.brand}</p>}
            <h1 className="text-2xl lg:text-3xl font-bold mb-3">{product.title}</h1>

            {/* Rating Placeholder */}
            <div className="flex items-center gap-2 mb-4">
              <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-accent text-accent" />)}</div>
              <span className="text-sm text-muted-foreground">(4.8 · 124 reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-4">
              {price && <span className="text-3xl font-bold text-foreground">₹{price.toLocaleString("en-IN")}</span>}
              {compareAt && <span className="text-lg text-muted-foreground line-through">₹{compareAt.toLocaleString("en-IN")}</span>}
              {discount && <Badge className="bg-destructive/10 text-destructive border-destructive/20">Save {discount}%</Badge>}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-muted-foreground leading-relaxed mb-6">{product.description}</p>
            )}

            {/* Variants */}
            {variants && variants.length > 0 && (
              <div className="mb-6">
                <p className="text-sm font-medium mb-2">Select Variant</p>
                <div className="flex flex-wrap gap-2">
                  {variants.map(v => (
                    <button key={v.id} onClick={() => setSelectedVariant(v.id)}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${selectedVariant === v.id ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary"}`}>
                      {v.label}
                      {v.price && <span className="ml-1 text-xs text-muted-foreground">₹{Number(v.price).toLocaleString("en-IN")}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}

            {/* Add to Cart / Buy */}
            {product.mode === "direct" ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-border rounded-xl overflow-hidden">
                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-muted transition-colors btn-press"><Minus className="w-4 h-4" /></button>
                    <span className="px-4 py-2 font-medium min-w-[3rem] text-center">{quantity}</span>
                    <button onClick={() => setQuantity(q => q + 1)} className="px-3 py-2 hover:bg-muted transition-colors btn-press"><Plus className="w-4 h-4" /></button>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                  </span>
                </div>
                <div className="flex gap-3">
                  <Button className="flex-1 btn-press" size="lg"
                    disabled={product.stock === 0 || addToCart.isPending}
                    onClick={() => addToCart.mutate({ sessionId, productId: product.id, variantId: selectedVariant, quantity, unitPrice: String(product.price ?? 0) })}>
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    {addToCart.isPending ? "Adding..." : "Add to Cart"}
                  </Button>
                  <Button variant="outline" size="lg" className="btn-press" asChild>
                    <Link href="/cart">Buy Now</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <Button size="lg" className="w-full btn-press" asChild>
                <a href={product.affiliateUrl ?? "#"} target="_blank" rel="noopener noreferrer">
                  Buy on {product.brand ?? "Partner Site"} <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
            )}

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-border">
              {[
                { icon: Truck, label: "Free Shipping", sub: "Above ₹499" },
                { icon: Shield, label: "Secure", sub: "100% safe" },
                { icon: RotateCcw, label: "Easy Return", sub: "30 days" },
              ].map(b => (
                <div key={b.label} className="text-center">
                  <b.icon className="w-5 h-5 mx-auto mb-1 text-primary" />
                  <div className="text-xs font-medium">{b.label}</div>
                  <div className="text-xs text-muted-foreground">{b.sub}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
