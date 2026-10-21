import { AnimatePresence, motion } from "framer-motion";
import { AudioLines, CalendarDays, Check, Clock3, Disc3, FileText, MapPin, Music2, Plus, ShieldCheck, Sparkles, Upload, Users, WandSparkles, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { categoryQuestions, eventCategories, getServiceQuestions, services, type Question } from "../config/questions";
import { ChoiceCard } from "../components/ChoiceCard";
import { QuestionRenderer } from "../components/QuestionRenderer";
import { VenueGallery } from "../components/VenueGallery";
import { getPortfolioMediaByVenue, mockVenues } from "../services/supabase";
import type { EventAnswers, PortfolioMedia, ServiceId } from "../types";

const iconMap = { AudioLines, Sparkles, WandSparkles, Disc3, Zap };

function StepIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return <div className="step-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>;
}

export function WelcomeStep() {
  return <div className="welcome-step">
    <span className="welcome-orb"><Sparkles size={25} /></span>
    <StepIntro eyebrow="Presupuesto a medida" title="Hola, Laura. Vamos a diseñar tu evento." description="Te haremos preguntas sencillas para entender el espacio, el ambiente y los servicios que necesitas." />
    <div className="welcome-notes">
      <span><Clock3 size={18} /><b>Unos 5 minutos</b><small>Puedes ir a tu ritmo.</small></span>
      <span><Check size={18} /><b>Se guarda solo</b><small>Retómalo cuando quieras.</small></span>
      <span><ShieldCheck size={18} /><b>Sin compromiso</b><small>Recibirás una propuesta personalizada.</small></span>
    </div>
  </div>;
}

export function CategoryStep() {
  const { watch, setValue, formState: { errors } } = useFormContext<EventAnswers>();
  const selected = watch("category");
  return <><StepIntro eyebrow="Tu evento" title="¿Qué estás organizando?" description="Esto nos ayuda a hacer las preguntas adecuadas desde el principio." />
    <div className="image-choice-grid">{eventCategories.map((category) => <ChoiceCard key={category.id} {...category} selected={selected === category.id} onClick={() => setValue("category", category.id, { shouldDirty: true, shouldValidate: true })} />)}</div>
    {errors.category && <p className="field-error">{errors.category.message}</p>}
  </>;
}

const weddingMoments = ["Ceremonia", "Aperitivo", "Banquete", "Discoteca"];
const weddingLocationLabels: Record<string, string> = {
  Ceremonia: "¿Dónde se celebra la ceremonia?",
  Aperitivo: "¿Dónde se celebra el aperitivo?",
  Banquete: "¿Dónde se celebra el banquete?",
  Discoteca: "¿Dónde se celebra la discoteca?",
};
const weddingSoundStages = [
  { id: "ceremony", title: "Ceremonia", help: "Oficiante, lecturas y música" },
  { id: "aperitif", title: "Aperitivo", help: "Ambientación y actuaciones" },
  { id: "banquet", title: "Banquete", help: "Discursos, vídeo y ambiente" },
  { id: "disco", title: "Discoteca", help: "Cabina, pista y DJ" },
];
const weddingSoundOptions = ["Sonido perimetral", "Microfonía", "Sonido envolvente", "Sonido básico", "Necesito asesoramiento"];

export function WeddingScopeStep() {
  const { watch, setValue, formState: { errors } } = useFormContext<EventAnswers>();
  const details = watch("categoryDetails") ?? {};
  const scope = details.weddingScope as string | undefined;
  const moments = (details.moments as string[] | undefined) ?? [];
  const selected = watch("services");
  const weddingServices = services.filter((service) => service.id !== "neon");

  function updateDetail(key: string, value: unknown) {
    setValue("categoryDetails", { ...details, [key]: value }, { shouldDirty: true });
  }

  function chooseScope(next: "complete" | "parts") {
    const nextDetails = next === "complete"
      ? { ...details, weddingScope: next, moments: weddingMoments }
      : { ...details, weddingScope: next };
    setValue("categoryDetails", nextDetails, { shouldDirty: true, shouldValidate: true });
    if (next === "complete") setValue("services", services.filter((service) => service.id !== "neon").map((service) => service.id), { shouldDirty: true, shouldValidate: true });
  }

  return <><StepIntro eyebrow="Primero, lo esencial" title="¿Qué partes de la boda producimos?" description="Define el alcance y los momentos. Después te preguntaremos por cada espacio." />
    <div className="form-stack">
      <fieldset className="question-block"><legend>Alcance de la producción</legend><div className="choice-inline wedding-scope-options"><button type="button" className={`segment-choice ${scope === "complete" ? "active" : ""}`} onClick={() => chooseScope("complete")}>Boda completa</button><button type="button" className={`segment-choice ${scope === "parts" ? "active" : ""}`} onClick={() => chooseScope("parts")}>Solo algunas partes</button></div><p className="field-help">Boda completa incluye sonido, iluminación y discoteca. Puedes añadir más servicios.</p></fieldset>
      <fieldset className="question-block"><legend>Momentos que necesitan producción</legend><div className="chip-group">{weddingMoments.map((moment) => { const active = moments.includes(moment); return <button type="button" key={moment} className={`chip ${active ? "active" : ""}`} aria-pressed={active} onClick={() => updateDetail("moments", active ? moments.filter((item) => item !== moment) : [...moments.filter((item) => item !== "Por definir"), moment])}>{moment}</button>; })}<button type="button" className={`chip ${moments.includes("Por definir") ? "active" : ""}`} onClick={() => updateDetail("moments", ["Por definir"])}>Por definir</button></div></fieldset>
      <fieldset className="question-block"><legend>Servicios que necesitas</legend><div className="service-grid">{weddingServices.map((service) => { const Icon = iconMap[service.icon as keyof typeof iconMap]; const active = selected.includes(service.id); return <ChoiceCard key={service.id} {...service} icon={<Icon size={22} />} multiple selected={active} onClick={() => setValue("services", active ? selected.filter((item) => item !== service.id) : [...selected, service.id], { shouldDirty: true, shouldValidate: true })} />; })}</div>{errors.services && <p className="field-error">{errors.services.message}</p>}</fieldset>
      <label className="field"><span>Estilo de boda <small>(opcional)</small></span><input className="text-input" value={(details.style as string | undefined) ?? ""} placeholder="Describe el estilo con tus propias palabras" onChange={(event) => updateDetail("style", event.target.value)} /></label>
      {errors.categoryDetails && <p className="field-error">{String(errors.categoryDetails.message)}</p>}</div>
  </>;
}

export function VenueStep() {
  const { register, watch, setValue, formState: { errors } } = useFormContext<EventAnswers>();
  const venue = watch("venue"); const noVenue = watch("noVenue"); const dateTbd = watch("dateTbd"); const category = watch("category"); const details = watch("categoryDetails") ?? {}; const fromFirst = Boolean(details.firstFormVenue); const dateFromFirst = Boolean(details.firstFormDate);
  const moments = category === "wedding" ? (((details.moments as string[] | undefined) ?? []).filter((moment) => moment !== "Por definir")) : [];
  const locations = (details.locations as Record<string, string> | undefined) ?? {};
  const [media, setMedia] = useState<PortfolioMedia[]>([]);
  useEffect(() => { let alive = true; const timer = setTimeout(() => { if (!venue || noVenue) { setMedia([]); return; } getPortfolioMediaByVenue(venue).then((items) => alive && setMedia(items)); }, 350); return () => { alive = false; clearTimeout(timer); }; }, [venue, noVenue]);
  return <><StepIntro eyebrow="Lugar y fecha" title="¿Dónde y cuándo será?" description="Si conocemos el espacio, podremos anticipar necesidades técnicas y enseñarte trabajos realizados allí." />
    <div className="form-stack">
      {fromFirst ? <div className="check-row"><MapPin size={18} /><span><b>{venue}</b><small>Espacio indicado en el primer formulario.</small></span></div> : <><label className="field"><span><MapPin size={16} /> Ubicación del evento</span><input className="text-input" list="venues" disabled={noVenue} placeholder="Busca un espacio o escribe su nombre" {...register("venue")} /><datalist id="venues">{mockVenues.map((item) => <option key={item} value={item} />)}</datalist>{errors.venue && <small className="field-error">{errors.venue.message}</small>}</label><label className="check-row"><input type="checkbox" {...register("noVenue")} onChange={(event) => { setValue("noVenue", event.target.checked); if (event.target.checked) { setValue("venue", ""); setMedia([]); } }} /><span><b>Aún no tengo lugar</b><small>Podemos ayudarte a valorar opciones.</small></span></label></>}
      <VenueGallery media={media} />
      {moments.length > 0 && <div className="wedding-locations"><span className="eyebrow">Espacios de cada momento</span><div className="two-columns">{moments.map((moment) => <label className="field" key={moment}><span>{weddingLocationLabels[moment]}</span><input className="text-input" value={locations[moment] ?? ""} placeholder="Espacio o ubicación" onChange={(event) => setValue("categoryDetails", { ...details, locations: { ...locations, [moment]: event.target.value } }, { shouldDirty: true })} /></label>)}</div></div>}
      {errors.categoryDetails && <p className="field-error">{String(errors.categoryDetails.message ?? "Completa los espacios seleccionados.")}</p>}
      <div className={category === "wedding" ? "" : "two-columns"}>
        {dateFromFirst ? <div className="check-row"><CalendarDays size={18} /><span><b>{watch("eventDate")}</b><small>Fecha indicada en el primer formulario.</small></span></div> : <label className="field"><span><CalendarDays size={16} /> Fecha del evento</span><input className="text-input" type="date" disabled={dateTbd} min={new Date().toISOString().slice(0, 10)} {...register("eventDate")} />{errors.eventDate && <small className="field-error">{errors.eventDate.message}</small>}</label>}
        {category !== "wedding" && <label className="field"><span>Tipo de espacio</span><select className="text-input" {...register("spaceType")}><option value="">Por definir</option><option value="interior">Interior</option><option value="exterior">Exterior</option><option value="mixed">Mixto</option></select></label>}
      </div>
      {!dateFromFirst && <label className="check-row"><input type="checkbox" {...register("dateTbd")} /><span><b>Fecha por definir</b><small>Tengo una época aproximada.</small></span></label>}
      {dateTbd && <label className="field"><span>Rango aproximado</span><input className="text-input" placeholder="Ej. primavera de 2027" {...register("approximateDate")} /></label>}
    </div>
  </>;
}

export function ScheduleStep() {
  const { register, watch, setValue, formState: { errors } } = useFormContext<EventAnswers>();
  const attendees = watch("attendees"); const category = watch("category"); const details = watch("categoryDetails") ?? {};
  return <><StepIntro eyebrow="Horario y asistentes" title="Danos una idea de la escala" description="Una estimación es suficiente; podremos afinarla más adelante." />
    <div className="two-columns">
      <label className="field"><span><Clock3 size={16} /> Empieza</span><input className="text-input" type="time" {...register("startTime")} /></label>
      <label className="field"><span><Clock3 size={16} /> Termina</span><input className="text-input" type="time" {...register("endTime")} /></label>
    </div>
    <label className="field"><span><Users size={16} /> Asistentes aproximados</span><input className="text-input" type="number" min="1" inputMode="numeric" placeholder="Ej. 120" value={attendees || ""} onChange={(event) => setValue("attendees", Number(event.target.value) || 0, { shouldValidate: true })} />{errors.attendees && <small className="field-error">{errors.attendees.message}</small>}</label>
    {category && categoryQuestions[category].length > 0 && <div className="category-details"><span className="eyebrow">Un poco más sobre el formato</span>{categoryQuestions[category].map((question) => { const value = details[question.id]; const otherSelected = value === "Otro" || (Array.isArray(value) && value.includes("Otro")); return <div className="question-with-other" key={question.id}><QuestionRenderer question={question} value={value} onChange={(next) => setValue("categoryDetails", { ...details, [question.id]: next }, { shouldDirty: true })} />{category === "corporate" && otherSelected && <input className="text-input other-input" value={String(details[`${question.id}Other`] ?? "")} placeholder={question.id === "type" ? "Escribe el tipo de evento" : "Describe la producción que necesitas"} onChange={(event) => setValue("categoryDetails", { ...details, [`${question.id}Other`]: event.target.value }, { shouldDirty: true })} />}</div>; })}{errors.categoryDetails && <p className="field-error">{String(errors.categoryDetails.message)}</p>}</div>}
  </>;
}

export function ServicesStep() {
  const { watch, setValue, formState: { errors } } = useFormContext<EventAnswers>();
  const selected = watch("services"); const category = watch("category");
  const available = services.filter((service) => service.id !== "neon" || category !== "wedding");
  return <><StepIntro eyebrow="Servicios" title="¿Qué quieres que hagamos brillar?" description="Selecciona todo lo que te interese. Después afinaremos cada servicio contigo." />
    <div className="service-grid">{available.map((service) => { const Icon = iconMap[service.icon as keyof typeof iconMap]; const active = selected.includes(service.id); const display = service.id === "neon" ? { ...service, title: "Rotulaciones personalizadas", description: "Neón y rótulos para tu identidad" } : service; return <ChoiceCard key={service.id} {...display} icon={<Icon size={22} />} multiple selected={active} onClick={() => setValue("services", active ? selected.filter((item) => item !== service.id) : [...selected, service.id], { shouldDirty: true, shouldValidate: true })} />; })}</div>
    {errors.services && <p className="field-error">{errors.services.message}</p>}
  </>;
}

export function ServiceDetailStep({ serviceId }: { serviceId: ServiceId }) {
  const { watch, setValue, formState: { errors } } = useFormContext<EventAnswers>();
  const rawService = services.find((item) => item.id === serviceId)!;
  const category = watch("category"); const categoryDetails = watch("categoryDetails") ?? {};
  const service = serviceId === "neon" && category !== "wedding" ? { ...rawService, title: "Rotulaciones personalizadas" } : rawService;
  const details = watch("serviceDetails") ?? {}; const current = details[serviceId] ?? {};
  const asksAboutConcert = serviceId === "sound" && ["wedding", "corporate", "private"].includes(category);
  const concertQuestion = category === "wedding" ? "¿Habrá concierto en la boda?" : "¿Habrá concierto o actuación en el evento?";
  const moments = (categoryDetails.moments as string[] | undefined) ?? [];
  const allWeddingMoments = category === "wedding" && weddingMoments.every((moment) => moments.includes(moment));
  const weddingSpaceQuestions: Record<"sound" | "lighting", Question[]> = {
    sound: [
      { id: "ceremonySpace", label: "Sonido en la ceremonia", type: "text", placeholder: "Oficiante, lecturas, música en directo…" },
      { id: "aperitifSpace", label: "Sonido en el aperitivo", type: "text", placeholder: "Música ambiente, discursos o actuación…" },
      { id: "banquetSpace", label: "Sonido en el banquete", type: "text", placeholder: "Discursos, vídeos y música ambiente…" },
      { id: "discoSpace", label: "Sonido en la discoteca", type: "text", placeholder: "DJ, cabina, potencia y pista de baile…" },
    ],
    lighting: [
      { id: "ceremonySpace", label: "Iluminación en la ceremonia", type: "text", placeholder: "Altar, pasillo, exterior o luz decorativa…" },
      { id: "aperitifSpace", label: "Iluminación en el aperitivo", type: "text", placeholder: "Terraza, jardín, fachada o zona de cóctel…" },
      { id: "banquetSpace", label: "Iluminación en el banquete", type: "text", placeholder: "Mesas, arquitectura, discursos o ambiente…" },
      { id: "discoSpace", label: "Iluminación en la discoteca", type: "text", placeholder: "Pista, cabina DJ, movings o láseres…" },
    ],
  };
  const questions = allWeddingMoments && (serviceId === "sound" || serviceId === "lighting") ? weddingSpaceQuestions[serviceId] : getServiceQuestions(serviceId, category);
  return <><StepIntro eyebrow={`Detalle · ${service.title}`} title={`Hablemos de ${service.title.toLowerCase()}`} description="No necesitas saber de técnica. Si tienes dudas, elige “Necesito asesoramiento”." />
    <div className="questions-list">{asksAboutConcert && <fieldset className="question-block"><legend>{concertQuestion}</legend><div className="choice-inline">{["Sí", "No"].map((option) => <button type="button" className={`segment-choice ${current.concert === (option === "Sí" ? "yes" : "no") ? "active" : ""}`} key={option} onClick={() => setValue("serviceDetails", { ...details, sound: { ...current, concert: option === "Sí" ? "yes" : "no" } }, { shouldDirty: true })}>{option}</button>)}</div></fieldset>}{allWeddingMoments && serviceId === "sound" ? <WeddingSoundStages current={current} onChange={(next) => setValue("serviceDetails", { ...details, sound: next }, { shouldDirty: true })} /> : questions.map((question) => <QuestionRenderer key={question.id} question={question} value={current[question.id]} onChange={(value) => setValue("serviceDetails", { ...details, [serviceId]: { ...current, [question.id]: value } }, { shouldDirty: true })} />)}
      {serviceId === "dj" && <DjMomentQuestion current={current} onChange={(next) => setValue("serviceDetails", { ...details, dj: next }, { shouldDirty: true })} />}
      {category === "corporate" && serviceId === "fx" && Array.isArray(current.effects) && current.effects.includes("Confeti corporativo") && <label className="field"><span>Colores del confeti</span><input className="text-input" value={String(current.confettiColors ?? "")} placeholder="Colores de marca o combinación deseada" onChange={(event) => setValue("serviceDetails", { ...details, fx: { ...current, confettiColors: event.target.value } }, { shouldDirty: true })} /></label>}
      {serviceId === "sound" && errors.serviceDetails && <p className="field-error">{String(errors.serviceDetails.message ?? "Completa las necesidades de sonido.")}</p>}
      {category === "club" && serviceId === "neon" && <><label className="upload-box"><Upload size={20} /><span><b>Subir imagen del logotipo</b><small>PNG, JPG o SVG · Máximo 10 MB</small></span><input type="file" accept="image/png,image/jpeg,image/svg+xml" onChange={(event) => setValue("serviceDetails", { ...details, neon: { ...current, logoFileName: event.target.files?.[0]?.name ?? "" } }, { shouldDirty: true })} /></label>{Boolean(current.logoFileName) && <div className="saved-items"><span><FileText size={14} />{String(current.logoFileName)}<Check size={14} /></span></div>}</>}
    </div>
  </>;
}

function WeddingSoundStages({ current, onChange }: { current: Record<string, unknown>; onChange: (next: Record<string, unknown>) => void }) {
  const stages = (current.weddingStages as Record<string, { options?: string[]; other?: string }> | undefined) ?? {};
  return <fieldset className="question-block"><legend>¿Qué necesita cada etapa?</legend><p className="field-help">En cada una, elige una o varias opciones o escribe una necesidad concreta.</p><div className="stage-sound-grid">{weddingSoundStages.map((stage) => { const value = stages[stage.id] ?? {}; const selected = value.options ?? []; return <div className="stage-sound-card" key={stage.id}><div><strong>{stage.title}</strong><small>{stage.help}</small></div><div className="chip-group">{weddingSoundOptions.map((option) => { const active = selected.includes(option); return <button type="button" className={`chip ${active ? "active" : ""}`} aria-pressed={active} key={option} onClick={() => onChange({ ...current, weddingStages: { ...stages, [stage.id]: { ...value, options: active ? selected.filter((item) => item !== option) : [...selected, option] } } })}>{option}</button>; })}</div><input className="text-input" value={value.other ?? ""} placeholder="Otra necesidad de sonido" onChange={(event) => onChange({ ...current, weddingStages: { ...stages, [stage.id]: { ...value, other: event.target.value } } })} /></div>; })}</div></fieldset>;
}

function DjMomentQuestion({ current, onChange }: { current: Record<string, unknown>; onChange: (next: Record<string, unknown>) => void }) {
  const moment = String(current.djMoment ?? "");
  return <fieldset className="question-block"><legend>¿En qué momento quieres el DJ?</legend><div className="chip-group">{["Aperitivo", "Banquete", "Ceremonia", "Otro"].map((option) => <button type="button" className={`chip ${moment === option ? "active" : ""}`} key={option} onClick={() => onChange({ ...current, djMoment: option })}>{option}</button>)}</div>{moment === "Otro" && <input className="text-input other-input" value={String(current.djMomentOther ?? "")} placeholder="Escribe el momento" onChange={(event) => onChange({ ...current, djMomentOther: event.target.value })} />}</fieldset>;
}

export function ArtistsStep() {
  const { register, setValue } = useFormContext<EventAnswers>();
  return <><StepIntro eyebrow="Artistas y contenido" title="¿Quién subirá al escenario?" description="Comparte los datos de los artistas y cualquier requisito técnico." />
    <motion.div className="form-stack inset-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
      <div className="two-columns"><label className="field"><span>Número de artistas</span><input className="text-input" type="number" min="1" {...register("artistCount", { valueAsNumber: true })} /></label><label className="field"><span>Tipo de artista</span><input className="text-input" placeholder="Banda, DJ, solista…" {...register("artistType")} /></label></div>
      <label className="field"><span><FileText size={16} /> Enlace al rider</span><input className="text-input" type="url" placeholder="https://…" {...register("riderUrl")} /></label>
      <label className="upload-box"><Upload size={20} /><span><b>Subir rider, fotos o PDF</b><small>Imágenes y PDF · Demo local</small></span><input type="file" accept="application/pdf,image/*" multiple onChange={(event) => setValue("riderFileName", Array.from(event.target.files ?? []).map((file) => file.name).join(", "))} /></label>
      <label className="field"><span>Equipo específico</span><textarea className="text-input textarea" placeholder="CDJs, backline, monitores…" {...register("specificEquipment")} /></label>
    </motion.div>
    <label className="field"><span>Otros artistas o necesidades de escenario <small>(opcional)</small></span><textarea className="text-input textarea" placeholder="Cuéntanos cualquier detalle que no encaje en las opciones anteriores" {...register("artistNotes")} /></label>
  </>;
}

export function BudgetStep() {
  const { register, watch, setValue, formState: { errors } } = useFormContext<EventAnswers>(); const min = watch("budgetMin"); const max = watch("budgetMax"); const mode = watch("budgetMode"); const priorities = watch("priorities"); const selectedServices = watch("services");
  return <><StepIntro eyebrow="Presupuesto" title="Hablemos de la propuesta" description="Elige si prefieres que te orientemos o si ya tienes un presupuesto definido." />
    <div className="choice-inline"><button type="button" className={`segment-choice ${mode === "recommend" ? "active" : ""}`} onClick={() => { setValue("budgetMode", "recommend"); setValue("budgetRecommendation", true); }}>Prefiero que me recomendéis</button><button type="button" className={`segment-choice ${mode === "known" ? "active" : ""}`} onClick={() => { setValue("budgetMode", "known"); setValue("budgetRecommendation", false); }}>Tengo claro mi presupuesto</button></div>
    {mode === "known" && <><div className="two-columns"><label className="field"><span>Desde</span><input className="text-input" type="number" min="0" placeholder="€" value={min || ""} onChange={(event) => setValue("budgetMin", Number(event.target.value) || 0)} /></label><label className="field"><span>Hasta</span><input className="text-input" type="number" min="0" placeholder="€" value={max || ""} onChange={(event) => setValue("budgetMax", Number(event.target.value) || 0)} /></label></div><fieldset className="question-block"><legend>¿Es un presupuesto cerrado?</legend><div className="choice-inline"><label className={`segment-choice ${watch("budgetFlexibility") === "closed" ? "active" : ""}`}><input type="radio" value="closed" {...register("budgetFlexibility")} />Cerrado</label><label className={`segment-choice ${watch("budgetFlexibility") === "flexible" ? "active" : ""}`}><input type="radio" value="flexible" {...register("budgetFlexibility")} />Flexible</label></div></fieldset><fieldset className="question-block"><legend>¿Qué es lo más importante? <small>Elige hasta dos.</small></legend><div className="chip-group">{services.filter((service) => selectedServices.includes(service.id)).map((service) => { const active = priorities.includes(service.id); return <button type="button" className={`chip ${active ? "active" : ""}`} key={service.id} onClick={() => setValue("priorities", active ? priorities.filter((item) => item !== service.id) : priorities.length < 2 ? [...priorities, service.id] : [priorities[1], service.id])}>{service.title}</button>; })}</div></fieldset></>}{errors.budgetMode && <p className="field-error">{errors.budgetMode.message}</p>}
  </>;
}

export function ExtrasStep() {
  const { register, watch, setValue } = useFormContext<EventAnswers>();
  const [newLink, setNewLink] = useState("");
  const links = watch("inspirationLinks") ?? [];
  const imageNames = watch("inspirationFileNames") ?? [];
  function addLink() { const link = newLink.trim(); if (!link) return; setValue("inspirationLinks", links.includes(link) ? links : [...links, link], { shouldDirty: true }); setNewLink(""); }
  return <><StepIntro eyebrow="Últimos detalles" title="¿Hay algo más que debamos saber?" description="Comparte referencias o restricciones que nos ayuden a preparar la propuesta." />
    <div className="form-stack">
      <a className="portfolio-link" href="https://portfolio.betuned.co/" target="_blank" rel="noreferrer">Ver el portfolio de BeTuned <span aria-hidden="true">↗</span></a>
      <label className="field"><span>Peticiones especiales</span><textarea className="text-input textarea" placeholder="Una idea, un momento concreto, algo imprescindible…" {...register("specialRequests")} /></label>
      <div className="field"><span>Enlaces de inspiración</span><div className="link-composer"><input className="text-input" type="url" value={newLink} placeholder="Pinterest, Instagram, YouTube…" onChange={(event) => setNewLink(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addLink(); } }} /><button className="button" type="button" onClick={addLink}><Plus size={16} /> Añadir</button></div>{links.length > 0 && <div className="saved-items">{links.map((link) => <span key={link}><Check size={14} /><b>{link}</b><button type="button" aria-label={`Eliminar ${link}`} onClick={() => setValue("inspirationLinks", links.filter((item) => item !== link), { shouldDirty: true })}><X size={13} /></button></span>)}</div>}</div>
      <label className="upload-box"><Upload size={20} /><span><b>Añadir imágenes</b><small>JPG o PNG · Demo local</small></span><input type="file" accept="image/*" multiple onChange={(event) => setValue("inspirationFileNames", Array.from(event.target.files ?? []).map((file) => file.name))} /></label>
      {imageNames.length > 0 && <div className="saved-items">{imageNames.map((name) => <span key={name}><Check size={14} /><b>{name}</b></span>)}</div>}
      <label className="field"><span>Restricciones del recinto</span><textarea className="text-input textarea" placeholder="Límite de sonido, horario, permisos, acceso, parking, electricidad…" {...register("restrictions")} /></label>
    </div>
  </>;
}

export function ReviewStep({ onEdit }: { onEdit: (stepId: string) => void }) {
  const { watch, register, setValue, formState: { errors } } = useFormContext<EventAnswers>(); const answers = watch(); const category = eventCategories.find((item) => item.id === answers.category); const selectedServices = services.filter((service) => answers.services.includes(service.id)); const addOn = String(answers.categoryDetails.prePost ?? "");
  const sections = [
    { title: "Evento", value: `${category?.title ?? "—"}${answers.attendees ? ` · ${answers.attendees} asistentes` : ""}`, step: "category" },
    { title: "Lugar y fecha", value: `${answers.noVenue ? "Lugar por definir" : answers.venue} · ${answers.dateTbd ? answers.approximateDate || "Fecha por definir" : answers.eventDate}`, step: "venue" },
    { title: "Horario", value: `${answers.startTime} – ${answers.endTime}`, step: "schedule" },
    { title: "Servicios", value: selectedServices.map((item) => item.title).join(", "), step: answers.category === "wedding" ? "wedding-scope" : "services" },
    { title: "Artistas", value: answers.hasArtists ? `${answers.artistCount} · ${answers.artistType || "Tipo por definir"}` : "Sin artistas externos", step: "artists" },
    { title: "Presupuesto", value: answers.budgetRecommendation ? "Recomendación BeTuned" : answers.budgetMin && answers.budgetMax ? `${answers.budgetMin.toLocaleString("es-ES")}–${answers.budgetMax.toLocaleString("es-ES")} €` : "Por definir", step: "budget" },
  ];
  return <><StepIntro eyebrow="Revisa y envía" title="Tu evento empieza a tomar forma" description="Comprueba que todo encaja. Podrás seguir afinando los detalles con nuestro equipo." />
    <fieldset className="question-block"><legend>¿Queréis aprovechar para una preboda o postboda?</legend><div className="choice-inline">{["No", "Preboda", "Postboda", "Ambas"].map((option) => <button key={option} type="button" className={`segment-choice ${addOn === option ? "active" : ""}`} onClick={() => setValue("categoryDetails", { ...answers.categoryDetails, prePost: option }, { shouldDirty: true })}>{option}</button>)}</div></fieldset>
    <div className="review-list">{sections.map((section) => <div key={section.title}><span>{section.title}</span><p>{section.value || "Por definir"}</p><button type="button" onClick={() => onEdit(section.step)}>Editar</button></div>)}</div>
    <label className="check-row privacy"><input type="checkbox" {...register("privacyAccepted")} /><span><b>Acepto la política de privacidad</b><small>Autorizo a BeTuned a usar estos datos para preparar y gestionar mi solicitud.</small>{errors.privacyAccepted && <em className="field-error">{errors.privacyAccepted.message}</em>}</span></label>
    <div className="contact-trust"><ShieldCheck size={20} /><span><b>¿Tienes dudas antes de enviar?</b><small>community@betuned.co · Te responderemos en 24–48 h.</small></span></div>
  </>;
}

export function ConfirmationStep() {
  return <div className="confirmation-step"><span className="success-icon"><Check size={28} /></span><span className="eyebrow">Solicitud recibida</span><h1>Gracias, Laura. Ya estamos con ello.</h1><p>Revisaremos cada detalle para preparar una propuesta a medida. Te responderemos en 24–48 h.</p><div className="next-steps"><span><b>Ahora</b><small>Recibirás una copia por email.</small></span><span><b>En 24–48 h</b><small>Te contactará nuestro equipo.</small></span><span><b>Después</b><small>Afinaremos juntos cada decisión.</small></span></div><a className="button primary" href="https://portfolio.betuned.co/">Ver proyectos de BeTuned</a></div>;
}
