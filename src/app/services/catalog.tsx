import Link from "next/link";
import ServiceCards from "./service-cards";

// Share names and stable anchors between the homepage and the service guide.
export const services = [
  [
    "counselling",
    "Study abroad counselling",
    "Bring your academic results, English level, budget and career goals. We’ll compare destinations and explain which options fit your circumstances.",
  ],
  [
    "selection",
    "University & course selection",
    "Compare entry requirements, subjects, campus locations and tuition costs. We’ll help you build a shortlist of universities and colleges.",
  ],
  [
    "admission",
    "Admission support",
    "We’ll review transcripts and references, guide your statement of purpose and follow up on your application. When an offer arrives, we’ll explain its conditions and deadlines.",
  ],
  [
    "scholarship-guidance",
    "Scholarship guidance",
    "Explore scholarships and tuition discounts. Check eligibility and renewal conditions, then compare the remaining cost of each course.",
  ],
  [
    "visa",
    "Visa support",
    "Prepare a document checklist, organise financial evidence and practise interview questions. We refer individual migration advice to authorised professionals.",
  ],
  [
    "departure",
    "Pre-departure support",
    "Plan accommodation, travel and your first week on campus. Bring your questions about arrival arrangements and student life.",
  ],
  [
    "loans",
    "Education loans",
    "Discuss the study costs you need to cover and prepare questions about documents, repayment and timelines for your lender.",
  ],
  [
    "insurance",
    "Health insurance",
    "Identify the cover information requested by your institution and the dates to check with your insurer before travelling.",
  ],
  [
    "payments",
    "Money transfers",
    "Review tuition deadlines and payment instructions on your offer. Confirm fees, recipient details and transfer times directly with your bank.",
  ],
] as const;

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
        <Link className="cta" href="/services">
          Explore all services
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <ServiceCards items={services} />
    </section>
  );
}
