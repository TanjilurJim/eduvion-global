import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

// Register once and keep the animation lifetimes inside the caller's GSAP media context.
gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

// Restart only after the item has left the screen, avoiding flicker on short reversals.
export function replay(trigger: Element) {
  return {
    trigger,
    start: "top 96%",
    end: "bottom top",
    toggleActions: "restart complete restart complete",
  };
}

// Observe the heading itself on entry from either side, excluding the fixed navigation.
export function revealStickyHeading() {
  const heading = document.querySelector(".reasons h2");
  if (!heading) return;
  const reveal = gsap.from(heading, {
    paused: true,
    y: 32,
    opacity: 0,
    filter: "blur(10px)",
    duration: 0.95,
    ease: "power3.out",
    clearProps: "filter,opacity,transform",
  });
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) reveal.restart();
    },
    { rootMargin: "-90px 0px -45px 0px" },
  );
  observer.observe(heading);
  return () => observer.disconnect();
}

// Use scroll distance for the three horizontal fills so scrolling back retraces each step.
export function progressReasons() {
  const track = document.querySelector(".reasonTrack");
  const panel = track?.querySelector(".reasons");
  if (!track || !panel) return;
  // Reserve the track before ScrollTrigger measures downstream sections.
  track.classList.add("sequenced");
  const rows = track.querySelectorAll("li");
  const sequence = gsap.timeline({
    scrollTrigger: {
      trigger: track,
      start: "top 95px",
      // Match native sticky travel even when the columns wrap on resize.
      end: () =>
        "+=" + (track.getBoundingClientRect().height - panel.getBoundingClientRect().height),
      scrub: 0.35,
    },
  });
  rows.forEach((row, index) => {
    const copy = row.querySelector("p")!;
    const heading = row.querySelector("h3")!;
    const bar = row.querySelector("i")!;
    sequence.fromTo(
      bar,
      { scaleX: 0 },
      { scaleX: 1, duration: 1, ease: "none" },
      index,
    );
    if (index > 0) {
      sequence.fromTo(
        copy,
        { height: 0, opacity: 0, y: 8 },
        {
          height: "auto",
          opacity: 1,
          y: 0,
          duration: 0.26,
          ease: "power1.out",
        },
        index - 0.13,
      );
      sequence.from(heading, { opacity: 0.48, duration: 0.25 }, index - 0.13);
    }
    if (index < rows.length - 1) {
      sequence.to(
        copy,
        { height: 0, opacity: 0, y: -8, duration: 0.26, ease: "power1.in" },
        index + 0.87,
      );
      sequence.to(heading, { opacity: 0.55, duration: 0.25 }, index + 0.87);
    }
  });
  return () => track.classList.remove("sequenced");
}

// Reveal individual rows outside the sticky layout, including FAQ questions on return visits.
export function revealRows(selector: string) {
  document.querySelectorAll(selector).forEach((row) => {
    gsap.from(row, {
      y: 20,
      opacity: 0,
      filter: "blur(5px)",
      duration: 0.65,
      ease: "power3.out",
      scrollTrigger: replay(row),
    });
  });
}

// Stagger the service cards in clean waves without interfering with hover transitions.
export function revealServiceCards() {
  const cards = document.querySelectorAll(".serviceLinks .serviceCard");
  if (!cards.length) return;
  ScrollTrigger.batch(cards, {
    start: "top 92%",
    onEnter: (batch) =>
      gsap.fromTo(
        batch,
        { y: 26, opacity: 0, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: "power3.out",
          overwrite: true,
          clearProps: "transform,opacity",
        },
      ),
    onEnterBack: (batch) =>
      gsap.fromTo(
        batch,
        { y: -18, opacity: 0, scale: 0.98 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.55,
          stagger: 0.05,
          ease: "power2.out",
          overwrite: true,
          clearProps: "transform,opacity",
        },
      ),
  });
}

// Decode only a visual duplicate. The original text preserves layout and screen-reader output.
export function decodeChecklist() {
  const sheet = document.querySelector(".letter");
  if (!sheet) return;
  // Let the paper settle before decoding. Start each line as the previous line resolves.
  const timeline = gsap.timeline({
    scrollTrigger: { ...replay(sheet), start: "top 83%" },
  });
  timeline.from(sheet, {
    rotation: 6,
    y: 36,
    duration: 0.95,
    ease: "power3.out",
  });
  sheet.querySelectorAll<HTMLElement>(".cipher").forEach((line, i) => {
    const text = line.textContent ?? "";
    const start = 0.32 + i * 1.08;
    timeline.fromTo(
      line,
      { opacity: 0 },
      { opacity: 1, duration: 0.32 },
      start,
    );
    timeline.to(
      line,
      {
        scrambleText: { text, chars: "01+/ABCDEF", speed: 0.38 },
        duration: 1.18,
        ease: "none",
      },
      start,
    );
  });
  return () =>
    sheet.querySelectorAll<HTMLElement>(".cipher").forEach((line) => {
      line.textContent = line.previousElementSibling?.textContent ?? "";
    });
}

// Trace the roof, columns and flag of the campus icon on each approach.
export function drawCampus() {
  const icon = document.querySelector(".campus");
  if (!icon) return;
  gsap.fromTo(
    icon.querySelectorAll("path"),
    { strokeDasharray: 1, strokeDashoffset: 1 },
    {
      strokeDashoffset: 0,
      duration: 0.74,
      stagger: 0.11,
      ease: "power2.out",
      scrollTrigger: replay(icon),
    },
  );
}
