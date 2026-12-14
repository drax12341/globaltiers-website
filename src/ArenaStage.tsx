import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { MODES, type Mode } from "./model";
import { DISCORD } from "./Dialogs";
import type { Effects } from "./Scene";

const ArenaCanvas = lazy(() => import("./graphics/ArenaCanvas"));
class OptionalGraphics extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function ArenaStage({
  mode,
  effects,
  onRankings,
}: {
  mode: Mode;
  effects: Effects;
  onRankings: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reset, setReset] = useState(0);
  const selected = MODES.find((m) => m.id === mode)!;
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setEnabled(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <section
      className="arena-stage"
      aria-labelledby="arena-title"
      style={{ "--arena-accent": selected.color } as React.CSSProperties}
    >
      <div className="arena-copy">
        <p className="arena-eyebrow">
          <span /> MINECRAFT PVP · GLOBALTIERS
        </p>
        <h2 id="arena-title">
          BUILT FOR THE FIGHT.
          <br />
          <em>RANKED BY THE COMMUNITY.</em>
        </h2>
        <p className="arena-description">
          Eight battlegrounds. One place to prove yourself.
          <br className="desktop-break" /> Explore verified tiers. Find your
          next rival.
        </p>
        <div className="arena-actions">
          <button className="button primary" onClick={onRankings}>
            Explore rankings <ArrowDownRight size={17} />
          </button>
          <a
            className="arena-test-link"
            href={DISCORD}
            target="_blank"
            rel="noreferrer"
          >
            Get tested <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      <div className="arena-viewport" ref={ref}>
        <div className="arena-poster" aria-hidden="true">
          <img
            src={import.meta.env.BASE_URL + `scene/${mode}-poster.png`}
            alt=""
          />
        </div>
        {enabled && effects !== "off" && (
          <OptionalGraphics>
            <Suspense fallback={null}>
              <ArenaCanvas
                mode={mode}
                effects={effects}
                paused={paused}
                reset={reset}
              />
            </Suspense>
          </OptionalGraphics>
        )}
        <span className="arena-object-label">
          <span />{" "}
          {mode === "overall"
            ? "THE CHALLENGER’S CREST"
            : selected.name.toUpperCase() + " · ARMORY"}
        </span>
        {effects !== "off" && (
          <div className="arena-controls">
            <button
              aria-label={
                paused ? "Resume arena animation" : "Pause arena animation"
              }
              aria-pressed={paused}
              onClick={() => setPaused((v) => !v)}
            >
              {paused ? <Play size={13} /> : <Pause size={13} />}
            </button>
            <button
              aria-label="Reset arena view"
              onClick={() => setReset((v) => v + 1)}
            >
              <RotateCcw size={13} />
            </button>
          </div>
        )}
      </div>
      <div className="arena-footnote">
        <span>
          <b>08</b> competitive gamemodes
        </span>
        <span>
          NA <i /> EU
        </span>
        <span>Earned. Never given.</span>
      </div>
    </section>
  );
}
