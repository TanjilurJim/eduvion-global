import { regions } from "../home/content/destinations";
import { services } from "../services/content/catalog";

export const DEFAULT_CONSULTATION_TOPIC = "Book a consultation";
export const STILL_DECIDING_LABEL = "Still deciding";

export const ALLOWED_TOPICS = [
  DEFAULT_CONSULTATION_TOPIC,
  ...services.map(([, title]) => title),
  "Migration Services",
  "General enquiry",
] as const;

export const ALLOWED_DESTINATIONS = regions.flatMap((region) => [...region.countries]);

export const ENQUIRY_LIMITS = {
  name: 80,
  email: 120,
  phone: 40,
  message: 1500,
} as const;

export type EnquiryPayload = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  country: string;
  message: string;
  website?: string;
};

export type ValidatedEnquiry = {
  name: string;
  email: string;
  phone: string;
  topic: string;
  country: string;
  destinationLabel: string;
  subject: string;
  message: string;
};

function sanitizeSingleLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function buildEnquirySubject(topic: string, country: string) {
  const safeTopic = sanitizeSingleLine(topic) || DEFAULT_CONSULTATION_TOPIC;
  const safeCountry = sanitizeSingleLine(country) || STILL_DECIDING_LABEL;
  return `${safeTopic} — ${safeCountry}`;
}

export function validateEnquiry(input: unknown):
  | { ok: true; data: ValidatedEnquiry; spam: boolean }
  | { ok: false; error: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Please check your details and try again." };
  }

  const raw = input as Record<string, unknown>;
  const str = (key: string) => (typeof raw[key] === "string" ? raw[key] : "");

  // Silent honeypot for automated form bots.
  if (str("website").trim().length > 0) {
    return {
      ok: true,
      spam: true,
      data: {
        name: "",
        email: "",
        phone: "",
        topic: DEFAULT_CONSULTATION_TOPIC,
        country: "",
        destinationLabel: STILL_DECIDING_LABEL,
        subject: buildEnquirySubject(DEFAULT_CONSULTATION_TOPIC, ""),
        message: "",
      },
    };
  }

  const name = sanitizeSingleLine(str("name")).slice(0, ENQUIRY_LIMITS.name);
  const email = sanitizeSingleLine(str("email")).slice(0, ENQUIRY_LIMITS.email);
  const phone = sanitizeSingleLine(str("phone")).slice(0, ENQUIRY_LIMITS.phone);
  const rawTopic = sanitizeSingleLine(str("topic"));
  const rawCountry = sanitizeSingleLine(str("country"));
  const message = str("message").trim().slice(0, ENQUIRY_LIMITS.message);

  if (!name) {
    return { ok: false, error: "Please enter your name." };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!(ALLOWED_TOPICS as readonly string[]).includes(rawTopic)) {
    return { ok: false, error: "Please choose a topic from the list." };
  }
  if (rawCountry && !ALLOWED_DESTINATIONS.includes(rawCountry)) {
    return { ok: false, error: "Please choose a valid destination." };
  }
  if (message.length < 10) {
    return { ok: false, error: "Please write a short message (at least 10 characters)." };
  }

  const destinationLabel = rawCountry || STILL_DECIDING_LABEL;
  return {
    ok: true,
    spam: false,
    data: {
      name,
      email,
      phone,
      topic: rawTopic,
      country: rawCountry,
      destinationLabel,
      subject: buildEnquirySubject(rawTopic, rawCountry),
      message,
    },
  };
}
