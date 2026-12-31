import { getPublicBranding } from "@/modules/cms/public";
import type { Metadata } from "next";
import { Suspense } from "react";
// Bundle the variable font locally so light and medium weights share one file per script.
import "@fontsource-variable/urbanist";
import "@fontsource-variable/urbanist/wght-italic.css";
import "@/frontend/globals.css";

// Keep branding local so rendering does not depend on Google Fonts.
export async function generateMetadata(): Promise<Metadata> {
  const branding = await getPublicBranding();
  return {
    title: `${branding.siteName} | Study Abroad Counselling in Dhaka`,
    description:
      "Compare study destinations, choose a course and prepare your university application with Eduvion Global in Dhaka.",
    icons: branding.faviconUrl ? { icon: branding.faviconUrl } : undefined,
  };
}

// Share language and typography across public pages.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Suspense fallback={null}>{children}</Suspense>
      </body>
    </html>
  );
}
