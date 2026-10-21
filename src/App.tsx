import { AnimatePresence, motion } from "framer-motion";
import { FormProvider, useForm } from "react-hook-form";
import { useEffect, useMemo, useRef, useState } from "react";
import { EventSummary } from "./components/EventSummary";
import { ProgressHeader } from "./components/ProgressHeader";
import { StepNavigation } from "./components/StepNavigation";
import { categorySchema, privacySchema, scheduleSchema, servicesSchema, venueSchema } from "./schemas/stepSchemas";
import { getCurrentUser, loadDraft, saveDraft, submitRequest } from "./services/supabase";
import { ArtistsStep, BudgetStep, CategoryStep, ConfirmationStep, ExtrasStep, ReviewStep, ScheduleStep, ServiceDetailStep, ServicesStep, VenueStep, WelcomeStep, WeddingScopeStep } from "./steps";
import { defaultAnswers, type Draft, type EventAnswers, type ServiceId } from "./types";

type StepDefinition = { id: string; name: string; render: () => React.ReactNode };
function getFirstFormData() {
  const match = document.cookie.match(/(?:^|; )betuned_first_form=([^;]+)/);
  try { return match ? JSON.parse(decodeURIComponent(match[1])) as { category?: EventAnswers["category"]; venue?: string; eventDate?: string } : null; } catch { return null; }
}

export function App() {
  const methods = useForm<EventAnswers>({ mode: "onBlur", defaultValues: defaultAnswers });
  const { watch, getValues, reset, clearErrors, setError, setValue } = methods;
  const answers = watch();
  const answersKey = JSON.stringify(answers);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "offline">("saved");
  const [theme, setTheme] = useState<"light" | "dark">(() => window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const [draftOffer, setDraftOffer] = useState<Draft | null>(null);
  const [resumeTarget, setResumeTarget] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const firstSave = useRef(true);
  const submittingRef = useRef(false);

  const steps = useMemo<StepDefinition[]>(() => [
    { id: "welcome", name: "Bienvenida", render: () => <WelcomeStep /> },
    { id: "category", name: "Tipo de evento", render: () => <CategoryStep /> },
    ...(answers.category === "wedding" ? [{ id: "wedding-scope", name: "Momentos y servicios", render: () => <WeddingScopeStep /> }] : []),
    { id: "venue", name: "Lugar y fecha", render: () => <VenueStep /> },
    { id: "schedule", name: "Horario y asistentes", render: () => <ScheduleStep /> },
    ...(answers.category === "wedding" ? [] : [{ id: "services", name: "Servicios", render: () => <ServicesStep /> }]),
    ...answers.services.map((serviceId) => ({ id: `service-${serviceId}`, name: `Detalle · ${serviceId}`, render: () => <ServiceDetailStep serviceId={serviceId as ServiceId} /> })),
    ...((!["wedding", "corporate", "private"].includes(answers.category) || answers.serviceDetails.sound?.concert === "yes") ? [{ id: "artists", name: "Artistas y riders", render: () => <ArtistsStep /> }] : []),
    { id: "budget", name: "Presupuesto", render: () => <BudgetStep /> },
    { id: "extras", name: "Extras y contacto", render: () => <ExtrasStep /> },
    { id: "review", name: "Resumen y envío", render: () => <ReviewStep onEdit={goToStep} /> },
  ], [answers.category, answers.services, answers.serviceDetails.sound?.concert]);

  const currentStep = steps[Math.min(currentIndex, steps.length - 1)];
  const progress = submitted ? 100 : Math.round((currentIndex / (steps.length - 1)) * 100);

  function goToStep(stepId: string) {
    const index = steps.findIndex((step) => step.id === stepId);
    if (index >= 0) { setCurrentIndex(index); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    getCurrentUser().then((user) => loadDraft(user.id)).then((draft) => { if (draft) setDraftOffer(draft); else { const first = getFirstFormData(); if (first) reset({ ...defaultAnswers, category: first.category ?? "", venue: first.venue ?? "", eventDate: first.eventDate ?? "", categoryDetails: { firstFormVenue: Boolean(first.venue), firstFormDate: Boolean(first.eventDate) } }); } setReady(true); });
  }, []);

  useEffect(() => {
    if (!resumeTarget) return;
    const index = steps.findIndex((step) => step.id === resumeTarget);
    if (index >= 0) { setCurrentIndex(index); setResumeTarget(null); }
  }, [steps, resumeTarget]);

  useEffect(() => {
    if (!ready || draftOffer || submitted) return;
    if (firstSave.current) { firstSave.current = false; return; }
    setSaveState("saving");
    const timer = window.setTimeout(async () => {
      if (submittingRef.current) return;
      try {
        await saveDraft({ userId: "mock-user-1", currentStep: currentStep.id, category: answers.category, answers, progressPct: progress });
        setSaveState("saved");
      } catch { setSaveState("offline"); }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [answersKey, currentStep.id, progress, ready, draftOffer, submitted]);

  useEffect(() => {
    if (answers.category === "wedding" && answers.services.includes("neon")) {
      setValue("services", answers.services.filter((item) => item !== "neon"));
    }
  }, [answers.category]);

  function validateCurrentStep() {
    clearErrors();
    const values = getValues();
    if (currentStep.id === "venue" && values.category === "wedding") {
      const details = values.categoryDetails ?? {};
      const moments = Array.isArray(details.moments) ? (details.moments as string[]).filter((moment) => moment !== "Por definir") : [];
      const locations = (details.locations as Record<string, string> | undefined) ?? {};
      const missingLocation = moments.some((moment) => !locations[moment]?.trim());
      if (missingLocation) {
        setError("categoryDetails", { type: "manual", message: "Completa el espacio de cada momento seleccionado para continuar." });
        return false;
      }
    }
    if (currentStep.id === "wedding-scope") {
      const details = values.categoryDetails ?? {};
      const moments = Array.isArray(details.moments) ? details.moments : [];
      if (!details.weddingScope || !moments.length || !values.services.length) { setError("categoryDetails", { type: "manual", message: "Selecciona el alcance, al menos un momento y los servicios necesarios." }); return false; }
    }
    if (currentStep.id === "budget") {
      if (!values.budgetMode) { setError("budgetMode", { type: "manual", message: "Elige cómo prefieres definir el presupuesto." }); return false; }
      if (values.budgetMode === "known" && (!(values.budgetMin > 0 && values.budgetMax >= values.budgetMin) || !values.budgetFlexibility || !values.priorities.length)) { setError("budgetMode", { type: "manual", message: "Completa el rango, la flexibilidad y las prioridades." }); return false; }
    }
    if (currentStep.id === "service-sound" && ["wedding", "corporate", "private"].includes(values.category)) {
      if (!values.serviceDetails.sound?.concert) { setError("serviceDetails", { type: "manual", message: "Indica si habrá concierto o actuación en el evento." }); return false; }
      if (values.category !== "wedding") return true;
      const moments = Array.isArray(values.categoryDetails?.moments) ? values.categoryDetails.moments as string[] : [];
      const allMoments = ["Ceremonia", "Aperitivo", "Banquete", "Discoteca"].every((moment) => moments.includes(moment));
      if (allMoments) {
        const stages = (values.serviceDetails.sound?.weddingStages as Record<string, { options?: string[]; other?: string }> | undefined) ?? {};
        const incomplete = ["ceremony", "aperitif", "banquet", "disco"].some((stage) => !(stages[stage]?.options?.length || stages[stage]?.other?.trim()));
        if (incomplete) {
          setError("serviceDetails", { type: "manual", message: "En cada etapa elige una solución de sonido o añade una necesidad concreta." });
          return false;
        }
      }
    }
    if (currentStep.id === "schedule" && values.category === "corporate") {
      const details = values.categoryDetails ?? {};
      if (!details.type || !(Array.isArray(details.production) && details.production.length)) { setError("categoryDetails", { type: "manual", message: "Selecciona el tipo de evento y la producción necesaria." }); return false; }
    }
    const schema = currentStep.id === "category" ? categorySchema : currentStep.id === "venue" ? venueSchema : currentStep.id === "schedule" ? scheduleSchema : currentStep.id === "services" ? servicesSchema : currentStep.id === "review" ? privacySchema : null;
    if (!schema) return true;
    const result = schema.safeParse(values);
    if (result.success) return true;
    result.error.issues.forEach((issue) => {
      const field = issue.path[0];
      if (typeof field === "string") setError(field as keyof EventAnswers, { type: "manual", message: issue.message });
    });
    return false;
  }

  async function next() {
    if (!validateCurrentStep()) return;
    if (currentIndex < steps.length - 1) {
      setCurrentIndex((index) => index + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    await submitRequest({ userId: "mock-user-1", currentStep: "submitted", category: getValues("category"), answers: getValues(), progressPct: 100 });
    setSubmitted(true);
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resumeDraft() {
    if (!draftOffer) return;
    reset(draftOffer.answers);
    setResumeTarget(draftOffer.currentStep);
    setDraftOffer(null);
  }

  function startFresh() {
    localStorage.removeItem("betuned-budget-draft");
    const first = getFirstFormData();
    reset(first ? {
      ...defaultAnswers,
      category: first.category ?? "",
      venue: first.venue ?? "",
      eventDate: first.eventDate ?? "",
      categoryDetails: { firstFormVenue: Boolean(first.venue), firstFormDate: Boolean(first.eventDate) },
    } : defaultAnswers);
    setCurrentIndex(0);
    setDraftOffer(null);
  }

  if (!ready) return <div className="app-loading"><span className="loader" /><p>Preparando tu experiencia…</p></div>;

  return <FormProvider {...methods}>
    <ProgressHeader progress={progress} stepName={submitted ? "Solicitud enviada" : currentStep.name} saveState={saveState} theme={theme} onThemeToggle={() => setTheme(theme === "light" ? "dark" : "light")} />
    {draftOffer && <div className="draft-overlay" role="dialog" aria-modal="true" aria-labelledby="draft-title"><div className="draft-card"><span className="eyebrow">Borrador encontrado</span><h2 id="draft-title">Continúa donde lo dejaste</h2><p>Tu solicitud se quedó en <strong>{draftOffer.currentStep.replace("service-", "detalle de ")}</strong>. Todo lo anterior sigue guardado.</p><button className="button primary" type="button" onClick={resumeDraft}>Continuar mi solicitud</button><button className="text-button" type="button" onClick={startFresh}>Empezar de nuevo</button></div></div>}
    <main id="main" className={`app-shell ${submitted ? "submitted" : ""} ${!submitted && currentIndex === 0 ? "no-summary" : ""}`}>
      <section className="step-column">
        <AnimatePresence mode="wait">
          <motion.div key={submitted ? "confirmation" : currentStep.id} className="step-card" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.28, ease: [0.2, 0.9, 0.3, 1] }}>
            {submitted ? <ConfirmationStep /> : currentStep.render()}
          </motion.div>
        </AnimatePresence>
        {!submitted && <StepNavigation canBack={currentIndex > 0} isLast={currentIndex === steps.length - 1} submitting={submitting} onBack={() => { setCurrentIndex((index) => Math.max(0, index - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }} onNext={next} />}
      </section>
      {!submitted && currentIndex > 0 && <EventSummary answers={answers} onEdit={goToStep} />}
    </main>
    <footer className="app-footer"><span>BeTuned · All in one crew.</span><a href="mailto:community@betuned.co">community@betuned.co</a></footer>
  </FormProvider>;
}
