export type EventCategory = "wedding" | "corporate" | "club" | "private";
export type ServiceId = "sound" | "lighting" | "fx" | "dj" | "neon";

export type EventAnswers = {
  category: EventCategory | "";
  venue: string;
  venuePlaceId: string;
  noVenue: boolean;
  eventDate: string;
  dateTbd: boolean;
  approximateDate: string;
  spaceType: "interior" | "exterior" | "mixed" | "";
  startTime: string;
  endTime: string;
  attendees: number;
  accessTime: string;
  categoryDetails: Record<string, unknown>;
  services: ServiceId[];
  serviceDetails: Partial<Record<ServiceId, Record<string, unknown>>>;
  hasArtists: boolean | null;
  artistCount: number;
  artistType: string;
  riderUrl: string;
  riderFileName: string;
  specificEquipment: string;
  hasMc: boolean;
  hasSpeeches: boolean;
  hasAv: boolean;
  artistNotes: string;
  budgetMin: number;
  budgetMax: number;
  budgetRecommendation: boolean;
  budgetMode: "recommend" | "known" | "";
  budgetFlexibility: "closed" | "flexible" | "";
  priorities: ServiceId[];
  specialRequests: string;
  inspirationUrl: string;
  inspirationLinks: string[];
  inspirationFileNames: string[];
  restrictions: string;
  contactMethod: "email" | "phone" | "whatsapp" | "";
  contactTime: string;
  phone: string;
  privacyAccepted: boolean;
};

export type Draft = {
  userId: string;
  currentStep: string;
  category: EventCategory | "";
  answers: EventAnswers;
  progressPct: number;
  lastSavedAt?: string;
};

export type PortfolioMedia = {
  id: string;
  venueId: string;
  type: "photo" | "video";
  url: string;
  thumbnailUrl: string;
  title: string;
};

export const defaultAnswers: EventAnswers = {
  category: "",
  venue: "",
  venuePlaceId: "",
  noVenue: false,
  eventDate: "",
  dateTbd: false,
  approximateDate: "",
  spaceType: "",
  startTime: "18:00",
  endTime: "02:00",
  attendees: 0,
  accessTime: "",
  categoryDetails: {},
  services: [],
  serviceDetails: {},
  hasArtists: null,
  artistCount: 1,
  artistType: "",
  riderUrl: "",
  riderFileName: "",
  specificEquipment: "",
  hasMc: false,
  hasSpeeches: false,
  hasAv: false,
  artistNotes: "",
  budgetMin: 0,
  budgetMax: 0,
  budgetRecommendation: false,
  budgetMode: "",
  budgetFlexibility: "",
  priorities: [],
  specialRequests: "",
  inspirationUrl: "",
  inspirationLinks: [],
  inspirationFileNames: [],
  restrictions: "",
  contactMethod: "email",
  contactTime: "",
  phone: "",
  privacyAccepted: false,
};
