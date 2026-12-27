import { Button } from "@/frontend/shared/components/ui/button";
import Link from "next/link";
import ServiceCards from "./service-cards";
import { services } from "../content/catalog";

// Present all nine services as an interactive card grid linking directly to each guide section.
export function ServiceOverview() {
  return (
    <section className="wrap overview" id="services">
      <div className="overviewHead">
        <div>
          <p className="label">Our services</p>
          <h2>
            How we can <em>help.</em>
          </h2>
        </div>
        <Button asChild>
          <Link href="/services">
            Explore all services
            <span aria-hidden="true">↗</span>
          </Link>
        </Button>
      </div>
      <ServiceCards items={services} />
    </section>
  );
}
