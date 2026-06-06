import { Link } from "wouter";
import { Zap, Instagram, Twitter, Facebook, Youtube, Mail, Phone, MapPin } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function StorefrontFooter() {
  const { data: settings } = trpc.settings.getAll.useQuery();
  const { data: footerLinks } = trpc.nav.list.useQuery({ placement: "footer" });

  const siteName = settings?.find(s => s.key === "site_name")?.value ?? "Gilahri";
  const tagline = settings?.find(s => s.key === "site_tagline")?.value ?? "Your trusted shopping companion";
  const email = settings?.find(s => s.key === "contact_email")?.value ?? "hello@gilahri.com";
  const phone = settings?.find(s => s.key === "contact_phone")?.value ?? "";
  const address = settings?.find(s => s.key === "contact_address")?.value ?? "";

  return (
    <footer className="bg-foreground text-background mt-16">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl">{siteName}</span>
            </Link>
            <p className="text-sm opacity-70 mb-4 leading-relaxed">{tagline}</p>
            <div className="flex gap-3">
              {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-60">Shop</h4>
            <ul className="space-y-2">
              {[
                { label: "All Products", href: "/products" },
                { label: "New Arrivals", href: "/products?status=featured" },
                { label: "Best Sellers", href: "/products?featured=true" },
                { label: "Deals & Offers", href: "/p/deals" },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm opacity-70 hover:opacity-100 transition-opacity">{link.label}</Link>
                </li>
              ))}
              {footerLinks?.map(link => (
                <li key={link.id}>
                  <Link href={link.href} className="text-sm opacity-70 hover:opacity-100 transition-opacity">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-60">Support</h4>
            <ul className="space-y-2">
              {[
                { label: "Contact Us", href: "/p/contact" },
                { label: "FAQ", href: "/p/faq" },
                { label: "Shipping Policy", href: "/p/shipping-policy" },
                { label: "Return Policy", href: "/p/return-policy" },
                { label: "Privacy Policy", href: "/p/privacy-policy" },
                { label: "Terms of Service", href: "/p/terms" },
              ].map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm opacity-70 hover:opacity-100 transition-opacity">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider opacity-60">Contact</h4>
            <ul className="space-y-3">
              {email && (
                <li className="flex items-start gap-2 text-sm opacity-70">
                  <Mail className="w-4 h-4 mt-0.5 shrink-0" />
                  <a href={`mailto:${email}`} className="hover:opacity-100 transition-opacity">{email}</a>
                </li>
              )}
              {phone && (
                <li className="flex items-start gap-2 text-sm opacity-70">
                  <Phone className="w-4 h-4 mt-0.5 shrink-0" />
                  <a href={`tel:${phone}`} className="hover:opacity-100 transition-opacity">{phone}</a>
                </li>
              )}
              {address && (
                <li className="flex items-start gap-2 text-sm opacity-70">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs opacity-50">© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/800px-Mastercard-logo.svg.png" alt="Mastercard" className="h-5 opacity-60" />
            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/800px-Visa_Inc._logo.svg.png" alt="Visa" className="h-4 opacity-60" />
            <span className="text-xs opacity-50">UPI · COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
