import { PageFaqSection } from "@/frontend/shared/components/common/page-faq-section";
import SiteNav from "@/frontend/shared/components/layout/site-nav";
import { CmsPageBanner } from "@/frontend/shared/components/common/cms-page-banner";
import { AboutMotion } from "@/frontend/modules/about/components/about-motion";
import { AboutSections } from "@/frontend/modules/about/components/about-sections";

export default function AboutPage() {
  return (
    <div id="top">
      <SiteNav activeRoute="about" />
      <AboutMotion>
        <main className="subPage">
          <CmsPageBanner
            bannerKey="about"
            fallback={{
              label: "About Eduvion Global",
              titlePrefix: "Where global",
              titleEmphasis: "futures",
              titleSuffix: "begin.",
              description:
                "A Bangladesh-based international education and migration pathways consultancy helping students and families turn global study plans into clear, achievable steps.",
              href: "/services",
              linkLabel: "Explore services",
            }}
          />
          <AboutSections />
          <PageFaqSection pageKey="about" />
        </main>
      </AboutMotion>
    </div>
  );
}
