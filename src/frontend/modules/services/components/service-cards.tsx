"use client";

import Link from "next/link";
import { useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";

import { CardArt, visuals } from "./service-art";
type ServiceItem = readonly [id: string, name: string, description: string];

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
