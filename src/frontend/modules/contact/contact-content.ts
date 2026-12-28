export const contactIntents = [
  {
    id: "consultation",
    label: "Book a session",
    topic: "Book a consultation",
  },
  {
    id: "study",
    label: "Study abroad",
    topic: "Study abroad counselling",
  },
  {
    id: "migration",
    label: "Migration",
    topic: "Migration Services",
  },
  {
    id: "general",
    label: "General",
    topic: "General enquiry",
  },
] as const;

export const contactFaqs = [
  {
    question: "Should I contact you before visiting the Gulshan office?",
    answer:
      "Yes — call or message us first so we can confirm a time with a counsellor at our Crystal Palace office in Gulshan-1, Dhaka.",
  },
  {
    question: "What should I include in my first message?",
    answer:
      "Share your preferred destination (or tell us you are still deciding), the topic you want to discuss, and any academic results, English scores or timelines you already have in mind.",
  },
  {
    question: "What happens after I send my message?",
    answer:
      "Online delivery is currently unavailable. Email our counsellors with your topic and preferred destination so they can help you plan your next step.",
  },
  {
    question: "Can you advise on visas and migration pathways?",
    answer:
      "We help students prepare documentation, financial evidence checklists and interview practice. For individual migration advice, we provide initial orientation and refer you to authorised professionals.",
  },
] as const;
