"use client";
import { useSwipe } from "./use-swipe";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Keep the coverage figures tied to the presentation's destination list.
gsap.registerPlugin(useGSAP, ScrollTrigger);
// Illustrative clusters follow the selected region on the abstract globe.
const markers = [
  [
    [209, 264],
    [264, 277],
  ],
  [
    [94, 119],
    [146, 153],
  ],
  [
    [169, 96],
    [189, 119],
    [207, 141],
    [154, 134],
    [225, 102],
    [184, 156],
  ],
  [
    [239, 151],
    [275, 171],
    [234, 216],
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
            once: true,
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
              <button
                key={name}
                aria-pressed={active === i}
                onClick={() => select(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="atlas" aria-live="polite">
            <svg
              viewBox="0 0 400 400"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="200" cy="200" r="170" />
              {[45, 95, 140].map((r) => (
                <g key={r}>
                  <ellipse cx="200" cy="200" rx={r} ry="170" />
                  <ellipse cx="200" cy="200" rx="170" ry={r} />
                </g>
              ))}
              <ellipse
                cx="200"
                cy="200"
                rx="212"
                ry="65"
                transform="rotate(-35 200 200)"
                stroke="#f58220"
                strokeWidth="2"
              />
              {markers[active].map(([x, y], index) => (
                <g key={x} transform={`translate(${x} ${y})`} stroke="#ff982f">
                  <circle
                    r="5"
                    fill="#ff982f"
                    stroke="white"
                    strokeWidth="1.6"
                  />
                  <circle
                    className="pulse"
                    r="7"
                    strokeWidth="2"
                    style={{ animationDelay: index * 0.25 + "s" }}
                  />
                </g>
              ))}
            </svg>
            <div className="regionCopy" key={active}>
              <small>0{active + 1} / 04</small>
              <h3>{regions[active].name}</h3>
              <p>{regions[active].countries.join(" · ")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
