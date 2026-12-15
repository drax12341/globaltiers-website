import { useEffect } from "react";
import type { Effects } from "./Scene";

const groups =
  '.player-row, .profile-tier-cell, .community-banner, .mode-nav button[aria-selected="true"]';
const interactive =
  ".mode-placement:not(.untested), .tier, .rank-number, .button.primary, .nav-discord, .mode-nav button";

/** One finite pass on entry or interaction; no background animation loop. */
export function useGoldenSheen(effects: Effects) {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
    const seen = new WeakSet<Element>();
    const watched = new Set<Element>();
    const allowed = () =>
      effects !== "off" && !preference.matches && !document.hidden;
    const clear = (element: HTMLElement) => {
      clearTimeout(timers.get(element));
      timers.delete(element);
      element.removeAttribute("data-gleam");
    };
    const clearAll = () => [...timers.keys()].forEach(clear);
    const play = (element: HTMLElement) => {
      if (!allowed() || timers.has(element) || !element.isConnected) return;
      const modal = [...document.querySelectorAll("dialog:modal")].at(-1);
      if (modal && !modal.contains(element)) return;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || bounds.bottom <= 0 || bounds.top >= innerHeight)
        return;
      if (!watched.has(element)) {
        watched.add(element);
        observer.observe(element);
      }
      element.setAttribute("data-gleam", "");
      timers.set(
        element,
        setTimeout(() => clear(element), 1500),
      );
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          if (!seen.has(element) && allowed()) {
            seen.add(element);
            play(element);
          }
        } else {
          for (const active of timers.keys())
            if (element === active || element.contains(active)) clear(active);
        }
      }
    });
    const register = (root: Element) => {
      const targets = [...root.querySelectorAll<HTMLElement>(groups)];
      if (root.matches(groups)) targets.push(root as HTMLElement);
      for (const element of targets) {
        if (watched.has(element)) continue;
        watched.add(element);
        observer.observe(element);
      }
    };
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes") {
          const element = record.target as HTMLElement;
          if (element.matches('.mode-nav button[aria-selected="true"]'))
            play(element);
          if (record.attributeName === "open") {
            const modal = [...document.querySelectorAll("dialog:modal")].at(-1);
            if (modal)
              for (const active of timers.keys())
                if (!modal.contains(active)) clear(active);
          }
        } else {
          for (const node of record.addedNodes)
            if (node instanceof Element) register(node);
          for (const node of record.removedNodes) {
            if (!(node instanceof Element) || node.isConnected) continue;
            for (const element of watched)
              if (node === element || node.contains(element)) {
                observer.unobserve(element);
                watched.delete(element);
              }
            for (const element of timers.keys())
              if (!element.isConnected) clear(element);
          }
        }
      }
    });
    const interact = (event: Event) => {
      if (event instanceof PointerEvent && event.pointerType === "touch")
        return;
      const element =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(interactive)
          : null;
      if (!element) return;
      if (
        event instanceof PointerEvent &&
        event.relatedTarget instanceof Node &&
        element.contains(event.relatedTarget)
      )
        return;
      play(element);
    };
    const quiet = () => {
      if (!allowed()) clearAll();
    };
    register(document.body);
    mutations.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected", "open"],
    });
    document.addEventListener("pointerover", interact);
    document.addEventListener("focusin", interact);
    document.addEventListener("visibilitychange", quiet);
    preference.addEventListener("change", quiet);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      clearAll();
      document.removeEventListener("pointerover", interact);
      document.removeEventListener("focusin", interact);
      document.removeEventListener("visibilitychange", quiet);
      preference.removeEventListener("change", quiet);
    };
  }, [effects]);
}
