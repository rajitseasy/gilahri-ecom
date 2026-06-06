import { motion } from "framer-motion";
import { ClipboardList } from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";

const ACTION_COLORS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  create: "default", update: "outline", delete: "destructive", login: "secondary",
};

export default function AdminAuditLogs() {
  const { data: logs } = trpc.auditLogs.list.useQuery({ limit: 100 });

  return (
    <AdminLayout title="Audit Logs">
      <div className="space-y-2">
        {(logs ?? []).map((log: any, i: number) => (
          <motion.div key={log.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.01 }}
            className="bg-card border border-border rounded-xl p-3 flex items-start gap-3 text-sm">
            <Badge variant={ACTION_COLORS[log.action] ?? "secondary"} className="text-xs capitalize shrink-0 mt-0.5">{log.action}</Badge>
            <div className="flex-1 min-w-0">
              <span className="font-medium">{log.entityType}</span>
              {log.entityId && <span className="text-muted-foreground"> #{log.entityId}</span>}
              {log.description && <span className="text-muted-foreground"> — {log.description}</span>}
            </div>
            <div className="text-xs text-muted-foreground shrink-0">
              {new Date(log.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </div>
          </motion.div>
        ))}
        {!logs?.length && (
          <div className="text-center py-16">
            <ClipboardList className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
            <p className="text-muted-foreground">No audit logs yet</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
