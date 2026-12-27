import { Button } from "@/frontend/shared/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import Graduation from "./graduation";
import NewsletterForm from "./newsletter-form";

// Share verified contact routes and offer an inline newsletter field until a list provider is connected.
export default function Footer() {
  return (
    <footer id="contact">
      <Graduation />
      <div className="wrap">
        <div className="contact">
          <div>
            <p className="label">Talk to a counsellor</p>
            <h2>Where will you go?</h2>
            <Button asChild>
              <a href="https://wa.me/8801886111080">
                <Image
                  src="/landing/whatsapp.svg"
                  width={23}
                  height={23}
                  alt=""
                />
                Chat on WhatsApp
              </a>
            </Button>
          </div>
          <div className="newsletter">
            <h3>Eduvion newsletter</h3>
            <p>
              Get study tips, scholarship updates and application reminders.
            </p>
            <NewsletterForm />
          </div>
        </div>
        <div className="details">
          <div>
            <strong>Gulshan office</strong>
            <address>
              Crystal Palace, House SE (D) 22, Road 140
              <br />
              Gulshan South Avenue, Gulshan-1
              <br />
              Dhaka 1212, Bangladesh
            </address>
          </div>
          <div>
            <strong>Contact</strong>
            <a href="tel:+8801886111080">+880 1886 111 080</a>
            <a href="mailto:info@eduvion-global.com">info@eduvion-global.com</a>
            <a href="https://www.eduvion-global.com/">www.eduvion-global.com</a>
          </div>
          {/* Keep Explore in two short columns under one heading. */}
          <div className="exploreLinks">
            <strong>Explore</strong>
            <Link href="/">Home</Link>
            <Link href="/#about">Why Eduvion</Link>
            <Link href="/#destinations">Destinations</Link>
            <Link href="/#courses">Courses</Link>
            <Link href="/#scholarships">Scholarships</Link>
            <Link href="/services">Services</Link>
            <Link href="/#process">Our process</Link>
            <Link href="/#faq">FAQ</Link>
          </div>
          <div className="socialLinks">
            <strong>Follow us</strong>
            <a
              className="socialLink"
              href="https://www.facebook.com/eduvionglobal"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
              Facebook
            </a>
            <a
              className="socialLink"
              href="https://www.instagram.com/eduvion.global/"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
