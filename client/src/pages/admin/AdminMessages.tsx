import { motion } from "framer-motion";
import { MessageSquare, CheckCheck } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  new: "destructive", read: "secondary", replied: "default", closed: "outline",
};

export default function AdminMessages() {
  const { data: messages, refetch } = trpc.contact.list.useQuery({ limit: 50 });
  const updateStatus = trpc.contact.updateStatus.useMutation({ onSuccess: () => { refetch(); toast.success("Status updated"); } });

  return (
    <AdminLayout title="Messages">
      <div className="space-y-3">
        {(messages ?? []).map((m: any, i: number) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">{m.name}</span>
                  <span className="text-xs text-muted-foreground">{m.email}</span>
                  <Badge variant={STATUS_COLORS[m.status] ?? "secondary"} className="text-xs capitalize">{m.status}</Badge>
                </div>
                {m.subject && <div className="text-sm font-medium mb-1">{m.subject}</div>}
                <p className="text-sm text-muted-foreground line-clamp-2">{m.message}</p>
                <div className="text-xs text-muted-foreground mt-2">
                  {new Date(m.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                {m.status === "new" && (
                  <Button size="sm" variant="outline" className="btn-press h-7 text-xs" onClick={() => updateStatus.mutate({ id: m.id, status: "read" })}>
                    Mark Read
                  </Button>
                )}
                {m.status !== "closed" && (
                  <Button size="sm" variant="ghost" className="btn-press h-7 text-xs" onClick={() => updateStatus.mutate({ id: m.id, status: "closed" })}>
                    <CheckCheck className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {!messages?.length && (
          <div className="text-center py-16">
            <MessageSquare className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
            <p className="text-muted-foreground">No messages yet</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
