"use client";
import Link from "next/link";
import { Send } from "lucide-react";
import { destinationLinks } from "@/frontend/shared/components/layout/destination-links";
import { useLayoutEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/frontend/shared/components/ui/button";
import { coordinates, regions } from "../content/destinations";
import {
  cities,
  destinations,
  schools,
  type City,
  type University,
} from "../content/universities";
import { CountryEnquiry } from "./study-enquiry";
import { UniversityCards } from "./university-cards";
import { UniversityMarker } from "./university-marker";

export function DestinationAtlas({
  active, country, additional = [],
}: {
  active: number;
  country?: string;
  additional?: University[];
}) {
  const [selection, setHighlight] = useState<string | null>(null);
  const highlight = country ?? selection;
  const guide = !country && destinationLinks.find((item) => item.country === highlight);
  const [selected, setSelected] = useState(0);
  const [preview, setPreview] = useState<City | null>(null);
  const region = regions[active];
  const featured = schools.concat(additional).filter((school) => school.country === highlight);
  // Keep each city's cards together without reordering the logo strip.
  const orderedCities = [...new Set(featured.map((school) => school.city))];
  featured.sort(
    (a, b) => orderedCities.indexOf(a.city) - orderedCities.indexOf(b.city),
  );
  const destination = featured[0] && destinations[featured[0].country];
  const current = featured[selected];
  const caption =
    featured.find(
      (school) => school.city === preview && preview !== current.city,
    ) ?? current;
  const atlas = useRef<HTMLDivElement>(null);
  const returnTo = useRef<string | null>(null);

  // Restore focus when the list replaces the selected country, and on return.
  useLayoutEffect(() => {
    if (!returnTo.current) return;
    const target = destination
      ? atlas.current?.querySelector<HTMLButtonElement>(".backToRegion")
      : Array.from(atlas.current?.querySelectorAll("button") ?? []).find(
          (button) => button.textContent === returnTo.current,
        );
    target?.focus({ preventScroll: true });
    if (!destination) returnTo.current = null;
  }, [destination]);

  // Opening cards can move the scroll triggers for the sections below.
  useLayoutEffect(() => {
    if (country) return;
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [highlight, country]);

  function choose(country: string | null) {
    if (schools.some((school) => school.country === country))
      returnTo.current = country;
    setSelected(0);
    setPreview(null);
    setHighlight(country === highlight ? null : country);
  }

  // Project country and city points onto the same equirectangular artwork.
  const point = coordinates[active][region.countries.indexOf(highlight ?? "")];
  const zoom = destination?.zoom ?? (point ? [2, 2, 5, 3][active] : 1);
  const offset = (size: number, center: number) => {
    const shift = size / 2 - center * zoom;
    return destination
      ? shift
      : Math.min(0, Math.max(size * (1 - zoom), shift));
  };
  const [lon, lat] = point ?? [0, 0];
  const dx = offset(720, 360 + (destination?.lon ?? lon) * 2);
  const dy = offset(360, 180 - (destination?.lat ?? lat) * 2);

  return (
    <div
      ref={atlas}
      className={
        destination
          ? "atlas exploring"
          : highlight
            ? "atlas countrySelected"
            : "atlas"
      }
    >
      {destination && (
        <div className="countryHeading">
          {country ? (
            <Link className="backToRegion" href="/destinations">All destinations</Link>
          ) : (
            <Button
              variant="unstyled"
              className="backToRegion"
              onClick={() => choose(null)}
            >
              <span aria-hidden="true">←</span> Back to {region.name}
            </Button>
          )}
          <h3>{highlight}</h3>
          <div className="countrySummary">
            <p aria-live="polite">{featured.length} featured universities</p>
            {guide && (
              <Link
                className="exploreGuide waveBtn"
                href={`/destinations/${guide.slug}`}
                aria-label={`Explore ${guide.country}`}
              >
                Explore <Send size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}
      <div className="regionCopy" hidden={!!destination} aria-live="polite">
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
              onClick={() => choose(country)}
            >
              {country}
            </Button>
          ))}
        </div>
      </div>
      <div className="destinationMap">
        <svg
          className="worldMap"
          viewBox="0 0 720 360"
          aria-hidden="true"
          fill="none"
        >
          <g
            className="projection"
            style={{ transform: `translate(${dx}px,${dy}px) scale(${zoom})` }}
          >
            <image href="/landing/world.svg" width="720" height="360" />
            {!destination &&
              coordinates[active].map(([lon, lat], i) => {
                const selected = highlight === region.countries[i];
                const muted = !!point && !selected;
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
        {/* At 5:4 the 720-unit SVG spans 576 units vertically, including letterboxing. */}
        {orderedCities.map((city, i) => {
          const location = cities[city];
          const group = featured.filter((school) => school.city === city);
          const next = (group.indexOf(current) + 1) % group.length;
          return (
            <UniversityMarker
              key={city}
              city={city}
              count={group.length}
              order={i}
              x={50 + ((location.lon - destination.lon) * zoom * 2) / 7.2}
              y={50 - ((location.lat - destination.lat) * zoom * 2) / 5.76}
              active={(preview ?? current.city) === city}
              onPreview={setPreview}
              onSelect={() => setSelected(featured.indexOf(group[next]))}
            />
          );
        })}
        {caption && (
          <div key={caption.name} className="mapTooltip" aria-hidden="true">
            <span className="mapCaption">{caption.name}</span>
            <span>{caption.city}</span>
          </div>
        )}
      </div>
      {destination && (
        <UniversityCards
          schools={featured}
          selected={selected}
          preview={preview}
          onSelect={setSelected}
        />
      )}
      {highlight && <CountryEnquiry country={highlight} />}
    </div>
  );
}
