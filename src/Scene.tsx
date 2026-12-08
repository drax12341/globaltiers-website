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
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      elapsed = 0,
      nextMeteor = 1500;
    let visible = !document.hidden;
    const stars = Array.from({ length: effects === "full" ? 100 : 40 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.25 + 0.3,
      phase: Math.random() * 6.28,
      depth: Math.random(),
    }));
    const meteors: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      length: number;
      hue: number;
    }[] = [];
    const resize = () => {
      width = innerWidth;
      height = innerHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(document.documentElement);
    resize();
    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      if (!visible || time - last < (effects === "full" ? 24 : 60)) return;
      const delta = Math.min(time - last || 16, 80);
      last = time;
      elapsed += delta;
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        ctx.fillStyle = `rgba(190,213,255,${0.2 + (0.5 + 0.5 * Math.sin(elapsed * 0.0006 + s.phase)) * 0.5})`;
        const y = (s.y * height + elapsed * 0.002 * s.depth) % height;
        ctx.beginPath();
        ctx.arc(s.x * width, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }
      if (effects === "full" && elapsed > nextMeteor) {
        nextMeteor = elapsed + 4500 + Math.random() * 7000;
        meteors.push({
          x: width * (0.25 + Math.random() * 0.9),
          y: -100 + Math.random() * height * 0.35,
          vx: -0.4 - Math.random() * 0.3,
          vy: 0.22 + Math.random() * 0.18,
          life: 0,
          length: 150 + Math.random() * 100,
          hue: Math.random() > 0.5 ? 265 : 185,
        });
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * delta;
        m.y += m.vy * delta;
        m.life += delta;
        const angle = Math.atan2(m.vy, m.vx),
          tx = m.x - Math.cos(angle) * m.length,
          ty = m.y - Math.sin(angle) * m.length;
        const gradient = ctx.createLinearGradient(tx, ty, m.x, m.y);
        gradient.addColorStop(0, `hsla(${m.hue},90%,75%,0)`);
        gradient.addColorStop(1, `hsla(${m.hue},90%,85%,.9)`);
        for (const [size, alpha] of [
          [15, 0.08],
          [4, 0.3],
          [1.2, 1],
        ]) {
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = gradient;
          ctx.lineWidth = size;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#edfcff";
        ctx.fillRect(m.x - 1, m.y - 1, 2, 2);
        if (m.y > height + 250 || m.x < -300 || m.life > 6000)
          meteors.splice(i, 1);
      }
    };
    const visibility = () => {
      visible = !document.hidden;
      last = performance.now();
    };
    document.addEventListener("visibilitychange", visibility);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [effects]);
  return (
    <div
      className={`ambient scene-${scene} effects-${effects}`}
      aria-hidden="true"
    >
      <div className="arena-image" />
      <div className="arena-shade" />
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />
      <div className="mist mist-one" />
      <div className="mist mist-two" />
      <canvas ref={ref} className="sky-canvas" />
      <div className="ambient-grain" />
    </div>
  );
}
