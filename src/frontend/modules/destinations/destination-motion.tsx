"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animateBanner } from "@/frontend/shared/lib/banner-motion";
import { smoothScroll } from "@/frontend/shared/lib/smooth-scroll";
import { replay } from "../home/landing-motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function DestinationMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const page = root.current!;
    const media = gsap.matchMedia();
    smoothScroll(media);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      animateBanner(page);

      page.querySelectorAll("h2, .countryIndex a, .guideMap .regions, .guideQuestions details, .providerFilters").forEach((item) => {
        gsap.from(item, {
          y: 28,
          opacity: 0,
          ...(item.matches("h2") && { filter: "blur(8px)" }),
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform,opacity,filter",
          scrollTrigger: replay(item),
        });
      });

      // The heading enters first. Let stacked mobile rows wait for their own
      // viewport crossing instead of playing all three below the fold.
      const layout = gsap.matchMedia();
      const cards = page.querySelectorAll(".adviceGrid article");
      const slide = {
        x: 76,
        opacity: 0,
        duration: 0.95,
        ease: "power3.out",
        clearProps: "transform,opacity",
      };
      if (cards.length) {
        layout.add("(width > 960px)", () => {
          // The cards share a row. Each needs another 21vh of scroll travel
          // before its own fade can start, even if the visitor pauses to read.
          cards.forEach((card, index) => {
            gsap.from(card, {
              ...slide,
              scrollTrigger: {
                trigger: card,
                start: `top ${86 - index * 21}%`,
                toggleActions: "play none none reverse",
              },
            });
          });
        });
        layout.add("(width <= 960px)", () => {
          cards.forEach((card) => {
            gsap.from(card, {
              ...slide,
              x: 42,
              scrollTrigger: { ...replay(card), start: "top 88%" },
            });
          });
        });
      }

      // Filtering, expanding the directory or opening an answer moves later sections.
      const observer = new ResizeObserver(() => ScrollTrigger.refresh());
      observer.observe(page);
      return () => {
        observer.disconnect();
        layout.revert();
      };
    });
    return () => media.revert();
  }, { scope: root });

  return <main className="subPage destinationGuide" ref={root}>{children}</main>;
}
