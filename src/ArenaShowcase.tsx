import type { CSSProperties } from "react";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { ModeIcon } from "./ModeIcon";
import { BrandLogo } from "./BrandLogo";
import { MODES, type Mode } from "./model";

export function ArenaShowcase({ mode, onMode }: { mode: Mode; onMode: (mode: Mode) => void }) {
  const selected = MODES.find((entry) => entry.id === mode)!;
  return (
    <div className="arena-showcase" style={{ "--discipline-color": selected.color } as CSSProperties}>
      <div className="arena-art" aria-hidden="true">
        <div className="arena-floor" />
        <div className="crest-shadow" />
        <div className="crest-assembly">
          <div className="crest-frame crest-frame-back" />
          <div className="crest-frame crest-frame-middle" />
          <div className="crest-frame crest-frame-front">
            <div className="crest-inlay"><BrandLogo /></div>
            <span className="crest-engraving">GT</span>
          </div>
          <div className="crest-light crest-light-one" />
          <div className="crest-light crest-light-two" />
        </div>
        <div className="arena-plinth"><span /><i /><b /></div>
        <span className="arena-coordinate coordinate-left">NA</span>
        <span className="arena-coordinate coordinate-right">EU</span>
        <div className="arena-certification"><ShieldCheck size={14} /> Earned in the arena</div>
      </div>
      <div className="discipline-console">
        <div className="console-heading">
          <span>Pick your battleground</span>
          <span className="console-mode" key={mode}>{selected.name}<ArrowUpRight size={13} /></span>
        </div>
        <div className="mode-dock" aria-label="Explore a gamemode">
          {MODES.slice(1).map((entry) => (
            <button
              key={entry.id}
              onClick={() => onMode(entry.id)}
              aria-label={`Select ${entry.name} rankings`}
              aria-pressed={mode === entry.id}
              title={entry.name}
              style={{ "--discipline-color": entry.color } as CSSProperties}
            ><ModeIcon mode={entry.id} /><span>{entry.name}</span></button>
          ))}
        </div>
      </div>
    </div>
  );
}
