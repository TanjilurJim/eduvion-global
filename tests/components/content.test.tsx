// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { Courses, Scholarships, WhyEduvion } from "@/frontend/modules/home/components/study-options";
import { services } from "@/frontend/modules/services/content/catalog";
import { ServiceOverview } from "@/frontend/modules/services/components/service-overview";
import NewsletterForm from "@/frontend/shared/components/layout/footer/newsletter-form";
afterEach(cleanup);

// Verify the promise behind the progress sequence without depending on its timing.
it("explains the three counselling commitments", () => {
  const view = render(<WhyEduvion />);
  expect(view.getAllByRole("listitem")).toHaveLength(3);
  expect(view.getByText(/Advice that fits/)).toBeTruthy();
});

// Catch broken deep links and duplicate service destinations.
it("lists nine distinct service links", () => {
  const view = render(<ServiceOverview />);
  expect(new Set(services.map(([id]) => id)).size).toBe(9);
  for (const [id, name] of services)
    expect(view.getByRole("link", { name }).getAttribute("href")).toBe(
      "/services#" + id,
    );
});

// Keep the readable checklist independent of the animated duplicates.
it("keeps three checklist items and a scholarship enquiry", () => {
  const view = render(<Scholarships />);
  expect(view.getAllByRole("listitem")).toHaveLength(3);
  expect(view.getByRole("link").getAttribute("href")).toContain("scholarships");
});

// Each example field should have its own enquiry destination.
it("provides a contextual course enquiry per field", () => {
  const view = render(<Courses />);
  for (const field of ["Business", "Computing", "Engineering"]) {
    const link = view.getByText("Ask about " + field);
    expect(
      new URL(link.getAttribute("href")!).searchParams.get("text"),
    ).toContain(field);
  }
});

// Keep the newsletter form honest and accessible until a backend endpoint is wired up.
it("validates newsletter emails and reports when signup is not connected", () => {
  const view = render(<NewsletterForm />);
  const input = view.getByLabelText("Email address");
  const button = view.getByRole("button", { name: "Subscribe" });

  fireEvent.change(input, { target: { value: "not-an-email" } });
  fireEvent.click(button);
  expect(view.getByRole("status").textContent).toContain(
    "valid email address",
  );

  fireEvent.change(input, { target: { value: "student@example.com" } });
  fireEvent.click(button);
  expect(view.getByRole("status").textContent).toContain(
    "student@example.com",
  );
  expect((input as HTMLInputElement).value).toBe("");
});
