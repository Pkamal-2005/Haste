import { Command } from "cmdk";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Eye, Keyboard, Moon, Palette, Repeat, Timer, Type, Volume2, VolumeX } from "lucide-react";
import type { ThemeName } from "@/lib/types";
import { useSettings } from "@/stores/settings";

const THEMES: { id: ThemeName; label: string }[] = [
  { id: "midnight", label: "Midnight" },
  { id: "carbon", label: "Carbon" },
  { id: "ocean", label: "Ocean" },
  { id: "neon", label: "Neon" },
  { id: "forest", label: "Forest" },
  { id: "sunset", label: "Sunset" },
];

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAction: (action: string, payload?: unknown) => void;
}

export function CommandPalette({ open, onOpenChange, onAction }: Props) {
  const setTheme = useSettings((s) => s.setTheme);
  const soundEnabled = useSettings((s) => s.soundEnabled);
  const setSetting = useSettings((s) => s.set);
  const [q, setQ] = useState("");

  useEffect(() => { if (!open) setQ(""); }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-start justify-center bg-background/60 backdrop-blur-md pt-[15vh]"
          onClick={() => onOpenChange(false)}
        >
          <motion.div
            initial={{ scale: 0.96, y: 8, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.96, y: 8, opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong w-[min(560px,92vw)] overflow-hidden rounded-2xl shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <Command className="text-sm" label="Command palette">
              <div className="border-b border-border px-4">
                <Command.Input
                  value={q}
                  onValueChange={setQ}
                  autoFocus
                  placeholder="Type a command…"
                  className="w-full bg-transparent py-4 outline-none placeholder:text-muted-foreground"
                />
              </div>
              <Command.List className="max-h-[340px] overflow-y-auto p-2">
                <Command.Empty className="px-3 py-6 text-center text-xs text-muted-foreground">
                  No results.
                </Command.Empty>
                <Command.Group heading="Test" className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
                  <Item icon={Repeat} label="Restart test" hint="Tab" onSelect={() => { onAction("restart"); onOpenChange(false); }} />
                  <Item icon={Eye} label="Toggle focus mode" hint="F" onSelect={() => { onAction("focus"); onOpenChange(false); }} />
                  <Item icon={Moon} label="Toggle zen mode" hint="Esc" onSelect={() => { onAction("zen"); onOpenChange(false); }} />
                </Command.Group>
                <Command.Group heading="Mode" className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
                  <Item icon={Timer} label="Time · 30s" onSelect={() => { onAction("mode", { mode: "time", duration: 30 }); onOpenChange(false); }} />
                  <Item icon={Timer} label="Time · 60s" onSelect={() => { onAction("mode", { mode: "time", duration: 60 }); onOpenChange(false); }} />
                  <Item icon={Type} label="Words · 25" onSelect={() => { onAction("mode", { mode: "words", wordCount: 25 }); onOpenChange(false); }} />
                  <Item icon={Type} label="Words · 50" onSelect={() => { onAction("mode", { mode: "words", wordCount: 50 }); onOpenChange(false); }} />
                </Command.Group>
                <Command.Group heading="Theme" className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
                  {THEMES.map((t) => (
                    <Item key={t.id} icon={Palette} label={t.label} onSelect={() => { setTheme(t.id); onOpenChange(false); }} />
                  ))}
                </Command.Group>
                <Command.Group heading="Settings" className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
                  <Item
                    icon={soundEnabled ? Volume2 : VolumeX}
                    label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
                    onSelect={() => { setSetting("soundEnabled", !soundEnabled); onOpenChange(false); }}
                  />
                  <Item icon={Keyboard} label="Open settings" hint="," onSelect={() => { onAction("settings"); onOpenChange(false); }} />
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Item({
  icon: Icon, label, hint, onSelect,
}: { icon: React.ElementType; label: string; hint?: string; onSelect: () => void }) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-foreground data-[selected=true]:bg-accent"
    >
      <span className="flex items-center gap-2.5">
        <Icon className="size-3.5 text-muted-foreground" />
        {label}
      </span>
      {hint && <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{hint}</kbd>}
    </Command.Item>
  );
}
