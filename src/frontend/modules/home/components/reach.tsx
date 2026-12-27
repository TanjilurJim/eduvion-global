"use client";
import { Button } from "@/frontend/shared/components/ui/button";
import { useSwipe } from "@/frontend/shared/hooks/use-swipe";
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Keep the coverage figures tied to the presentation's destination list.
gsap.registerPlugin(useGSAP, ScrollTrigger);
// Longitude and latitude projected into the 720 by 360 Natural Earth artwork.
const coordinates = [
  [
    [134, -25],
    [172, -42],
  ],
  [
    [-105, 56],
    [-99, 39],
  ],
  [
    [-2, 54],
    [-8, 53],
    [4.5, 50.8],
    [-4, 40],
    [22, 39],
    [33, 35],
  ],
  [
    [102, 4],
    [138, 36],
    [128, 36],
  ],
];
const regions = [
  { name: "Oceania", countries: ["Australia", "New Zealand"] },
  { name: "North America", countries: ["Canada", "United States"] },
  {
    name: "Europe",
    countries: [
      "United Kingdom",
      "Ireland",
      "Belgium",
      "Spain",
      "Greece",
      "Cyprus",
    ],
  },
  { name: "Asia", countries: ["Malaysia", "Japan", "South Korea"] },
];

// Edit these three records to change the counter labels, totals and optional suffixes.
export default function Reach({ steps }: { steps: number }) {
  const { active, select, swipe, direction } = useSwipe(regions.length);
  const [highlight, setHighlight] = useState<string | null>(null);
  const region = regions[active];
  // Centre the selected country and clamp the edges so island markers remain on screen.
  const point = coordinates[active][region.countries.indexOf(highlight ?? "")];
  const zoom = point ? [2, 2, 5, 3][active] : 1;
  const offset = (size: number, center: number) =>
    Math.min(0, Math.max(size * (1 - zoom), size / 2 - center * zoom));
  const [lon, lat] = point ?? [0, 0];
  const panel = useRef<HTMLElement>(null);
  const figures = [
    {
      label: "Study destinations",
      value: regions.flatMap((region) => region.countries).length,
      suffix: "",
    },
    { label: "Global regions", value: regions.length, suffix: "" },
    { label: "Steps to departure", value: steps, suffix: "" },
  ];
  // Render final figures for assistive technology and animate only their visual copies.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const nodes = panel.current!.querySelectorAll("b");
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: panel.current,
            start: "top 85%",
            end: "bottom top",
            toggleActions: "restart complete restart complete",
          },
        });
        nodes.forEach((node, i) => {
          const value = Number(node.dataset.total);
          const counter = { n: 0 };
          // Roll each total up through its baseline while the value counts.
          timeline.from(
            node,
            { yPercent: 100, opacity: 0, duration: 0.85, ease: "power3.out" },
            i * 0.14,
          );
          timeline.to(
            counter,
            {
              n: value,
              duration: 1.25,
              ease: "power2.out",
              onUpdate: () => {
                node.textContent = Math.round(counter.n).toLocaleString(
                  "en-US",
                );
              },
            },
            i * 0.14,
          );
        });
      });
      return () => media.revert();
    },
    { scope: panel },
  );
  // Replay the names independently on region changes and when returning to the map.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".regionCopy h3,.countryList button", {
          scrollTrigger: {
            trigger: panel.current!.querySelector(".atlas"),
            start: "top 95%",
            end: "bottom top",
            toggleActions: "restart complete restart complete",
          },
          y: 14,
          opacity: 0,
          filter: "blur(6px)",
          stagger: 0.065,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "transform,opacity,filter",
        });
      });
      return () => media.revert();
    },
    { scope: panel, dependencies: [active], revertOnUpdate: true },
  );
  return (
    <section className="reach" ref={panel} aria-label="Study abroad options">
      <div className="wrap">
        <div className="reachIntro">
          <div>
            <p className="label">Study abroad</p>
            <h2>
              Where can you <em>study?</em>
            </h2>
          </div>
          <dl>
            {figures.map(({ label, value, suffix }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <span className="sr-only">
                    {value}
                    {suffix}
                  </span>
                  <span aria-hidden="true">
                    <b data-total={value}>{value.toLocaleString("en-US")}</b>
                    {suffix}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        {/* Persistent region controls also support visitors who cannot swipe. */}
        <div className="regions" {...swipe} data-direction={direction}>
          <div className="regionTabs">
            {regions.map(({ name }, i) => (
              <Button
                variant="unstyled"
                key={name}
                aria-pressed={active === i}
                onClick={() => select(i)}
              >
                {name}
              </Button>
            ))}
          </div>
          <div className="atlas" aria-live="polite">
            {/* The country list doubles as a keyboard-accessible map legend. */}
            <div className="regionCopy" key={active}>
              <small>0{active + 1} / 04</small>
              <h3>{region.name}</h3>
              <div
                className="countryList"
                role="group"
                aria-label="Select a country to zoom in or out"
              >
                {region.countries.map((country) => (
                  <Button
                    variant="unstyled"
                    key={country}
                    aria-pressed={highlight === country}
                    onClick={() =>
                      setHighlight(highlight === country ? null : country)
                    }
                  >
                    {country}
                  </Button>
                ))}
              </div>
            </div>
            <svg viewBox="0 0 720 360" aria-hidden="true" fill="none">
              <g
                className="projection"
                style={{
                  transform: `translate(${offset(720, 360 + lon * 2)}px,${offset(360, 180 - lat * 2)}px) scale(${zoom})`,
                }}
              >
                <image href="/landing/world.svg" width="720" height="360" />
                {coordinates[active].map(([lon, lat], i) => {
                  const selected = highlight === region.countries[i];
                  const muted =
                    region.countries.includes(highlight ?? "") && !selected;
                  const radius = selected ? 8 : active === 2 ? 4 : 6;
                  return (
                    <g
                      key={lon}
                      transform={`translate(${360 + 2 * lon} ${180 - 2 * lat}) scale(${1 / zoom})`}
                      opacity={muted ? 0.32 : 1}
                    >
                      <circle
                        r={radius}
                        fill="#ff902d"
                        stroke="white"
                        strokeWidth="2"
                      />
                      {!muted && (
                        <circle
                          className="pulse"
                          stroke="#ff982f"
                          r={radius + 1}
                          strokeWidth="2"
                          style={{ animationDelay: i * 0.25 + "s" }}
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
