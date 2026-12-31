import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(255),
  password: z.string().min(1, "Password is required.").max(128),
  deviceLabel: z.string().trim().max(160).optional(),
});

export const refreshBodySchema = z.object({
  refreshToken: z.string().trim().min(20).max(256).optional(),
});

export type ClientType = "web" | "mobile";

export function resolveClientType(request: Request): ClientType {
  const header = request.headers.get("x-client-type")?.trim().toLowerCase();
  return header === "mobile" ? "mobile" : "web";
}
