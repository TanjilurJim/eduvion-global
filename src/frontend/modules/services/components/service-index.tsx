"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { guide, stages } from "../content/guide";

export function ServiceIndex() {
  const [active, setActive] = useState(0);
  const index = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = index.current!.parentElement!;
    const panels = Array.from(list.querySelectorAll(".servicePanel"));
    function update() {
      const line = Math.max(185, innerHeight * 0.36);
      const next = panels.findIndex((panel) => panel.getBoundingClientRect().bottom > line);
      setActive(next < 0 ? panels.length - 1 : next);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="serviceIndex" ref={index}>
      <div className="serviceStages">
        {stages.map(({ title }) => (
          <div key={title}>
            <p>{title}</p>
            {guide.map(({ id, name, stage }, i) => stage === title && (
              <a key={id} href={`#${id}`} aria-current={active === i ? "location" : undefined}>
                <span aria-hidden="true">{active === i ? <Send size={16} /> : String(i + 1).padStart(2, "0")}</span>
                {name}
              </a>
            ))}
          </div>
        ))}
      </div>
      <a className="migrationJump" href="#migration-services">
        Migration Services <Send size={16} aria-hidden="true" />
      </a>
      <select
        aria-label="Jump to a service"
        value={guide[active].id}
        onChange={(event) => {
          const id = event.target.value;
          if (location.hash === "#" + id) document.getElementById(id)?.scrollIntoView();
          else location.hash = id;
        }}
      >
        {guide.map(({ id, name }, i) => <option key={id} value={id}>{i + 1}. {name}</option>)}
      </select>
    </div>
  );
}
