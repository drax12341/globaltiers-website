import { useEffect } from "react";
import type { Effects } from "./Scene";

const targets =
  '.mode-placement:not(.untested) .placement-icon, .tier, .podium-row .rank-number, .mode-nav button, .button.primary, .nav-discord, .community-banner, .live-signal[data-live="true"]';

/** CSS owns the seamless cycles; one visibility owner bounds and pauses them. */
export function useGoldenSheen(effects: Effects) {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 760px)");
    const watched = new Map<HTMLElement, boolean>();
    const active = new Set<HTMLElement>();
    let hovered: HTMLElement | null = null;
    let focused: HTMLElement | null = null;
    let queued = false,
      disposed = false;
    const clear = (element: HTMLElement) => {
      active.delete(element);
      element.removeAttribute("data-gleam");
      element.style.removeProperty("--sheen-phase");
      element.style.removeProperty("--sheen-cycle");
    };
    const priority = (element: HTMLElement) => {
      if (element.matches(".live-signal")) return -1;
      if (element === hovered || element === focused) return 0;
      if (element.matches(".mode-nav button")) return 1;
      if (element.matches(".button.primary, .nav-discord")) return 2;
      if (element.matches(".rank-number")) return 3;
      if (element.matches(".community-banner")) return 4;
      return 5;
    };
    const refresh = () => {
      queued = false;
      if (disposed) return;
      document.documentElement.toggleAttribute(
        "data-sheen-paused",
        document.hidden,
      );
      if (effects === "off" || preference.matches) {
        [...active].forEach(clear);
        return;
      }
      if (document.hidden) return;
      const modal = [...document.querySelectorAll("dialog:modal")].at(-1);
      const candidates = [...watched]
        .filter(
          ([element, visible]) =>
            visible &&
            element.isConnected &&
            (!modal || modal.contains(element)) &&
            (!element.matches(".mode-nav button") ||
              element.getAttribute("aria-selected") === "true" ||
              element === hovered ||
              element === focused),
        )
        .map(([element]) => element)
        .sort((a, b) => priority(a) - priority(b));
      const budget = effects === "calm" ? 4 : mobile.matches ? 10 : 16;
      const next = new Set(candidates.slice(0, budget));
      for (const element of active) if (!next.has(element)) clear(element);
      let index = 0;
      for (const element of next) {
        if (!active.has(element)) {
          element.style.setProperty("--sheen-phase", `${index * -0.43}s`);
          element.style.setProperty(
            "--sheen-cycle",
            effects === "calm" ? "10s" : "6.8s",
          );
          element.setAttribute("data-gleam", "");
          active.add(element);
        }
        index++;
      }
    };
    const schedule = () => {
      if (!queued && !disposed) {
        queued = true;
        queueMicrotask(refresh);
      }
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        if (watched.has(element) && element.isConnected)
          watched.set(
            element,
            entry.isIntersecting && entry.intersectionRatio > 0,
          );
      }
      schedule();
    });
    const register = (root: Element) => {
      const elements = [...root.querySelectorAll<HTMLElement>(targets)];
      if (root.matches(targets)) elements.push(root as HTMLElement);
      for (const element of elements) {
        if (element.matches(".tier") && element.closest(".mode-placement"))
          continue;
        if (!watched.has(element)) {
          watched.set(element, false);
          observer.observe(element);
        }
      }
    };
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes") register(record.target as Element);
        else
          for (const node of record.addedNodes)
            if (node instanceof Element) register(node);
      }
      for (const element of watched.keys()) {
        if (!element.isConnected || !element.matches(targets)) {
          observer.unobserve(element);
          watched.delete(element);
          clear(element);
        }
      }
      schedule();
    });
    const target = (node: EventTarget | null) => {
      if (!(node instanceof Element)) return null;
      const placement = node.closest(".mode-placement:not(.untested)");
      return (
        placement?.querySelector<HTMLElement>(".placement-icon") ||
        node.closest<HTMLElement>(targets)
      );
    };
    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      hovered = target(event.target);
      schedule();
    };
    const out = (event: PointerEvent) => {
      hovered = target(event.relatedTarget);
      schedule();
    };
    const focus = (event: FocusEvent) => {
      focused = target(event.target);
      schedule();
    };
    const blur = (event: FocusEvent) => {
      focused = target(event.relatedTarget);
      schedule();
    };
    register(document.body);
    mutations.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "aria-selected",
        "class",
        "open",
        "hidden",
        "data-live",
      ],
    });
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", blur);
    document.addEventListener("visibilitychange", schedule);
    preference.addEventListener("change", schedule);
    mobile.addEventListener("change", schedule);
    schedule();
    return () => {
      disposed = true;
      observer.disconnect();
      mutations.disconnect();
      [...active].forEach(clear);
      document.documentElement.removeAttribute("data-sheen-paused");
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", blur);
      document.removeEventListener("visibilitychange", schedule);
      preference.removeEventListener("change", schedule);
      mobile.removeEventListener("change", schedule);
    };
  }, [effects]);
}
