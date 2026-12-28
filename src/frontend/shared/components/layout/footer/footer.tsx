import { FacebookIcon, InstagramIcon } from "@/frontend/shared/components/common/social-icons";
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
            <strong><Link href="/contact">Contact</Link></strong>
            <a href="tel:+8801886111080">+880 1886 111 080</a>
            <a href="mailto:info@eduvion-global.com">info@eduvion-global.com</a>
            <a href="https://www.eduvion-global.com/">www.eduvion-global.com</a>
          </div>
          {/* Keep Explore in two short columns under one heading. */}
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
            <a
              className="socialLink"
              href="https://www.facebook.com/eduvionglobal"
            >
              <FacebookIcon />
              Facebook
            </a>
            <a
              className="socialLink"
              href="https://www.instagram.com/eduvion.global/"
            >
              <InstagramIcon />
              Instagram
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
