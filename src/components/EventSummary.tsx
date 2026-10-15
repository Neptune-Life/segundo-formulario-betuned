import { ChevronDown, ShieldCheck, X } from "lucide-react";
import { useState } from "react";
import type { EventAnswers, ServiceId } from "../types";
import { eventCategories, services } from "../config/questions";

type Props = { answers: EventAnswers; onEdit: (stepId: string) => void };

export function SummaryContent({ answers, onEdit }: Props) {
  const category = eventCategories.find((item) => item.id === answers.category)?.title;
  const selectedServices = services.filter((item) => answers.services.includes(item.id)).map((item) => item.title);
  const rows = [
    { label: "Evento", value: category, step: "category" },
    { label: "Lugar", value: answers.noVenue ? "Por definir" : answers.venue, step: "venue" },
    { label: "Fecha", value: answers.dateTbd ? answers.approximateDate || "Por definir" : answers.eventDate, step: "venue" },
    { label: "Asistentes", value: answers.attendees ? `${answers.attendees} aprox.` : "", step: "schedule" },
    { label: "Servicios", value: selectedServices.join(", "), step: answers.category === "wedding" ? "wedding-scope" : "services" },
    { label: "Presupuesto", value: answers.budgetRecommendation ? "A recomendar" : answers.budgetMin > 0 && answers.budgetMax > 0 ? `${answers.budgetMin.toLocaleString("es-ES")}–${answers.budgetMax.toLocaleString("es-ES")} €` : "", step: "budget" },
  ].filter((row) => row.value);
  return <><div className="summary-title"><div><span className="eyebrow">Resumen vivo</span><h2>Tu evento hasta ahora</h2></div></div>
    <div className="summary-list">{rows.length ? rows.map((row) => <button type="button" key={row.label} onClick={() => onEdit(row.step)}><span>{row.label}</span><strong>{row.value}</strong></button>) : <p>Tu resumen aparecerá aquí a medida que avances.</p>}</div>
    <div className="trust-note"><ShieldCheck size={17} /><span><strong>Tus datos están protegidos</strong><small>Solo los usaremos para preparar tu propuesta.</small></span></div></>;
}

export function EventSummary(props: Props) {
  const [open, setOpen] = useState(false);
  return <>
    <aside className="desktop-summary"><SummaryContent {...props} /></aside>
    <button className="mobile-summary-trigger" type="button" onClick={() => setOpen(true)}>Tu evento hasta ahora <ChevronDown size={17} /></button>
    {open && <div className="mobile-summary-sheet"><button className="icon-button sheet-close" type="button" aria-label="Cerrar resumen" onClick={() => setOpen(false)}><X size={18} /></button><SummaryContent {...props} /></div>}
  </>;
}
