"use client";

import { FaqItem } from "./faq-item";
import { useSiteData } from "./site-data-context";

/**
 * Renders an FAQ section assigned to any page (e.g. about, services, destinations)
 * when created and marked visible in Site Settings → FAQs or Sections.
 */
export function PageFaqSection({ pageKey }: { pageKey: string }) {
  const { pageFaqs } = useSiteData();
  const data = pageFaqs[pageKey];
  if (!data || !data.items || data.items.length === 0) return null;

  return (
    <section id="faq" className="wrap questions">
      <p className="label">{data.eyebrow}</p>
      <h2>{data.heading}</h2>
      {data.items.map((item, idx) => (
        <FaqItem key={item.question + idx} question={item.question}>
          {item.answer}
        </FaqItem>
      ))}
    </section>
  );
}
