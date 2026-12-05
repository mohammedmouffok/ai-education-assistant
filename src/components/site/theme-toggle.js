"use client";

import { useLayoutEffect } from "react";
import { LuMoon, LuSun } from "react-icons/lu";
import { Button } from "@/components/ui/button";

function preferredTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  // Re-apply after React's dev remount resets <html> attributes (no-op in production).
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", preferredTheme());
  }, []);

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  }

  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Switch between light and dark mode">
      {/* Icons swap with CSS so server and client markup always match */}
      <LuMoon className="size-5 dark:hidden" />
      <LuSun className="hidden size-5 dark:block" />
    </Button>
  );
}
