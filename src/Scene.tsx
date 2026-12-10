import { useEffect, useRef } from "react";
export type Effects = "full" | "calm" | "off";
export function Scene({
  effects,
  scene,
}: {
  effects: Effects;
  scene: "rift" | "midnight" | "ember";
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || effects === "off") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const color = getComputedStyle(canvas)
      .getPropertyValue("--trace-rgb")
      .trim();
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      elapsed = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < 6; i++) {
        const x =
          ((elapsed * (0.009 + i * 0.001) + i * 239) % (width + 180)) - 90;
        const y = (2 + i * 2) * 72 + 0.5;
        const gradient = ctx.createLinearGradient(x - 90, y, x, y);
        gradient.addColorStop(0, `rgba(${color},0)`);
        gradient.addColorStop(1, `rgba(${color},.22)`);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - 90, y);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = `rgba(${color},.35)`;
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      for (let i = 0; i < 8; i++) {
        const x =
          (1 + ((i * 3) % Math.max(2, Math.floor(width / 72)))) * 72 + 0.5;
        const y =
          (1 + ((i * 2) % Math.max(2, Math.floor(height / 72)))) * 72 + 0.5;
        ctx.strokeStyle = `rgba(${color},${0.1 + (1 + Math.sin(elapsed * 0.0003 + i)) * 0.04})`;
        ctx.beginPath();
        ctx.moveTo(x - 3, y);
        ctx.lineTo(x + 3, y);
        ctx.moveTo(x, y - 3);
        ctx.lineTo(x, y + 3);
        ctx.stroke();
      }
    };
    const resize = () => {
      width = innerWidth;
      height = innerHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const tick = (time: number) => {
      if (document.hidden || reduced.matches) { frame = 0; return; }
      frame = requestAnimationFrame(tick);
      if (time - last < 40) return;
      elapsed += Math.min(time - last || 32, 80);
      last = time;
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(document.documentElement);
    resize();
    const resume = () => {
      cancelAnimationFrame(frame); frame = 0; last = 0;
      if (effects === "full" && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
      else draw();
    };
    resume();
    document.addEventListener("visibilitychange", resume);
    reduced.addEventListener("change", resume);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
    };
  }, [effects, scene]);
  return (
    <div
      className={`ambient scene-${scene} effects-${effects}`}
      aria-hidden="true"
    >
      <div className="backdrop-light" />
      <div className="light-plane light-plane-cyan" />
      <div className="light-plane light-plane-gold" />
      <div className="light-plane light-plane-violet" />
      <div className="backdrop-grid" />
      <div className="backdrop-rails">
        <i />
        <i />
      </div>
      {effects !== "off" && <canvas ref={ref} className="detail-canvas" />}
      <div className="backdrop-grain" />
    </div>
  );
}
