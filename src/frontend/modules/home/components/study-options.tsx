import { Button } from "@/frontend/shared/components/ui/button";

// Summarise the counselling commitments from the website brief.
const reasons = [
  [
    "Advice that fits your budget",
    "We start with your results, English level and budget. Then we compare countries and courses against the career you want.",
  ],
  [
    "A second pair of eyes",
    "We review your documents, help you shape your statement of purpose and explain the conditions in your offer.",
  ],
  [
    "Support through departure",
    "We follow up on your application and help you plan travel, accommodation and your first days on campus.",
  ],
];

// Use example subject areas until Eduvion supplies a course catalogue.
const fields = [
  {
    title: "Business",
    question: "How do companies grow?",
    subjects: ["International business", "Finance", "Marketing"],
    color: "#a8ccff",
    path: "M-30 260 Q110 10 170 163 T390 24",
  },
  {
    title: "Computing",
    question: "How do you turn data into decisions?",
    subjects: ["Computer science", "Data analytics", "Software engineering"],
    color: "#ffac6f",
    path: "M-10 180 C180 -40 110 320 380 80",
  },
  {
    title: "Engineering",
    question: "How do you build a more efficient city?",
    subjects: [
      "Civil engineering",
      "Mechanical engineering",
      "Electrical engineering",
    ],
    color: "#88d8ce",
    path: "M-10 225 L134 65 L242 193 L390 0",
  },
];

// Reserve extra distance for the sticky sequence without pinning narrow layouts.
export function WhyEduvion() {
  return (
    <section id="about" className="reasonTrack">
      <div className="wrap reasons">
        <div>
          <p className="label">Why Eduvion Global?</p>
          <h2>
            A plan built
            <br />
            around <em>you.</em>
          </h2>
          <p>
            Meet our counsellors in Gulshan, Dhaka. We’ll help you weigh your
            options and talk through the trade-offs before you apply.
          </p>
        </div>
        <ol>
          {reasons.map(([title, copy], i) => (
            <li key={title}>
              <small>0{i + 1}</small>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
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
  return (
    <section className="wrap courses" id="courses">
      <p className="label">Popular courses</p>
      <h2>
        What would you like to <em>study?</em>
      </h2>
      <div className="subjects">
        {fields.map(({ title, question, subjects, color, path }, index) => (
          <details
            key={title}
            style={{ "--accent": color } as React.CSSProperties}
          >
            <summary>
              <span>
                <small>0{index + 1} / 03</small>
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
                "https://wa.me/8801886111080?text=" +
                encodeURIComponent(
                  "I'd like to discuss studying " + title + ".",
                )
              }
            >
              Ask about {title}
            </a>
          </details>
        ))}
      </div>
    </section>
  );
}

// Turn the document's funding guidance into a practical next step without promising awards.
export function Scholarships() {
  return (
    <section className="funding" id="scholarships">
      <div className="wrap">
        <div>
          <p className="label">Scholarships</p>
          <h2>
            Find funding for <em>your degree.</em>
          </h2>
          <p>
            We’ll help you find scholarships and tuition discounts, check who
            can apply and compare what each option leaves you to pay.
          </p>
          <Button asChild>
            <a
              href="https://wa.me/8801886111080?text=I%27d%20like%20to%20discuss%20scholarships%20for%20my%20course."
            >
              Ask about scholarships
            </a>
          </Button>
        </div>
        <div className="letter">
          <small>Scholarship checklist</small>
          <ol>
            {/* Keep an accessible, stable copy behind the decoding characters. */}
            {[
              "Check eligibility for your course and intake.",
              "Gather transcripts and supporting documents.",
              "Note the deadline and renewal conditions.",
            ].map((item) => (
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
