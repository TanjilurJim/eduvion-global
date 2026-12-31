"use client";

import { useSiteData } from "./site-data-context";
import { PageBanner } from "./page-banner";

export function CmsPageBanner({
  bannerKey,
  fallback,
}: {
  bannerKey: string;
  fallback: {
    label: string;
    titlePrefix: string;
    titleEmphasis: string;
    titleSuffix?: string;
    description: string;
    imageUrl?: string;
    href: string;
    linkLabel: string;
  };
}) {
  const { pageBanners } = useSiteData();
  const data = pageBanners[bannerKey] ?? {
    ...fallback,
    titleSuffix: fallback.titleSuffix ?? "",
    imageUrl: fallback.imageUrl ?? "",
  };

  return (
    <PageBanner
      label={data.label}
      title={
        <>
          {data.titlePrefix}{" "}
          <em>{data.titleEmphasis}</em>
          {data.titleSuffix ? ` ${data.titleSuffix}` : null}
        </>
      }
      image={data.imageUrl || undefined}
      href={data.href}
      linkLabel={data.linkLabel}
    >
      {data.description}
    </PageBanner>
  );
}
