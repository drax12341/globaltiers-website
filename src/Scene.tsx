import { EarthGlobe } from "./EarthGlobe";
export type Effects = "full" | "calm" | "off";
export function Scene({
  effects,
  scene,
}: {
  effects: Effects;
  scene: "rift" | "midnight" | "ember";
}) {
  return (
    <div
      className={`ambient scene-${scene} effects-${effects}`}
      aria-hidden="true"
    >
      <div className="backdrop-light" />
      <EarthGlobe effects={effects} />
      <div className="orbit-line" />
      <div className="light-plane light-plane-cyan" />
      <div className="light-plane light-plane-gold" />
      <div className="light-plane light-plane-violet" />
      <div className="backdrop-grid" />
      <div className="backdrop-rails">
        <i />
        <i />
      </div>
      <div className="backdrop-grain" />
    </div>
  );
}
