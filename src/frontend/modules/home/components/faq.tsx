import { FaqItem } from "@/frontend/shared/components/common/faq-item";

export function FAQ() {
  return (
    <section id="faq" className="wrap questions">
      <p className="label">Student questions</p>
      <h2>Before you apply</h2>
      <FaqItem question="What should I bring to my first counselling session?">
        Bring your latest academic results, English test scores if
        available, a rough budget and any courses you’re considering. We
        can start with your interests if you haven’t chosen a subject yet.
      </FaqItem>
      <FaqItem question="How can I compare scholarships?">
        Ask your counsellor to help you compare eligibility, deadlines and
        renewal conditions. Check how much tuition remains after each
        award and budget separately for accommodation, insurance and
        travel.
      </FaqItem>
      <FaqItem question="What happens after I receive an offer?">
        We’ll go through the conditions and deadlines with you, then help
        you plan your documents, accommodation and arrival. For individual
        migration advice, we can refer you to an authorised professional.
      </FaqItem>
    </section>
  );
}
