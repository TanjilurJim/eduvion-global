import { officeContact } from "@/frontend/shared/content/office";
import { validateEnquiry } from "@/frontend/modules/contact/enquiry-payload";

const HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { sent: false, error: "Invalid request payload." },
      { status: 400, headers: HEADERS },
    );
  }

  const result = validateEnquiry(body);
  if (!result.ok) {
    return Response.json(
      { sent: false, error: result.error },
      { status: 400, headers: HEADERS },
    );
  }

  if (result.spam) {
    return Response.json({ sent: true }, { headers: HEADERS });
  }

  // Delivery provider (SMTP or transactional email API) has not been configured yet.
  // Never report success until real delivery completes.
  const { subject } = result.data;
  return Response.json(
    {
      sent: false,
      code: "not_configured",
      subject,
      error: `Email delivery isn’t connected yet, so your message wasn’t sent. For now, email ${officeContact.email} or call ${officeContact.hotlineDisplay}.`,
    },
    { status: 503, headers: HEADERS },
  );
}
