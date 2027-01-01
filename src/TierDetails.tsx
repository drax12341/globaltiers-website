import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { MODES, POINTS, type Gamemode, type Player } from "./model";
import { ModeIcon } from "./ModeIcon";

const date = (timestamp: number) =>
  timestamp > 0
    ? new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(timestamp)
    : "Not recorded";

/** One measured top-layer card per active tier; no per-frame React updates. */
export function TierDetails({
  player,
  mode,
  children,
  className = "",
  onClick,
  naturalLabel = false,
}: {
  player: Player;
  mode: Gamemode;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  naturalLabel?: boolean;
}) {
  const id = useId(),
    anchor = useRef<HTMLButtonElement>(null),
    card = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false),
    [dismissed, setDismissed] = useState(false);
  const placement = player.tiers[mode],
    gamemode = MODES.find((m) => m.id === mode)!;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointer = useRef("");
  const alreadyOpen = useRef(false);
  const closeSoon = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 120);
  };
  const show = () => {
    if (timer.current) clearTimeout(timer.current);
    if (!dismissed) setOpen(true);
  };
  useLayoutEffect(() => {
    if (!open) return;
    const el = card.current,
      trigger = anchor.current;
    if (!el || !trigger) return;
    const profileTiers = trigger.closest(".profile-tier-grid");
    const place = () => {
      const r = trigger.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || !trigger.isConnected) {
        setOpen(false);
        return;
      }
      // Profile cards can be much larger than row badges. Keep their hover
      // details below the profile actions, including when a failed skin loader
      // changes the header height while the pointer is moving between controls.
      const minimumTop = profileTiers
        ? Math.max(
            8,
            Math.min(
              innerHeight - 128,
              profileTiers.getBoundingClientRect().top,
            ),
          )
        : 8;
      el.style.maxHeight = profileTiers
        ? `${Math.max(120, innerHeight - minimumTop - 8)}px`
        : "";
      const width = el.offsetWidth,
        height = el.offsetHeight;
      const above = r.top - height - 12 >= minimumTop;
      el.dataset.placement = above ? "above" : "below";
      el.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, r.left + r.width / 2 - width / 2))}px`;
      el.style.top = `${Math.max(minimumTop, Math.min(innerHeight - height - 8, above ? r.top - height - 9 : r.bottom + 9))}px`;
    };
    if (el.showPopover && !el.matches(":popover-open")) el.showPopover();
    place();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setDismissed(true);
        setOpen(false);
      }
    };
    const outside = (event: PointerEvent) => {
      if (
        !el.contains(event.target as Node) &&
        !trigger.contains(event.target as Node)
      )
        setOpen(false);
    };
    const modal = trigger.closest("dialog");
    const modalClose = () => setOpen(false);
    let measureFrame = 0;
    const resize = new ResizeObserver(() => {
      if (!measureFrame)
        measureFrame = requestAnimationFrame(() => {
          measureFrame = 0;
          place();
        });
    });
    resize.observe(el);
    if (profileTiers) resize.observe(profileTiers);
    const dialogs = new MutationObserver(() => {
      const top = [...document.querySelectorAll("dialog:modal")].at(-1);
      if (top && !top.contains(trigger)) setOpen(false);
    });
    dialogs.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["open"],
    });
    document.addEventListener("keydown", escape, true);
    document.addEventListener("pointerdown", outside);
    addEventListener("scroll", place, true);
    addEventListener("resize", place);
    modal?.addEventListener("close", modalClose);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(measureFrame);
      dialogs.disconnect();
      document.removeEventListener("keydown", escape, true);
      document.removeEventListener("pointerdown", outside);
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
      modal?.removeEventListener("close", modalClose);
    };
  }, [open]);
  useLayoutEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  return (
    <>
      <button
        ref={anchor}
        className={className}
        aria-label={
          naturalLabel
            ? undefined
            : `${gamemode.name}: ${placement?.tier ?? "Not tested"}. ${onClick ? "View rankings" : "View tier details"}`
        }
        aria-describedby={open ? id : undefined}
        onPointerDown={(event) => {
          pointer.current = event.pointerType;
          alreadyOpen.current = open;
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") show();
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") {
            setDismissed(false);
            closeSoon();
          }
        }}
        onFocus={() => {
          setDismissed(false);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onClick={(event) => {
          if (
            onClick &&
            (event.detail === 0 ||
              pointer.current !== "touch" ||
              alreadyOpen.current)
          ) {
            setOpen(false);
            onClick();
          } else {
            setDismissed(false);
            setOpen(true);
          }
        }}
      >
        {children}
      </button>
      {open &&
        createPortal(
          <div
            ref={card}
            id={id}
            role="tooltip"
            popover="manual"
            className={`tier-details tier-details-${placement?.tier.slice(-1) ?? "empty"}`}
            onPointerEnter={show}
            onPointerLeave={closeSoon}
          >
            <header>
              <span className="tier-details-icon">
                <ModeIcon mode={mode} />
              </span>
              <span>
                <strong>{placement?.tier ?? "Not tested"}</strong>
                <small>
                  {gamemode.name} · {player.region}
                </small>
              </span>
              <span className="tier-kind">
                {placement?.tier.startsWith("HT")
                  ? "HIGH"
                  : placement
                    ? "LOW"
                    : "—"}
              </span>
            </header>
            {placement ? (
              <dl>
                <div>
                  <dt>Player</dt>
                  <dd>{player.name}</dd>
                </div>
                <div>
                  <dt>Gamemode</dt>
                  <dd>{gamemode.name}</dd>
                </div>
                <div>
                  <dt>Value</dt>
                  <dd className="tier-detail-points">
                    +{POINTS[placement.tier]} points
                  </dd>
                </div>
                <div>
                  <dt>Updated</dt>
                  <dd>{date(placement.updatedAt)}</dd>
                </div>
                <div>
                  <dt>Last test</dt>
                  <dd>
                    {placement.lastTest
                      ? date(placement.lastTest.at)
                      : "Not recorded"}
                  </dd>
                </div>
                <div>
                  <dt>Tester</dt>
                  <dd
                    className={
                      placement.lastTest?.tester
                        ? "tester-name"
                        : "detail-unknown"
                    }
                  >
                    {placement.lastTest?.tester?.name ?? "Not recorded"}
                  </dd>
                </div>
                {placement.lastTest &&
                  placement.lastTest.tier !== placement.tier && (
                    <div>
                      <dt>Last test result</dt>
                      <dd>{placement.lastTest.tier}</dd>
                    </div>
                  )}
                <div>
                  <dt>Peak tier</dt>
                  <dd className="tier-detail-peak">{placement.peak}</dd>
                </div>
              </dl>
            ) : (
              <p>No published {gamemode.name} placement yet.</p>
            )}
            <footer>
              {placement
                ? "Verified GlobalTiers placement"
                : "Official testing through Discord"}
            </footer>
          </div>,
          anchor.current?.closest("dialog") || document.body,
        )}
    </>
  );
}
