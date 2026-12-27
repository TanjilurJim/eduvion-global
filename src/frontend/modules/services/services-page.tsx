import SiteNav from "@/frontend/shared/components/layout/site-nav";
import { PageBanner } from "@/frontend/shared/components/common/page-banner";
import { ServiceGuide } from "@/frontend/modules/services/components/service-guide";

export default function Services() {
  return (
    <div id="top">
      <SiteNav activeRoute="services" />
      <main className="guide subPage">
        <PageBanner
          label="Our services"
          title={<>Student <em>services.</em></>}
          image="/landing/services-banner.jpg"
          href="/about"
          linkLabel="About Eduvion"
        >
          Clear, end-to-end support from your first counselling session to
          offer review, visa preparation and getting ready to fly.
        </PageBanner>
        <ServiceGuide />
      </main>
    </div>
  );
}
