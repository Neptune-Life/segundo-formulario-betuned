import type { EventCategory, ServiceId } from "../types";

export type Option = { value: string; label: string };
export type Question = {
  id: string;
  label: string;
  help?: string;
  type: "single" | "multi" | "number" | "text" | "toggle";
  options?: Option[];
  placeholder?: string;
};

export const eventCategories: Array<{
  id: EventCategory;
  title: string;
  description: string;
  image: string;
}> = [
  { id: "wedding", title: "Boda", description: "Cada momento, con su propia atmósfera.", image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=82" },
  { id: "corporate", title: "Corporativo", description: "Marca, contenido y técnica en sintonía.", image: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1000&q=82" },
  { id: "club", title: "Club", description: "Impacto visual y sonido con carácter.", image: "https://images.unsplash.com/photo-1571266028243-d220c9c3b2d2?auto=format&fit=crop&w=1000&q=82" },
  { id: "private", title: "Evento privado", description: "Una celebración hecha completamente vuestra.", image: "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=82" },
];

export const services: Array<{
  id: ServiceId;
  title: string;
  description: string;
  icon: string;
}> = [
  { id: "sound", title: "Sonido", description: "Cobertura clara y equilibrada", icon: "AudioLines" },
  { id: "lighting", title: "Iluminación", description: "Ambiente, arquitectura y pista", icon: "Sparkles" },
  { id: "fx", title: "FX", description: "Efectos especiales para momentos clave", icon: "WandSparkles" },
  { id: "dj", title: "DJ", description: "Música y energía durante todo el evento", icon: "Disc3" },
  { id: "neon", title: "Neón", description: "Piezas de luz personalizadas", icon: "Zap" },
];

const yesNo: Option[] = [
  { value: "yes", label: "Sí" },
  { value: "no", label: "No" },
  { value: "advice", label: "Necesito asesoramiento" },
];

export const serviceQuestions: Record<ServiceId, Question[]> = {
  sound: [
    { id: "use", label: "¿Para qué se utilizará el sonido?", type: "multi", options: ["Música ambiente", "Discursos", "Concierto", "DJ set"].map((label) => ({ value: label, label })) },
    { id: "zones", label: "¿Qué espacios necesitan sonido?", type: "text", placeholder: "Ceremonia, aperitivo, banquete, pista…" },
    { id: "microphones", label: "Micrófonos necesarios", type: "number", placeholder: "Ej. 3" },
    { id: "power", label: "Nivel de energía", type: "single", options: ["Ambiente", "Fiesta", "Club", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
  ],
  lighting: [
    { id: "type", label: "Tipo de iluminación", type: "multi", options: ["Ambiental", "Arquitectónica", "Escénica", "Pista de baile"].map((label) => ({ value: label, label })) },
    { id: "palette", label: "Colores o paleta", type: "text", placeholder: "Ej. cálidos, blanco y ámbar" },
    { id: "outdoor", label: "¿Iluminamos fachada, jardín o árboles?", type: "single", options: yesNo },
    { id: "dynamic", label: "Efectos dinámicos", type: "multi", options: ["Movings", "Láseres", "Sin efectos", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
  ],
  fx: [
    { id: "effects", label: "¿Qué efectos imaginas?", type: "multi", help: "Algunos efectos dependen del permiso del recinto.", options: ["Chispas frías", "Humo bajo", "Confeti", "CO₂", "Pirotecnia fría", "Burbujas", "Láser", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
    { id: "moment", label: "¿En qué momento?", type: "multi", options: ["Entrada", "Primer baile", "Apertura de pista", "Final", "Por definir"].map((label) => ({ value: label, label })) },
  ],
  dj: [
    { id: "betunedDj", label: "¿Necesitas DJ de BeTuned?", type: "single", options: yesNo },
    { id: "styles", label: "Estilos musicales", type: "multi", options: ["Open format", "House", "Disco", "Pop", "Urbano", "Electrónica", "Clásicos"].map((label) => ({ value: label, label })) },
    { id: "duration", label: "Duración aproximada del set", type: "single", options: ["2 h", "4 h", "6 h", "Por definir"].map((label) => ({ value: label, label })) },
    { id: "extras", label: "Complementos", type: "multi", options: ["MC", "Saxo en directo", "Percusión", "Cabina DJ", "Ninguno"].map((label) => ({ value: label, label })) },
  ],
  neon: [
    { id: "content", label: "Texto o logo", type: "text", placeholder: "¿Qué debe decir o representar?" },
    { id: "size", label: "Tamaño aproximado", type: "single", options: ["Pequeño", "Mediano", "Gran formato", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
    { id: "colors", label: "Colores", type: "text", placeholder: "Ej. rosa, blanco, multicolor" },
    { id: "placement", label: "Ubicación", type: "single", options: ["Interior", "Exterior", "Ambos"].map((label) => ({ value: label, label })) },
    { id: "pieces", label: "Número de piezas", type: "number", placeholder: "Ej. 1" },
  ],
};

export const categoryQuestions: Record<EventCategory, Question[]> = {
  wedding: [],
  corporate: [
    { id: "type", label: "Tipo de evento", type: "single", options: ["Conferencia", "Gala", "Lanzamiento", "Team building", "Convención", "Feria", "Otro"].map((label) => ({ value: label, label })) },
    { id: "production", label: "Producción necesaria", type: "multi", options: ["Escenario", "Pantallas LED", "Streaming", "Identidad de marca", "Otro"].map((label) => ({ value: label, label })) },
  ],
  club: [
    { id: "venueType", label: "Tipo de local", type: "single", options: ["Club", "Discoteca", "Bar", "Beach club", "Festival"].map((label) => ({ value: label, label })) },
    { id: "format", label: "Formato", type: "single", options: ["Instalación fija", "Evento puntual", "Residencia semanal"].map((label) => ({ value: label, label })) },
    { id: "musicStyle", label: "Estilo musical", type: "text", placeholder: "Ej. house, techno, disco" },
  ],
  private: [
    { id: "occasion", label: "Ocasión", type: "single", options: ["Cumpleaños", "Aniversario", "Fiesta temática", "Graduación", "Otra"].map((label) => ({ value: label, label })) },
    { id: "audienceAge", label: "Edad aproximada del público", type: "single", options: ["Todas las edades", "18–30", "30–50", "50+"].map((label) => ({ value: label, label })) },
    { id: "theme", label: "Temática o dress code", type: "text", placeholder: "Opcional" },
  ],
};

const corporateServiceQuestions: Partial<Record<ServiceId, Question[]>> = {
  sound: [
    { id: "use", label: "¿Para qué se utilizará el sonido?", type: "multi", options: ["Ponencias", "Contenido audiovisual", "Música ambiente", "Actuación en directo"].map((label) => ({ value: label, label })) },
    { id: "zones", label: "¿Qué áreas necesitan cobertura?", type: "text", placeholder: "Auditorio, escenario, zona de networking, foyer…" },
    { id: "microphones", label: "Micrófonos para ponentes y presentadores", type: "number", placeholder: "Cantidad aproximada" },
    { id: "power", label: "Prioridad de audio", type: "single", options: ["Voz y ponencias", "Contenido audiovisual", "Música y show", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
  ],
  lighting: [
    { id: "type", label: "¿Qué debe destacar la iluminación?", type: "multi", options: ["Escenario y ponentes", "Identidad de marca", "Producto", "Cena o networking"].map((label) => ({ value: label, label })) },
    { id: "palette", label: "Colores corporativos", type: "text", placeholder: "Colores de marca o enlace a la guía visual" },
    { id: "outdoor", label: "¿Hay fachada, acceso o photocall que iluminar?", type: "single", options: yesNo },
    { id: "dynamic", label: "Recursos escénicos", type: "multi", options: ["Movings", "Gobos con logotipo", "Láser", "Sin efectos", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
  ],
  fx: [
    { id: "effects", label: "Efectos para reforzar el momento de marca", type: "multi", help: "Validaremos permisos y seguridad con el recinto.", options: ["Confeti corporativo", "Chispas frías", "CO₂", "Humo", "Láser", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
    { id: "moment", label: "¿Cuándo deben activarse?", type: "multi", options: ["Apertura", "Presentación de producto", "Premiación", "Actuación", "Cierre", "Por definir"].map((label) => ({ value: label, label })) },
  ],
};

const clubServiceQuestions: Partial<Record<ServiceId, Question[]>> = {
  sound: [
    { id: "use", label: "Formato musical habitual", type: "multi", options: ["DJ sets", "Live acts", "Música ambiente", "Sesiones híbridas"].map((label) => ({ value: label, label })) },
    { id: "zones", label: "Zonas del club a cubrir", type: "text", placeholder: "Pista principal, cabina, VIP, terraza…" },
    { id: "booth", label: "Configuración de cabina y PA", type: "text", placeholder: "Equipo actual, marcas preferidas o necesidades del rider" },
    { id: "power", label: "Perfil sonoro", type: "single", options: ["Equilibrado", "Alta presión", "Club underground", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
  ],
  lighting: [
    { id: "type", label: "Zonas y elementos de iluminación", type: "multi", options: ["Pista", "Cabina DJ", "Barras y VIP", "Fachada", "Terraza"].map((label) => ({ value: label, label })) },
    { id: "existing", label: "Instalación actual", type: "text", placeholder: "Movings, strobes, láseres, consola o puntos disponibles" },
    { id: "identity", label: "Estética visual del club", type: "text", placeholder: "Oscura, inmersiva, minimal, industrial…" },
    { id: "dynamic", label: "Programación y efectos", type: "multi", options: ["Show sincronizado", "Láser", "Strobes", "Iluminación ambiental", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
  ],
};

const privateServiceQuestions: Partial<Record<ServiceId, Question[]>> = {
  fx: [
    { id: "effects", label: "¿Qué efecto encaja con vuestra celebración?", type: "multi", help: "Te recomendaremos opciones seguras para el espacio.", options: ["Confeti", "Burbujas", "Humo bajo", "Chispas frías", "Láser", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
    { id: "moment", label: "¿En qué momento de la celebración?", type: "multi", options: ["Bienvenida", "Sorpresa", "Tarta", "Apertura de pista", "Final", "Por definir"].map((label) => ({ value: label, label })) },
  ],
};

const weddingServiceQuestions: Partial<Record<ServiceId, Question[]>> = {
  sound: [
    { id: "use", label: "¿Para qué se utilizará el sonido?", type: "multi", options: ["Música ambiente", "Ceremonia", "Discursos", "DJ y baile"].map((label) => ({ value: label, label })) },
    { id: "zones", label: "Espacios que necesitan sonido", type: "text", placeholder: "Ceremonia, aperitivo, banquete o discoteca" },
    { id: "microphones", label: "Micrófonos necesarios", type: "number", placeholder: "Cantidad aproximada" },
    { id: "power", label: "Nivel de energía", type: "single", options: ["Ambiente", "Celebración", "Discoteca", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
  ],
  lighting: [
    { id: "type", label: "Tipo de iluminación", type: "multi", options: ["Ceremonia", "Ambiental", "Arquitectónica", "Banquete", "Discoteca"].map((label) => ({ value: label, label })) },
    { id: "palette", label: "Ambiente o paleta", type: "text", placeholder: "Describe colores, materiales y atmósfera de la boda" },
    { id: "outdoor", label: "¿Iluminamos fachada, jardín o árboles?", type: "single", options: yesNo },
    { id: "dynamic", label: "Iluminación para la discoteca", type: "multi", options: ["Movings", "Láseres", "Luz ambiental", "Sin efectos", "Necesito asesoramiento"].map((label) => ({ value: label, label })) },
  ],
};

export function getServiceQuestions(serviceId: ServiceId, category: EventCategory | "") {
  const byCategory = category === "corporate" ? corporateServiceQuestions : category === "club" ? clubServiceQuestions : category === "private" ? privateServiceQuestions : category === "wedding" ? weddingServiceQuestions : {};
  return byCategory[serviceId] ?? serviceQuestions[serviceId];
}
