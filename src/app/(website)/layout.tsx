import { Suspense } from "react";
import { SiteDataProvider } from "@/frontend/shared/components/common/site-data-context";
import { SiteLoader } from "@/frontend/shared/components/common/site-loader";
import { getPublicSiteData } from "@/modules/cms/public";


async function DynamicSiteData({ children }: { children: React.ReactNode }) {
  const data = await getPublicSiteData();
  return (
    <SiteDataProvider data={data}>
      <SiteLoader />
      {children}
    </SiteDataProvider>
  );
}

export default function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Mount the page once so delayed CMS data cannot duplicate menus or reset page interactions.
    <Suspense fallback={<div role="status" className="sr-only">Loading page…</div>}>
      <DynamicSiteData>{children}</DynamicSiteData>
    </Suspense>
  );
}
