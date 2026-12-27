import Footer from "@/frontend/shared/components/layout/footer/footer";

// Remount the newsletter on route changes as it did in each page.
export default function WebsiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Footer />
    </>
  );
}
