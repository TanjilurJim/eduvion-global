"use client";

import { useSiteData } from "@/frontend/shared/components/common/site-data-context";
import Image from "next/image";

export function ApplicationProcess() {
  const { process } = useSiteData();
  return (
    <section id="process" className="wrap journey">
      <p className="label">{process.eyebrow}</p>
      <div className="campusTitle">
        <h2>{process.heading}</h2>
        <svg
          className="campus"
          aria-hidden="true"
          viewBox="0 0 100 85"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path pathLength="1" d="M6 42 50 20 94 42H6Z" />
          <path pathLength="1" d="M14 49V70H23V49Z" />
          <path pathLength="1" d="M35 49V70H44V49Z" />
          <path pathLength="1" d="M56 49V70H65V49Z" />
          <path pathLength="1" d="M77 49V70H86V49Z" />
          <path pathLength="1" d="M9 75H91M4 81H96" />
          <path pathLength="1" stroke="var(--orange)" d="M50 19V3L70 8 50 13" />
        </svg>
      </div>
      {process.steps.map((step, i) => {
        const src =
          step.image.startsWith("/") || step.image.startsWith("http")
            ? step.image
            : `/landing/${step.image}.webp`;
        return (
          <article key={step.title + i} style={{ top: 100 + i * 18 }}>
            <div>
              <small>
                STEP {String(i + 1).padStart(2, "0")} /{" "}
                {String(process.steps.length).padStart(2, "0")}
              </small>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
            <Image
              src={src}
              alt=""
              width={800}
              height={480}
              unoptimized={!src.startsWith("/landing/")}
              sizes="(max-width:760px) 90vw, 45vw"
            />
          </article>
        );
      })}
    </section>
  );
}
