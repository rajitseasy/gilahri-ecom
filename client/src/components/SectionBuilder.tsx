/**
 * SectionBuilder — Admin CMS Section Manager
 *
 * Allows admins to:
 * - Add new sections to a page (hero_banner, product_grid, video_grid, affiliate_cards, faq, testimonials, contact_form, policy_block, announcement_bar, custom_html)
 * - Reorder sections via up/down controls
 * - Edit section title and JSON config
 * - Toggle section active/inactive
 * - Remove sections
 *
 * All changes are persisted via tRPC sections procedures.
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Plus, Trash2, ChevronUp, ChevronDown, Edit2, Eye, EyeOff,
  GripVertical, Layout, Type, ShoppingBag, Link2, HelpCircle,
  Star, Video, Zap, Image, MessageSquare, FileText, Megaphone, Code
} from "lucide-react";

const SECTION_TYPES = [
  { value: "hero_banner",     label: "Hero Banner",      icon: Layout,       description: "Full-width hero with headline and CTA" },
  { value: "product_grid",    label: "Product Grid",     icon: ShoppingBag,  description: "Display a grid of products" },
  { value: "video_grid",      label: "Video Grid",       icon: Video,        description: "YouTube video embeds" },
  { value: "affiliate_cards", label: "Affiliate Cards",  icon: Link2,        description: "Showcase affiliate product links" },
  { value: "faq",             label: "FAQ Accordion",    icon: HelpCircle,   description: "Collapsible FAQ section" },
  { value: "testimonials",    label: "Testimonials",     icon: Star,         description: "Customer reviews carousel" },
  { value: "contact_form",    label: "Contact Form",     icon: MessageSquare,description: "Embedded contact/support form" },
  { value: "policy_block",    label: "Policy Block",     icon: FileText,     description: "Terms, privacy, shipping policy text" },
  { value: "announcement_bar",label: "Announcement Bar", icon: Megaphone,    description: "Top-of-page announcement strip" },
  { value: "custom_html",     label: "Custom HTML",      icon: Code,         description: "Raw HTML/embed block" },
] as const;

type SectionTypeValue = typeof SECTION_TYPES[number]["value"];

interface Section {
  id: number;
  pageId: number;
  type: SectionTypeValue;
  title: string | null;
  config: Record<string, unknown> | null;
  displayOrder: number;
  active: boolean;
  audience: "all" | "logged_in" | "logged_out" | "admin";
  createdAt: Date;
  updatedAt: Date;
}

interface SectionBuilderProps {
  pageId: number;
  pageName: string;
}

function SectionTypeIcon({ type }: { type: string }) {
  const found = SECTION_TYPES.find(s => s.value === type);
  const Icon = found?.icon ?? Layout;
  return <Icon className="w-4 h-4" />;
}

export default function SectionBuilder({ pageId, pageName }: SectionBuilderProps) {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editSection, setEditSection] = useState<Section | null>(null);
  const [newSectionType, setNewSectionType] = useState<SectionTypeValue>("hero_banner");
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [editForm, setEditForm] = useState({ title: "", config: "{}", audience: "all" as Section["audience"] });

  const utils = trpc.useUtils();

  const { data: rawSections = [], isLoading } = trpc.sections.list.useQuery({ pageId });
  // Cast to our local Section type (schema matches)
  const sections = rawSections as unknown as Section[];

  const createSection = trpc.sections.create.useMutation({
    onSuccess: () => {
      utils.sections.list.invalidate({ pageId });
      setAddDialogOpen(false);
      setNewSectionTitle("");
      toast.success("Section added");
    },
    onError: (e) => toast.error(e.message),
  });

  const updateSection = trpc.sections.update.useMutation({
    onSuccess: () => {
      utils.sections.list.invalidate({ pageId });
      setEditSection(null);
      toast.success("Section updated");
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteSection = trpc.sections.delete.useMutation({
    onSuccess: () => {
      utils.sections.list.invalidate({ pageId });
      toast.success("Section removed");
    },
    onError: (e) => toast.error(e.message),
  });

  const reorderSection = trpc.sections.reorder.useMutation({
    onSuccess: () => utils.sections.list.invalidate({ pageId }),
    onError: (e) => toast.error(e.message),
  });

  const sorted = [...sections].sort((a, b) => a.displayOrder - b.displayOrder);

  function handleMoveUp(section: Section, idx: number) {
    if (idx === 0) return;
    const prev = sorted[idx - 1];
    reorderSection.mutate([
      { id: section.id, displayOrder: prev.displayOrder },
      { id: prev.id, displayOrder: section.displayOrder },
    ]);
  }

  function handleMoveDown(section: Section, idx: number) {
    if (idx === sorted.length - 1) return;
    const next = sorted[idx + 1];
    reorderSection.mutate([
      { id: section.id, displayOrder: next.displayOrder },
      { id: next.id, displayOrder: section.displayOrder },
    ]);
  }

  function handleToggleActive(section: Section) {
    updateSection.mutate({ id: section.id, active: !section.active });
  }

  function handleDelete(section: Section) {
    if (!confirm(`Remove section "${section.title ?? section.type}"?`)) return;
    deleteSection.mutate({ id: section.id });
  }

  function openEdit(section: Section) {
    setEditSection(section);
    setEditForm({
      title: section.title ?? "",
      config: section.config ? JSON.stringify(section.config, null, 2) : "{}",
      audience: section.audience,
    });
  }

  function handleSaveEdit() {
    if (!editSection) return;
    let parsedConfig: Record<string, unknown> = {};
    try {
      parsedConfig = JSON.parse(editForm.config || "{}");
    } catch {
      toast.error("Config must be valid JSON");
      return;
    }
    updateSection.mutate({
      id: editSection.id,
      title: editForm.title || undefined,
      config: parsedConfig,
      audience: editForm.audience,
    });
  }

  function handleAddSection() {
    const label = SECTION_TYPES.find(s => s.value === newSectionType)?.label ?? newSectionType;
    createSection.mutate({
      pageId,
      type: newSectionType,
      title: newSectionTitle || label,
      displayOrder: sorted.length,
      active: true,
    });
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-4">
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        Loading sections...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Page Sections
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {sorted.length} section{sorted.length !== 1 ? "s" : ""} on &ldquo;{pageName}&rdquo;
          </p>
        </div>
        <Button size="sm" onClick={() => setAddDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-1" />
          Add Section
        </Button>
      </div>

      {/* Section List */}
      {sorted.length === 0 ? (
        <div className="border-2 border-dashed rounded-xl p-8 text-center text-muted-foreground">
          <Layout className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">No sections yet. Add your first section to build the page.</p>
        </div>
      ) : (
        <AnimatePresence initial={false}>
          <div className="space-y-2">
            {sorted.map((section, idx) => (
              <motion.div
                key={section.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`flex items-center gap-3 p-3 rounded-xl border bg-card ${!section.active ? "opacity-50" : ""}`}
              >
                {/* Drag Handle (visual) */}
                <GripVertical className="w-4 h-4 text-muted-foreground flex-shrink-0" />

                {/* Section Type Icon */}
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 text-primary">
                  <SectionTypeIcon type={section.type} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm truncate">
                      {section.title ?? section.type}
                    </span>
                    <Badge variant="outline" className="text-xs capitalize flex-shrink-0">
                      {section.type.replace(/_/g, " ")}
                    </Badge>
                    {!section.active && (
                      <Badge variant="secondary" className="text-xs flex-shrink-0">Hidden</Badge>
                    )}
                    {section.audience !== "all" && (
                      <Badge variant="secondary" className="text-xs flex-shrink-0 capitalize">
                        {section.audience.replace(/_/g, " ")}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Order: {section.displayOrder}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    size="icon" variant="ghost" className="h-7 w-7"
                    disabled={idx === 0}
                    onClick={() => handleMoveUp(section, idx)}
                    title="Move up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon" variant="ghost" className="h-7 w-7"
                    disabled={idx === sorted.length - 1}
                    onClick={() => handleMoveDown(section, idx)}
                    title="Move down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon" variant="ghost" className="h-7 w-7"
                    onClick={() => handleToggleActive(section)}
                    title={section.active ? "Hide section" : "Show section"}
                  >
                    {section.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </Button>
                  <Button
                    size="icon" variant="ghost" className="h-7 w-7"
                    onClick={() => openEdit(section)}
                    title="Edit section"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => handleDelete(section)}
                    title="Remove section"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Add Section Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Section</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-sm mb-2 block">Section Type</Label>
              <div className="grid grid-cols-2 gap-2">
                {SECTION_TYPES.map(type => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.value}
                      onClick={() => setNewSectionType(type.value)}
                      className={`flex items-start gap-3 p-3 rounded-lg border text-left transition-all ${
                        newSectionType === type.value
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:border-primary/50 hover:bg-muted/50"
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        newSectionType === type.value ? "bg-primary text-primary-foreground" : "bg-muted"
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-medium text-sm">{type.label}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{type.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">Section Title (optional)</Label>
              <Input
                value={newSectionTitle}
                onChange={e => setNewSectionTitle(e.target.value)}
                placeholder={SECTION_TYPES.find(s => s.value === newSectionType)?.label}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddSection} disabled={createSection.isPending}>
              {createSection.isPending ? "Adding..." : "Add Section"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Section Dialog */}
      <Dialog open={!!editSection} onOpenChange={(open) => !open && setEditSection(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Edit Section — <span className="capitalize">{editSection?.type.replace(/_/g, " ")}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label className="text-sm">Title</Label>
              <Input
                value={editForm.title}
                onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Section title"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm">Audience</Label>
              <Select
                value={editForm.audience}
                onValueChange={(v) => setEditForm(f => ({ ...f, audience: v as Section["audience"] }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All visitors</SelectItem>
                  <SelectItem value="logged_in">Logged-in users only</SelectItem>
                  <SelectItem value="logged_out">Logged-out visitors only</SelectItem>
                  <SelectItem value="admin">Admin only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-sm">Config (JSON)</Label>
              <Textarea
                value={editForm.config}
                onChange={e => setEditForm(f => ({ ...f, config: e.target.value }))}
                placeholder='{"key": "value"}'
                rows={6}
                className="font-mono text-xs"
              />
              <p className="text-xs text-muted-foreground">
                Advanced configuration for this section type. Examples: product IDs, video IDs, CTA text, background color.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={editSection?.active ?? true}
                onCheckedChange={(checked) => {
                  if (editSection) setEditSection({ ...editSection, active: checked });
                }}
              />
              <Label className="text-sm">Active (visible on page)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditSection(null)}>Cancel</Button>
            <Button onClick={handleSaveEdit} disabled={updateSection.isPending}>
              {updateSection.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
