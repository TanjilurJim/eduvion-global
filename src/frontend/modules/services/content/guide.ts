import { services } from "./catalog";

type ServiceId = (typeof services)[number][0];

export const stages = [
  { title: "Choose your course", ids: ["counselling", "selection", "scholarship-guidance"] },
  { title: "Plan your application", ids: ["admission", "loans", "visa"] },
  { title: "Prepare to travel", ids: ["payments", "insurance", "departure"] },
] as const satisfies readonly { title: string; ids: readonly ServiceId[] }[];

// Keep the homepage order independent of the order students use in the guide.
export const guide = stages.flatMap(({ title, ids }) =>
  ids.map((id) => {
    const [, name, description] = services.find(([key]) => key === id)!;
    return { id, name, description, stage: title };
  }),
);

export const preparation: Record<ServiceId, { bring: string; takeaway: string }> = {
  counselling: {
    bring: "Your latest results and a rough yearly budget",
    takeaway: "A shortlist of countries and a target intake",
  },
  selection: {
    bring: "A favourite subject and two courses you’ve found",
    takeaway: "A comparison of course content, costs and entry criteria",
  },
  "scholarship-guidance": {
    bring: "Academic awards, grades and your course shortlist",
    takeaway: "A list of funding deadlines and costs still to cover",
  },
  admission: {
    bring: "Transcripts, a draft statement and application deadlines",
    takeaway: "A document checklist for each application",
  },
  loans: {
    bring: "A course fee estimate and your funding gap",
    takeaway: "Questions to take to your lender before applying",
  },
  visa: {
    bring: "Your offer and the document list you received",
    takeaway: "A plan for organising evidence and checking deadlines",
  },
  payments: {
    bring: "Your institution’s invoice and payment due date",
    takeaway: "A checklist of details to verify with your bank",
  },
  insurance: {
    bring: "Your study dates and university cover requirements",
    takeaway: "Questions about dates and exclusions for your insurer",
  },
  departure: {
    bring: "Your start date and any housing or travel plans",
    takeaway: "An arrival checklist for your first week abroad",
  },
};
