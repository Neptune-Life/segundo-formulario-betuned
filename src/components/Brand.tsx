import { Moon, Sun } from "lucide-react";

export function Wordmark() {
  return (
    <a className="wordmark" href="#main" aria-label="BeTuned">
      <span>betuned</span><i aria-hidden="true" />
    </a>
  );
}

export function ThemeToggle({ theme, onToggle }: { theme: "light" | "dark"; onToggle: () => void }) {
  return (
    <button className="icon-button" type="button" onClick={onToggle} aria-label={theme === "dark" ? "Activar modo claro" : "Activar modo oscuro"}>
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
