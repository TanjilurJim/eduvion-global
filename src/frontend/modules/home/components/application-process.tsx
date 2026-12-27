import Image from "next/image";
import { steps } from "../content/steps";

export function ApplicationProcess() {
  return (
    <section id="process" className="wrap journey">
      <p className="label">Our process</p>
      {/* Draw the destination in the same two colours as the hero artwork. */}
      <div className="campusTitle">
        <h2>From first questions to campus.</h2>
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
          <path
            pathLength="1"
            stroke="var(--orange)"
            d="M50 19V3L70 8 50 13"
          />
        </svg>
      </div>
      {steps.map(([title, copy, image], i) => (
        <article key={title} style={{ top: 100 + i * 18 }}>
          <div>
            <small>
              STEP 0{i + 1} / 0{steps.length}
            </small>
            <h3>{title}</h3>
            <p>{copy}</p>
          </div>
          <Image
            src={"/landing/" + image + ".webp"}
            alt=""
            width={800}
            height={480}
            sizes="(max-width:760px) 90vw, 45vw"
          />
        </article>
      ))}
    </section>
  );
}
