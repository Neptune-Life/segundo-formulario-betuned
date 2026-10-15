import type { Draft, PortfolioMedia } from "../types";

// TODO: conectar con Supabase y sustituir localStorage por el cliente real.
// Query prevista: supabase.from('profiles').select('*').eq('id', userId).single()
export async function getCurrentUser() {
  return { id: "mock-user-1", first_name: "Laura", last_name: "Martínez", email: "laura@ejemplo.com" };
}

// TODO: conectar con Supabase.
// Upsert previsto: supabase.from('event_requests').upsert({ user_id, status:'draft', current_step, progress_pct, category, answers, last_saved_at: new Date() })
export async function saveDraft(draft: Draft) {
  localStorage.setItem("betuned-budget-draft", JSON.stringify({ ...draft, lastSavedAt: new Date().toISOString() }));
  await new Promise((resolve) => setTimeout(resolve, 260));
  return { ok: true };
}

// TODO: conectar con Supabase.
// Query prevista: supabase.from('event_requests').select('*').eq('user_id', userId).eq('status','draft').maybeSingle()
export async function loadDraft(userId: string): Promise<Draft | null> {
  const stored = localStorage.getItem("betuned-budget-draft");
  if (!stored) return null;
  const parsed = JSON.parse(stored) as Draft;
  return parsed.userId === userId ? parsed : null;
}

const venueMedia: Record<string, PortfolioMedia[]> = {
  "castell-de-sant-marcal": [
    { id: "sm-1", venueId: "castell-de-sant-marcal", type: "photo", title: "Iluminación arquitectónica", url: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1600&q=86", thumbnailUrl: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=700&q=76" },
    { id: "sm-2", venueId: "castell-de-sant-marcal", type: "photo", title: "Cena bajo las luces", url: "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1600&q=86", thumbnailUrl: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=700&q=76" },
    { id: "sm-3", venueId: "castell-de-sant-marcal", type: "video", title: "Show de luces", url: "https://storage.googleapis.com/coverr-main/mp4/Mt_Baker.mp4", thumbnailUrl: "https://images.unsplash.com/photo-1496024840928-4c417adf211d?auto=format&fit=crop&w=700&q=76" },
  ],
  "caves-codorniu": [
    { id: "cc-1", venueId: "caves-codorniu", type: "photo", title: "Bolas de discoteca", url: "https://images.unsplash.com/photo-1571266028243-d220c9c3b2d2?auto=format&fit=crop&w=1600&q=86", thumbnailUrl: "https://images.unsplash.com/photo-1571266028243-d220c9c3b2d2?auto=format&fit=crop&w=700&q=76" },
    { id: "cc-2", venueId: "caves-codorniu", type: "photo", title: "Banda en directo", url: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1600&q=86", thumbnailUrl: "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=700&q=76" },
  ],
  "mas-batlle": [
    { id: "mb-1", venueId: "mas-batlle", type: "photo", title: "Pista llena", url: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1600&q=86", thumbnailUrl: "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=700&q=76" },
  ],
  "opium-barcelona": [
    { id: "op-1", venueId: "opium-barcelona", type: "photo", title: "Neón y tubos LED", url: "https://images.unsplash.com/photo-1578736641330-3155e606cd40?auto=format&fit=crop&w=1600&q=86", thumbnailUrl: "https://images.unsplash.com/photo-1578736641330-3155e606cd40?auto=format&fit=crop&w=700&q=76" },
  ],
};

const venueAliases: Record<string, string> = {
  "castell de sant marçal": "castell-de-sant-marcal",
  "castell de sant marcal": "castell-de-sant-marcal",
  "caves codorníu": "caves-codorniu",
  "caves codorniu": "caves-codorniu",
  "mas batlle": "mas-batlle",
  "opium barcelona": "opium-barcelona",
};

// TODO: conectar con Supabase.
// Query prevista: portfolio_venues por place_id/aliases y join con portfolio_media.
export async function getPortfolioMediaByVenue(placeIdOrName: string): Promise<PortfolioMedia[]> {
  const key = venueAliases[placeIdOrName.trim().toLowerCase()] ?? placeIdOrName;
  await new Promise((resolve) => setTimeout(resolve, 320));
  return venueMedia[key] ?? [];
}

// TODO: conectar con Supabase Edge Function para validar, persistir y notificar al equipo.
// Llamada prevista: supabase.functions.invoke('submit-event-request', { body: request })
export async function submitRequest(request: Draft) {
  localStorage.removeItem("betuned-budget-draft");
  await new Promise((resolve) => setTimeout(resolve, 800));
  localStorage.removeItem("betuned-budget-draft");
  return { id: `mock-${Date.now()}`, status: "submitted", request };
}

export const mockVenues = ["Castell de Sant Marçal", "Caves Codorníu", "Mas Batlle", "Opium Barcelona", "Palau de Pedralbes", "Finca privada"];
