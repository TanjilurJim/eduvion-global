"use client";

import { FacebookIcon, InstagramIcon } from "@/frontend/shared/components/common/social-icons";
import { useSiteData } from "@/frontend/shared/components/common/site-data-context";
import { Button } from "@/frontend/shared/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import Graduation from "./graduation";
import NewsletterForm from "./newsletter-form";

// Share verified contact routes and offer an inline newsletter field backed by CMS settings.
export default function Footer() {
  const { footer, officeContact } = useSiteData();
  const waHref = `https://wa.me/${officeContact.whatsappNumber || "8801886111080"}`;

  return (
    <footer id="contact">
      <Graduation />
      <div className="wrap">
        <div className="contact">
          <div>
            <p className="label">{footer.ctaEyebrow}</p>
            <h2>{footer.ctaHeading}</h2>
            <Button asChild>
              <a href={waHref}>
                <Image
                  src="/landing/whatsapp.svg"
                  width={23}
                  height={23}
                  alt=""
                />
                {footer.ctaButtonLabel}
              </a>
            </Button>
          </div>
          <div className="newsletter">
            <h3>{footer.newsletterHeading}</h3>
            <p>{footer.newsletterDescription}</p>
            <NewsletterForm />
          </div>
        </div>
        <div className="details">
          <div>
            <strong>{officeContact.officeName}</strong>
            <address>
              {officeContact.addressLines.map((line, idx) => (
                <span key={line + idx}>
                  {line}
                  {idx < officeContact.addressLines.length - 1 && <br />}
                </span>
              ))}
            </address>
          </div>
          <div>
            <strong><Link href="/contact">Contact</Link></strong>
            <a href={officeContact.hotlineHref}>{officeContact.hotlineDisplay}</a>
            <a href={`mailto:${officeContact.email}`}>{officeContact.email}</a>
            <a href={officeContact.websiteHref}>{officeContact.websiteDisplay}</a>
          </div>
          <div className="exploreLinks">
            <strong>Explore</strong>
            <Link href="/">Home</Link>
            <Link href="/#about">Why Eduvion</Link>
            <Link href="/destinations">Destinations</Link>
            <Link href="/#courses">Courses</Link>
            <Link href="/#scholarships">Scholarships</Link>
            <Link href="/services">Services</Link>
            <Link href="/#process">Our process</Link>
            <Link href="/#faq">FAQ</Link>
          </div>
          <div className="socialLinks">
            <strong>Follow us</strong>
            <a className="socialLink" href={officeContact.facebookHref}>
              <FacebookIcon />
              Facebook
            </a>
            <a className="socialLink" href={officeContact.instagramHref}>
              <InstagramIcon />
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
