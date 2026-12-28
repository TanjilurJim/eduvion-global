"use client";
import { Button } from "@/frontend/shared/components/ui/button";
import { useSwipe } from "@/frontend/shared/hooks/use-swipe";
import { useRef } from "react";
import { regions } from "../content/destinations";
import { DestinationAtlas } from "./destination-atlas";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Keep the coverage figures tied to the presentation's destination list.
gsap.registerPlugin(useGSAP, ScrollTrigger);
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
        <div id="study-map" className="regions" {...swipe} data-direction={direction}>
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
          <DestinationAtlas key={active} active={active} />
        </div>
      </div>
    </section>
  );
}
