"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, useRef, type ReactNode } from "react";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

// Follow the landing page reveal rhythm while respecting reduced-motion preferences.
function replay(trigger: Element, start = "top 92%") {
  return {
    trigger,
    start,
    end: "bottom top",
    toggleActions: "restart complete restart complete",
  };
}

export function AboutMotion({ children }: { children: ReactNode }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const media = gsap.matchMedia();

    // Silky smooth Lenis wheel scrolling synced with ScrollTrigger (same config as hero.tsx).
    media.add(
      "(prefers-reduced-motion: no-preference) and (pointer:fine)",
      () => {
        const scroll = new Lenis({ lerp: 0.115, anchors: true });
        const tick = (seconds: number) => scroll.raf(seconds * 1000);
        scroll.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          scroll.destroy();
        };
      },
    );

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cleanups: Array<() => void> = [];

      const ctx = gsap.context(() => {
        // Banner entrance
        const bannerItems = scope.querySelectorAll(
          ".pageBannerBody .label, .pageBannerBody h1, .pageBannerBody .pageBannerLead, .pageBannerBody .pageBannerActions",
        );
        if (bannerItems.length) {
          gsap.from(bannerItems, {
            y: 20,
            opacity: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        }

        // Quick-jump pills cascade
        const jumpBar = scope.querySelector(".serviceJumpBar");
        if (jumpBar) {
          gsap.from(jumpBar.querySelectorAll("a"), {
            y: 10,
            opacity: 0,
            duration: 0.5,
            stagger: 0.04,
            delay: 0.14,
            ease: "power2.out",
            clearProps: "transform,opacity",
          });
        }

        // Section headings blur-rise reveal (same feel as landing-motion.ts)
        scope.querySelectorAll(".aboutRevealHead").forEach((heading) => {
          gsap.from(heading, {
            y: 24,
            opacity: 0,
            filter: "blur(6px)",
            duration: 0.78,
            ease: "power3.out",
            clearProps: "filter,opacity,transform",
            scrollTrigger: replay(heading),
          });
        });

        scope.querySelectorAll(".aboutRevealCopy").forEach((copy) => {
          gsap.from(copy, {
            y: 18,
            opacity: 0,
            duration: 0.7,
            delay: 0.08,
            ease: "power3.out",
            clearProps: "opacity,transform",
            scrollTrigger: replay(copy),
          });
        });

        // Who we are cards: staggered entrance + tactile GSAP 3D tilt & SVG ribbon parallax
        const focusCards = scope.querySelectorAll<HTMLElement>(
          ".focusGrid .focusCard",
        );
        if (focusCards.length) {
          ScrollTrigger.batch(focusCards, {
            start: "top 92%",
            onEnter: (batch) =>
              gsap.fromTo(
                batch,
                { y: 28, opacity: 0, rotateX: 5, scale: 0.97 },
                {
                  y: 0,
                  opacity: 1,
                  rotateX: 0,
                  scale: 1,
                  duration: 0.78,
                  stagger: 0.09,
                  ease: "power3.out",
                  overwrite: true,
                  clearProps: "transform,opacity",
                },
              ),
            onEnterBack: (batch) =>
              gsap.fromTo(
                batch,
                { y: -14, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.55,
                  stagger: 0.06,
                  ease: "power2.out",
                  overwrite: true,
                  clearProps: "transform,opacity",
                },
              ),
          });

          focusCards.forEach((card) => {
            const art = card.querySelector<SVGElement>(".focusArt");
            const dot = card.querySelector<HTMLElement>(".focusDot");
            gsap.set(card, { transformPerspective: 900 });
            const rotateX = gsap.quickTo(card, "rotateX", {
              duration: 0.45,
              ease: "power3.out",
            });
            const rotateY = gsap.quickTo(card, "rotateY", {
              duration: 0.45,
              ease: "power3.out",
            });
            const shiftY = gsap.quickTo(card, "y", {
              duration: 0.45,
              ease: "power3.out",
            });
            const artX = art
              ? gsap.quickTo(art, "x", { duration: 0.55, ease: "power3.out" })
              : null;
            const artY = art
              ? gsap.quickTo(art, "y", { duration: 0.55, ease: "power3.out" })
              : null;

            const onEnter = () => {
              shiftY(-6);
              if (dot) {
                gsap.to(dot, {
                  scale: 1.5,
                  backgroundColor: "#f58220",
                  duration: 0.32,
                  ease: "power2.out",
                });
              }
            };
            const onMove = (event: PointerEvent) => {
              const rect = card.getBoundingClientRect();
              const px = (event.clientX - rect.left) / rect.width - 0.5;
              const py = (event.clientY - rect.top) / rect.height - 0.5;
              rotateX(-py * 7);
              rotateY(px * 8);
              artX?.(-px * 18);
              artY?.(-py * 12);
            };
            const onLeave = () => {
              rotateX(0);
              rotateY(0);
              shiftY(0);
              artX?.(0);
              artY?.(0);
              if (dot) {
                gsap.to(dot, {
                  scale: 1,
                  backgroundColor: "#c2cfe2",
                  duration: 0.32,
                  ease: "power2.out",
                });
              }
            };

            card.addEventListener("pointerenter", onEnter);
            card.addEventListener("pointermove", onMove);
            card.addEventListener("pointerleave", onLeave);
            cleanups.push(() => {
              card.removeEventListener("pointerenter", onEnter);
              card.removeEventListener("pointermove", onMove);
              card.removeEventListener("pointerleave", onLeave);
            });
          });
        }

        // Mission & Vision: GSAP scramble titles + staggered fade-in text
        const missionCards = scope.querySelectorAll<HTMLElement>(
          ".missionPair .missionCard",
        );
        missionCards.forEach((card, index) => {
          const eyebrow = card.querySelector("small");
          const title = card.querySelector<HTMLElement>("h3[data-scramble]");
          const copy = card.querySelector("p");
          const finalTitle = title?.dataset.scramble ?? title?.textContent ?? "";

          const tl = gsap.timeline({
            scrollTrigger: replay(card, "top 88%"),
          });

          tl.from(
            card,
            {
              y: 28,
              opacity: 0,
              duration: 0.72,
              ease: "power3.out",
              clearProps: "transform,opacity",
            },
            index * 0.1,
          );

          if (eyebrow) {
            tl.from(
              eyebrow,
              {
                y: 8,
                opacity: 0,
                duration: 0.4,
                ease: "power2.out",
                clearProps: "transform,opacity",
              },
              "-=0.45",
            );
          }

          if (title && finalTitle) {
            tl.to(
              title,
              {
                scrambleText: {
                  text: finalTitle,
                  chars: "01+/ABCDEF",
                  speed: 0.42,
                },
                duration: 1.05,
                ease: "none",
              },
              "-=0.35",
            );
          }

          if (copy) {
            tl.from(
              copy,
              {
                y: 16,
                opacity: 0,
                duration: 0.78,
                ease: "power3.out",
                clearProps: "transform,opacity",
              },
              "-=0.72",
            );
          }

          if (title && finalTitle) {
            cleanups.push(() => {
              title.textContent = finalTitle;
            });
          }
        });

        // Our Goals ledger rows + drawing hairline rules
        scope.querySelectorAll(".goalLedger .goalRow").forEach((row, i) => {
          const line = row.querySelector(".goalHairline");
          gsap.from(row, {
            y: 22,
            opacity: 0,
            duration: 0.72,
            delay: i * 0.05,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: replay(row, "top 94%"),
          });
          if (line) {
            gsap.fromTo(
              line,
              { scaleX: 0 },
              {
                scaleX: 1,
                duration: 0.88,
                delay: 0.1 + i * 0.05,
                ease: "power3.out",
                scrollTrigger: replay(row, "top 94%"),
              },
            );
          }
        });

        // Six-step Process scroll-scrubbed vertical orange spine
        const timeline = scope.querySelector(".processTimeline");
        const spineFill = scope.querySelector(".processSpineFill");
        if (timeline && spineFill) {
          gsap.fromTo(
            spineFill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: timeline,
                start: "top 72%",
                end: "bottom 72%",
                scrub: 0.35,
              },
            },
          );
        }

        // Process cards alternating slide-in + glowing node pop
        scope.querySelectorAll(".processList .processItem").forEach((item) => {
          const isLeft = item.classList.contains("isLeft");
          const card = item.querySelector(".processCard");
          const node = item.querySelector(".processNode");
          if (card) {
            gsap.from(card, {
              x: isLeft ? -26 : 26,
              y: 16,
              opacity: 0,
              duration: 0.78,
              ease: "power3.out",
              clearProps: "transform,opacity",
              scrollTrigger: replay(item, "top 86%"),
            });
          }
          if (node) {
            gsap.fromTo(
              node,
              { scale: 0.75, backgroundColor: "#ffffff", color: "#102a58" },
              {
                scale: 1,
                backgroundColor: "#f58220",
                color: "#ffffff",
                duration: 0.45,
                ease: "back.out(1.6)",
                scrollTrigger: {
                  trigger: item,
                  start: "top 74%",
                  toggleActions: "play none none reverse",
                },
              },
            );
          }
        });

        // Why Choose Eduvion rows
        scope.querySelectorAll(".diffList .diffRow").forEach((item, index) => {
          gsap.from(item, {
            x: 18,
            opacity: 0,
            duration: 0.58,
            delay: (index % 4) * 0.04,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: replay(item, "top 94%"),
          });
        });

        // Office contact cards + map
        const officeCards = scope.querySelectorAll(
          ".officeGrid .officeCard, .officeMapFrame",
        );
        if (officeCards.length) {
          ScrollTrigger.batch(officeCards, {
            start: "top 92%",
            onEnter: (batch) =>
              gsap.fromTo(
                batch,
                { y: 22, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.68,
                  stagger: 0.08,
                  ease: "power3.out",
                  overwrite: true,
                  clearProps: "transform,opacity",
                },
              ),
          });
        }
      }, scope);

      return () => {
        cleanups.forEach((fn) => fn());
        ctx.revert();
      };
    });

    return () => media.revert();
  }, []);

  return <div ref={scopeRef}>{children}</div>;
}
