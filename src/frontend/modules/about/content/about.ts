export const aboutJumpLinks = [
  ["who-we-are", "Who we are"],
  ["mission-vision", "Mission & vision"],
  ["goals", "Our goals"],
  ["global-reach", "Countries we serve"],
  ["our-process", "Our process"],
  ["why-choose", "Why choose Eduvion"],
  ["visit-office", "Visit our office"],
] as const;

export const focusAreas = [
  [
    "Education counselling",
    "Course, institution and destination selection tailored to your academic background, budget and career goals.",
  ],
  [
    "Admissions & visa preparation",
    "Application management, SOP review and compliance-focused documentation support from offer to submission.",
  ],
  [
    "Migration pathways",
    "Initial orientation on study-to-migration routes and referral to authorised professionals for individual advice.",
  ],
  [
    "Pre-departure support",
    "Travel planning, accommodation guidance and student life orientation for a confident transition overseas.",
  ],
] as const;

export const goals = [
  [
    "Expand access to global education",
    "Help more Bangladeshi students find credible, affordable study opportunities across leading destinations.",
  ],
  [
    "Build trusted university partnerships",
    "Develop long-term relationships with reputable universities, colleges and pathway providers worldwide.",
  ],
  [
    "Deliver responsible guidance",
    "Prioritise transparency, genuine documentation and realistic expectations at every step.",
  ],
  [
    "Improve the student experience",
    "Use technology and structured processes to make each stage clearer, faster and less stressful.",
  ],
] as const;

// Grounded in Company Introduction deck (Slide 5 — Countries we serve).
export const regions = [
  {
    name: "Oceania",
    countries: ["Australia", "New Zealand"],
  },
  {
    name: "North America",
    countries: ["Canada", "United States"],
  },
  {
    name: "Europe",
    countries: [
      "United Kingdom",
      "Ireland",
      "Belgium",
      "Spain",
      "Greece",
      "Cyprus",
    ],
  },
  {
    name: "Asia",
    countries: ["Malaysia", "Japan", "South Korea"],
  },
] as const;

// Grounded in Website Content guide (page 5 — Our Process).
export const processSteps = [
  [
    "Profile Assessment",
    "We review your academic background, financial capacity, English level and career goals.",
  ],
  [
    "Destination Planning",
    "We suggest the most suitable countries, institutions and study options for your profile.",
  ],
  [
    "University Application",
    "We prepare and submit complete applications to your selected institutions.",
  ],
  [
    "Offer & Documentation",
    "We help you understand your offer letter and organise every required document.",
  ],
  [
    "Visa Support",
    "We guide you through visa preparation with clear, ethical and compliant advice.",
  ],
  [
    "Pre-Departure Briefing",
    "We help you plan travel, accommodation and student life before you fly.",
  ],
] as const;

export const differentiators = [
  "Transparent guidance",
  "Student-focused counselling",
  "Professional documentation support",
  "Country and course matching",
  "Ethical visa advice",
  "End-to-end application assistance",
  "Dedicated follow-up from start to finish",
] as const;

// Grounded in Website Content guide (page 6) and Company Introduction deck (Slide 26).
export const officeContact = {
  officeName: "Gulshan Office",
  addressLines: [
    "Crystal Palace",
    "House # SE (D) 22, Road # 140",
    "Gulshan South Avenue, Gulshan-1",
    "Dhaka 1212, Bangladesh",
  ],
  hotlineDisplay: "+880 1886 111080",
  hotlineHref: "tel:+8801886111080",
  whatsappHref:
    "https://wa.me/8801886111080?text=" +
    encodeURIComponent(
      "Hello Eduvion Global, I’d like to speak with a counsellor about studying abroad.",
    ),
  email: "info@eduvion-global.com",
  websiteDisplay: "www.eduvion-global.com",
  websiteHref: "https://www.eduvion-global.com/",
  facebook: {
    label: "facebook.com/eduvionglobal",
    href: "https://www.facebook.com/eduvionglobal",
  },
  instagram: {
    label: "@eduvion.global",
    href: "https://www.instagram.com/eduvion.global/",
  },
} as const;
