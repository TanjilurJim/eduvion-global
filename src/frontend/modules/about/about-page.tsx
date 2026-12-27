import SiteNav from "@/frontend/shared/components/layout/site-nav";
import { PageBanner } from "@/frontend/shared/components/common/page-banner";
import { AboutMotion } from "@/frontend/modules/about/components/about-motion";
import { AboutSections } from "@/frontend/modules/about/components/about-sections";

export default function AboutPage() {
  return (
    <div id="top">
      <SiteNav activeRoute="about" />
      <AboutMotion>
        <main className="subPage">
          <PageBanner
            label="About Eduvion Global"
            title={
              <>
                Where global <em>futures</em> begin.
              </>
            }
            href="/services"
            linkLabel="Explore services"
          >
            A Bangladesh-based international education and migration pathways
            consultancy helping students and families turn global study plans
            into clear, achievable steps.
          </PageBanner>
          <AboutSections />
        </main>
      </AboutMotion>
    </div>
  );
}
