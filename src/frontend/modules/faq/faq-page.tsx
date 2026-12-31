"use client";

import { CmsPageBanner } from "@/frontend/shared/components/common/cms-page-banner";
import { FaqItem } from "@/frontend/shared/components/common/faq-item";
import { useSiteData } from "@/frontend/shared/components/common/site-data-context";
import SiteNav from "@/frontend/shared/components/layout/site-nav";

export default function FaqPage() {
  const { pageFaqs, faq } = useSiteData();
  const data = pageFaqs.faq ?? faq;

  return (
    <div id="top">
      <SiteNav />
      <main className="subPage">
        <CmsPageBanner
          bannerKey="faq"
          fallback={{
            label: "Help & FAQs",
            titlePrefix: "Frequently asked",
            titleEmphasis: "questions.",
            description:
              "Clear answers about study abroad counselling, applications, scholarships, and preparing for departure.",
            href: "/contact#consultation",
            linkLabel: "Ask a counsellor",
          }}
        />
        <section id="faq" className="wrap questions">
          <p className="label">{data.eyebrow}</p>
          <h2>{data.heading}</h2>
          {data.items.map((item, idx) => (
            <FaqItem
              key={item.question + idx}
              question={item.question}
              initiallyOpen={idx === 0}
            >
              {item.answer}
            </FaqItem>
          ))}
        </section>
      </main>
    </div>
  );
}
