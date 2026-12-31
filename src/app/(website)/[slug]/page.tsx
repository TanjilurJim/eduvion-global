import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublishedPage } from "@/modules/cms/custom-page";
import { CustomLayout } from "@/frontend/modules/cms/custom-layout";

type Props = { params: Promise<{ slug: string }> };

// Keep runtime slug resolution inside Suspense for Cache Components and preserve static routes.
export default function Page({ params }: Props) {
  return <Suspense fallback={<main aria-busy="true" />}><PublishedPage params={params} /></Suspense>;
}

// Share the website banner and inherited template footer, rendering only this page's ordered blocks.
async function PublishedPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPublishedPage(slug);
  if (!page) notFound();
  return <CustomLayout page={page} />;
}
