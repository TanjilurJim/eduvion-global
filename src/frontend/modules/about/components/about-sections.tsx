import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardCheck,
  Compass,
  FileCheck2,
  FileText,
  Globe,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Layers,
  Mail,
  Map,
  MapPin,
  Phone,
  PhoneCall,
  PlaneTakeoff,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  Eye,
} from "lucide-react";
import { Button } from "@/frontend/shared/components/ui/button";
import {
  aboutJumpLinks,
  differentiators,
  focusAreas,
  goals,
  officeContact,
  processSteps,
  regions,
} from "../content/about";

// Reuse the landing page's pastel ribbon artwork language for the four focus cards.
const focusVisuals = [
  { accent: "#a8ccff", path: "M-30 245 Q105 10 175 155 T395 30" },
  { accent: "#ffac6f", path: "M-15 170 C165 -45 120 315 390 75" },
  { accent: "#88d8ce", path: "M-15 225 L130 68 L245 190 L395 10" },
  { accent: "#b8c4ff", path: "M-20 120 C110 265 240 -25 390 155" },
] as const;

const regionImages = [
  { src: "/landing/sydney.webp", alt: "Sydney Harbour representing Oceania" },
  { src: "/landing/toronto.webp", alt: "Toronto skyline representing North America" },
  { src: "/landing/london.webp", alt: "London skyline representing Europe" },
  {
    src: "/landing/services-banner.jpg",
    alt: "Campus life representing Asian study destinations",
  },
] as const;

const goalIcons = [GraduationCap, Handshake, ShieldCheck, Sparkles] as const;
const processIcons = [
  ClipboardCheck,
  Map,
  Send,
  FileText,
  ShieldCheck,
  PlaneTakeoff,
] as const;
const diffIcons = [
  Eye,
  HeartHandshake,
  FileCheck2,
  Compass,
  Scale,
  Layers,
  PhoneCall,
] as const;

function FocusArt({ path }: { path: string }) {
  return (
    <svg
      className="focusArt"
      viewBox="0 0 360 250"
      preserveAspectRatio="none"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      {Array.from({ length: 18 }, (_, i) => (
        <path
          key={i}
          d={path}
          transform={`translate(0 ${i * 3.8}) rotate(${(i - 9) * 1.3} 180 150)`}
        />
      ))}
    </svg>
  );
}

export function AboutSections() {
  return (
    <>
      <div className="wrap serviceJumpBar aboutJumpBar">
        <span className="serviceJumpLabel">On this page</span>
        <div className="serviceJumpPills">
          {aboutJumpLinks.map(([id, label], i) => (
            <a key={id} href={"#" + id}>
              <small>{String(i + 1).padStart(2, "0")}</small>
              {label}
            </a>
          ))}
        </div>
      </div>

      {/* 01. WHO WE ARE — Clean editorial intro + landing-page-style pastel ribbon cards */}
      <section id="who-we-are" className="wrap aboutSection">
        <div className="whoIntro">
          <div className="aboutRevealHead">
            <p className="label">Who we are</p>
            <h2>
              Honest advice for <em>big decisions.</em>
            </h2>
          </div>
          <div className="whoCopy aboutRevealCopy">
            <p>
              Eduvion Global helps students and professionals turn
              international education and migration dreams into clear,
              achievable plans. Based in Gulshan, Dhaka, we support applicants
              applying to Australia, New Zealand, the United Kingdom, Canada,
              the United States, Malaysia, Europe and Asia.
            </p>
            <p>
              From choosing the right country and course to preparing
              applications and visa documentation, our goal is simple: reliable
              guidance, transparent advice and end-to-end support so every
              student can move forward with confidence.
            </p>
          </div>
        </div>

        <div className="focusGrid">
          {focusAreas.map(([title, copy], i) => {
            const visual = focusVisuals[i] ?? focusVisuals[0];
            return (
              <article
                key={title}
                className="focusCard"
                style={{ "--accent": visual.accent } as React.CSSProperties}
              >
                <div className="focusCardHead">
                  <small>0{i + 1}</small>
                  <span className="focusDot" aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{copy}</p>
                <FocusArt path={visual.path} />
              </article>
            );
          })}
        </div>
      </section>

      {/* 02. MISSION & VISION — Calm editorial split matching the Company Introduction deck */}
      <section id="mission-vision" className="missionSection">
        <div className="wrap">
          <div className="aboutSectionHead aboutRevealHead">
            <p className="label">Our compass</p>
            <h2>
              Mission &amp; <em>vision.</em>
            </h2>
          </div>
          <div className="missionPair">
            <article className="missionCard isNavy">
              <small>Mission</small>
              <h3 data-scramble="Purpose-led guidance.">
                Purpose-led guidance.
              </h3>
              <p>
                To connect students with suitable institutions and destinations
                through ethical counselling, accurate application support,
                transparent communication and responsible pathway guidance.
              </p>
            </article>
            <article className="missionCard isPaper">
              <small>Vision</small>
              <h3 data-scramble="Trusted across borders.">
                Trusted across borders.
              </h3>
              <p>
                To become a respected international education and migration
                pathways brand, expanding access to credible global
                opportunities and helping students build their futures with
                confidence.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 03. OUR GOALS — Editorial ledger index */}
      <section id="goals" className="wrap aboutSection goalsSection">
        <div className="aboutSectionRow aboutRevealHead">
          <div>
            <p className="label">Our goals</p>
            <h2>
              What guides our <em>work.</em>
            </h2>
          </div>
          <p className="goalsCaption">
            Four enduring commitments behind every consultation and application.
          </p>
        </div>

        <ol className="goalLedger">
          {goals.map(([title, copy], i) => {
            const Icon = goalIcons[i] ?? Sparkles;
            return (
              <li key={title} className="goalRow">
                <span className="goalNum">0{i + 1}</span>
                <span className="goalIconWrap" aria-hidden="true">
                  <Icon size={22} strokeWidth={1.75} />
                </span>
                <div className="goalContent">
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
                <span className="goalArrow" aria-hidden="true">
                  <ArrowUpRight size={20} strokeWidth={1.8} />
                </span>
                <i className="goalHairline" aria-hidden="true" />
              </li>
            );
          })}
        </ol>
      </section>

      {/* 04. COUNTRIES WE SERVE — Native sticky stacking cards with real photography (like homepage Our Process) */}
      <section id="global-reach" className="regionsSection">
        <div className="wrap">
          <div className="aboutSectionRow aboutRevealHead">
            <div>
              <p className="label">Countries we serve</p>
              <h2>
                Global study <em>destinations.</em>
              </h2>
              <p className="aboutLead">
                Study abroad pathways across Oceania, North America, Europe and
                Asia.
              </p>
            </div>
            <Button asChild variant="wave" className="regionsCta">
              <Link href="/#destinations">
                Explore universities
                <span aria-hidden="true">↗</span>
              </Link>
            </Button>
          </div>

          <div className="regionStack">
            {regions.map((region, i) => {
              const img = regionImages[i] ?? regionImages[0];
              const isDark = i % 2 === 1;
              return (
                <article
                  key={region.name}
                  className={
                    isDark ? "regionDeckCard isDark" : "regionDeckCard isLight"
                  }
                  style={{ top: 100 + i * 18 }}
                >
                  <div className="regionDeckBody">
                    <small>
                      REGION 0{i + 1} / 0{regions.length}
                    </small>
                    <h3>{region.name}</h3>
                    <ul className="regionList">
                      {region.countries.map((country) => (
                        <li key={country}>
                          <Link href="/#destinations">{country}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Image
                    src={img.src}
                    alt={img.alt}
                    width={800}
                    height={533}
                    sizes="(max-width:820px) 92vw, 45vw"
                  />
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 05. OUR PROCESS — Alternating vertical timeline with scroll-scrubbed orange spine */}
      <section id="our-process" className="wrap aboutSection processSection">
        <div className="aboutSectionHead processHead aboutRevealHead">
          <p className="label">Our process</p>
          <h2>
            Six clear steps to <em>departure.</em>
          </h2>
          <p className="aboutLead">
            A structured, transparent journey from your very first profile
            review to boarding your flight.
          </p>
        </div>

        <div className="processTimeline">
          <div className="processSpine" aria-hidden="true">
            <span className="processSpineTrack" />
            <span className="processSpineFill" />
          </div>

          <ol className="processList">
            {processSteps.map(([title, copy], i) => {
              const Icon = processIcons[i] ?? ClipboardCheck;
              const side = i % 2 === 0 ? "isLeft" : "isRight";
              return (
                <li key={title} className={"processItem " + side}>
                  <span className="processNode" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.85} />
                  </span>
                  <div className="processCard">
                    <div className="processCardMeta">
                      <small>STEP 0{i + 1}</small>
                      <span className="processCardDot" aria-hidden="true" />
                    </div>
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 06. WHY CHOOSE EDUVION — Clean warm paper band, honest typography, zero AI color grading */}
      <section id="why-choose" className="whySection">
        <div className="wrap whyLayout">
          <div className="whySticky aboutRevealHead">
            <p className="label">Why choose Eduvion</p>
            <h2>
              More than <em>random</em> advice.
            </h2>
            <p className="whyQuote">
              Because your future deserves honest counsel, realistic planning
              and people who stay with you until departure.
            </p>
            <p className="whySubcopy">
              We don’t just send students abroad — we help them choose the right
              path for their education, career and long-term goals.
            </p>
          </div>

          <ul className="diffList">
            {differentiators.map((item, i) => {
              const Icon = diffIcons[i] ?? ShieldCheck;
              return (
                <li key={item} className="diffRow">
                  <span className="diffIcon" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.85} />
                  </span>
                  <span className="diffText">{item}</span>
                  <small className="diffIndex">0{i + 1}</small>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 07. VISIT OUR OFFICE — Navy/paper split + green WhatsApp button + Crystal Palace map */}
      <section id="visit-office" className="wrap aboutSection officeSection">
        <div className="aboutSectionHead aboutRevealHead">
          <p className="label">Start your global journey</p>
          <h2>
            Visit our <em>Dhaka office.</em>
          </h2>
        </div>
        <div className="officeGrid">
          <div className="officeCard officeCardNavy">
            <span className="officeEyebrow">
              <MapPin size={14} strokeWidth={2.2} aria-hidden="true" />
              {officeContact.officeName}
            </span>
            <h3>Meet our counsellors in person.</h3>
            <address>
              {officeContact.addressLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
            <div className="officeWhatsapp">
              <Button asChild>
                <a
                  href={officeContact.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Image
                    src="/landing/whatsapp.svg"
                    width={21}
                    height={21}
                    alt=""
                  />
                  Chat on WhatsApp
                </a>
              </Button>
            </div>
          </div>

          <div className="officeCard officeCardDetails">
            <dl className="officeList">
              <div>
                <dt>
                  <Phone size={13} strokeWidth={2.2} aria-hidden="true" />
                  Hotline / WhatsApp
                </dt>
                <dd>
                  <a href={officeContact.hotlineHref}>
                    {officeContact.hotlineDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt>
                  <Mail size={13} strokeWidth={2.2} aria-hidden="true" />
                  Email
                </dt>
                <dd>
                  <a href={"mailto:" + officeContact.email}>
                    {officeContact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>
                  <Globe size={13} strokeWidth={2.2} aria-hidden="true" />
                  Website
                </dt>
                <dd>
                  <a href={officeContact.websiteHref}>
                    {officeContact.websiteDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Social</dt>
                <dd className="officeSocials">
                  <a href={officeContact.facebook.href}>
                    Facebook · {officeContact.facebook.label}
                  </a>
                  <a href={officeContact.instagram.href}>
                    Instagram · {officeContact.instagram.label}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="officeMapFrame">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.1722745190077!2d90.41200235128291!3d23.77687893289855!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755c79c851fd977%3A0xd947b55075d88980!2sCrystal%20Palace!5e0!3m2!1sen!2sbd!4v1798359244471!5m2!1sen!2sbd"
            width="600"
            height="450"
            title="Eduvion Global Gulshan office — Crystal Palace, Dhaka"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </section>
    </>
  );
}
