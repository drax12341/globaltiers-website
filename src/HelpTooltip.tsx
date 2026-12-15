import { useEffect, useLayoutEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Help = {
  target: HTMLElement;
  text: string;
};
export function HelpTooltip() {
  const id = useId(),
    popup = useRef<HTMLDivElement>(null),
    [help, setHelp] = useState<Help | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let active: HTMLElement | null = null,
      suppressed: HTMLElement | null = null;
    const cancel = () => {
      clearTimeout(timer);
    };
    const close = () => {
      cancel();
      active = null;
      setHelp(null);
    };
    const target = (node: EventTarget | null) =>
      node instanceof Element ? node.closest<HTMLElement>("[data-help]") : null;
    const available = (el: HTMLElement) => {
      if (!el.isConnected) return false;
      const modal = [...document.querySelectorAll("dialog:modal")].at(-1);
      return !modal || modal.contains(el);
    };
    const place = (el: HTMLElement) => {
      if (!available(el)) {
        close();
        return;
      }
      setHelp({
        target: el,
        text: el.dataset.help || "",
      });
    };
    const show = (el: HTMLElement | null, delay: number) => {
      if (!el || el === suppressed) return;
      if (!available(el)) {
        close();
        return;
      }
      if (active === el) return;
      cancel();
      active = el;
      timer = setTimeout(() => place(el), delay);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (popup.current?.contains(e.target as Node)) {
        cancel();
        return;
      }
      show(target(e.target), 160);
    };
    const out = (e: PointerEvent) => {
      const from = target(e.target),
        to = target(e.relatedTarget);
      if (from && from === suppressed && from !== to) suppressed = null;
      if (from === to || popup.current?.contains(e.relatedTarget as Node))
        return;
      if (from || popup.current?.contains(e.target as Node)) {
        cancel();
        timer = setTimeout(close, 100);
      }
    };
    const focus = (e: FocusEvent) => {
      suppressed = null;
      show(target(e.target), 0);
    };
    const blur = () => close();
    const reposition = () => {
      const focused = active === document.activeElement ? active : null;
      if (focused) {
        cancel();
        place(focused);
      } else close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && active) {
        // Background or pending help must never consume the modal's Escape.
        if (available(active)) {
          e.preventDefault();
          e.stopPropagation();
        }
        suppressed = active;
        close();
      }
    };
    const modalChanges = new MutationObserver(() => {
      if (active && !available(active)) close();
    });
    modalChanges.observe(document.body, {
      attributes: true,
      attributeFilter: ["open"],
      subtree: true,
    });
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", blur);
    document.addEventListener("keydown", escape);
    addEventListener("scroll", reposition, true);
    addEventListener("resize", reposition);
    return () => {
      cancel();
      modalChanges.disconnect();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", blur);
      document.removeEventListener("keydown", escape);
      removeEventListener("scroll", reposition, true);
      removeEventListener("resize", reposition);
    };
  }, []);
  useLayoutEffect(() => {
    if (!help) return;
    // The top layer keeps viewport coordinates correct while the dialog animates/scrolls.
    const node = popup.current;
    if (node?.showPopover && !node.matches(":popover-open")) node.showPopover();
    const el = help.target;
    if (node) {
      const r = el.getBoundingClientRect(),
        width = node.offsetWidth;
      node.style.left = `${Math.max(12, Math.min(innerWidth - width - 12, r.left + r.width / 2 - width / 2))}px`;
      node.style.top = `${r.top < 100 ? r.bottom + 9 : r.top - 9}px`;
      node.dataset.placement = r.top < 100 ? "below" : "above";
    }
    const existing = el.getAttribute("aria-describedby");
    el.setAttribute(
      "aria-describedby",
      [existing, id].filter(Boolean).join(" "),
    );
    return () => {
      const current = el
        .getAttribute("aria-describedby")
        ?.split(" ")
        .filter((token) => token !== id)
        .join(" ");
      if (current) el.setAttribute("aria-describedby", current);
      else el.removeAttribute("aria-describedby");
    };
  }, [help, id]);
  if (!help) return null;
  return createPortal(
    <div
      ref={popup}
      id={id}
      role="tooltip"
      popover="manual"
      className="help-tooltip"
    >
      {help.text}
    </div>,
    help.target.closest("dialog") || document.body,
  );
}
