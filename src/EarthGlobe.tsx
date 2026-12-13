import { useEffect, useRef } from "react";
import type { Effects } from "./Scene";
import { projectPoint } from "./globeGeometry";

type Ring = [number, number][];
type Point = ReturnType<typeof projectPoint>;
const horizon = (a: Point, b: Point) => {
  const t = a.z / (a.z - b.z),
    x = a.x + (b.x - a.x) * t,
    y = a.y + (b.y - a.y) * t;
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
};

export function EarthGlobe({ effects }: { effects: Effects }) {
  const wrap = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    angle = useRef(-0.45);
  useEffect(() => {
    const el = canvas.current,
      container = wrap.current;
    if (!el || !container) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
      controller = new AbortController();
    let rings: Ring[] = [],
      frame = 0,
      last = 0,
      visible = true,
      disposed = false,
      size = 0;
    const draw = () => {
      const center = size / 2,
        radius = size * 0.44;
      const pos = (p: { x: number; y: number }) =>
        [center + p.x * radius, center + p.y * radius] as const;
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.clip();
      const water = ctx.createRadialGradient(
        size * 0.35,
        size * 0.27,
        0,
        center,
        center,
        radius * 1.25,
      );
      water.addColorStop(0, "#1c536b");
      water.addColorStop(0.5, "#132f52");
      water.addColorStop(1, "#08172e");
      ctx.fillStyle = water;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#6abcb2";
      ctx.strokeStyle = "#a4e0cf";
      ctx.lineWidth = 0.55;
      for (const ring of rings) {
        const projected = ring.map(([lon, lat]) =>
          projectPoint(lon, lat, angle.current),
        );
        const first = projected.findIndex((p) => p.z >= 0);
        if (first < 0) continue;
        ctx.beginPath();
        ctx.moveTo(...pos(projected[first]));
        let exit: { x: number; y: number } | null = null;
        for (let i = 1; i <= projected.length; i++) {
          const a = projected[(first + i - 1) % projected.length],
            b = projected[(first + i) % projected.length];
          if (a.z >= 0 && b.z >= 0) ctx.lineTo(...pos(b));
          else if (a.z >= 0) {
            exit = horizon(a, b);
            ctx.lineTo(...pos(exit));
          } else if (b.z >= 0) {
            const enter = horizon(a, b);
            if (exit) {
              const from = Math.atan2(exit.y, exit.x),
                to = Math.atan2(enter.y, enter.x);
              ctx.arc(
                center,
                center,
                radius,
                from,
                to,
                Math.atan2(Math.sin(to - from), Math.cos(to - from)) < 0,
              );
            } else ctx.moveTo(...pos(enter));
            ctx.lineTo(...pos(b));
          }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.strokeStyle = "#c1e0f32b";
      ctx.lineWidth = 0.65;
      function line(points: Ring) {
        ctx!.beginPath();
        let drawing = false;
        for (const [lon, lat] of points) {
          const p = projectPoint(lon, lat, angle.current);
          if (p.z < 0) {
            drawing = false;
            continue;
          }
          if (drawing) ctx!.lineTo(...pos(p));
          else ctx!.moveTo(...pos(p));
          drawing = true;
        }
        ctx!.stroke();
      }
      for (let lat = -60; lat <= 60; lat += 30)
        line(Array.from({ length: 181 }, (_, i) => [-180 + i * 2, lat]));
      for (let lon = -180; lon < 180; lon += 30)
        line(Array.from({ length: 91 }, (_, i) => [lon, -90 + i * 2]));
      // The fixed light source makes the coastlines move through a stable day/night edge.
      const shade = ctx.createLinearGradient(0, 0, size, size * 0.6);
      shade.addColorStop(0, "#a5eaff12");
      shade.addColorStop(0.5, "#07102500");
      shade.addColorStop(1, "#010817c9");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, size, size);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.strokeStyle = "#b8e3f047";
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    const animate = (time: number) => {
      if (disposed) return;
      frame = requestAnimationFrame(animate);
      if (time - last < 40) return;
      angle.current += Math.min(time - last || 40, 80) * 0.000055;
      last = time;
      draw();
    };
    const resume = () => {
      if (disposed) return;
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      const running =
        effects === "full" && !reduced.matches && !document.hidden && visible;
      el.dataset.running = String(running);
      if (running) frame = requestAnimationFrame(animate);
      else draw();
    };
    const resize = () => {
      if (disposed) return;
      size = Math.min(container.clientWidth, 720);
      const dpr = Math.min(devicePixelRatio, 1.5);
      el.width = size * dpr;
      el.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    const intersection = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      resume();
    });
    intersection.observe(container);
    document.addEventListener("visibilitychange", resume);
    reduced.addEventListener("change", resume);
    resume();
    void fetch(import.meta.env.BASE_URL + "data/earth-land.json", {
      signal: controller.signal,
    })
      .then((r) => {
        if (!r.ok) throw Error("Land data unavailable");
        return r.json();
      })
      .then((data: Ring[]) => {
        if (!disposed) {
          rings = data;
          el.dataset.ready = "true";
          draw();
        }
      })
      .catch(() => {
        /* The lit sphere and graticule remain available if the optional land data fails. */
      });
    return () => {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
    };
  }, [effects]);
  return (
    <div ref={wrap} className="earth-wrap">
      <div className="earth-sphere">
        <canvas ref={canvas} className="earth-canvas" />
        <span className="earth-atmosphere" />
      </div>
      <div className="earth-orbit" />
      <div className="earth-orbit earth-orbit-two" />
    </div>
  );
}
