"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type ThemePreference = "dark" | "light" | "system";

const storageKey = "consera-theme";
const choices = [
  { icon: Sun, label: "Light", value: "light" },
  { icon: Moon, label: "Dark", value: "dark" },
  { icon: Monitor, label: "System", value: "system" },
] as const;

function resolveTheme(preference: ThemePreference): "dark" | "light" {
  if (preference !== "system") return preference;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function applyTheme(preference: ThemePreference) {
  const resolved = resolveTheme(preference);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themePreference = preference;
  return resolved;
}

export function ThemeSwitcher({ compact = false }: Readonly<{ compact?: boolean }>) {
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const stored = window.localStorage.getItem(storageKey);
    const initial =
      stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
    setPreference(initial);
    setResolvedTheme(applyTheme(initial));

    const media = window.matchMedia("(prefers-color-scheme: light)");
    const handleSystemChange = () => {
      if (document.documentElement.dataset.themePreference === "system") {
        setResolvedTheme(applyTheme("system"));
      }
    };
    media.addEventListener("change", handleSystemChange);
    return () => media.removeEventListener("change", handleSystemChange);
  }, []);

  useEffect(() => {
    if (!open) return;

    function handlePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const ActiveIcon = resolvedTheme === "light" ? Sun : Moon;

  function selectTheme(next: ThemePreference) {
    window.localStorage.setItem(storageKey, next);
    setPreference(next);
    setResolvedTheme(applyTheme(next));
    setOpen(false);
  }

  return (
    <div className={`theme-switcher ${compact ? "theme-switcher--compact" : ""}`} ref={rootRef}>
      <button
        aria-controls={menuId}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Choose appearance"
        className="theme-switcher__trigger"
        onClick={() => setOpen((current) => !current)}
        title="Choose appearance"
        type="button"
      >
        <ActiveIcon aria-hidden="true" size={17} />
        {!compact && <span>Appearance</span>}
      </button>
      {open && (
        <div aria-label="Appearance" className="theme-switcher__menu" id={menuId} role="menu">
          <p>Appearance</p>
          {choices.map(({ icon: Icon, label, value }) => (
            <button
              aria-checked={preference === value}
              key={value}
              onClick={() => selectTheme(value)}
              role="menuitemradio"
              type="button"
            >
              <Icon aria-hidden="true" size={17} />
              <span>{label}</span>
              {preference === value && <Check aria-hidden="true" size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
