import { expect, it } from "vitest";
import { POST } from "@/app/api/contact/route";
import { buildEnquirySubject } from "@/frontend/modules/contact/enquiry-payload";

function makeRequest(payload: unknown) {
  return new Request("http://127.0.0.1:3000/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

it("builds the subject from both topic and destination", () => {
  expect(buildEnquirySubject("Migration Services", "Australia")).toBe(
    "Migration Services — Australia",
  );
  expect(buildEnquirySubject("Book a consultation", "")).toBe(
    "Book a consultation — Still deciding",
  );
  expect(buildEnquirySubject("Visa support\r\nBcc:evil@x.com", "Canada")).toBe(
    "Visa support Bcc:evil@x.com — Canada",
  );
});

it("rejects invalid enquiry payloads with 400", async () => {
  const response = await POST(
    makeRequest({
      name: "Amina",
      email: "not-an-email",
      topic: "Migration Services",
      country: "Australia",
      message: "Hello there, testing validation.",
    }),
  );
  expect(response.status).toBe(400);
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(await response.json()).toMatchObject({ sent: false });

  const badTopic = await POST(
    makeRequest({
      name: "Amina",
      email: "amina@example.com",
      topic: "Injected topic",
      country: "Australia",
      message: "Hello there, testing validation.",
    }),
  );
  expect(badTopic.status).toBe(400);
});

it("silently accepts honeypot bot submissions without sending", async () => {
  const response = await POST(
    makeRequest({
      name: "Bot",
      email: "bot@example.com",
      topic: "General enquiry",
      country: "",
      message: "Buy cheap links now!!",
      website: "https://spam.example",
    }),
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ sent: true });
});

it("returns 503 with the combined subject when email delivery is not configured", async () => {
  const response = await POST(
    makeRequest({
      name: "Amina Rahman",
      email: "amina@example.com",
      phone: "+8801700000000",
      topic: "Visa support",
      country: "Australia",
      message: "Looking for intake guidance for next semester.",
    }),
  );
  expect(response.status).toBe(503);
  expect(response.headers.get("cache-control")).toBe("no-store");
  const data = await response.json();
  expect(data).toMatchObject({
    sent: false,
    code: "not_configured",
    subject: "Visa support — Australia",
  });
  expect(data.error).toContain("info@eduvion-global.com");
});
