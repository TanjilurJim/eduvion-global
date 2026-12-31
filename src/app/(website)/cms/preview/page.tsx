"use client";

import { useEffect, useState } from "react";
import { CustomLayout, type LayoutData } from "@/frontend/modules/cms/custom-layout";
import { SiteDataProvider, useSiteData } from "@/frontend/shared/components/common/site-data-context";
import type { PageBannerContent } from "@/modules/cms/types";

// This empty shell never queries unpublished records. Only the embedding admin supplies a draft.
export default function Preview() {
  const site = useSiteData();
  const [draft, setDraft] = useState<{page: LayoutData; banner?: PageBannerContent}>();
  useEffect(() => {
    if (window.parent === window) return;
    // Accept only the current same-origin parent, and stop preview links from leaving the canvas.
    function receive(event: MessageEvent) {
      if (event.origin === location.origin && event.source === window.parent && event.data?.type === "cms-layout") {
        setDraft(event.data);
      }
    }
    function preventNavigation(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest("a")) event.preventDefault();
    }
    window.addEventListener("message", receive);
    document.addEventListener("click", preventNavigation, true);
    window.parent.postMessage("cms-ready", location.origin);
    return () => {
      window.removeEventListener("message", receive);
      document.removeEventListener("click", preventNavigation, true);
    };
  }, []);
  if (!draft) return <main>Open a page layout in Site Settings to preview it.</main>;
  const pageBanners = {...site.pageBanners};
  if (draft.banner) pageBanners[draft.page.slug] = draft.banner;
  else delete pageBanners[draft.page.slug];
  return <SiteDataProvider data={{...site, pageBanners}}><CustomLayout page={draft.page} /></SiteDataProvider>;
}
