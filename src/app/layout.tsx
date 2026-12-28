import type { Metadata } from "next";
// Bundle the variable font locally so light and medium weights share one file per script.
import "@fontsource-variable/urbanist";
import "@fontsource-variable/urbanist/wght-italic.css";
import "@/frontend/globals.css";

// Keep branding local so rendering does not depend on Google Fonts.
export const metadata: Metadata = {
  title: "Eduvion Global | Study Abroad Counselling in Dhaka",
  description:
    "Compare study destinations, choose a course and prepare your university application with Eduvion Global in Dhaka.",
};

// Share language and typography across public pages.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
