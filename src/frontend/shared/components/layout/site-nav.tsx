"use client";
import { Button } from "@/frontend/shared/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { DestinationMenu } from "./destination-menu";

const aboutLinks = [
  ["Who we are", "/about#who-we-are"],
  ["Mission & vision", "/about#mission-vision"],
  ["Our goals", "/about#goals"],
  ["Why choose Eduvion", "/about#why-choose"],
];

const mainLinks = [
  ["Services", "/services"],
  ["Courses", "/#courses"],
  ["Scholarships", "/#scholarships"],
  ["Contact", "/contact"],
];

function Chevron() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// Shared floating navigation used on the homepage, About us, and Services routes.
export default function SiteNav({
  activeRoute,
}: {
  activeRoute?: "home" | "about" | "services" | "destinations" | "contact";
}) {
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [destinationsOpen, setDestinationsOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const syncHeader = () => setFloating(window.scrollY > 8);
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
    return () => window.removeEventListener("scroll", syncHeader);
  }, []);

  const closeAll = () => {
    setOpen(false);
    setAboutOpen(false);
    setDestinationsOpen(false);
  };

  return (
    <>
      <header
        ref={headerRef}
        className={floating ? "floating" : undefined}
        onKeyDown={(e) => {
          if (e.key === "Escape") closeAll();
        }}
      >
        <Link
          href={activeRoute === "home" ? "#home" : "/"}
          onClick={closeAll}
          className="siteBrand"
          aria-label="Eduvion Global home"
        >
          <Image
            src="/landing/eduvion-global-light.svg"
            alt="Eduvion Global — Education &amp; Migration Pathways"
            width={4042}
            height={1760}
            unoptimized
            preload={activeRoute === "home"}
          />
        </Link>

        <nav data-lenis-prevent id="navigation" className={open ? "expanded" : ""}>
          <div className="navDropdown">
            <Link
              href="/about"
              aria-current={activeRoute === "about" ? "page" : undefined}
              onClick={closeAll}
            >
              About us
              <Chevron />
            </Link>
            <Button
              variant="unstyled"
              type="button"
              className="navDisclosure"
              aria-expanded={aboutOpen}
              aria-controls="about-links"
              onClick={() => {
                setDestinationsOpen(false);
                setAboutOpen(!aboutOpen);
              }}
            >
              About us
              <Chevron />
            </Button>
            <div id="about-links" className="navMenu">
              <Link className="navOverview" href="/about" onClick={closeAll}>
                About us overview
              </Link>
              {aboutLinks.map(([label, href]) => (
                <Link key={href} href={href} onClick={closeAll}>
                  {label}
                </Link>
              ))}
            </div>
          </div>

          <DestinationMenu
            expanded={destinationsOpen}
            current={activeRoute === "destinations"}
            chevron={<Chevron />}
            toggle={() => {
              setAboutOpen(false);
              setDestinationsOpen(!destinationsOpen);
            }}
            navigate={closeAll}
          />

          {mainLinks.map(([label, href]) => {
            const isCurrent =
              (href === "/services" && activeRoute === "services") ||
              (href === "/contact" && activeRoute === "contact");
            return (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                onClick={closeAll}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <Button asChild>
          <Link href="/contact#consultation" onClick={closeAll}>
            Book a consultation{" "}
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
                <path d="M5 19 19 5M6 5h13v13" />
              </svg>
            </span>
          </Link>
        </Button>

        <Button
          variant="unstyled"
          className="menu"
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => (open ? closeAll() : setOpen(true))}
        >
          {open ? "×" : "☰"}
        </Button>
      </header>

      <a
        href={activeRoute === "home" ? "#home" : "#top"}
        className="toTop"
        aria-label="Back to top"
      >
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
          <path d="M12 20V4m-7 7 7-7 7 7" />
        </svg>
      </a>
    </>
  );
}
