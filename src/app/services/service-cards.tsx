"use client";

import Link from "next/link";
import { useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";

type ServiceItem = readonly [id: string, name: string, description: string];

// Give each service its own pastel wash and flowing ribbon motif, matching the Courses cards.
const visuals: Record<string, { accent: string; path: string }> = {
  counselling: {
    accent: "#a8ccff",
    path: "M-30 245 Q105 10 175 155 T395 30",
  },
  selection: {
    accent: "#ffac6f",
    path: "M-15 170 C165 -45 120 315 390 75",
  },
  admission: {
    accent: "#88d8ce",
    path: "M-15 225 L130 68 L245 190 L395 10",
  },
  "scholarship-guidance": {
    accent: "#f7b7d2",
    path: "M-25 195 Q95 255 185 110 T395 65",
  },
  visa: {
    accent: "#b8c4ff",
    path: "M-20 120 C110 265 240 -25 390 155",
  },
  departure: {
    accent: "#9cdbd0",
    path: "M-25 250 Q140 165 225 90 T395 -10",
  },
  loans: {
    accent: "#ffd09a",
    path: "M-20 155 Q120 15 195 155 T395 120",
  },
  insurance: {
    accent: "#b9d8ff",
    path: "M-20 215 C90 40 250 255 390 45",
  },
  payments: {
    accent: "#c6c4f7",
    path: "M-25 90 Q110 210 230 95 T395 195",
  },
};

function CardArt({ path }: { path: string }) {
  return (
    <svg
      className="serviceArt"
      viewBox="0 0 360 250"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {Array.from({ length: 22 }, (_, i) => (
        <path
          key={i}
          d={path}
          transform={`translate(0 ${i * 3.8}) rotate(${(i - 11) * 1.4} 180 150)`}
        />
      ))}
    </svg>
  );
}

export default function ServiceCards({
  items,
}: {
  items: readonly ServiceItem[];
}) {
  const [flippedId, setFlippedId] = useState<string | null>(null);

  function trackPointer(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--mx",
      `${((event.clientX - rect.left) / rect.width) * 100}%`,
    );
    event.currentTarget.style.setProperty(
      "--my",
      `${((event.clientY - rect.top) / rect.height) * 100}%`,
    );
  }

  // On touch devices without hover, first tap flips to show details; second tap navigates.
  function handleLinkClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none)").matches &&
      flippedId !== id
    ) {
      event.preventDefault();
      setFlippedId(id);
    }
  }

  return (
    <div className="serviceLinks">
      {items.map(([id, name, description], index) => {
        const visual = visuals[id] ?? visuals.counselling;
        const total = String(items.length).padStart(2, "0");
        const current = String(index + 1).padStart(2, "0");
        const isFlipped = flippedId === id;

        return (
          <div
            key={id}
            className="serviceCard"
            data-flipped={isFlipped ? "true" : undefined}
            style={{ "--accent": visual.accent } as CSSProperties}
            onPointerMove={trackPointer}
            onMouseLeave={() => {
              if (flippedId === id) setFlippedId(null);
            }}
          >
            <div className="serviceCardInner">
              <div className="serviceFace serviceFront">
                <div className="serviceCardHead">
                  <small>
                    {current} / {total}
                  </small>
                  <span className="serviceArrow" aria-hidden="true">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M7 17 17 7M8 7h9v9" />
                    </svg>
                  </span>
                </div>
                <h3>{name}</h3>
                <CardArt path={visual.path} />
              </div>

              <div className="serviceFace serviceBack">
                <div className="serviceCardHead">
                  <small>
                    {current} / {total}
                  </small>
                  <span className="serviceBackTag">{name}</span>
                </div>
                <p>{description}</p>
                <span className="serviceCardAction" aria-hidden="true">
                  View details
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 17 17 7M8 7h9v9" />
                  </svg>
                </span>
                <CardArt path={visual.path} />
              </div>
            </div>

            <Link
              href={"/services#" + id}
              className="serviceCardLink"
              aria-label={name}
              onClick={(event) => handleLinkClick(event, id)}
            />
          </div>
        );
      })}
    </div>
  );
}
