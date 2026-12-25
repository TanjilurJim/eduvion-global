import Link from "next/link";
import Footer from "../footer";
import SiteNav from "../site-nav";

export const metadata = {
  title: "About us | Eduvion Global",
  description:
    "Learn about Eduvion Global — a Bangladesh-based international education and migration pathways consultancy.",
};

const focusAreas = [
  [
    "Education counselling",
    "Course, institution and destination selection tailored to your academic background, budget and career goals.",
  ],
  [
    "Admissions & visa preparation",
    "Application management, SOP review and compliance-focused documentation support from offer to submission.",
  ],
  [
    "Migration pathways",
    "Initial orientation on study-to-migration routes and referral to authorised professionals for individual advice.",
  ],
  [
    "Pre-departure support",
    "Travel planning, accommodation guidance and student life orientation for a confident transition overseas.",
  ],
];

const goals = [
  [
    "Expand access to global education",
    "Help more Bangladeshi students find credible, affordable study opportunities across leading destinations.",
  ],
  [
    "Build trusted university partnerships",
    "Develop long-term relationships with reputable universities, colleges and pathway providers worldwide.",
  ],
  [
    "Deliver responsible guidance",
    "Prioritise transparency, genuine documentation and realistic expectations at every step.",
  ],
  [
    "Improve the student experience",
    "Use technology and structured processes to make each stage clearer, faster and less stressful.",
  ],
];

const differentiators = [
  "Transparent guidance",
  "Student-focused counselling",
  "Professional documentation support",
  "Country and course matching",
  "Ethical visa advice",
  "End-to-end application assistance",
  "Dedicated follow-up from start to finish",
];

export default function AboutPage() {
  return (
    <div id="top">
      <SiteNav activeRoute="about" />
      <main className="subPage">
        <section className="pageBanner pageBannerNavy">
          <div className="wrap pageBannerBody">
            <p className="label">About Eduvion Global</p>
            <h1>
              Where global <em>futures</em> begin.
            </h1>
            <p className="pageBannerLead">
              A Bangladesh-based international education and migration pathways
              consultancy helping students and families turn global study plans
              into clear, achievable steps.
            </p>
            <div className="pageBannerActions">
              <a className="cta waveBtn" href="#contact">
                Talk to a counsellor
                <span aria-hidden="true">↓</span>
              </a>
              <Link className="more" href="/services">
                Explore services
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </section>

        <section id="who-we-are" className="wrap aboutSection">
          <div className="aboutSplit">
            <div>
              <p className="label">Who we are</p>
              <h2>
                Honest advice for <em>big decisions.</em>
              </h2>
            </div>
            <div className="aboutCopy">
              <p>
                Eduvion Global helps students and professionals turn
                international education and migration dreams into clear,
                achievable plans. Based in Gulshan, Dhaka, we support applicants
                applying to Australia, New Zealand, the United Kingdom, Canada,
                the United States, Malaysia, Europe and Asia.
              </p>
              <p>
                Our goal is simple: reliable guidance, transparent advice and
                end-to-end support so every student can make confident decisions
                about their future.
              </p>
            </div>
          </div>
          <div className="aboutGrid">
            {focusAreas.map(([title, copy], i) => (
              <div key={title} className="infoCard">
                <small>0{i + 1}</small>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="mission-vision" className="missionBand">
          <div className="wrap missionGrid">
            <div className="missionCard">
              <p className="label">Our mission</p>
              <h2>
                Purpose-led <em>guidance.</em>
              </h2>
              <p>
                To connect students with suitable institutions and destinations
                through ethical counselling, accurate application support,
                transparent communication and responsible pathway guidance.
              </p>
            </div>
            <div className="missionCard isLight">
              <p className="label">Our vision</p>
              <h2>
                Trusted across <em>borders.</em>
              </h2>
              <p>
                To become a respected international education and migration
                pathways brand, expanding access to credible global
                opportunities and helping students build their futures with
                confidence.
              </p>
            </div>
          </div>
        </section>

        <section id="goals" className="wrap aboutSection">
          <div className="aboutSectionHead">
            <p className="label">Our goals</p>
            <h2>
              What guides our <em>work.</em>
            </h2>
          </div>
          <div className="aboutGrid">
            {goals.map(([title, copy], i) => (
              <div key={title} className="infoCard">
                <small>0{i + 1}</small>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="why-choose" className="whyBand">
          <div className="wrap aboutSplit">
            <div>
              <p className="label">Why choose Eduvion</p>
              <h2>
                More than <em>random</em> advice.
              </h2>
              <p className="aboutLead">
                At Eduvion Global, we focus on ethical counselling, genuine
                guidance and realistic planning. We don’t just send students
                abroad — we help them choose the right path for their education,
                career and long-term goals.
              </p>
            </div>
            <ul className="diffList">
              {differentiators.map((item) => (
                <li key={item}>
                  <span aria-hidden="true">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
