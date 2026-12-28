"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { smoothScroll } from "@/frontend/shared/lib/smooth-scroll";
import { replay } from "../home/landing-motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ContactMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const page = root.current!;
      const media = gsap.matchMedia();
      smoothScroll(media);
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(page.querySelectorAll(".contactIntro > *"), {
          opacity: 0,
          y: 22,
          duration: 0.78,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });

        gsap.from(".enquiryBox", {
          opacity: 0,
          y: 28,
          scale: 0.985,
          duration: 0.95,
          delay: 0.12,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });

        const path = page.querySelector<SVGPathElement>(".contactFlightPath");
        if (path) {
          const length = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDashoffset: length, strokeDasharray: `5 7` },
            {
              strokeDashoffset: 0,
              duration: 1.8,
              delay: 0.3,
              ease: "power2.out",
              clearProps: "strokeDashoffset,strokeDasharray",
            },
          );
        }

        const plane = page.querySelector(".contactFlightPlane");
        if (plane) {
          gsap.from(plane, {
            opacity: 0,
            x: -24,
            y: 14,
            scale: 0.75,
            duration: 0.9,
            delay: 0.55,
            ease: "power3.out",
            clearProps: "opacity,transform",
          });
          gsap.to(plane, {
            y: -6,
            x: 4,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: 1.45,
          });
        }

        page.querySelectorAll(".contactChannelsHead, .channelRow").forEach((item, index) => {
          gsap.from(item, {
            opacity: 0,
            y: 26,
            duration: 0.72,
            delay: index * 0.1,
            ease: "power3.out",
            clearProps: "opacity,transform",
            scrollTrigger: replay(item),
          });
        });

        page.querySelectorAll(".contactOffice > *").forEach((item, index) => {
          gsap.from(item, {
            opacity: 0,
            y: 30,
            duration: 0.85,
            delay: index * 0.08,
            ease: "power3.out",
            clearProps: "opacity,transform",
            scrollTrigger: replay(item),
          });
        });

        page.querySelectorAll(".contactQuestions h2, .contactQuestions details").forEach((item) => {
          gsap.from(item, {
            opacity: 0,
            y: 24,
            ...(item.matches("h2") && { filter: "blur(7px)" }),
            duration: 0.78,
            ease: "power3.out",
            clearProps: "opacity,transform,filter",
            scrollTrigger: replay(item),
          });
        });

        const observer = new ResizeObserver(() => ScrollTrigger.refresh());
        observer.observe(page);
        return () => observer.disconnect();
      });
      return () => media.revert();
    },
    { scope: root },
  );
  return (
    <main className="subPage contactPage" ref={root}>
      {children}
    </main>
  );
}
