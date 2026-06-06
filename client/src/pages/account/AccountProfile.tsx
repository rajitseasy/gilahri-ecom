import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";

export default function AccountProfile() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <StorefrontNav />
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">My Profile</h1>
          <p className="text-muted-foreground mb-6">Please sign in to view your profile.</p>
          <Button asChild><a href={getLoginUrl()}>Sign In</a></Button>
        </div>
        <StorefrontFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main className="container py-10 max-w-xl">
        <h1 className="text-2xl font-bold mb-6">My Profile</h1>
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div>
            <div className="text-sm text-muted-foreground">Name</div>
            <div className="font-medium">{user?.name ?? "—"}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Email</div>
            <div className="font-medium">{user?.email ?? "—"}</div>
          </div>
          <div>
            <div className="text-sm text-muted-foreground">Role</div>
            <div className="font-medium capitalize">{user?.role ?? "user"}</div>
          </div>
          <Button variant="destructive" className="btn-press" onClick={() => logout()}>Sign Out</Button>
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
