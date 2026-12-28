import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DestinationShell, DestinationContent } from "@/frontend/modules/destinations/destinations-page";
import { guides } from "@/frontend/modules/destinations/guides";
import { destinationLinks } from "@/frontend/shared/components/layout/destination-links";

type Props = { params: Promise<{ country: string }> };

export function generateStaticParams() {
  return destinationLinks.map(({ slug }) => ({ country: slug }));
}

async function getPlace({ params }: Props) {
  const { country } = await params;
  return destinationLinks.find(({ slug }) => slug === country) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const place = await getPlace(props);
  return {
    title: `Study in ${place.country} | Eduvion Global`,
    description: guides[place.slug].intro,
  };
}

async function CountryGuide(props: Props) {
  return <DestinationContent place={await getPlace(props)} />;
}

export default function Page(props: Props) {
  return (
    <DestinationShell>
      <Suspense fallback={
        <main className="pageBanner pageBannerNavy min-h-screen">
          <p className="wrap label" role="status">Loading destination guide…</p>
        </main>
      }>
        <CountryGuide {...props} />
      </Suspense>
    </DestinationShell>
  );
}
