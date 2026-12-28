import { Compass, Send, UsersRound } from "lucide-react";
import { Button } from "@/frontend/shared/components/ui/button";

const enquiry = "Hello Eduvion, I’d like to ask about Migration Services and arrange an initial conversation.";

export function MigrationServices() {
  return (
    <section id="migration-services" className="migrationServices" aria-labelledby="migration-title" tabIndex={-1}>
      <div className="wrap">
        <div>
          <p className="label">Beyond your studies</p>
          <h2 id="migration-title">Migration <em>Services</em></h2>
          <p>Thinking about where to live and work after graduation? Tell us where you’d like to go, what you’re studying and when you expect to finish.</p>
          <Button asChild variant="wave">
            <a href={"https://wa.me/8801886111080?text=" + encodeURIComponent(enquiry)}
              aria-label="Ask on WhatsApp about Migration Services">
              Ask on WhatsApp <Send size={17} aria-hidden="true" />
            </a>
          </Button>
        </div>
        <div className="migrationSteps">
          <div>
            <Compass aria-hidden="true" />
            <div>
              <h3>Initial orientation</h3>
              <p>Talk through your study plans and longer-term goals. We’ll help you identify the questions to ask about your preferred destination.</p>
            </div>
          </div>
          <div>
            <UsersRound aria-hidden="true" />
            <div>
              <h3>Professional referrals</h3>
              <p>For advice about your eligibility or a specific migration pathway, we can refer you to an authorised professional.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
