"use client";
import { useSiteData } from "@/frontend/shared/components/common/site-data-context";
import { Button } from "@/frontend/shared/components/ui/button";
import {
  progressReasons,
  revealRows,
  revealServiceCards,
  decodeChecklist,
  drawCampus,
  replay,
  revealStickyHeading,
} from "../landing-motion";
import SiteNav from "@/frontend/shared/components/layout/site-nav";
import { smoothScroll } from "@/frontend/shared/lib/smooth-scroll";
import { useSwipe } from "@/frontend/shared/hooks/use-swipe";
import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Register once so React cleanup also removes scroll listeners.
gsap.registerPlugin(ScrollTrigger, useGSAP);

const FALLBACK_ROUTES = [
  "M20 211 C115 230 318 102 240 72 C161 42 153 259 446 52",
  "M20 211 C66 76 198 203 295 121 C380 49 261 20 273 101 S384 113 446 52",
  "M20 211 C145 229 97 70 183 110 S229 232 282 177 Q375 82 446 52",
  "M20 211 C151 130 243 199 209 113 C170 21 83 193 274 142 Q371 119 446 52",
];

// Keep the visual destination and the consultation topic in sync.
export default function Hero() {
  const { heroSlides, heroCopy, officeContact } = useSiteData();
  const slides = heroSlides;
  const { active, select, swipe, direction } = useSwipe(Math.max(slides.length, 1));
  const safeIndex = active < slides.length ? active : 0;
  const root = useRef<HTMLDivElement>(null);
  const current = slides[safeIndex];
  const country = current?.country ?? "Australia";
  const city = current?.city ?? "Sydney";
  const imageUrl = current?.imageUrl ?? "/landing/sydney.webp";
  const routePath =
    current?.routePath || FALLBACK_ROUTES[safeIndex % FALLBACK_ROUTES.length];
  const waNumber = officeContact.whatsappNumber || "8801886111080";

  // Use native scrolling and skip decorative movement for reduced motion.
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        "(min-width:901px) and (min-height:730px) and (prefers-reduced-motion:no-preference)",
        progressReasons,
      );
      media.add(
        "(max-width:900px) and (prefers-reduced-motion:no-preference), (max-height:729px) and (prefers-reduced-motion:no-preference)",
        () => revealRows(".reasons li"),
      );
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const stopHeading = revealStickyHeading();
        document
          .querySelectorAll(
            "main section:not(.schools,.reasonTrack) h2, footer h2",
          )
          .forEach((heading) => {
            gsap.from(heading, {
              y: 32,
              opacity: 0,
              filter: "blur(10px)",
              duration: 0.88,
              ease: "power3.out",
              clearProps: "filter,opacity,transform",
              scrollTrigger: replay(heading),
            });
          });
        revealRows(".subjects details,.questions details");
        revealServiceCards();
        drawCampus();
        const restoreChecklist = decodeChecklist();
        gsap.to(".view", {
          yPercent: 14,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        return () => {
          stopHeading?.();
          restoreChecklist?.();
        };
      });
      smoothScroll(media);
      return () => {
        media.revert();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} id="home">
      <SiteNav activeRoute="home" />
      <section className="hero" {...swipe} data-direction={direction}>
        {/* Account for the full-height crop on narrow screens. */}
        <div className="view">
          <Image
            key={current?.id ?? city}
            src={imageUrl}
            alt={current?.altText ?? ""}
            fill
            unoptimized={!imageUrl.startsWith("/landing/")}
            sizes="(max-width: 1100px) 1280px, 100vw"
            preload={safeIndex === 0}
            style={{ objectPosition: safeIndex === 0 ? "67% center" : "center" }}
          />
        </div>
        <div className="wrap stage">
          <svg
            key={current?.id ?? city}
            className={"flight " + city.toLowerCase()}
            viewBox="0 0 520 250"
            aria-hidden="true"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="20" cy="211" r="7" fill="var(--orange)" />
            <path className="trail" pathLength="1" d={routePath} />
            <g className="plane" fill="var(--orange)">
              {safeIndex % 4 === 0 && (
                <g>
                  <path d="M440 36 503 12 473 75 461 50Z" fill="var(--orange)" />
                  <path d="M461 50 503 12 453 43 M461 50 450 62 453 43" fill="white" />
                  <path d="M380 29v22m-11-11h22M493 105v14m-7-7h14" stroke="#ff963e" />
                </g>
              )}
              {safeIndex % 4 === 1 && (
                <g transform="translate(444 55) rotate(30)">
                  <path d="M0 8Q-28-27 0-72Q28-27 0 8Z" />
                  <path
                    d="M0 17V-59M0-4l-15-16M0-17l-16-18M0-30l-12-18M0-4l15-16M0-17l16-18M0-30l12-18"
                    fill="none"
                  />
                </g>
              )}
              {safeIndex % 4 === 2 && (
                <g>
                  <path d="M447 90V38L464 6 481 38V90Z" />
                  <circle cx="464" cy="54" r="12" fill="#102a58" />
                  <path
                    d="M464 46v8l6 3M445 39h38M445 71h38M456 78v10m8-10v10m8-10v10"
                    fill="none"
                  />
                </g>
              )}
              {safeIndex % 4 === 3 && (
                <path d="M475 91V70L450 74 454 66 433 48 442 45 439 29 457 37 459 30 467 46 461 14 471 19 478 3 486 19 496 14 489 46 498 30 500 37 516 29 513 46 519 49 501 66 505 74 480 70 480 91Z" />
              )}
            </g>
          </svg>
          <div className="intro">
            <p className="label">{heroCopy.eyebrow}</p>
            <h1>
              {heroCopy.headlineTop}
              <br />
              <em>{heroCopy.headlineEmphasis}</em>
            </h1>
            <p className="summary">{heroCopy.summary}</p>
            <Button asChild>
              <a
                href={
                  `https://wa.me/${waNumber}?text=` +
                  encodeURIComponent(
                    "Hello Eduvion, I’d like to discuss studying in " +
                      country +
                      ".",
                  )
                }
              >
                {heroCopy.primaryCtaLabel}{" "}
                <svg
                  className="journeyCap"
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M22 10v7" />
                </svg>
              </a>
            </Button>
            <Button asChild variant="secondary">
              <a href={heroCopy.secondaryCtaUrl}>
                {heroCopy.secondaryCtaLabel}{" "}
                <svg
                  aria-hidden="true"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 4v16m-7-7 7 7 7-7" />
                </svg>
              </a>
            </Button>
          </div>
          <div className="picker" id="destinations">
            <div className="status">
              <strong>{heroCopy.pickerHeading}</strong>
              <span aria-live="polite">
                <svg
                  width="17"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="M12 22Q4 14 4 9a8 8 0 1 1 16 0q0 5-8 13Z" />
                  <circle cx="12" cy="9" r="3" />
                </svg>
                {city}, {country}
              </span>
            </div>
            <div className="places">
              {slides.map((slide, i) => (
                <Button
                  variant="unstyled"
                  key={slide.id}
                  aria-pressed={safeIndex === i}
                  onClick={() => select(i)}
                >
                  <Image
                    src={slide.imageUrl}
                    alt=""
                    width={66}
                    height={46}
                    unoptimized={!slide.imageUrl.startsWith("/landing/")}
                  />
                  {slide.country}
                  <span>
                    <svg
                      aria-hidden="true"
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 10 22 2 14 22 10 14ZM10 14 22 2" />
                    </svg>
                  </span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
