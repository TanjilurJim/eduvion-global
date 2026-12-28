import { Send } from "lucide-react";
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
        <div className="overviewActions">
          <Link className="migrationJump" href="/services#migration-services">
            Migration Services <Send size={16} aria-hidden="true" />
          </Link>
          <Button asChild>
            <Link href="/services">
              Explore all services
              <span aria-hidden="true">↗</span>
            </Link>
          </Button>
        </div>
      </div>
      <ServiceCards items={services} />
    </section>
  );
}
