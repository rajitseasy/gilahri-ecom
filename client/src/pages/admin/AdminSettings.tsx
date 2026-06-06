import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, Settings, Globe, CreditCard, Shield, Bell, Palette } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export default function AdminSettings() {
  const { data: settings, refetch } = trpc.settings.getAll.useQuery();
  const setBulk = trpc.settings.setBulk.useMutation({ onSuccess: () => { refetch(); } });

  const [site, setSite] = useState({ siteName: "", tagline: "", logoUrl: "", faviconUrl: "", currency: "INR", currencySymbol: "₹", timezone: "Asia/Kolkata" });
  const [contact, setContact] = useState({ supportEmail: "", supportPhone: "", address: "" });
  const [social, setSocial] = useState({ instagram: "", facebook: "", twitter: "", youtube: "", whatsapp: "" });
  const [payment, setPayment] = useState({ razorpayEnabled: false, stripeEnabled: false, codEnabled: true });
  const [announcement, setAnnouncement] = useState({ text: "", enabled: false, link: "" });

  useEffect(() => {
    if (!settings) return;
    const get = (key: string, def = "") => (settings as any[]).find((s: any) => s.key === key)?.value ?? def;
    setSite({ siteName: get("siteName", "Gilahri Store"), tagline: get("tagline"), logoUrl: get("logoUrl"), faviconUrl: get("faviconUrl"), currency: get("currency", "INR"), currencySymbol: get("currencySymbol", "₹"), timezone: get("timezone", "Asia/Kolkata") });
    setContact({ supportEmail: get("supportEmail"), supportPhone: get("supportPhone"), address: get("address") });
    setSocial({ instagram: get("instagram"), facebook: get("facebook"), twitter: get("twitter"), youtube: get("youtube"), whatsapp: get("whatsapp") });
    setPayment({ razorpayEnabled: get("razorpayEnabled") === "true", stripeEnabled: get("stripeEnabled") === "true", codEnabled: get("codEnabled", "true") === "true" });
    setAnnouncement({ text: get("announcementText"), enabled: get("announcementEnabled") === "true", link: get("announcementLink") });
  }, [settings]);

  const saveGroup = async (group: Record<string, string | boolean>) => {
    await setBulk.mutateAsync(Object.entries(group).map(([key, value]) => ({ key, value: String(value) })));
    toast.success("Settings saved!");
  };

  return (
    <AdminLayout title="Settings">
      <Tabs defaultValue="site">
        <TabsList className="mb-6 flex-wrap h-auto gap-1">
          <TabsTrigger value="site" className="gap-2"><Globe className="w-3.5 h-3.5" />Site</TabsTrigger>
          <TabsTrigger value="contact" className="gap-2"><Bell className="w-3.5 h-3.5" />Contact</TabsTrigger>
          <TabsTrigger value="social" className="gap-2"><Palette className="w-3.5 h-3.5" />Social</TabsTrigger>
          <TabsTrigger value="payment" className="gap-2"><CreditCard className="w-3.5 h-3.5" />Payment</TabsTrigger>
          <TabsTrigger value="announcement" className="gap-2"><Bell className="w-3.5 h-3.5" />Announcement</TabsTrigger>
        </TabsList>

        <TabsContent value="site">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-2xl p-6 space-y-4 max-w-xl">
            <h3 className="font-semibold">Site Information</h3>
            <div><Label>Site Name</Label><Input value={site.siteName} onChange={e => setSite(s => ({ ...s, siteName: e.target.value }))} /></div>
            <div><Label>Tagline</Label><Input value={site.tagline} onChange={e => setSite(s => ({ ...s, tagline: e.target.value }))} placeholder="Your one-stop shop" /></div>
            <div><Label>Logo URL</Label><Input value={site.logoUrl} onChange={e => setSite(s => ({ ...s, logoUrl: e.target.value }))} placeholder="https://cdn.example.com/logo.png" /></div>
            <div><Label>Favicon URL</Label><Input value={site.faviconUrl} onChange={e => setSite(s => ({ ...s, faviconUrl: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Currency Code</Label><Input value={site.currency} onChange={e => setSite(s => ({ ...s, currency: e.target.value }))} placeholder="INR" /></div>
              <div><Label>Currency Symbol</Label><Input value={site.currencySymbol} onChange={e => setSite(s => ({ ...s, currencySymbol: e.target.value }))} placeholder="₹" /></div>
            </div>
            <Button className="btn-press" onClick={() => saveGroup(site)} disabled={setBulk.isPending}><Save className="w-4 h-4 mr-2" />Save Site Settings</Button>
          </motion.div>
        </TabsContent>

        <TabsContent value="contact">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-2xl p-6 space-y-4 max-w-xl">
            <h3 className="font-semibold">Contact Information</h3>
            <div><Label>Support Email</Label><Input type="email" value={contact.supportEmail} onChange={e => setContact(c => ({ ...c, supportEmail: e.target.value }))} placeholder="support@yourstore.com" /></div>
            <div><Label>Support Phone</Label><Input value={contact.supportPhone} onChange={e => setContact(c => ({ ...c, supportPhone: e.target.value }))} placeholder="+91 98765 43210" /></div>
            <div><Label>Address</Label><Input value={contact.address} onChange={e => setContact(c => ({ ...c, address: e.target.value }))} placeholder="123 Main St, City, State" /></div>
            <Button className="btn-press" onClick={() => saveGroup(contact)} disabled={setBulk.isPending}><Save className="w-4 h-4 mr-2" />Save Contact Settings</Button>
          </motion.div>
        </TabsContent>

        <TabsContent value="social">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-2xl p-6 space-y-4 max-w-xl">
            <h3 className="font-semibold">Social Media Links</h3>
            {(["instagram", "facebook", "twitter", "youtube", "whatsapp"] as const).map(platform => (
              <div key={platform}><Label className="capitalize">{platform}</Label><Input value={social[platform]} onChange={e => setSocial(s => ({ ...s, [platform]: e.target.value }))} placeholder={`https://${platform}.com/yourhandle`} /></div>
            ))}
            <Button className="btn-press" onClick={() => saveGroup(social)} disabled={setBulk.isPending}><Save className="w-4 h-4 mr-2" />Save Social Links</Button>
          </motion.div>
        </TabsContent>

        <TabsContent value="payment">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-2xl p-6 space-y-4 max-w-xl">
            <h3 className="font-semibold">Payment Methods</h3>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
              <div><div className="font-medium">Razorpay</div><div className="text-xs text-muted-foreground">Online payments via Razorpay</div></div>
              <Switch checked={payment.razorpayEnabled} onCheckedChange={v => setPayment(p => ({ ...p, razorpayEnabled: v }))} />
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
              <div><div className="font-medium">Stripe</div><div className="text-xs text-muted-foreground">International card payments</div></div>
              <Switch checked={payment.stripeEnabled} onCheckedChange={v => setPayment(p => ({ ...p, stripeEnabled: v }))} />
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
              <div><div className="font-medium">Cash on Delivery</div><div className="text-xs text-muted-foreground">Pay when your order arrives</div></div>
              <Switch checked={payment.codEnabled} onCheckedChange={v => setPayment(p => ({ ...p, codEnabled: v }))} />
            </div>
            <Button className="btn-press" onClick={() => saveGroup({ razorpayEnabled: payment.razorpayEnabled, stripeEnabled: payment.stripeEnabled, codEnabled: payment.codEnabled })} disabled={setBulk.isPending}><Save className="w-4 h-4 mr-2" />Save Payment Settings</Button>
          </motion.div>
        </TabsContent>

        <TabsContent value="announcement">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-card border border-border rounded-2xl p-6 space-y-4 max-w-xl">
            <h3 className="font-semibold">Announcement Bar</h3>
            <div className="flex items-center gap-3"><Switch checked={announcement.enabled} onCheckedChange={v => setAnnouncement(a => ({ ...a, enabled: v }))} /><Label>Enable Announcement Bar</Label></div>
            <div><Label>Message</Label><Input value={announcement.text} onChange={e => setAnnouncement(a => ({ ...a, text: e.target.value }))} placeholder="Free shipping on orders above ₹999!" /></div>
            <div><Label>Link (optional)</Label><Input value={announcement.link} onChange={e => setAnnouncement(a => ({ ...a, link: e.target.value }))} placeholder="/products" /></div>
            <Button className="btn-press" onClick={() => saveGroup({ announcementText: announcement.text, announcementEnabled: announcement.enabled, announcementLink: announcement.link })} disabled={setBulk.isPending}><Save className="w-4 h-4 mr-2" />Save Announcement</Button>
          </motion.div>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
}
