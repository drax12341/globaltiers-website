import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);

export function mountMotion(root: HTMLElement) {
  const media = gsap.matchMedia();
  media.add(
    "(prefers-reduced-motion: no-preference)",
    () => {
      const hero = root.querySelector(".arena-stage");
      if (hero) {
        gsap
          .timeline({ defaults: { duration: 0.7, ease: "power3.out" } })
          .fromTo(
            hero.querySelector(".arena-copy"),
            { y: 15, opacity: 0.75 },
            { y: 0, opacity: 1, clearProps: "all" },
            0,
          )
          .fromTo(
            hero.querySelector(".arena-viewport"),
            { y: 12, opacity: 0.4 },
            { y: 0, opacity: 1, clearProps: "transform,opacity" },
            0.08,
          );
      }
      for (const node of root.querySelectorAll<HTMLElement>(
        ".insights-section,.community-strip",
      )) {
        gsap.fromTo(
          node,
          { y: 20 },
          {
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: node, start: "top 94%", once: true },
          },
        );
      }
      const lenis = new Lenis({
        lerp: 0.12,
        smoothWheel: true,
        syncTouch: false,
        anchors: true,
        prevent: (node) =>
          !!node.closest("dialog,.ranking-panel,.mode-nav,.command-list"),
      });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      const visible = () => (document.hidden ? lenis.stop() : lenis.start());
      document.addEventListener("visibilitychange", visible);
      let active = true;
      void document.fonts.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });
      return () => {
        active = false;
        document.removeEventListener("visibilitychange", visible);
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    },
    root,
  );
  return () => media.revert();
}
