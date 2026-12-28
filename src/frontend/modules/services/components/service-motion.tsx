"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animateBanner } from "@/frontend/shared/lib/banner-motion";
import { smoothScroll } from "@/frontend/shared/lib/smooth-scroll";
import { replay } from "../../home/landing-motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ServiceMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const page = root.current!;
    const media = gsap.matchMedia();
    smoothScroll(media, (scroll) => {
      const guide = page.querySelector<HTMLElement>(".servicesPath")!;
      let fade: Animation | undefined;

      function navigate(event: MouseEvent) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link) return;
        const panel = page.querySelector<HTMLElement>(link.hash);
        if (!panel) return;

        // Handle this jump once, before Lenis's document-wide anchor handler.
        event.preventDefault();
        event.stopPropagation();
        if (location.hash !== link.hash) history.pushState(null, "", link.hash);

        const screens = Math.abs(panel.getBoundingClientRect().top) / innerHeight;
        const duration = Math.min(1.85, 1.05 + screens * 0.15);
        scroll.scrollTo(panel, {
          duration,
          easing: (t) => (1 - Math.cos(Math.PI * t)) / 2,
          onComplete: () => {
            if (event.detail === 0) panel.focus({ preventScroll: true });
          },
        });

        // An adjacent service can already be on screen. Fade the selected
        // panel on arrival even when its normal scroll reveal has finished.
        fade?.cancel();
        const travel = duration * 550;
        const total = travel + 1250;
        fade = panel.animate([
          { opacity: 1, easing: "ease-in-out" },
          { opacity: 0.35, offset: travel / total, easing: "ease-in-out" },
          { opacity: 1 },
        ], { duration: total });
      }

      guide.addEventListener("click", navigate);
      return () => {
        guide.removeEventListener("click", navigate);
        fade?.cancel();
      };
    });
    media.add("(prefers-reduced-motion: no-preference)", () => {
      animateBanner(page);
      page.querySelectorAll("h2, .serviceQuestions details").forEach((item) => {
        gsap.from(item, {
          y: 26, opacity: 0, filter: "blur(7px)", ease: "power3.out",
          duration: 0.8, clearProps: "transform,opacity,filter",
          scrollTrigger: replay(item),
        });
      });
      page.querySelectorAll(".migrationSteps > div").forEach((step) => {
        gsap.from(step, {
          x: 38, opacity: 0, duration: 0.9, ease: "power2.out",
          clearProps: "transform,opacity", scrollTrigger: replay(step),
        });
      });
      page.querySelectorAll(".servicePanel").forEach((panel) => {
        // Keep the deep-link target itself stationary throughout the reveal.
        gsap.from(panel.children, {
          x: 24, opacity: 0, duration: 1.1, stagger: 0.15,
          ease: "power2.out", clearProps: "transform,opacity",
          scrollTrigger: replay(panel),
        });
        gsap.fromTo(panel.querySelector(".serviceArt"),
          { xPercent: 8 }, {
            xPercent: -8, ease: "none",
            scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true },
          });
      });
    });
    return () => media.revert();
  }, { scope: root });
  return <main ref={root} className="subPage servicesPage">{children}</main>;
}
