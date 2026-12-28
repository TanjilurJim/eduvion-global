import type { CSSProperties } from "react";
import Link from "next/link";
import {
  BookOpen, FileCheck2, GraduationCap, Landmark, Luggage,
  MessagesSquare, Send, ShieldCheck, TicketsPlane, Wallet,
} from "lucide-react";
import { Button } from "@/frontend/shared/components/ui/button";
import { FaqItem } from "@/frontend/shared/components/common/faq-item";
import { guide, preparation } from "../content/guide";
import { CardArt, visuals } from "./service-art";
import { MigrationServices } from "./migration-services";
import { ServiceIndex } from "./service-index";

const icons = {
  counselling: MessagesSquare,
  selection: BookOpen,
  "scholarship-guidance": GraduationCap,
  admission: FileCheck2,
  loans: Landmark,
  visa: TicketsPlane,
  payments: Wallet,
  insurance: ShieldCheck,
  departure: Luggage,
};

export function ServiceGuide() {
  return (
    <>
      <section className="wrap servicesPath" id="service-guide">
        <div className="servicesIntro">
          <div>
            <p className="label">Student services</p>
            <h2>Where are you <em>now?</em></h2>
          </div>
          <div>
            <p>Choose the step that fits your plans. See what to bring to your appointment and what you can work on with a counsellor.</p>
            <a className="migrationJump" href="#migration-services">
              Migration Services <Send size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="servicesLayout">
          <ServiceIndex />
          <div className="servicePanels">
            {guide.map(({ id, name, description, stage }, i) => {
              const Icon = icons[id];
              const { bring, takeaway } = preparation[id];
              const { accent, path } = visuals[id];
              return (
                <article id={id} key={id} tabIndex={-1} className="servicePanel" style={{ "--accent": accent } as CSSProperties}>
                  <div className="servicePanelHead">
                    <CardArt path={path} />
                    <div className="serviceStep">
                      <Icon size={28} strokeWidth={1.6} aria-hidden="true" />
                      <span>{String(i + 1).padStart(2, "0")} / {stage}</span>
                    </div>
                    <h3>{name}</h3>
                  </div>
                  <div className="servicePanelBody">
                    <p>{description}</p>
                    <dl>
                      <div><dt>What to bring</dt><dd>{bring}</dd></div>
                      <div><dt>What you’ll work on</dt><dd>{takeaway}</dd></div>
                    </dl>
                    <Button asChild variant="wave">
                      <a href={"https://wa.me/8801886111080?text=" + encodeURIComponent(
                        "Hello Eduvion, I’d like to ask about " + name + ".",
                      )} aria-label={`Ask on WhatsApp about ${name}`}>
                        Ask on WhatsApp <Send size={17} aria-hidden="true" />
                      </a>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <MigrationServices />
      <section className="serviceQuestions">
        <div className="wrap">
          <div>
            <p className="label">Common questions</p>
            <h2>Before we <em>meet.</em></h2>
            <Link href="/destinations">Explore destinations <Send size={16} aria-hidden="true" /></Link>
          </div>
          <div>
            <FaqItem question="Can I start without a country in mind?">
              Yes. Bring a subject you enjoy, your latest results and a rough budget. We can use those to compare a few destinations together.
            </FaqItem>
            <FaqItem question="What if I already have an offer?">
              Bring your offer letter and any deadlines. We can review the conditions with you and identify what still needs attention before you accept.
            </FaqItem>
            <FaqItem question="How do I prepare for a scholarship discussion?">
              List the courses you’re considering and gather your results, awards and examples of relevant work. We can compare the costs that remain after each award.
            </FaqItem>
          </div>
        </div>
      </section>
    </>
  );
}
