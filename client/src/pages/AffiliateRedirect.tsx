import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { ExternalLink, Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function AffiliateRedirect() {
  const { slug } = useParams<{ slug: string }>();
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const redirect = trpc.affiliate.redirect.useMutation({
    onSuccess: (data) => {
      if (data.found && data.redirect) {
        setRedirectUrl(data.redirect);
        window.location.href = data.redirect;
      } else {
        setError(true);
      }
    },
    onError: () => setError(true),
  });

  useEffect(() => {
    if (slug) redirect.mutate({ slug, referer: typeof document !== "undefined" ? document.referrer : undefined });
  }, [slug]);

  if (redirect.isPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Redirecting you to the best deal…</p>
        </div>
      </div>
    );
  }

  if (error || (!redirect.isPending && !redirectUrl)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <ExternalLink className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-xl font-bold mb-2">Link Not Found</h1>
          <p className="text-muted-foreground mb-4">This affiliate link is no longer active.</p>
          <a href="/" className="text-primary hover:underline">Go back home →</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Redirecting…</p>
      </div>
    </div>
  );
}
