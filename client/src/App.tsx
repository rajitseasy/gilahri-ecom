import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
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

        {/* Admin Panel */}
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/products" component={AdminProducts} />
        <Route path="/admin/orders" component={AdminOrders} />
        <Route path="/admin/pages" component={AdminPages} />
        <Route path="/admin/affiliate" component={AdminAffiliate} />
        <Route path="/admin/coupons" component={AdminCoupons} />
        <Route path="/admin/categories" component={AdminCategories} />
        <Route path="/admin/analytics" component={AdminAnalytics} />
        <Route path="/admin/messages" component={AdminMessages} />
        <Route path="/admin/audit-logs" component={AdminAuditLogs} />
        <Route path="/admin/settings" component={AdminSettings} />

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
