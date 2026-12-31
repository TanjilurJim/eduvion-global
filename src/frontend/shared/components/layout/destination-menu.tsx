import Image from "next/image";
import Link from "next/link";
import { Send } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import type { NavItemNode } from "@/modules/cms/types";
import { Button } from "../ui/button";
import { destinationLinks } from "./destination-links";

interface DestinationEntry {
  country: string;
  href: string;
  city: string;
  imageUrl: string;
}

const DEFAULT_ENTRIES: DestinationEntry[] = destinationLinks.map((d) => ({
  country: d.country,
  href: `/destinations/${d.slug}`,
  city: d.city,
  imageUrl: `/landing/${d.image}.webp`,
}));

export function DestinationMenu({
  expanded,
  current,
  chevron,
  toggle,
  navigate,
  label = "Destinations",
  href = "/destinations",
  items,
}: {
  expanded: boolean;
  current: boolean;
  chevron: ReactNode;
  toggle: () => void;
  navigate: () => void;
  label?: string;
  href?: string;
  items?: NavItemNode[];
}) {
  const entries: DestinationEntry[] =
    items && items.length > 0
      ? items
          .filter((item) => item.imageUrl)
          .map((item) => ({
            country: item.label,
            href: item.url,
            city: item.city ?? item.label,
            imageUrl: item.imageUrl!,
          }))
      : DEFAULT_ENTRIES;

  const extraLinks =
    items && items.length > 0
      ? items.filter((item) => !item.imageUrl)
      : [{ id: "all", label: "All destinations", url: "/destinations", openInNewTab: false }];

  const safeEntries = entries.length > 0 ? entries : DEFAULT_ENTRIES;
  const [previewIndex, setPreviewIndex] = useState(0);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const trigger = useRef<HTMLAnchorElement>(null);

  const preview = safeEntries[previewIndex] ?? safeEntries[0];

  function open() {
    setPreviewIndex(0);
    setDesktopOpen(true);
  }

  return (
    <div
      className="navDropdown destinationMenu"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && matchMedia("(width > 900px)").matches) open();
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) setDesktopOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDesktopOpen(false);
      }}
      onKeyDown={(event) => {
        if (desktopOpen && event.key === "Escape") {
          trigger.current?.focus();
          setDesktopOpen(false);
        }
      }}
    >
      <Link
        href={href}
        ref={trigger}
        aria-current={current ? "page" : undefined}
        aria-expanded={desktopOpen}
        onFocus={open}
        onClick={navigate}
      >
        {label} {chevron}
      </Link>
      <Button
        variant="unstyled"
        className="navDisclosure"
        aria-expanded={expanded}
        aria-controls="destination-links"
        onClick={toggle}
      >
        {label} {chevron}
      </Button>
      {(desktopOpen || expanded) && (
        <div className="destinationPanel" data-desktop={desktopOpen} data-mobile={expanded}>
          <div id="destination-links" data-lenis-prevent>
            <div className="destinationRows">
              {safeEntries.map((item, idx) => (
                <Link
                  key={item.href + item.country}
                  href={item.href}
                  data-preview={idx === previewIndex}
                  onMouseEnter={() => setPreviewIndex(idx)}
                  onFocus={() => setPreviewIndex(idx)}
                  onClick={navigate}
                >
                  <Image src={item.imageUrl} alt="" width={112} height={90} unoptimized={!item.imageUrl.startsWith("/landing/")} />
                  {item.country}
                  <Send size={17} aria-hidden="true" />
                </Link>
              ))}
              {extraLinks.map((extra) => (
                <Link
                  key={extra.id + extra.url}
                  href={extra.url}
                  target={extra.openInNewTab ? "_blank" : undefined}
                  rel={extra.openInNewTab ? "noopener noreferrer" : undefined}
                  onClick={navigate}
                >
                  {extra.label} <Send size={17} aria-hidden="true" />
                </Link>
              ))}
            </div>
            <div className="destinationPhoto" aria-hidden="true">
              <Image src={preview.imageUrl} alt="" fill sizes="365px" unoptimized={!preview.imageUrl.startsWith("/landing/")} />
              <div>
                {preview.city}
                <strong>Study in {preview.country}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
