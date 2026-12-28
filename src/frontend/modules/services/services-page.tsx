import { ServiceMotion } from "./components/service-motion";
import SiteNav from "@/frontend/shared/components/layout/site-nav";
import { PageBanner } from "@/frontend/shared/components/common/page-banner";
import { ServiceGuide } from "@/frontend/modules/services/components/service-guide";

export default function Services() {
  return (
    <div id="top">
      <SiteNav activeRoute="services" />
      <ServiceMotion>
        <PageBanner
          label="Our services"
          title={<>From shortlist <br />to <em>takeoff.</em></>}
          image="/landing/services-banner.jpg"
          href="#service-guide"
          linkLabel="Browse services"
        >
          Compare courses, prepare your application and plan your move abroad with a counsellor in Dhaka.
        </PageBanner>
        <ServiceGuide />
      </ServiceMotion>
    </div>
  );
}
