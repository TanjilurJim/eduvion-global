import Image from "next/image";
import Link from "next/link";
import { Send } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { destinationLinks } from "./destination-links";

export function DestinationMenu({
  expanded, current, chevron, toggle, navigate,
}: {
  expanded: boolean;
  current: boolean;
  chevron: ReactNode;
  toggle: () => void;
  navigate: () => void;
}) {
  const [preview, setPreview] = useState<(typeof destinationLinks)[number]>(destinationLinks[0]);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const trigger = useRef<HTMLAnchorElement>(null);

  function open() {
    setPreview(destinationLinks[0]);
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
        href="/destinations"
        ref={trigger}
        aria-current={current ? "page" : undefined}
        aria-expanded={desktopOpen}
        onFocus={open}
        onClick={navigate}
      >
        Destinations {chevron}
      </Link>
      <Button
        variant="unstyled"
        className="navDisclosure"
        aria-expanded={expanded}
        aria-controls="destination-links"
        onClick={toggle}
      >
        Destinations {chevron}
      </Button>
      {(desktopOpen || expanded) && (
        <div className="destinationPanel" data-desktop={desktopOpen} data-mobile={expanded}>
          <div id="destination-links" data-lenis-prevent>
            <div className="destinationRows">
              {destinationLinks.map((item) => (
                <Link
                  key={item.slug}
                  href={`/destinations/${item.slug}`}
                  data-preview={preview === item}
                  onMouseEnter={() => setPreview(item)}
                  onFocus={() => setPreview(item)}
                  onClick={navigate}
                >
                  <Image src={`/landing/${item.image}.webp`} alt="" width={112} height={90} />
                  {item.country}
                  <Send size={17} aria-hidden="true" />
                </Link>
              ))}
              <Link href="/destinations" onClick={navigate}>
                All destinations <Send size={17} aria-hidden="true" />
              </Link>
            </div>
            <div className="destinationPhoto" aria-hidden="true">
              <Image src={`/landing/${preview.image}.webp`} alt="" fill sizes="365px" />
              <div>{preview.city}<strong>Study in {preview.country}</strong></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
