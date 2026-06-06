import React from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldAlert, LogIn } from "lucide-react";

/**
 * AdminGuard — wraps every admin page.
 * - Shows a loading spinner while auth state is resolving.
 * - Redirects unauthenticated users to the Manus OAuth login.
 * - Shows a "Forbidden" screen for authenticated non-admin users.
 */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6 p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <LogIn className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold mb-2">Sign In Required</h1>
          <p className="text-muted-foreground max-w-sm">
            You need to sign in to access the admin panel.
          </p>
        </div>
        <Button
          size="lg"
          className="btn-press"
          onClick={() => { window.location.href = getLoginUrl(window.location.pathname); }}
        >
          Sign In with Manus
        </Button>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-6 p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center">
          <ShieldAlert className="w-8 h-8 text-destructive" />
        </div>
        <div>
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground max-w-sm">
            Your account (<strong>{user.email ?? user.name}</strong>) does not have admin privileges.
            Contact the site owner to request access.
          </p>
        </div>
        <Button variant="outline" onClick={() => { window.location.href = "/"; }}>
          Back to Store
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
