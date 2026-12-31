"use client";

import { FaqItem } from "@/frontend/shared/components/common/faq-item";
import { useSiteData } from "@/frontend/shared/components/common/site-data-context";

export function FAQ() {
  const { faq } = useSiteData();
  return (
    <section id="faq" className="wrap questions">
      <p className="label">{faq.eyebrow}</p>
      <h2>{faq.heading}</h2>
      {faq.items.map((item, idx) => (
        <FaqItem key={item.question + idx} question={item.question}>
          {item.answer}
        </FaqItem>
      ))}
    </section>
  );
}
