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
      <div className="backdrop-grid" />
    </div>
  );
}
