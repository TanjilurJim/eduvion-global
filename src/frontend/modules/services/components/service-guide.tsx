import { Button } from "@/frontend/shared/components/ui/button";
import type { CSSProperties } from "react";
import { services } from "../content/catalog";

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
export function ServiceGuide() {
  return (
    <>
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
              <Button asChild variant="wave" className="serviceGuideCta">
                <a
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
              </Button>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
