import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Package, ShoppingCart, FileText, Link2, Tag, BarChart3,
  Settings, ChevronLeft, ChevronRight, Menu, X, Users, MessageSquare, ScrollText,
  Zap, LogOut, FolderOpen, Bell
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation as useWouterLocation } from "wouter";

const NAV_ITEMS = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard", exact: true },
  { href: "/admin/products", icon: Package, label: "Products" },
  { href: "/admin/orders", icon: ShoppingCart, label: "Orders" },
  { href: "/admin/categories", icon: FolderOpen, label: "Categories" },
  { href: "/admin/pages", icon: FileText, label: "Pages" },
  { href: "/admin/affiliate", icon: Link2, label: "Affiliate Links" },
  { href: "/admin/coupons", icon: Tag, label: "Coupons" },
  { href: "/admin/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/admin/messages", icon: MessageSquare, label: "Messages" },
  { href: "/admin/audit-logs", icon: ScrollText, label: "Audit Logs" },
  { href: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminLayout({ children, title }: { children: ReactNode; title: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: settings } = trpc.settings.getAll.useQuery();
  const siteName = settings?.find(s => s.key === "site_name")?.value ?? "Gilahri";

  const isActive = (href: string, exact?: boolean) =>
    exact ? location === href : location.startsWith(href);

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={`flex flex-col h-full ${mobile ? "w-72" : collapsed ? "w-16" : "w-60"} transition-all duration-300`}>
      {/* Logo */}
      <div className={`flex items-center gap-2 px-4 py-4 border-b border-border ${collapsed && !mobile ? "justify-center" : ""}`}>
        <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {(!collapsed || mobile) && (
          <div>
            <div className="font-bold text-sm">{siteName}</div>
            <div className="text-xs text-muted-foreground">Admin Panel</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {NAV_ITEMS.map(item => {
          const active = isActive(item.href, item.exact);
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-all duration-150 cursor-pointer ${
                active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              } ${collapsed && !mobile ? "justify-center" : ""}`}>
                <item.icon className="w-4 h-4 shrink-0" />
                {(!collapsed || mobile) && <span className="text-sm font-medium">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className={`p-3 border-t border-border`}>
        {(!collapsed || mobile) && (
          <div className="flex items-center gap-2 px-2 py-2 mb-2">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
              {user?.name?.charAt(0) ?? "A"}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium truncate">{user?.name}</div>
              <div className="text-xs text-muted-foreground">Admin</div>
            </div>
          </div>
        )}
        <div className={`flex gap-1 ${collapsed && !mobile ? "flex-col items-center" : ""}`}>
          <Button variant="ghost" size="icon" className="h-8 w-8 btn-press" asChild>
            <Link href="/"><Zap className="w-3.5 h-3.5" /></Link>
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 btn-press text-destructive hover:text-destructive" onClick={() => { logout(); toast.success("Logged out"); }}>
            <LogOut className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex flex-col border-r border-border bg-card transition-all duration-300 ${collapsed ? "w-16" : "w-60"} shrink-0`}>
        <Sidebar />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute left-0 top-1/2 -translate-y-1/2 translate-x-full w-5 h-10 bg-card border border-border rounded-r-lg flex items-center justify-center hover:bg-muted transition-colors z-10"
          style={{ left: collapsed ? "3.5rem" : "14.5rem" }}
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
              transition={{ ease: [0.23, 1, 0.32, 1], duration: 0.3 }}
              className="fixed left-0 top-0 bottom-0 z-50 bg-card border-r border-border md:hidden overflow-y-auto">
              <Sidebar mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="h-14 border-b border-border bg-card/80 backdrop-blur-sm flex items-center px-4 gap-3 shrink-0">
          <Button variant="ghost" size="icon" className="md:hidden btn-press h-8 w-8" onClick={() => setMobileOpen(true)}>
            <Menu className="w-4 h-4" />
          </Button>
          <h1 className="font-semibold text-sm flex-1">{title}</h1>
          <Button variant="ghost" size="icon" className="h-8 w-8 btn-press" asChild>
            <Link href="/"><Zap className="w-4 h-4" /></Link>
          </Button>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
