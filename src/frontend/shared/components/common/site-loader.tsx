"use client";

import { useEffect, useState } from "react";
import { useSiteData } from "./site-data-context";

export function SiteLoader() {
  const { branding } = useSiteData();
  const [visible, setVisible] = useState(true);

  const shouldRender = Boolean(branding.loaderEnabled && branding.loaderUrl);

  useEffect(() => {
    if (!shouldRender) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(
      () => setVisible(false),
      reduced ? 150 : 650,
    );
    return () => window.clearTimeout(timer);
  }, [shouldRender]);

  if (!shouldRender || !visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/95 backdrop-blur-sm transition-opacity duration-300"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={branding.loaderUrl}
        alt="Loading..."
        className="h-24 w-24 object-contain"
      />
    </div>
  );
}
