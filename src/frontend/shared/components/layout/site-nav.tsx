"use client";

import { useSiteData } from "@/frontend/shared/components/common/site-data-context";
import { Button } from "@/frontend/shared/components/ui/button";
import type { NavItemNode } from "@/modules/cms/types";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { DestinationMenu } from "./destination-menu";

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

// Recursively render child -> grandchild -> ... menu items with unlimited nesting.
function MenuItemLabel({ item }: { item: NavItemNode }) {
  return (
    <span className="navItemInner">
      {item.imageUrl && (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={item.imageUrl} alt="" className="navItemThumb" />
      )}
      <span>{item.label}</span>
    </span>
  );
}

function NestedMenuItem({
  item,
  onNavigate,
}: {
  item: NavItemNode;
  onNavigate: () => void;
}) {
  if (item.children.length === 0) {
    return (
      <Link
        href={item.url}
        target={item.openInNewTab ? "_blank" : undefined}
        rel={item.openInNewTab ? "noopener noreferrer" : undefined}
        onClick={onNavigate}
      >
        <MenuItemLabel item={item} />
      </Link>
    );
  }

  return (
    <div className="navSubmenuGroup">
      <Link
        href={item.url}
        target={item.openInNewTab ? "_blank" : undefined}
        rel={item.openInNewTab ? "noopener noreferrer" : undefined}
        onClick={onNavigate}
      >
        <MenuItemLabel item={item} />
        <Chevron />
      </Link>
      <div className="navSubmenu">
        {item.children.map((child) => (
          <NestedMenuItem key={child.id} item={child} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}

// Shared floating navigation driven by CMS navigation tree and branding.
export default function SiteNav({
  activeRoute,
}: {
  activeRoute?: "home" | "about" | "services" | "destinations" | "contact";
}) {
  const { branding, headerCta, navigation } = useSiteData();
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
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
    setExpandedId(null);
  };

  function isActiveUrl(url: string) {
    if (url === "/about" && activeRoute === "about") return true;
    if (url === "/services" && activeRoute === "services") return true;
    if (url === "/destinations" && activeRoute === "destinations") return true;
    if (url === "/contact" && activeRoute === "contact") return true;
    return false;
  }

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
          aria-label={`${branding.siteName} home`}
        >
          <Image
            src={branding.logoLightUrl || "/landing/eduvion-global-light.svg"}
            alt={`${branding.siteName} — ${branding.tagline}`}
            width={4042}
            height={1760}
            unoptimized
            preload={activeRoute === "home"}
          />
        </Link>

        <nav data-lenis-prevent id="navigation" className={open ? "expanded" : ""}>
          {navigation.map((item) => {
            if (item.menuType === "mega_destinations") {
              return (
                <DestinationMenu
                  key={item.id}
                  label={item.label}
                  href={item.url}
                  items={item.children}
                  expanded={expandedId === item.id}
                  current={isActiveUrl(item.url)}
                  chevron={<Chevron />}
                  toggle={() =>
                    setExpandedId((prev) => (prev === item.id ? null : item.id))
                  }
                  navigate={closeAll}
                />
              );
            }

            if (item.children.length > 0 || item.menuType === "dropdown") {
              const expanded = expandedId === item.id;
              return (
                <div key={item.id} className="navDropdown">
                  <Link
                    href={item.url}
                    aria-current={isActiveUrl(item.url) ? "page" : undefined}
                    target={item.openInNewTab ? "_blank" : undefined}
                    rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                    onClick={closeAll}
                  >
                    {item.label}
                    <Chevron />
                  </Link>
                  <Button
                    variant="unstyled"
                    type="button"
                    className="navDisclosure"
                    aria-expanded={expanded}
                    aria-controls={`nav-menu-${item.id}`}
                    onClick={() =>
                      setExpandedId((prev) => (prev === item.id ? null : item.id))
                    }
                  >
                    {item.label}
                    <Chevron />
                  </Button>
                  <div id={`nav-menu-${item.id}`} className="navMenu">
                    <Link
                      className="navOverview"
                      href={item.url}
                      onClick={closeAll}
                    >
                      {item.label} overview
                    </Link>
                    {item.children.map((child) => (
                      <NestedMenuItem
                        key={child.id}
                        item={child}
                        onNavigate={closeAll}
                      />
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.url}
                aria-current={isActiveUrl(item.url) ? "page" : undefined}
                target={item.openInNewTab ? "_blank" : undefined}
                rel={item.openInNewTab ? "noopener noreferrer" : undefined}
                onClick={closeAll}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {headerCta.isVisible && (
          <Button asChild>
            <Link href={headerCta.url} onClick={closeAll}>
              {headerCta.label}{" "}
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
        )}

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
