import { z } from "zod";

export const categorySchema = z.object({
  category: z.string().min(1, "Elige el tipo de evento para continuar."),
});

export const venueSchema = z.object({
  venue: z.string(),
  noVenue: z.boolean(),
  eventDate: z.string(),
  dateTbd: z.boolean(),
  approximateDate: z.string(),
  spaceType: z.string(),
}).superRefine((value, context) => {
  if (!value.noVenue && !value.venue.trim()) context.addIssue({ code: "custom", path: ["venue"], message: "Indica el lugar o marca que aún no lo tienes." });
  if (!value.dateTbd && !value.eventDate) context.addIssue({ code: "custom", path: ["eventDate"], message: "Elige una fecha o marca que está por definir." });
});

export const scheduleSchema = z.object({
  attendees: z.coerce.number().min(1, "Indica una estimación de asistentes."),
});

export const servicesSchema = z.object({
  services: z.array(z.string()).min(1, "Elige al menos un servicio."),
});

export const contactSchema = z.object({
  contactMethod: z.string().min(1, "Elige cómo prefieres que contactemos contigo."),
  phone: z.string(),
}).superRefine((value, context) => {
  if (["phone", "whatsapp"].includes(value.contactMethod) && value.phone.replace(/\D/g, "").length < 8) {
    context.addIssue({ code: "custom", path: ["phone"], message: "Añade un teléfono con prefijo de país." });
  }
});

export const privacySchema = z.object({
  privacyAccepted: z.literal(true, { error: "Necesitamos tu consentimiento para enviar la solicitud." }),
});
