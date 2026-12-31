import type { ReactNode } from "react";
import { FaqItem } from "@/frontend/shared/components/common/faq-item";
import Image from "next/image";
import Link from "next/link";
import { MapPin, BookOpen, Wallet, Send, Search } from "lucide-react";
import SiteNav from "@/frontend/shared/components/layout/site-nav";
import { PageFaqSection } from "@/frontend/shared/components/common/page-faq-section";
import { CmsPageBanner } from "@/frontend/shared/components/common/cms-page-banner";
import { destinationLinks } from "@/frontend/shared/components/layout/destination-links";
import { DestinationAtlas } from "../home/components/destination-atlas";
import { regions } from "../home/content/destinations";
import { campuses } from "./campuses";
import { DestinationMotion } from "./destination-motion";
import { Directory } from "./directory";
import directory from "./directory.json";
import { guides } from "./guides";

type Place = (typeof destinationLinks)[number];

export function DestinationShell({ children }: { children: ReactNode }) {
  return (
    <div id="top">
      <SiteNav activeRoute="destinations" />
      {children}
    </div>
  );
}

export default function DestinationsPage() {
  return <DestinationShell><DestinationContent /></DestinationShell>;
}

export function DestinationContent({ place }: { place?: Place }) {
  const guide = place && guides[place.slug];
  return (
    <DestinationMotion>
      <CmsPageBanner
        bannerKey={place ? `destinations-${place.slug}` : "destinations"}
        fallback={{
          label: place ? "Destination guide" : "Study abroad",
          titlePrefix: place ? "Study in" : "Explore",
          titleEmphasis: place ? `${place.country}.` : "destinations.",
          description:
            guide?.intro ??
            "Choose a country to explore its campuses, search Eduvion’s provider list and plan your application from Bangladesh.",
          imageUrl: place ? `/landing/${place.image}.webp` : "/landing/day.webp",
          href: place ? "#campuses" : "#guides",
          linkLabel: place ? "Explore campuses" : "Compare countries",
        }}
      />
      {place && guide ? (
        <>
          <section className="wrap guideMap" id="campuses" aria-label="Featured campuses">
            <div className="guideCountries">
              {destinationLinks.map(({ slug, country }) => (
                <Link className="waveBtn" href={`/destinations/${slug}#campuses`} key={slug}
                  aria-current={place.slug === slug ? "page" : undefined}>{country}</Link>
              ))}
              <a className="waveBtn" href="#directory">Search directory <Search size={16} aria-hidden="true" /></a>
            </div>
            <div className="regions">
              <DestinationAtlas
                key={place.slug}
                active={regions.findIndex(({ countries }) => countries.includes(place.country))}
                country={place.country}
                additional={campuses.filter(({ country }) => country === place.country)}
              />
            </div>
          </section>
          <section className="guideAdvice">
            <div className="wrap">
              <p className="label">Life in {place.country}</p>
              <h2>Before you <em>choose.</em></h2>
              <div className="adviceGrid">
                <article><MapPin /><h3>Where to live</h3><p>{guide.location}</p></article>
                <article><BookOpen /><h3>What to study</h3><p>{guide.course}</p></article>
                <article><Wallet /><h3>Budget in {guide.currency}</h3><p>{guide.budget}</p></article>
              </div>
            </div>
          </section>
          <Directory key={place.slug} country={place.country} groups={directory[place.slug]} />
          <section className="guideAdvice">
            <div className="wrap guideQuestions">
              <div>
                <p className="label">Application planning</p>
                <h2>Your next <em>steps.</em></h2>
                <a href={guide.url} target="_blank" rel="noopener noreferrer">Visit {guide.source}</a>
              </div>
              <div>
                <FaqItem question={guide.question} initiallyOpen>
                  {guide.answer}
                </FaqItem>
                <FaqItem question="What should I bring to my consultation?">
                  Bring your academic transcripts, English test results if available, preferred start date and a budget in {guide.currency}. Pick two courses in {place.country} so your counsellor can compare entry requirements with you.
                </FaqItem>
                <FaqItem question="How do I check scholarship options?">
                  Open the funding page for each shortlisted institution. Check whether students from Bangladesh can apply, which costs are covered and whether you need a separate application. Record the scholarship deadline alongside the course deadline.
                </FaqItem>
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="wrap countryIndex" id="guides">
          <p className="label">Country guides</p>
          <h2>Where will you <em>study?</em></h2>
          <div>
            {destinationLinks.map(({ country, slug, image }) => (
              <Link key={slug} href={`/destinations/${slug}`}>
                <Image src={`/landing/${image}.webp`} alt="" fill sizes="(max-width: 700px) 90vw, 40vw" />
                <h3>{country} <Send /></h3>
                <p>{guides[slug].intro}</p>
              </Link>
            ))}
            <Link href="/#study-map">
              <h3>Other destinations <Send /></h3>
              <p>Browse all 14 countries on the regional map and ask about your preferred destination.</p>
            </Link>
          </div>
        </section>
      )}
      <PageFaqSection pageKey={place ? `destinations-${place.slug}` : "destinations"} />
    </DestinationMotion>
  );
}
