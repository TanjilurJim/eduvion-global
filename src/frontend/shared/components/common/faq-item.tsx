import type { ReactNode } from "react";

export function FaqItem({
  question,
  children,
  initiallyOpen = false,
}: {
  question: string;
  children: ReactNode;
  initiallyOpen?: boolean;
}) {
  return (
    <details className="faqItem" open={initiallyOpen}>
      <summary>{question}</summary>
      <p>{children}</p>
    </details>
  );
}
