import type { Metadata } from "next";
import { AdminAuthProvider } from "@/frontend/modules/admin/auth-context";

export const metadata: Metadata = {
  title: "Admin Panel — Eduvion Global",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>;
}
