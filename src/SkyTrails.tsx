import { useEffect, useRef } from "react";
import type { Effects } from "./Scene";

/** Three small CSS trails; only the visible upper page is allowed to animate. */
export function SkyTrails({ effects }: { effects: Effects }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      element.dataset.running = String(
        visible &&
          effects !== "off" &&
          !preference.matches &&
          !document.hidden &&
          !document.querySelector("dialog:modal"),
      );
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0;
      sync();
    });
    const dialogs = new MutationObserver(sync);
    observer.observe(element);
    dialogs.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    document.addEventListener("visibilitychange", sync);
    preference.addEventListener("change", sync);
    sync();
    return () => {
      observer.disconnect();
      dialogs.disconnect();
      document.removeEventListener("visibilitychange", sync);
      preference.removeEventListener("change", sync);
      element.dataset.running = "false";
    };
  }, [effects]);
  return (
    <div
      ref={root}
      className="sky-trails"
      data-running="false"
      data-quality={effects}
      aria-hidden="true"
    >
      <i />
      <i />
      <i />
    </div>
  );
}
