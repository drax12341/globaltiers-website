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
      <svg className="world-grid" viewBox="0 0 640 640" fill="none">
        <circle cx="320" cy="320" r="280" fill="#6385bc08" stroke="currentColor" />
        {[80,160,230].map(width => <ellipse key={width} cx="320" cy="320" rx={width} ry="280" stroke="currentColor" />)}
        {[100,190,270].map(height => <ellipse key={height} cx="320" cy="320" rx="280" ry={height} stroke="currentColor" />)}
        <path d="M40 320h560M320 40v560" stroke="currentColor" />
        <path d="m155 138 60-23 45 34-18 37 28 40-47 34-32-12-30-56-29-8Zm70 147 45 22 17 58-26 47-8 65-32-39-21-83Zm125-99 54-22 31 16 15 38 46 7 30 55-33 10-35-32-25 16-14-31-39-13Zm28 99 50 9 29 44-28 73-25-3-31-57Zm119 125 43-7 24 31-37 16-30-12Z" fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeLinejoin="round" />
        <circle cx="239" cy="170" r="5" fill="currentColor" /><circle cx="376" cy="201" r="5" fill="currentColor" />
        <path d="M239 170Q310 102 376 201" stroke="currentColor" strokeWidth="2" strokeDasharray="4 5" />
      </svg>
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
