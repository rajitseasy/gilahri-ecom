import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Megaphone } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const { data: settings } = trpc.settings.getAll.useQuery();

  const settingsMap = (settings ?? []).reduce((acc: Record<string, string>, s: any) => {
    acc[s.key] = s.value;
    return acc;
  }, {} as Record<string, string>);

  const text = settingsMap["announcement_text"];
  const enabled = settingsMap["announcement_active"] === "true" || settingsMap["announcement_enabled"] === "true";
  const bgColor = settingsMap["announcement_bg"] ?? "#7c3aed";
  const textColor = settingsMap["announcement_text_color"] ?? "#ffffff";
  const link = settingsMap["announcement_link"];

  if (!enabled || !text || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        style={{ backgroundColor: bgColor, color: textColor }}
        className="relative z-50 overflow-hidden"
      >
        <div className="container flex items-center justify-center gap-2 py-2 text-sm font-medium">
          <Megaphone className="w-3.5 h-3.5 shrink-0" />
          {link ? (
            <a href={link} className="hover:underline transition-all">{text}</a>
          ) : (
            <span>{text}</span>
          )}
          <button
            onClick={() => setDismissed(true)}
            className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100 transition-opacity"
            aria-label="Dismiss announcement"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
