import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { Button } from "@/frontend/shared/components/ui/button";
import { studyEnquiry } from "./study-enquiry";
import type { City, University } from "../content/universities";

type CardsProps = {
  schools: University[];
  selected: number;
  preview: City | null;
  onSelect: (index: number) => void;
};

export function UniversityCards({
  schools,
  selected,
  preview,
  onSelect,
}: CardsProps) {
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const line = useRef<SVGPathElement>(null);

  // A native horizontal fling can consume the next tap. Only claim horizontal
  // movement on the card strip, leaving vertical scrolling and pinch zoom native.
  useEffect(() => {
    const list = rail.current!;
    function handleMove(event: TouchEvent) {
      if (!drag.current || !event.cancelable || event.touches.length !== 1)
        return;
      const { clientX, clientY } = event.touches[0];
      if (
        Math.abs(clientX - drag.current.x) >
        Math.max(8, Math.abs(clientY - drag.current.y) * 1.4)
      ) {
        event.preventDefault();
      }
    }
    list.addEventListener("touchmove", handleMove, { passive: false });
    return () => list.removeEventListener("touchmove", handleMove);
  }, []);

  // Keep the desktop connector anchored to the card and city as type wraps.
  useLayoutEffect(() => {
    const list = rail.current!;
    const frame = list.closest(".atlas")!;
    const card = list.children[selected];
    const marker = frame.querySelector(
      '.cityMarker[data-active="true"] .cityDot',
    )!;
    const path = line.current!;
    // Reveal the chosen campus inside the list without moving the page.
    if (list.scrollHeight > list.clientHeight && !preview) {
      const bounds = list.getBoundingClientRect();
      const item = card.getBoundingClientRect();
      if (item.top < bounds.top) list.scrollTop += item.top - bounds.top;
      else if (item.bottom > bounds.bottom)
        list.scrollTop += item.bottom - bounds.bottom;
    }
    const update = () => {
      const bounds = frame.getBoundingClientRect();
      const from = card.getBoundingClientRect();
      const to = marker.getBoundingClientRect();
      const start = from.right - bounds.left;
      const end = to.left + to.width / 2 - bounds.left;
      const y = from.top + from.height / 2 - bounds.top;
      const viewport = list.getBoundingClientRect();
      path.style.display =
        y + bounds.top < viewport.top || y + bounds.top > viewport.bottom
          ? "none"
          : "";
      const target = to.top + to.height / 2 - bounds.top;
      const mid = (start + end) / 2;
      path.setAttribute(
        "d",
        `M${start} ${y} C${mid} ${y} ${mid} ${target} ${end} ${target}`,
      );
    };
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    observer.observe(card);
    list.addEventListener("scroll", update);
    update();
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [selected, preview]);

  return (
    <div
      className="universityExplorer"
      onPointerDown={(event) => event.stopPropagation()}
    >
      <svg
        className="campusConnector"
        aria-hidden="true"
        style={{
          visibility:
            preview && schools[selected].city !== preview
              ? "hidden"
              : "visible",
        }}
      >
        <path
          ref={line}
          key={selected}
          fill="none"
          stroke="#ffae65"
          strokeDasharray="3 5"
        />
      </svg>
      <div
        className="universityRail"
        data-lenis-prevent-wheel=""
        ref={rail}
        style={{ "--card-offset": -100 * selected + "%" } as CSSProperties}
        onPointerDown={(event) => {
          swiped.current = false;
          if (event.isPrimary && event.pointerType !== "mouse") {
            drag.current = { x: event.clientX, y: event.clientY };
          }
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerUp={(event) => {
          if (!drag.current || !event.isPrimary) return;
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          drag.current = null;
          if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) {
            swiped.current = true;
            onSelect(
              (selected + (dx < 0 ? 1 : -1) + schools.length) % schools.length,
            );
          }
        }}
        onClickCapture={(event) => {
          if (swiped.current && event.detail) event.preventDefault();
        }}
      >
        {schools.map(({ file, shortName, name, city, country, url }, i) => (
          <div
            key={name}
            className="campusCard"
            data-current={selected === i}
            data-active={preview ? preview === city : selected === i}
            style={{ "--entry-delay": `${0.22 + i * 0.12}s` } as CSSProperties}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") onSelect(i);
            }}
            onFocus={() => onSelect(i)}
          >
            <span className="campusLogo" aria-hidden="true">
              {file ? (
                <Image src={"/landing/" + file} width={72} height={44} alt="" />
              ) : (
                shortName
              )}
            </span>
            <div>
              <a
                className="campusWebsite"
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} website (opens in a new tab)`}
              >
                {name}
                <span aria-hidden="true"> ↗</span>
              </a>
              <span className="campusCity">{city}</span>
              <Button variant="unstyled" asChild>
                <a
                  className="campusEnquiry"
                  href={studyEnquiry(country, name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Enquire on WhatsApp about ${name}`}
                >
                  <Image
                    src="/landing/whatsapp.svg"
                    width={16}
                    height={16}
                    alt=""
                  />
                  Enquire on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        ))}
      </div>
      <span role="status" className="sr-only">
        {schools[selected].name}, {schools[selected].city}, {selected + 1} of{" "}
        {schools.length}
      </span>
      <div className="campusPager">
        <Button
          variant="unstyled"
          aria-label="Previous university"
          onClick={() =>
            onSelect((selected + schools.length - 1) % schools.length)
          }
        >
          ←
        </Button>
        {schools.map(({ name }, i) => (
          <Button
            key={name}
            variant="unstyled"
            aria-label={`Show ${name}`}
            aria-pressed={i === selected}
            onClick={() => onSelect(i)}
          />
        ))}
        <Button
          variant="unstyled"
          aria-label="Next university"
          onClick={() => onSelect((selected + 1) % schools.length)}
        >
          →
        </Button>
      </div>
    </div>
  );
}
