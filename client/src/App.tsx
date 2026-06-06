import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import AdminGuard from "./components/AdminGuard";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CartProvider } from "./contexts/CartContext";
import PageLoader from "./components/PageLoader";

// ─── Storefront Pages ─────────────────────────────────────────────────────────
const Home        = lazy(() => import("./pages/Home"));
const ProductList = lazy(() => import("./pages/ProductList"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const CartPage    = lazy(() => import("./pages/CartPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const OrderConfirmation = lazy(() => import("./pages/OrderConfirmation"));
const DynamicPage = lazy(() => import("./pages/DynamicPage"));

// ─── Account Pages ────────────────────────────────────────────────────────────
const AccountOrders  = lazy(() => import("./pages/account/AccountOrders"));
const AccountProfile = lazy(() => import("./pages/account/AccountProfile"));

// ─── Admin Pages ──────────────────────────────────────────────────────────────
const AdminDashboard   = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProducts    = lazy(() => import("./pages/admin/AdminProducts"));
const AdminOrders      = lazy(() => import("./pages/admin/AdminOrders"));
const AdminPages       = lazy(() => import("./pages/admin/AdminPages"));
const AdminAffiliate   = lazy(() => import("./pages/admin/AdminAffiliate"));
const AdminCoupons     = lazy(() => import("./pages/admin/AdminCoupons"));
const AdminSettings    = lazy(() => import("./pages/admin/AdminSettings"));
const AdminAnalytics   = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminCategories  = lazy(() => import("./pages/admin/AdminCategories"));
const AdminMessages    = lazy(() => import("./pages/admin/AdminMessages"));
const AdminAuditLogs   = lazy(() => import("./pages/admin/AdminAuditLogs"));

// ─── Utility Pages ────────────────────────────────────────────────────────────
const NotFound = lazy(() => import("./pages/NotFound"));
const AffiliateRedirect = lazy(() => import("./pages/AffiliateRedirect"));

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        {/* Storefront */}
        <Route path="/" component={Home} />
        <Route path="/products" component={ProductList} />
        <Route path="/products/:slug" component={ProductDetail} />
        <Route path="/cart" component={CartPage} />
        <Route path="/checkout" component={CheckoutPage} />
        <Route path="/order-confirmation/:orderNumber" component={OrderConfirmation} />

        {/* Affiliate Redirect */}
        <Route path="/go/:slug" component={AffiliateRedirect} />

        {/* Account */}
        <Route path="/account/orders" component={AccountOrders} />
        <Route path="/account/profile" component={AccountProfile} />

        {/* Admin Panel — protected by AdminGuard (requires auth + admin role) */}
        <Route path="/admin">{() => <AdminGuard><AdminDashboard /></AdminGuard>}</Route>
        <Route path="/admin/products">{() => <AdminGuard><AdminProducts /></AdminGuard>}</Route>
        <Route path="/admin/orders">{() => <AdminGuard><AdminOrders /></AdminGuard>}</Route>
        <Route path="/admin/pages">{() => <AdminGuard><AdminPages /></AdminGuard>}</Route>
        <Route path="/admin/affiliate">{() => <AdminGuard><AdminAffiliate /></AdminGuard>}</Route>
        <Route path="/admin/coupons">{() => <AdminGuard><AdminCoupons /></AdminGuard>}</Route>
        <Route path="/admin/categories">{() => <AdminGuard><AdminCategories /></AdminGuard>}</Route>
        <Route path="/admin/analytics">{() => <AdminGuard><AdminAnalytics /></AdminGuard>}</Route>
        <Route path="/admin/messages">{() => <AdminGuard><AdminMessages /></AdminGuard>}</Route>
        <Route path="/admin/audit-logs">{() => <AdminGuard><AdminAuditLogs /></AdminGuard>}</Route>
        <Route path="/admin/settings">{() => <AdminGuard><AdminSettings /></AdminGuard>}</Route>

        {/* Dynamic CMS Pages */}
        <Route path="/p/:slug" component={DynamicPage} />

        {/* 404 */}
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <CartProvider>
          <TooltipProvider>
            <Toaster richColors position="top-right" />
            <Router />
          </TooltipProvider>
        </CartProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
