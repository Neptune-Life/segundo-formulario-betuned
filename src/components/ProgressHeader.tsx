import { Check, Cloud, LoaderCircle } from "lucide-react";
import { Wordmark, ThemeToggle } from "./Brand";

type Props = {
  progress: number;
  stepName: string;
  saveState: "saved" | "saving" | "offline";
  theme: "light" | "dark";
  onThemeToggle: () => void;
};

export function ProgressHeader({ progress, stepName, saveState, theme, onThemeToggle }: Props) {
  return (
    <header className="app-header">
      <div className="header-row">
        <Wordmark />
        <div className={`save-status ${saveState}`} aria-live="polite">
          {saveState === "saving" ? <LoaderCircle size={14} className="spin" /> : saveState === "saved" ? <Check size={14} /> : <Cloud size={14} />}
          <span>{saveState === "saving" ? "Guardando…" : saveState === "saved" ? "Guardado" : "Sin conexión, reintentando"}</span>
        </div>
        <ThemeToggle theme={theme} onToggle={onThemeToggle} />
      </div>
      <div className="progress-row">
        <span>{stepName}</span>
        <strong>{progress}%</strong>
      </div>
      <div className="progress-track" aria-label={`Progreso: ${progress}%`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>
    </header>
  );
}
