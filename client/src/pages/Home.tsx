import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Star, ShoppingBag, Zap, Shield, Truck, RotateCcw, ChevronRight, Play, TrendingUp, Gift, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import VideoGrid from "@/components/VideoGrid";
import { trpc } from "@/lib/trpc";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

// ─── Animated Section Wrapper ─────────────────────────────────────────────────
function AnimatedSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, index }: { product: any; index: number }) {
  const { setCartCount, cartCount } = useCart();
  const addToCart = trpc.cart.addItem.useMutation({
    onSuccess: () => {
      setCartCount(cartCount + 1);
      toast.success("Added to cart!");
    },
    onError: () => toast.error("Failed to add to cart"),
  });

  const images = Array.isArray(product.images) ? product.images : [];
  const img = images[0] ?? "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop";
  const price = product.price ? `₹${Number(product.price).toLocaleString("en-IN")}` : null;
  const compareAt = product.compareAtPrice ? `₹${Number(product.compareAtPrice).toLocaleString("en-IN")}` : null;
  const discount = product.price && product.compareAtPrice
    ? Math.round((1 - Number(product.price) / Number(product.compareAtPrice)) * 100)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1], delay: index * 0.07 }}
      className="group bg-card border border-border rounded-2xl overflow-hidden card-hover"
    >
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={img}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {discount && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-destructive text-destructive-foreground text-xs font-bold">-{discount}%</Badge>
            </div>
          )}
          {product.isFeatured && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-accent text-accent-foreground text-xs font-bold">Featured</Badge>
            </div>
          )}
          {product.mode === "affiliate" && (
            <div className="absolute bottom-3 right-3">
              <Badge variant="outline" className="bg-background/80 backdrop-blur-sm text-xs">External</Badge>
            </div>
          )}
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
            <Button
              size="sm"
              className="btn-press h-8 text-xs"
              onClick={() => addToCart.mutate({ productId: product.id, quantity: 1, unitPrice: String(product.price ?? 0) })}
              disabled={addToCart.isPending}
            >
              <ShoppingBag className="w-3 h-3 mr-1" />
              Add
            </Button>
          ) : (
            <Button size="sm" variant="outline" className="btn-press h-8 text-xs" asChild>
              <a href={product.affiliateUrl ?? "#"} target="_blank" rel="noopener noreferrer">
                Buy <ArrowRight className="w-3 h-3 ml-1" />
              </a>
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Hero Section ─────────────────────────────────────────────────────────────
function HeroSection() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, -80]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0.6]);

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full opacity-10 bg-white"
            style={{
              width: `${100 + i * 80}px`,
              height: `${100 + i * 80}px`,
              left: `${10 + i * 15}%`,
              top: `${20 + (i % 3) * 20}%`,
            }}
            animate={{
              y: [0, -20, 0],
              x: [0, 10, 0],
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      <motion.div style={{ y, opacity }} className="container relative z-10 py-20">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          >
            <Badge className="mb-6 bg-white/20 text-white border-white/30 backdrop-blur-sm text-sm px-4 py-1.5">
              <Zap className="w-3 h-3 mr-1" />
              New Arrivals Every Week
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1], delay: 0.1 }}
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.1] mb-6"
          >
            Shop Smarter,{" "}
            <span className="font-display italic">Live Better</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.2 }}
            className="text-lg text-white/80 mb-8 max-w-xl leading-relaxed"
          >
            Discover curated products, exclusive deals, and affiliate picks — all in one place. Quality you can trust, prices you'll love.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.3 }}
            className="flex flex-wrap gap-3"
          >
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 btn-press font-semibold shadow-xl" asChild>
              <Link href="/products">
                Shop Now <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/40 text-white hover:bg-white/10 btn-press backdrop-blur-sm" asChild>
              <Link href="/p/deals">
                View Deals <Gift className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.4 }}
            className="flex flex-wrap gap-8 mt-12"
          >
            {[
              { value: "10K+", label: "Happy Customers" },
              { value: "500+", label: "Products" },
              { value: "4.9★", label: "Avg Rating" },
            ].map(stat => (
              <div key={stat.label} className="text-white">
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-white/60">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 80L1440 80L1440 40C1200 80 960 0 720 40C480 80 240 0 0 40L0 80Z" fill="var(--background)" />
        </svg>
      </div>
    </section>
  );
}

// ─── Features Bar ─────────────────────────────────────────────────────────────
function FeaturesBar() {
  const features = [
    { icon: Truck, title: "Free Shipping", desc: "On orders above ₹499" },
    { icon: Shield, title: "Secure Payment", desc: "100% protected" },
    { icon: RotateCcw, title: "Easy Returns", desc: "30-day return policy" },
    { icon: Zap, title: "Fast Delivery", desc: "2-5 business days" },
  ];

  return (
    <AnimatedSection>
      <div className="container py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border hover:border-primary/30 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="font-semibold text-sm">{f.title}</div>
                <div className="text-xs text-muted-foreground">{f.desc}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}

// ─── Category Chips ───────────────────────────────────────────────────────────
function CategoryChips() {
  const { data: categories } = trpc.categories.list.useQuery({ activeOnly: true });

  if (!categories?.length) return null;

  return (
    <AnimatedSection>
      <div className="container py-6">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          <Link href="/products">
            <div className="shrink-0 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium cursor-pointer btn-press">
              All
            </div>
          </Link>
          {categories.map(cat => (
            <Link key={cat.id} href={`/products?categoryId=${cat.id}`}>
              <div className="shrink-0 px-5 py-2.5 rounded-full bg-card border border-border text-sm font-medium cursor-pointer hover:border-primary hover:text-primary transition-colors btn-press">
                {cat.name}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AnimatedSection>
  );
}

// ─── Featured Products ────────────────────────────────────────────────────────
function FeaturedProducts() {
  const { data: products, isLoading } = trpc.products.list.useQuery({ featured: true, status: "active", limit: 8 });

  return (
    <section className="container py-12">
      <AnimatedSection>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <p className="text-muted-foreground mt-1">Hand-picked just for you</p>
          </div>
          <Button variant="outline" className="btn-press hidden sm:flex" asChild>
            <Link href="/products?featured=true">
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        </div>
      </AnimatedSection>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden">
              <div className="skeleton aspect-square" />
              <div className="p-4 space-y-2">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : products?.length ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      ) : (
        <div className="text-center py-16 text-muted-foreground">
          <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>Products coming soon. Check back later!</p>
          <Button className="mt-4" asChild>
            <Link href="/products">Browse All Products</Link>
          </Button>
        </div>
      )}
    </section>
  );
}

// ─── Promo Banner ─────────────────────────────────────────────────────────────
function PromoBanner() {
  return (
    <AnimatedSection>
      <div className="container py-8">
        <div className="relative overflow-hidden rounded-3xl hero-gradient p-8 md:p-12">
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white/5"
                style={{ width: `${200 + i * 100}px`, height: `${200 + i * 100}px`, right: `${-50 + i * 80}px`, top: `${-50 + i * 30}px` }}
              />
            ))}
          </div>
          <div className="relative z-10 max-w-lg">
            <Badge className="bg-accent text-accent-foreground mb-4">Limited Time Offer</Badge>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Get 20% Off Your First Order</h2>
            <p className="text-white/80 mb-6">Use code <strong className="text-accent">WELCOME20</strong> at checkout. Valid for new customers only.</p>
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 btn-press font-semibold" asChild>
              <Link href="/products">Shop Now <ArrowRight className="w-4 h-4 ml-2" /></Link>
            </Button>
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}

// ─── Trending Section ─────────────────────────────────────────────────────────
function TrendingProducts() {
  const { data: products, isLoading } = trpc.products.list.useQuery({ status: "active", limit: 4 });

  if (isLoading || !products?.length) return null;

  return (
    <section className="container py-12">
      <AnimatedSection>
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-destructive" />
          </div>
          <div>
            <h2 className="text-3xl font-bold">Trending Now</h2>
            <p className="text-muted-foreground text-sm">What everyone's buying</p>
          </div>
        </div>
      </AnimatedSection>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>
    </section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
function Testimonials() {
  const reviews = [
    { name: "Priya S.", rating: 5, text: "Amazing quality products! The delivery was super fast and packaging was excellent. Will definitely order again.", avatar: "P" },
    { name: "Rahul M.", rating: 5, text: "Best online shopping experience. The affiliate links saved me so much money on electronics. Highly recommended!", avatar: "R" },
    { name: "Anita K.", rating: 4, text: "Great variety of products. Customer support was very helpful when I had a query about my order.", avatar: "A" },
    { name: "Vikram T.", rating: 5, text: "The deals section is incredible. Found products at prices I couldn't believe. 100% genuine products too.", avatar: "V" },
  ];

  return (
    <AnimatedSection>
      <section className="bg-muted/50 py-16">
        <div className="container">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-2">What Our Customers Say</h2>
            <p className="text-muted-foreground">Real reviews from real customers</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {reviews.map((r, i) => (
              <motion.div
                key={r.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                className="bg-card border border-border rounded-2xl p-5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                    {r.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{r.name}</div>
                    <div className="flex gap-0.5">
                      {[...Array(r.rating)].map((_, j) => (
                        <Star key={j} className="w-3 h-3 fill-accent text-accent" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">"{r.text}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </AnimatedSection>
  );
}

// ─── Newsletter ───────────────────────────────────────────────────────────────
function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <AnimatedSection>
      <div className="container py-12">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-2">Stay in the Loop</h2>
          <p className="text-muted-foreground mb-6">Get exclusive deals, new arrivals, and special offers delivered to your inbox.</p>
          {submitted ? (
            <div className="text-primary font-semibold animate-bounce-in">🎉 You're subscribed! Check your inbox for a welcome gift.</div>
          ) : (
            <form className="flex gap-2 max-w-md mx-auto" onSubmit={(e) => { e.preventDefault(); if (email) setSubmitted(true); }}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-card focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              />
              <Button type="submit" className="btn-press shrink-0">Subscribe</Button>
            </form>
          )}
        </div>
      </div>
    </AnimatedSection>
  );
}

// ─── Main Home Page ───────────────────────────────────────────────────────────
export default function Home() {
  // Track page view
  const trackView = trpc.analytics.trackPageView.useMutation();
  useEffect(() => {
    trackView.mutate({ path: "/", device: /Mobile/i.test(navigator.userAgent) ? "mobile" : "desktop" });
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main>
        <HeroSection />
        <FeaturesBar />
        <CategoryChips />
        <FeaturedProducts />
        <PromoBanner />
        <TrendingProducts />
        <Testimonials />
        <VideoGrid />
        <Newsletter />
      </main>
      <StorefrontFooter />
    </div>
  );
}
