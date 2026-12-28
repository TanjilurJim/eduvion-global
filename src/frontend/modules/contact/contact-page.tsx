import { FacebookIcon, InstagramIcon } from "@/frontend/shared/components/common/social-icons";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Globe,
  Mail,
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";
import { FaqItem } from "@/frontend/shared/components/common/faq-item";
import { OfficeMap } from "@/frontend/shared/components/common/office-map";
import SiteNav from "@/frontend/shared/components/layout/site-nav";
import { Button } from "@/frontend/shared/components/ui/button";
import { officeContact as office } from "@/frontend/shared/content/office";
import { contactFaqs } from "./contact-content";
import { ContactMotion } from "./contact-motion";
import { CopyButton } from "./copy-button";
import { Enquiry } from "./enquiry";

export default function ContactPage() {
  const fullAddress = office.addressLines.join(", ");
  const directionsHref =
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(fullAddress);

  return (
    <div id="top">
      <SiteNav activeRoute="contact" />
      <ContactMotion>
        {/* 01. NAVY EDITORIAL HERO + FLOATING CONSULTATION COMPOSER */}
        <div className="contactHero">
          <div className="contactHeroGlow" aria-hidden="true" />
          <div className="wrap contactHeroGrid">
            <div className="contactIntro">
              <p className="label">Contact us</p>
              <h1>
                Let’s <em>talk.</em>
              </h1>
              <p className="contactLead">
                Choosing a course, planning a move or ready to apply? Talk to
                our counsellors in Gulshan, Dhaka about your next step.
              </p>

              <div className="directContact">
                <a href={office.hotlineHref}>
                  <span className="directIcon">
                    <Phone size={16} aria-hidden="true" />
                  </span>
                  <span>{office.hotlineDisplay}</span>
                </a>
                <a href={"mailto:" + office.email}>
                  <span className="directIcon">
                    <Mail size={16} aria-hidden="true" />
                  </span>
                  <span>{office.email}</span>
                </a>
                <a href="#office">
                  <span className="directIcon">
                    <MapPin size={16} aria-hidden="true" />
                  </span>
                  <span>Visit our Gulshan office</span>
                </a>
              </div>

              <div className="contactQuickGuides">
                <Link href="/destinations">
                  Explore destinations <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
                <Link href="/services">
                  View services <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              <svg
                className="contactFlight"
                viewBox="0 0 480 108"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="8" cy="70" r="9" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" />
                <circle cx="8" cy="70" r="4.5" fill="#f58220" />
                <path
                  className="contactFlightPath"
                  d="M12 68 C94 12 208 118 212 52 C215 -4 128 70 218 82 Q302 96 426 26"
                  stroke="currentColor"
                  strokeDasharray="5 7"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <g transform="translate(430 8) rotate(-14)">
                  <g className="contactFlightPlane">
                    <path
                      d="M34 4 2 16l12 5 4 12 6-9 10 8 0-28Z"
                      stroke="#ffb16d"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                      fill="#f5822030"
                    />
                    <path d="M14 21 34 4" stroke="#ffb16d" strokeWidth="1.2" />
                  </g>
                </g>
              </svg>
            </div>

            <Enquiry />
          </div>
        </div>

        <section className="contactChannelsBand" aria-labelledby="channels-title">
          <div className="wrap contactChannels">
            <div className="contactChannelsHead">
              <h2 id="channels-title">
                Talk to a <em>counsellor.</em>
              </h2>
              <div className="channelSocials">
                <a href={office.facebook.href} target="_blank" rel="noopener noreferrer">
                  <span className="facebookMark"><FacebookIcon size={23} /></span>
                  Facebook
                </a>
                <a href={office.instagram.href} target="_blank" rel="noopener noreferrer">
                  <span className="instagramMark"><InstagramIcon size={23} /></span>
                  Instagram
                </a>
              </div>
              <a className="channelWebsite" href={office.websiteHref}>
                <Globe size={16} aria-hidden="true" /> {office.websiteDisplay}
              </a>
            </div>

            <div className="channelList">
              <div className="channelRow">
                <a className="channelChat" href={office.whatsappHref} target="_blank" rel="noopener noreferrer">
                  <Image src="/landing/whatsapp.svg" width={30} height={30} alt="" />
                  Chat on WhatsApp
                  <ArrowUpRight size={24} aria-hidden="true" />
                </a>
              </div>
              {[
                { label: "Call", value: office.hotlineDisplay, href: office.hotlineHref, icon: Phone, copy: "Copy phone number" },
                { label: "Email", value: office.email, href: "mailto:" + office.email, icon: Mail, copy: "Copy email address" },
              ].map(({ label, value, href, icon: Icon, copy }) => (
                <div className="channelRow" key={label}>
                  <a className="channelValue" href={href}>
                    <Icon size={23} strokeWidth={1.6} aria-hidden="true" />
                    {value}
                  </a>
                  <CopyButton value={value} label={copy} />
                  <a className="channelLink" href={href} aria-label={label}>
                    <span>{label}</span> <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 03. OFFICE + CRYSTAL PALACE MAP */}
        <section className="wrap contactOffice" id="office" aria-labelledby="office-title">
          <div className="contactOfficeCard">
            <p className="label">Gulshan, Dhaka</p>
            <h2 id="office-title">
              Meet us <em>in person.</em>
            </h2>
            <address>
              {office.addressLines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
            <p className="contactOfficeNote">
              Call or message us before visiting to confirm a time with a counsellor.
            </p>
            <div className="contactOfficeActions">
              <Button variant="wave" asChild>
                <a href={directionsHref} target="_blank" rel="noopener noreferrer">
                  Get directions <Navigation size={16} aria-hidden="true" />
                </a>
              </Button>
              <CopyButton
                value={fullAddress}
                label="Copy address"
                copiedLabel="Copied"
                className="officeCopyBtn"
                showText
              />
            </div>
          </div>

          <div className="contactMapWrap">
            <OfficeMap />
            <div className="contactMapCaption" aria-hidden="true">
              <MapPin size={14} />
              <span>Crystal Palace · Gulshan-1, Dhaka</span>
            </div>
          </div>
        </section>

        {/* 04. BEFORE YOU REACH OUT FAQ */}
        <section className="contactQuestions" aria-labelledby="contact-faq-title">
          <div className="wrap contactQuestionsGrid">
            <div>
              <p className="label">Good to know</p>
              <h2 id="contact-faq-title">
                Before you <em>reach out.</em>
              </h2>
              <p className="contactFaqLead">
                New to Eduvion Global? Browse our country guides or service stages
                before your session.
              </p>
              <div className="contactFaqLinks">
                <Link href="/destinations">
                  Study destinations <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
                <Link href="/services">
                  Services guide <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div>
              {contactFaqs.map((item) => (
                <FaqItem key={item.question} question={item.question}>
                  {item.answer}
                </FaqItem>
              ))}
            </div>
          </div>
        </section>
      </ContactMotion>
    </div>
  );
}
