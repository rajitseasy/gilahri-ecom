import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import StorefrontNav from "@/components/StorefrontNav";
import StorefrontFooter from "@/components/StorefrontFooter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";

export default function DynamicPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: page, isLoading } = trpc.pages.getBySlug.useQuery({ slug: slug ?? "" }, { enabled: !!slug });
  const trackView = trpc.analytics.trackPageView.useMutation();

  useEffect(() => {
    if (slug) trackView.mutate({ path: `/p/${slug}` });
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <StorefrontNav />
        <div className="container py-16 max-w-3xl">
          <div className="skeleton h-10 w-1/2 mb-4" />
          <div className="space-y-3">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-4 w-full" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!page || (page.visibility !== "public" && page.visibility !== "hidden")) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <StorefrontNav />
        <div className="container py-20 text-center">
          <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
          <p className="text-muted-foreground mb-6">The page you're looking for doesn't exist or is not published.</p>
          <Button asChild><Link href="/">Go Home</Link></Button>
        </div>
        <StorefrontFooter />
      </div>
    );
  }

  const sections: any[] = [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <StorefrontNav />
      <main>
        {/* Hero */}
        <div className="bg-muted/50 py-12">
          <div className="container max-w-3xl">
            <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-4xl font-bold mb-2">{page.title}</motion.h1>
            {(page as any).seoDescription && <p className="text-muted-foreground">{(page as any).seoDescription}</p>}
          </div>
        </div>

        {/* Content */}
        <div className="container max-w-3xl py-10">
          {(page as any).bodyHtml && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="prose prose-neutral max-w-none" dangerouslySetInnerHTML={{ __html: (page as any).bodyHtml }} />
          )}

          {/* Sections */}
          {sections.map((section: any, i: number) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
              className="mt-8">
              {section.type === "text" && (
                <div className="prose prose-neutral max-w-none" dangerouslySetInnerHTML={{ __html: section.content ?? "" }} />
              )}
              {section.type === "image" && section.imageUrl && (
                <img src={section.imageUrl} alt={section.alt ?? ""} className="rounded-2xl w-full object-cover" />
              )}
              {section.type === "faq" && section.items && (
                <div className="space-y-3">
                  <h2 className="text-2xl font-bold">{section.title ?? "FAQ"}</h2>
                  {section.items.map((item: any, j: number) => (
                    <details key={j} className="bg-card border border-border rounded-xl p-4 group">
                      <summary className="font-medium cursor-pointer list-none flex items-center justify-between">
                        {item.question}
                        <span className="text-muted-foreground group-open:rotate-180 transition-transform">▾</span>
                      </summary>
                      <p className="mt-3 text-muted-foreground text-sm leading-relaxed">{item.answer}</p>
                    </details>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
