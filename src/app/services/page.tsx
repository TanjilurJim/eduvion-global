import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import Footer from "../footer";
import SiteNav from "../site-nav";
import { services } from "./catalog";

// Give the standalone guide a distinct browser title.
export const metadata = {
  title: "Student services | Eduvion Global",
  description:
    "Explore Eduvion Global's nine student services from counselling and university selection to visa support and pre-departure preparation.",
};

const accents = [
  "#a8ccff",
  "#ffac6f",
  "#88d8ce",
  "#f7b7d2",
  "#b8c4ff",
  "#9cdbd0",
  "#ffd09a",
  "#b9d8ff",
  "#c6c4f7",
];

// Use anchorable sections so homepage cards and deep links open the relevant guidance.
export default function Services() {
  return (
    <div id="top">
      <SiteNav activeRoute="services" />
      <main className="guide subPage">
        <section className="pageBanner pageBannerPhoto">
          <div className="pageBannerBg" aria-hidden="true">
            <Image
              src="/landing/services-banner.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
            />
          </div>
          <div className="wrap pageBannerBody">
            <p className="label">Our services</p>
            <h1>
              Student <em>services.</em>
            </h1>
            <p className="pageBannerLead">
              Clear, end-to-end support from your first counselling session to
              offer review, visa preparation and getting ready to fly.
            </p>
            <div className="pageBannerActions">
              <a className="cta waveBtn" href="#contact">
                Talk to a counsellor
                <span aria-hidden="true">↓</span>
              </a>
              <Link className="more" href="/about">
                About Eduvion
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>

        <div className="wrap serviceJumpBar">
          <span className="serviceJumpLabel">Jump to a service</span>
          <div className="serviceJumpPills">
            {services.map(([id, name], i) => (
              <a key={id} href={"#" + id}>
                <small>{String(i + 1).padStart(2, "0")}</small>
                {name}
              </a>
            ))}
          </div>
        </div>

        <div className="wrap serviceGuideList">
          {services.map(([id, name, description], i) => (
            <section
              key={id}
              id={id}
              className="serviceGuideCard"
              style={{ "--accent": accents[i % accents.length] } as CSSProperties}
            >
              <div className="serviceGuideMeta">
                <small>
                  {String(i + 1).padStart(2, "0")} /{" "}
                  {String(services.length).padStart(2, "0")}
                </small>
                <h2>{name}</h2>
              </div>
              <div className="serviceGuideBody">
                <p>{description}</p>
                <a
                  className="cta waveBtn serviceGuideCta"
                  href={
                    "https://wa.me/8801886111080?text=" +
                    encodeURIComponent(
                      "Hello Eduvion, I’d like to ask about " + name + ".",
                    )
                  }
                >
                  Ask about {name}
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
