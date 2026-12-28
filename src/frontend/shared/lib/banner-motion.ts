import gsap from "gsap";

// Run inside the page's GSAP media context so all effects revert together.
export function animateBanner(page: HTMLElement) {
  gsap.from(page.querySelectorAll(".pageBannerBody > *"), {
    y: 22, opacity: 0, duration: 0.72, stagger: 0.08,
    ease: "power3.out", clearProps: "transform,opacity",
  });
  gsap.to(page.querySelector(".pageBannerBg"), {
    yPercent: 14,
    ease: "none",
    scrollTrigger: {
      trigger: page.querySelector(".pageBanner"),
      start: "top top", end: "bottom top", scrub: true,
    },
  });
}
