"use client";

import { useSiteData } from "@/frontend/shared/components/common/site-data-context";
import { Button } from "@/frontend/shared/components/ui/button";

const FIELD_PATHS = [
  "M-30 260 Q110 10 170 163 T390 24",
  "M-10 180 C180 -40 110 320 380 80",
  "M-10 225 L134 65 L242 193 L390 0",
];

// Reserve extra distance for the sticky sequence without pinning narrow layouts.
export function WhyEduvion() {
  const { whyEduvion } = useSiteData();
  return (
    <section id="about" className="reasonTrack">
      <div className="wrap reasons">
        <div>
          <p className="label">{whyEduvion.eyebrow}</p>
          <h2>
            {whyEduvion.heading}
            <br />
            <em>{whyEduvion.headingEmphasis}</em>
          </h2>
          <p>{whyEduvion.intro}</p>
        </div>
        <ol>
          {whyEduvion.reasons.map(({ title, description }, i) => (
            <li key={title + i}>
              <small>0{i + 1}</small>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
                <i aria-hidden="true" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// Native disclosures keep the examples available by keyboard, touch and without JavaScript.
export function Courses() {
  const { courses, officeContact } = useSiteData();
  const waNumber = officeContact.whatsappNumber || "8801886111080";
  const total = String(courses.fields.length).padStart(2, "0");

  return (
    <section className="wrap courses" id="courses">
      <p className="label">{courses.eyebrow}</p>
      <h2>
        {courses.heading} <em>{courses.headingEmphasis}</em>
      </h2>
      <div className="subjects">
        {courses.fields.map(({ title, question, subjects, color }, index) => {
          const path = FIELD_PATHS[index % FIELD_PATHS.length];
          return (
            <details
              key={title + index}
              style={{ "--accent": color } as React.CSSProperties}
            >
              <summary>
                <span>
                  <small>
                    {String(index + 1).padStart(2, "0")} / {total}
                  </small>
                  <strong>{title}</strong>
                  <span>{question}</span>
                </span>
                <span className="examples">
                  {subjects.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </span>
                <svg
                  viewBox="0 0 360 250"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  {Array.from({ length: 32 }, (_, i) => (
                    <path
                      key={i}
                      d={path}
                      transform={`translate(0 ${i * 3}) rotate(${(i - 16) * 1.3} 180 150)`}
                    />
                  ))}
                </svg>
              </summary>
              <a
                href={
                  `https://wa.me/${waNumber}?text=` +
                  encodeURIComponent(
                    "I'd like to discuss studying " + title + ".",
                  )
                }
              >
                Ask about {title}
              </a>
            </details>
          );
        })}
      </div>
    </section>
  );
}

// Turn the document's funding guidance into a practical next step without promising awards.
export function Scholarships() {
  const { scholarships, officeContact } = useSiteData();
  const waNumber = officeContact.whatsappNumber || "8801886111080";

  return (
    <section className="funding" id="scholarships">
      <div className="wrap">
        <div>
          <p className="label">{scholarships.eyebrow}</p>
          <h2>
            {scholarships.heading} <em>{scholarships.headingEmphasis}</em>
          </h2>
          <p>{scholarships.description}</p>
          <Button asChild>
            <a
              href={
                `https://wa.me/${waNumber}?text=` +
                encodeURIComponent("I'd like to discuss scholarships for my course.")
              }
            >
              {scholarships.ctaLabel}
            </a>
          </Button>
        </div>
        <div className="letter">
          <small>{scholarships.checklistTitle}</small>
          <ol>
            {scholarships.checklist.map((item) => (
              <li key={item}>
                <span className="line">
                  <span>{item}</span>
                  <span className="cipher" aria-hidden="true">
                    {item}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
