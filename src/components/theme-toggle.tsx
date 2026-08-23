"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const dark = resolvedTheme === "dark";
  // The server has no idea which theme the visitor prefers, so anything that
  // depends on it must render identically until mount — the label included, or
  // React reports a hydration mismatch on every page load.
  const showDark = mounted && dark;

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={showDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {showDark ? <Moon /> : <Sun />}
    </Button>
  );
}
