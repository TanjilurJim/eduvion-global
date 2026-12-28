import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Keep native touch and reduced-motion scrolling. The page's media context
// removes both the ticker and wheel listeners when navigation hides the page.
export function smoothScroll(
  media: gsap.MatchMedia,
  setup?: (scroll: Lenis) => () => void,
) {
  media.add("(prefers-reduced-motion: no-preference) and (pointer:fine)", () => {
    const scroll = new Lenis({ lerp: 0.115, anchors: true });
    const cleanup = setup?.(scroll);
    const tick = (seconds: number) => scroll.raf(seconds * 1000);
    scroll.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    return () => {
      cleanup?.();
      gsap.ticker.remove(tick);
      scroll.destroy();
    };
  });
}
