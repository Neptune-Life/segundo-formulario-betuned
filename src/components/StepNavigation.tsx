import { ArrowLeft, ArrowRight } from "lucide-react";

export function StepNavigation({ canBack, isLast, submitting, onBack, onNext }: { canBack: boolean; isLast: boolean; submitting: boolean; onBack: () => void; onNext: () => void }) {
  return <nav className="step-navigation" aria-label="Navegación del formulario">
    <button className="button secondary" type="button" onClick={onBack} disabled={!canBack}><ArrowLeft size={17} /> Atrás</button>
    <button className="button primary" type="button" onClick={onNext} disabled={submitting}>{submitting ? "Enviando…" : isLast ? "Solicitar presupuesto" : <>Continuar <ArrowRight size={17} /></>}</button>
  </nav>;
}
