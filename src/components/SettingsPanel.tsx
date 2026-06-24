import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useSettings } from "@/stores/settings";
import type { CaretStyle, FontFamily, ThemeName } from "@/lib/types";
import { useAnalytics } from "@/stores/analytics";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useState, useEffect } from "react";

const THEMES: ThemeName[] = ["midnight", "carbon", "ocean", "neon", "forest", "sunset"];
const FONTS: FontFamily[] = ["mono", "sans", "serif"];
const CARETS: CaretStyle[] = ["line", "block", "underline"];

export function SettingsPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const s = useSettings();
  const { clear } = useAnalytics();
  const [draft, setDraft] = useState(s);
  const [hasChanges, setHasChanges] = useState(false);

  // Load current settings into draft when panel opens
  useEffect(() => {
    if (open) {
      setDraft(s);
      setHasChanges(false);
    }
  }, [open, s]);

  const handleChange = <K extends keyof typeof draft>(key: K, value: typeof draft[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      const changed = (Object.keys(next) as (keyof typeof next)[]).some((k) => {
        if (k === "setTheme" || k === "set" || k === "reset") return false;
        return next[k] !== s[k];
      });
      setHasChanges(changed);
      return next;
    });
  };

  const handleSave = () => {
    // Apply all draft changes at once
    Object.keys(draft).forEach((k) => {
      const key = k as keyof typeof draft;
      if (key === "setTheme" || key === "set" || key === "reset") return;
      const draftVal = draft[key];
      const currentVal = s[key];
      if (draftVal !== currentVal) {
        if (key === "theme") {
          s.setTheme(draftVal as ThemeName);
        } else {
          s.set(key, draftVal);
        }
      }
    });
    setHasChanges(false);
    toast.success("Settings saved!");
    // Close the sheet after saving
    onOpenChange(false);
  };

  const handleSheetOpenChange = (newOpen: boolean) => {
    onOpenChange(newOpen);
  };

  

  const handleClear = () => {
    clear();
    toast.success("History cleared");
  };

  return (
    <>
      <Sheet open={open} onOpenChange={handleSheetOpenChange}>
        <SheetContent className="w-[400px] sm:w-[460px] glass-strong border-l border-border p-0 flex flex-col">
          <div className="flex h-full flex-col">
            <SheetHeader className="border-b border-border p-6">
              <SheetTitle className="text-base font-medium tracking-tight">Settings</SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-6 space-y-7">
              <Section title="Theme">
                <div className="grid grid-cols-3 gap-2">
                  {THEMES.map((t) => (
                    <button
                      key={t}
                      onClick={() => handleChange("theme", t)}
                      data-theme={t}
                      className={`group relative h-14 overflow-hidden rounded-lg border transition hover:cursor-pointer hover:scale-105 ${
                        draft.theme === t ? "border-primary shadow-glow" : "border-border hover:border-foreground/30"
                      }`}
                      style={{ background: "var(--background)" }}
                    >
                      <div className="absolute inset-0 flex items-end justify-between p-2">
                        <span className="text-[10px] uppercase tracking-wider text-foreground">{t}</span>
                        <span className="size-3 rounded-full" style={{ background: "var(--primary)" }} />
                      </div>
                    </button>
                  ))}
                </div>
              </Section>

              <Section title="Font">
                <div className="flex gap-1.5">
                  {FONTS.map((f) => (
                    <button
                      key={f}
                      onClick={() => handleChange("fontFamily", f)}
                      className={`flex-1 rounded-md border px-3 py-2 text-xs capitalize transition hover:cursor-pointer hover:scale-105 ${
                        draft.fontFamily === f ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <Slider label="Size" min={16} max={56} value={draft.fontSize} onChange={(v) => handleChange("fontSize", v)} suffix="px" />
                <Slider label="Letter spacing" min={-5} max={20} value={draft.letterSpacing} onChange={(v) => handleChange("letterSpacing", v)} suffix="" />
                <Slider label="Line height" min={10} max={24} value={draft.lineHeight} onChange={(v) => handleChange("lineHeight", v)} suffix="" />
              </Section>

              <Section title="Caret">
                <div className="flex gap-1.5">
                  {CARETS.map((c) => (
                    <button
                      key={c}
                      onClick={() => handleChange("caretStyle", c)}
                      className={`flex-1 rounded-md border px-3 py-2 text-xs capitalize transition hover:cursor-pointer hover:scale-105 ${
                        draft.caretStyle === c ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs text-muted-foreground">Color</label>
                  <input
                    type="color"
                    value={draft.caretColor || "#a78bfa"}
                    onChange={(e) => handleChange("caretColor", e.target.value)}
                    className="h-8 w-12 cursor-pointer rounded border border-border bg-transparent"
                  />
                  <button onClick={() => handleChange("caretColor", "")} className="text-xs text-muted-foreground hover:text-foreground hover:cursor-pointer transition">
                    Use theme
                  </button>
                </div>
              </Section>

              <Section title="Behavior">
                <Toggle label="Sound effects" value={draft.soundEnabled} onChange={(v) => handleChange("soundEnabled", v)} />
                <Toggle label="Smooth caret" value={draft.smoothCaret} onChange={(v) => handleChange("smoothCaret", v)} />
              </Section>

              <Section title="Data">
                <div className="flex flex-wrap gap-2">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm">Clear history</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Clear history?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently remove all your test results and achievements. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleClear}>Clear</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">All data stays in your browser.</p>
              </Section>
            </div>

            {/* Save/Discard buttons */}
            <div className="border-t border-border bg-glass-strong p-4 flex gap-2">
              <Button
                onClick={() => {
                  setDraft(s);
                  setHasChanges(false);
                }}
                variant="outline"
                className={`flex-1 transition-all ${
                  !hasChanges ? "cursor-not-allowed opacity-50" : "hover:cursor-pointer hover:scale-105"
                }`}
                disabled={!hasChanges}
              >
                Discard
              </Button>
              <Button
                onClick={handleSave}
                className={`flex-1 bg-primary hover:bg-primary/90 transition-all ${
                  !hasChanges ? "cursor-not-allowed opacity-50" : "hover:cursor-pointer hover:scale-105"
                }`}
                disabled={!hasChanges}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{title}</div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Slider({
  label, min, max, value, onChange, suffix = "",
}: { label: string; min: number; max: number; value: number; onChange: (v: number) => void; suffix?: string }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="font-mono text-xs tabular-nums">{value}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full accent-[var(--color-primary)]"
      />
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="flex w-full items-center justify-between rounded-md px-1 py-1.5 text-left text-sm hover:bg-accent/40 hover:cursor-pointer transition-all hover:scale-105 origin-left"
    >
      <span className="text-foreground">{label}</span>
      <span className={`relative h-5 w-9 rounded-full transition ${value ? "bg-primary" : "bg-muted"}`}>
        <span className={`absolute top-0.5 size-4 rounded-full bg-background transition ${value ? "left-[18px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}
