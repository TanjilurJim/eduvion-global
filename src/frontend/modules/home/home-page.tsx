import { WhyEduvion, Courses, Scholarships } from "@/frontend/modules/home/components/study-options";
import Reach from "@/frontend/modules/home/components/reach";
import { ServiceOverview } from "@/frontend/modules/services/components/service-overview";
import Hero from "@/frontend/modules/home/components/hero";
import Universities from "@/frontend/modules/home/components/universities";
import { steps } from "@/frontend/modules/home/content/steps";
import { ApplicationProcess } from "@/frontend/modules/home/components/application-process";
import { FAQ } from "@/frontend/modules/home/components/faq";

export default function Home() {
  return (
    <main>
      <Hero />
      <Universities />
      {/* Explain the counselling approach before asking visitors to choose. */}
      <WhyEduvion />
      {/* Count the same steps students see below. */}
      <Reach steps={steps.length} />
      <Courses />
      <Scholarships />
      <ServiceOverview />
      <ApplicationProcess />
      <FAQ />
    </main>
  );
}
