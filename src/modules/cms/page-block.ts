import { z } from "zod";

// Project only known fields so malformed or unknown blocks cannot break the rest of the page.
export function publicBlock(row: { id: string; key: string; content: unknown }) {
  if (row.key === "faq") {
    const parsed = z.object({
      eyebrow: z.string().default(""), heading: z.string().default("Frequently asked questions"),
      items: z.array(z.object({ question: z.string(), answer: z.string() })).min(1),
    }).safeParse(row.content);
    if (parsed.success) return { id: row.id, type: "faq" as const, ...parsed.data };
  }
  if (row.key.startsWith("text-")) {
    const parsed = z.object({ heading: z.string(), body: z.string() }).safeParse(row.content);
    if (parsed.success) return { id: row.id, type: "text" as const, ...parsed.data };
  }
  return null;
}

export type PageBlock = NonNullable<ReturnType<typeof publicBlock>>;
