/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useTheme } from "../context/ThemeContext";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      id="theme-toggle-btn"
      onClick={toggleTheme}
      className={`p-2 rounded-xl border transition-all hover:scale-105 active:scale-95 ${
        theme === "dark"
          ? "bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-850"
          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100"
      }`}
      aria-label="Toggle theme"
    >
      {theme === "dark" ? (
        <Sun className="h-4.5 w-4.5 animate-pulse" />
      ) : (
        <Moon className="h-4.5 w-4.5" />
      )}
    </button>
  );
}
