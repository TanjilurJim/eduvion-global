import { CmsPageBanner } from "@/frontend/shared/components/common/cms-page-banner";
import { FaqItem } from "@/frontend/shared/components/common/faq-item";
import SiteNav from "@/frontend/shared/components/layout/site-nav";

import type { PageBlock } from "@/modules/cms/page-block";

export type LayoutData = { title: string; slug: string; description: string; blocks: PageBlock[] };

// Share markup between the public route and isolated admin preview to keep responsive layouts identical.
export function CustomLayout({ page }: { page: LayoutData }) {
  return (
    <div id="top">
      <SiteNav />
      <main className="subPage">
        <CmsPageBanner bannerKey={page.slug} fallback={{
          label: "Eduvion Global", titlePrefix: "", titleEmphasis: page.title,
          description: page.description, href: "/services", linkLabel: "Explore services",
        }} />
        {page.blocks.map((block) => block.type === "faq" ? (
          <section className="wrap questions" id="faq" key={block.id}>
            <p className="label">{block.eyebrow}</p>
            <h2>{block.heading}</h2>
            {block.items.map((item, index) => (
              <FaqItem key={index} question={item.question}>{item.answer}</FaqItem>
            ))}
          </section>
        ) : (
          <section className="wrap questions" key={block.id}>
            <h2>{block.heading}</h2>
            <p style={{ whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{block.body}</p>
          </section>
        ))}
      </main>
    </div>
  );
}
