import Image from "next/image";
import Reach from "./reach";
import Graduation from "./graduation";
import Hero from "./hero";
import Universities from "./universities";

// Keep editorial data separate from the sticky layout for later CMS integration.
const steps = [
  [
    "Find your direction",
    "Bring your academic results, budget and career goals to a counselling session. Together we’ll narrow down destinations and subjects.",
    "day",
  ],
  [
    "Shortlist courses",
    "Compare entry requirements, tuition fees, scholarships and start dates. We’ll help you choose courses that fit your plans.",
    "london",
  ],
  [
    "Apply to university",
    "Organise transcripts, references and personal statements. We’ll review your documents and help you track offers and deadlines.",
    "toronto",
  ],
  [
    "Review your offer",
    "Check the conditions, deposit deadline and documents your university still needs before you accept a place.",
    "day",
  ],
  [
    "Prepare for your visa",
    "We’ll walk through your document checklist and refer you to authorised professionals for individual migration advice.",
    "auckland",
  ],
  [
    "Get ready to leave",
    "Plan accommodation, travel and your first week on campus with a pre-departure briefing.",
    "sydney",
  ],
];

// Render the journey and contact details on the server for immediate access.
export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Universities />
        {/* Count the same steps students see below. */}
        <Reach steps={steps.length} />
        <section id="services" className="wrap journey">
          <p className="label">Our services</p>
          <h2>From first questions to campus.</h2>
          {steps.map(([title, copy, image], i) => (
            <article key={title} style={{ top: 100 + i * 18 }}>
              <div>
                <small>
                  STEP 0{i + 1} / 0{steps.length}
                </small>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
              <Image
                src={"/landing/" + image + ".webp"}
                alt=""
                width={800}
                height={480}
                sizes="(max-width:760px) 90vw, 45vw"
              />
            </article>
          ))}
        </section>
        <section id="about" className="wrap about">
          <div>
            <p className="label">About Eduvion Global</p>
            <h2>Where global futures begin.</h2>
          </div>
          <p>
            Based in Gulshan, Dhaka, we help students and their families weigh
            the costs, requirements and opportunities of studying abroad. Our
            counsellors explain each option so you can decide what fits your
            goals.
          </p>
        </section>
        {/* Answer practical questions from the website brief before the consultation. */}
        <section className="wrap questions">
          <p className="label">Student questions</p>
          <h2>Before you apply</h2>
          <details>
            <summary>
              What should I bring to my first counselling session?
            </summary>
            <p>
              Bring your latest academic results, English test scores if
              available, a rough budget and any courses you’re considering. We
              can start with your interests if you haven’t chosen a subject yet.
            </p>
          </details>
          <details>
            <summary>How can I compare scholarships?</summary>
            <p>
              Ask your counsellor to help you compare eligibility, deadlines and
              renewal conditions. Check how much tuition remains after each
              award and budget separately for accommodation, insurance and
              travel.
            </p>
          </details>
          <details>
            <summary>What happens after I receive an offer?</summary>
            <p>
              We’ll go through the conditions and deadlines with you, then help
              you plan your documents, accommodation and arrival. For individual
              migration advice, we can refer you to an authorised professional.
            </p>
          </details>
        </section>
      </main>
      <footer id="contact">
        <Graduation />
        <div className="wrap">
          <div className="contact">
            <div>
              <p className="label">Talk to a counsellor</p>
              <h2>Where will you go?</h2>
              <a className="cta" href="https://wa.me/8801886111080">
                Chat on WhatsApp <span>↗</span>
              </a>
            </div>
          </div>
          <div className="details">
            <address>
              Crystal Palace, House SE (D) 22, Road 140
              <br />
              Gulshan South Avenue, Gulshan-1, Dhaka 1212
            </address>
            <div>
              <a href="tel:+8801886111080">+880 1886 111 080</a>
              <br />
              <a href="mailto:info@eduvion-global.com">
                info@eduvion-global.com
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
