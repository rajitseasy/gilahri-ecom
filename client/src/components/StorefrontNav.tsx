import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, Search, User, ChevronDown, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useCart } from "@/contexts/CartContext";
import { trpc } from "@/lib/trpc";
import { motion, AnimatePresence } from "framer-motion";

export default function StorefrontNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [location] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { cartCount } = useCart();

  const { data: navLinks } = trpc.nav.list.useQuery({ placement: "header" });
  const { data: settings } = trpc.settings.getAll.useQuery();

  const siteName = settings?.find(s => s.key === "site_name")?.value ?? "Gilahri";

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const isAdmin = user?.role === "admin";

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-primary text-primary-foreground text-center text-xs py-2 px-4 font-medium">
        <span className="animate-fade-in">🎉 Free shipping on orders above ₹499 · Use code <strong>WELCOME10</strong> for 10% off</span>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-background/95 backdrop-blur-xl shadow-md border-b border-border"
            : "bg-background border-b border-border"
        }`}
      >
        <div className="container">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-foreground hidden sm:block">
                {siteName}
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks?.map(link => (
                <Link
                  key={link.id}
                  href={link.href}
                  target={link.target ?? undefined}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    location === link.href
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {/* Default nav if no DB links */}
              {(!navLinks || navLinks.length === 0) && (
                <>
                  <Link href="/products" className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">Products</Link>
                  <Link href="/p/deals" className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">Deals</Link>
                  <Link href="/p/about" className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">About</Link>
                  <Link href="/p/contact" className="px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">Contact</Link>
                </>
              )}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Search */}
              <Button variant="ghost" size="icon" className="btn-press" onClick={() => setSearchOpen(true)}>
                <Search className="w-4 h-4" />
              </Button>

              {/* Cart */}
              <Link href="/cart">
                <Button variant="ghost" size="icon" className="relative btn-press">
                  <ShoppingCart className="w-4 h-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center animate-bounce-in">
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </Button>
              </Link>

              {/* User */}
              {isAuthenticated ? (
                <div className="relative group">
                  <Button variant="ghost" size="icon" className="btn-press">
                    <User className="w-4 h-4" />
                  </Button>
                  <div className="absolute right-0 top-full mt-1 w-48 bg-popover border border-border rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 origin-top-right scale-95 group-hover:scale-100 z-50">
                    <div className="p-2">
                      <div className="px-3 py-2 text-xs text-muted-foreground border-b border-border mb-1">{user?.name}</div>
                      <Link href="/account/orders" className="block px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors">My Orders</Link>
                      <Link href="/account/profile" className="block px-3 py-2 text-sm rounded-lg hover:bg-muted transition-colors">Profile</Link>
                      {isAdmin && <Link href="/admin" className="block px-3 py-2 text-sm rounded-lg hover:bg-primary/10 text-primary transition-colors font-medium">Admin Panel</Link>}
                    </div>
                  </div>
                </div>
              ) : (
                <Button size="sm" className="btn-press hidden sm:flex" asChild>
                  <a href={getLoginUrl()}>Sign In</a>
                </Button>
              )}

              {/* Mobile Menu Toggle */}
              <Button variant="ghost" size="icon" className="md:hidden btn-press" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              className="md:hidden overflow-hidden border-t border-border bg-background"
            >
              <div className="container py-4 flex flex-col gap-1">
                <Link href="/products" className="px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors">Products</Link>
                <Link href="/p/deals" className="px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors">Deals</Link>
                <Link href="/p/about" className="px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors">About</Link>
                <Link href="/p/contact" className="px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors">Contact</Link>
                {isAuthenticated ? (
                  <>
                    <Link href="/account/orders" className="px-3 py-3 rounded-lg text-sm font-medium hover:bg-muted transition-colors">My Orders</Link>
                    {isAdmin && <Link href="/admin" className="px-3 py-3 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors">Admin Panel</Link>}
                  </>
                ) : (
                  <a href={getLoginUrl()} className="px-3 py-3 rounded-lg text-sm font-medium bg-primary text-primary-foreground text-center mt-2">Sign In</a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-xl flex items-start justify-center pt-20 px-4"
            onClick={(e) => { if (e.target === e.currentTarget) setSearchOpen(false); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: -20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: -20 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="w-full max-w-2xl"
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search products, brands, categories..."
                  className="w-full pl-12 pr-12 py-4 text-lg bg-card border border-border rounded-2xl shadow-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSearchOpen(false);
                    if (e.key === "Enter") {
                      const q = (e.target as HTMLInputElement).value;
                      if (q) { window.location.href = `/products?search=${encodeURIComponent(q)}`; }
                    }
                  }}
                />
                <Button variant="ghost" size="icon" className="absolute right-2 top-1/2 -translate-y-1/2" onClick={() => setSearchOpen(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-center text-sm text-muted-foreground mt-3">Press Enter to search · Esc to close</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
