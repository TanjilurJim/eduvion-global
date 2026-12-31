"use client";

import { useEffect, useRef, useState } from "react";
import type { CmsPageDTO, SiteSectionDTO } from "@/modules/cms/types";
import { publicBlock } from "@/modules/cms/page-block";
import { Button } from "../admin-ui";

type Props = {
  page: CmsPageDTO;
  sections: SiteSectionDTO[];
  draft?: Pick<SiteSectionDTO, "id" | "content">;
};

// Stream only this page's projected blocks into the website shell, without a save or public draft URL.
export function LayoutPreview({ page, sections, draft }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [width, setWidth] = useState("100%");
  useEffect(() => {
    // Include the block being edited even while hidden, leaving other hidden blocks out.
    function send() {
      const blocks = sections.filter(s => s.pageKey === page.slug && (s.isVisible || s.id === draft?.id))
        .sort((a,b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
        .map(s => publicBlock({id:s.id, key:s.sectionKey, content:s.id === draft?.id ? draft.content : s.content}))
        .filter(Boolean);
      const banner = sections.find(s => s.pageKey === "banner" && s.sectionKey === page.slug && s.isVisible)?.content;
      frame.current?.contentWindow?.postMessage({ type:"cms-layout", banner,
        page:{title:page.title, slug:page.slug, description:page.description, blocks} }, location.origin);
    }
    // The website provider may hydrate after the iframe load event.
    function ready(event: MessageEvent) {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow && event.data === "cms-ready") send();
    }
    window.addEventListener("message", ready);
    send();
    return () => window.removeEventListener("message", ready);
  }, [page, sections, draft]);
  return <div style={{display:"grid", gap:12, minWidth:0}}>
    <p>{draft ? "Includes this section even if hidden. Previewing does not publish changes." : "Only visible sections are shown. Previewing does not publish this page."}</p>
    <div className="eg-tags">
      {["100%", "768px", "375px"].map((size, i) =>
        <Button type="button" key={size} aria-pressed={size === width} onClick={() => setWidth(size)}>
          {["Desktop","Tablet","Mobile"][i]}
        </Button>)}
    </div>
    <iframe ref={frame} src="/cms/preview" title={page.title + " layout preview"}
      style={{width, maxWidth:"100%", height:560, margin:"auto", border:"1px solid var(--line)"}} />
  </div>;
}
