import type { Metadata } from "next";
import FaqPage from "@/frontend/modules/faq/faq-page";

export const metadata: Metadata = {
  title: "FAQ — Eduvion Global",
  description:
    "Answers to common questions about studying abroad, applications, scholarships, and counselling with Eduvion Global.",
};

export default function Page() {
  return <FaqPage />;
}
