"use client";

import React, { createContext, useContext } from "react";
import { getDefaultPublicSiteData } from "@/modules/cms/defaults";
import type { PublicSiteData } from "@/modules/cms/types";

const DEFAULT_DATA = getDefaultPublicSiteData();

const SiteDataContext = createContext<PublicSiteData>(DEFAULT_DATA);

export function SiteDataProvider({
  data,
  children,
}: {
  data: PublicSiteData;
  children: React.ReactNode;
}) {
  return (
    <SiteDataContext.Provider value={data}>{children}</SiteDataContext.Provider>
  );
}

export function useSiteData(): PublicSiteData {
  return useContext(SiteDataContext);
}
