import { useLayoutEffect, useRef, useState } from "react";
import { MODES, type Mode } from "./model";
import { ModeIcon } from "./ModeIcon";

export function ModeTabs({
  mode,
  onMode,
}: {
  mode: Mode;
  onMode: (mode: Mode) => void;
}) {
  const nav = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  useLayoutEffect(() => {
    const el = nav.current;
    if (!el) return;
    const measure = () => {
      const active = el.querySelector<HTMLButtonElement>(
        '[aria-selected="true"]',
      );
      if (active)
        setIndicator({ left: active.offsetLeft, width: active.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    const active = el.querySelector<HTMLButtonElement>(
      '[aria-selected="true"]',
    );
    if (active)
      el.scrollTo({
        left: Math.max(
          0,
          active.offsetLeft - el.clientWidth / 2 + active.offsetWidth / 2,
        ),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    return () => observer.disconnect();
  }, [mode]);
  return (
    <div
      ref={nav}
      className="mode-nav"
      role="tablist"
      aria-label="Ranked gamemode"
    >
      <div
        className="mode-indicator"
        aria-hidden="true"
        style={{
          width: indicator.width,
          transform: `translateX(${indicator.left}px)`,
        }}
      />
      {MODES.map((m, i) => (
        <button
          key={m.id}
          role="tab"
          aria-selected={mode === m.id}
          tabIndex={mode === m.id ? 0 : -1}
          onClick={() => onMode(m.id)}
          onKeyDown={(event) => {
            let next = -1;
            if (event.key === "ArrowRight") next = (i + 1) % MODES.length;
            if (event.key === "ArrowLeft")
              next = (i + MODES.length - 1) % MODES.length;
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = MODES.length - 1;
            if (next >= 0) {
              event.preventDefault();
              onMode(MODES[next].id);
              nav.current
                ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
                [next]?.focus();
            }
          }}
          style={
            {
              "--mode-color": m.id === "overall" ? "#f3cf75" : m.color,
            } as React.CSSProperties
          }
        >
          <span className="mode-tab-content">
            <ModeIcon mode={m.id} />
            <span>{m.name}</span>
          </span>
          <span className="mode-tab-art" aria-hidden="true">
            <ModeIcon mode={m.id} />
          </span>
        </button>
      ))}
    </div>
  );
}
