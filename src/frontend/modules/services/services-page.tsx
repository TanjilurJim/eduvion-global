import { PageFaqSection } from "@/frontend/shared/components/common/page-faq-section";
import { ServiceMotion } from "./components/service-motion";
import SiteNav from "@/frontend/shared/components/layout/site-nav";
import { CmsPageBanner } from "@/frontend/shared/components/common/cms-page-banner";
import { ServiceGuide } from "@/frontend/modules/services/components/service-guide";

export default function Services() {
  return (
    <div id="top">
      <SiteNav activeRoute="services" />
      <ServiceMotion>
        <CmsPageBanner
          bannerKey="services"
          fallback={{
            label: "Our services",
            titlePrefix: "From shortlist to",
            titleEmphasis: "takeoff.",
            description:
              "Compare courses, prepare your application and plan your move abroad with a counsellor in Dhaka.",
            imageUrl: "/landing/services-banner.jpg",
            href: "#service-guide",
            linkLabel: "Browse services",
          }}
        />
        <ServiceGuide />
        <PageFaqSection pageKey="services" />
      </ServiceMotion>
    </div>
  );
}
