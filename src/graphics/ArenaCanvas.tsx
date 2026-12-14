import { useEffect, useRef } from "react";
import * as T from "three";
import { MODES, type Mode } from "../model";
import type { Effects } from "../Scene";
import { FramePacer } from "./framePacer";

// Original procedural armory with a locally baked studio reflection. No reference assets.
function buildArmory(mode: Mode, accent: T.Color) {
  const root = new T.Group();
  const metal = new T.MeshStandardMaterial({
    color: "#c7a86c",
    metalness: 0.86,
    roughness: 0.27,
  });
  const dark = new T.MeshStandardMaterial({
    color: "#25292a",
    metalness: 0.65,
    roughness: 0.37,
  });
  const blade = new T.MeshStandardMaterial({
    color: accent,
    metalness: 0.65,
    roughness: 0.21,
  });
  const pearl = new T.MeshStandardMaterial({
    color: "#eff4ed",
    metalness: 0.7,
    roughness: 0.19,
  });
  const mesh = (
    geometry: T.BufferGeometry,
    material: T.Material,
    parent: T.Object3D = root,
  ) => {
    const m = new T.Mesh(geometry, material);
    parent.add(m);
    return m;
  };
  const block = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    parent: T.Object3D = root,
  ) => {
    const m = mesh(new T.BoxGeometry(w, h, d), mat, parent);
    m.position.set(x, y, z);
    return m;
  };
  // Stepped obsidian platform with thin machined brass inlays.
  for (let i = 0; i < 3; i++) {
    const plinth = mesh(
      new T.CylinderGeometry(1.48 - i * 0.16, 1.52 - i * 0.16, 0.16, 8),
      dark,
    );
    plinth.position.y = -1.24 + i * 0.16;
    const lip = mesh(
      new T.CylinderGeometry(1.5 - i * 0.16, 1.5 - i * 0.16, 0.018, 8),
      metal,
    );
    lip.position.y = -1.15 + i * 0.16;
  }
  const subject = new T.Group();
  root.add(subject);
  subject.position.y = 0.35;
  const sword = (x: number, angle: number, scale: number) => {
    const g = new T.Group();
    subject.add(g);
    g.position.set(x, -0.1, -0.28);
    g.rotation.z = angle;
    g.scale.setScalar(scale);
    block(0, -0.8, 0, 0.15, 0.65, 0.16, dark, g);
    block(0, -1.13, 0, 0.25, 0.16, 0.22, metal, g);
    block(0, -0.46, 0, 0.76, 0.14, 0.24, metal, g);
    block(0, 0.35, 0, 0.28, 1.48, 0.13, blade, g);
    block(-0.08, 0.38, 0.075, 0.05, 1.41, 0.02, pearl, g);
    const tip = mesh(new T.ConeGeometry(0.2, 0.3, 4), blade, g);
    tip.position.y = 1.22;
    tip.rotation.y = Math.PI / 4;
    for (let i = 0; i < 4; i++)
      block(0, -1 + i * 0.13, 0.09, 0.16, 0.035, 0.025, metal, g);
    return g;
  };
  let core: T.Object3D;
  if (mode === "mace" || mode === "axe") {
    const g = new T.Group();
    subject.add(g);
    g.rotation.z = -0.42;
    core = g;
    block(0, -0.45, 0, 0.18, 1.75, 0.18, dark, g);
    for (let i = 0; i < 5; i++)
      block(0, -1.2 + i * 0.23, 0, 0.23, 0.06, 0.23, metal, g);
    if (mode === "mace") {
      block(0, 0.63, 0, 0.85, 0.85, 0.77, pearl, g);
      block(0, 0.63, 0, 1.04, 0.36, 0.91, dark, g);
      for (const x of [-0.42, 0.42])
        for (const z of [-0.38, 0.38])
          block(x, 0.63, z, 0.14, 0.95, 0.14, metal, g);
      block(0, 1.12, 0, 0.3, 0.18, 0.3, blade, g);
    } else {
      block(0.35, 0.65, 0, 1, 0.75, 0.19, blade, g);
      block(0.76, 0.7, 0, 0.16, 0.95, 0.22, pearl, g);
      block(0, 0.8, 0, 0.24, 0.8, 0.24, metal, g);
    }
  } else if (mode === "sword" || mode === "smp" || mode === "uhc") {
    core = sword(0, -0.42, 1.03);
  } else if (mode === "netpot" || mode === "diapot") {
    const bottle = new T.Group();
    subject.add(bottle);
    core = bottle;
    const liquid = new T.MeshPhysicalMaterial({
      color: accent,
      metalness: 0.15,
      roughness: 0.12,
      transparent: true,
      opacity: 0.9,
      clearcoat: 1,
    });
    mesh(new T.SphereGeometry(0.68, 12, 8), liquid, bottle);
    block(0, 0.7, 0, 0.31, 0.52, 0.31, pearl, bottle);
    block(0, 1.02, 0, 0.41, 0.13, 0.41, metal, bottle);
    const band = mesh(new T.TorusGeometry(0.68, 0.038, 6, 40), metal, bottle);
    band.rotation.x = Math.PI / 2;
  } else {
    if (mode === "overall") {
      sword(-0.68, -0.58, 0.81);
      sword(0.68, 0.58, 0.81);
    }
    const g = new T.Group();
    subject.add(g);
    core = g;
    const crystal = new T.MeshPhysicalMaterial({
      color: accent,
      metalness: 0.42,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.14,
      transparent: true,
      opacity: 0.72,
    });
    const gem = mesh(new T.OctahedronGeometry(0.71, 0), crystal, g);
    gem.scale.y = 1.42;
    const cage = new T.EdgesGeometry(new T.BoxGeometry(1.18, 1.18, 1.18));
    const line = new T.LineSegments(
      cage,
      new T.LineBasicMaterial({
        color: "#cfb577",
        transparent: true,
        opacity: 0.85,
      }),
    );
    g.add(line);
    line.rotation.set(0.5, 0.4, 0.5);
    const energy = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uColor: { value: accent } },
      vertexShader: `varying vec3 vNormal; varying vec3 vEye; void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vNormal=normalize(normalMatrix*normal);vEye=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `varying vec3 vNormal;varying vec3 vEye;uniform vec3 uColor;void main(){float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vEye))),2.);gl_FragColor=vec4(mix(uColor,vec3(1.),rim*.7),.4+rim*.45);}`,
    });
    const heart = mesh(new T.OctahedronGeometry(0.53, 0), energy, g);
    heart.scale.y = 1.42;
    heart.rotation.y = 0.5;
    const outer = mesh(new T.TorusGeometry(1.04, 0.047, 8, 4), metal, g);
    outer.rotation.z = Math.PI / 4;
    outer.rotation.y = 0.1;
    const inner = mesh(new T.TorusGeometry(0.96, 0.012, 6, 4), pearl, g);
    inner.rotation.z = Math.PI / 4;
    inner.position.z = 0.04;
  }
  return { root, subject, core };
}

export default function ArenaCanvas({
  mode,
  effects,
  paused,
  reset,
}: {
  mode: Mode;
  effects: Effects;
  paused: boolean;
  reset: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ mode, effects, paused, reset });
  state.current = { mode, effects, paused, reset };
  const controller = useRef<(() => void) | null>(null);
  useEffect(() => {
    controller.current?.();
  }, [mode, effects, paused, reset]);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const container = el.parentElement!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: el,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      el.dataset.state = "fallback";
      return;
    }
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.45;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(33, 1, 0.1, 30);
    camera.position.set(0, 1.15, 7.8);
    camera.lookAt(0, 0, 0);
    let environment: T.DataTexture | null = null;
    let environmentReady = false;
    const assetController = new AbortController();
    scene.add(new T.HemisphereLight("#e5f6ef", "#1a1610", 1.2));
    const key = new T.DirectionalLight("#fff1d2", 3.3);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new T.DirectionalLight("#84cace", 3);
    rim.position.set(4, 2, -2);
    scene.add(rim);
    const point = new T.PointLight("#d4a352", 4, 8);
    point.position.set(0, 1, 2.4);
    scene.add(point);
    const accent = new T.Color(
      MODES.find((m) => m.id === state.current.mode)!.color,
    );
    let armory = buildArmory(state.current.mode, accent);
    scene.add(armory.root);
    armory.root.rotation.y = -0.3;
    const ground = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 }, uAccent: { value: accent } },
      vertexShader: `varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vUv; uniform float uTime; uniform vec3 uAccent;
      void main(){vec2 p=(vUv-.5)*8.;float r=length(p);vec2 g=abs(fract(p*2.-.5)-.5)/max(fwidth(p*2.),vec2(.001));float grid=1.-min(min(g.x,g.y),1.);float rings=pow(.5+.5*cos(r*14.-uTime*.3),20.);float fade=1.-smoothstep(.5,3.8,r);float a=(grid*.13+rings*.1)*fade;gl_FragColor=vec4(uAccent,a);}`,
    });
    const floor = new T.Mesh(new T.PlaneGeometry(9, 9), ground);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.34;
    scene.add(floor);
    // Deterministic dust, one draw call; no geometry writes in the frame loop.
    const positions = new Float32Array(72 * 3);
    for (let i = 0; i < 72; i++) {
      positions[i * 3] = Math.sin(i * 12.98) * 3;
      positions[i * 3 + 1] = Math.cos(i * 8.13) * 1.6 + 0.5;
      positions[i * 3 + 2] = Math.sin(i * 3.71) * 1.6 - 1;
    }
    const dustGeo = new T.BufferGeometry();
    dustGeo.setAttribute("position", new T.BufferAttribute(positions, 3));
    const dustMat = new T.PointsMaterial({
      color: "#dfcf9e",
      size: 0.018,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const dust = new T.Points(dustGeo, dustMat);
    scene.add(dust);
    let frame = 0,
      elapsed = 0,
      visible = false,
      disposed = false,
      lost = false,
      activeMode = state.current.mode,
      activeReset = reset;
    const pacer = new FramePacer(60);
    let renderedFrames = 0,
      lastTelemetry = 0;
    const pointer = new T.Vector2(),
      reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const disposeObject = (object: T.Object3D) => {
      const geometries = new Set<T.BufferGeometry>(),
        materials = new Set<T.Material>();
      object.traverse((o) => {
        if (
          o instanceof T.Mesh ||
          o instanceof T.LineSegments ||
          o instanceof T.Points
        ) {
          geometries.add(o.geometry);
          const m = o.material;
          for (const mat of Array.isArray(m) ? m : [m]) materials.add(mat);
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    };
    const render = () => {
      if (!environmentReady) return;
      renderer.render(scene, camera);
      renderedFrames++;
      if (el.dataset.state !== "ready") el.dataset.state = "ready";
      if (performance.now() - lastTelemetry > 1000 || renderedFrames === 1) {
        const values = {
          drawCalls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          geometries: renderer.info.memory.geometries,
          textures: renderer.info.memory.textures,
        };
        for (const [key, value] of Object.entries(values))
          el.dataset[key] = String(value);
        el.dataset.frames = String(renderedFrames);
        lastTelemetry = performance.now();
      }
    };
    const tick = (time: number) => {
      if (disposed || lost) return;
      frame = requestAnimationFrame(tick);
      const dt = pacer.step(time);
      if (dt === null) return;
      elapsed += dt;
      armory.root.rotation.y +=
        (-0.3 + pointer.x * 0.18 - armory.root.rotation.y) *
        (1 - Math.exp(-5 * dt));
      armory.root.rotation.x +=
        (-pointer.y * 0.05 - armory.root.rotation.x) * (1 - Math.exp(-5 * dt));
      armory.subject.position.y = 0.35 + Math.sin(elapsed * 0.8) * 0.055;
      if (activeMode === "overall" || activeMode === "crystal")
        armory.core.rotation.y += dt * 0.15;
      ground.uniforms.uTime.value = elapsed;
      dust.rotation.y = elapsed * 0.025;
      render();
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      pacer.reset();
      if (disposed || lost) return;
      if (state.current.mode !== activeMode) {
        scene.remove(armory.root);
        disposeObject(armory.root);
        activeMode = state.current.mode;
        accent.set(MODES.find((m) => m.id === activeMode)!.color);
        armory = buildArmory(activeMode, accent);
        armory.root.rotation.y = -0.3;
        scene.add(armory.root);
      }
      if (activeReset !== state.current.reset) {
        activeReset = state.current.reset;
        pointer.set(0, 0);
        armory.root.rotation.set(0, -0.3, 0);
      }
      const running =
        environmentReady &&
        visible &&
        !document.hidden &&
        !reduced.matches &&
        state.current.effects === "full" &&
        !state.current.paused;
      el.dataset.running = String(running);
      render();
      if (running) frame = requestAnimationFrame(tick);
    };
    controller.current = resume;
    const resize = () => {
      if (disposed || lost) return;
      const w = container.clientWidth,
        h = container.clientHeight;
      if (!w || !h) return;
      pacer.setRate(w < 450 ? 30 : 60);
      renderer.setPixelRatio(Math.min(devicePixelRatio, w < 450 ? 1.25 : 1.6));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 1.2 ? 9.8 : 7.8;
      camera.updateProjectionMatrix();
      resume();
    };
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(container);
    const observer = new IntersectionObserver((e) => {
      visible = e[0].isIntersecting;
      resume();
    });
    observer.observe(container);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch" || reduced.matches) return;
      const r = container.getBoundingClientRect();
      pointer.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        ((e.clientY - r.top) / r.height) * 2 - 1,
      );
    };
    const leave = () => pointer.set(0, 0);
    const contextLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      cancelAnimationFrame(frame);
      el.dataset.state = "fallback";
      el.dataset.running = "false";
    };
    // A lost optional canvas stays on its poster until remount; no automatic recovery loop.
    container.addEventListener("pointermove", move);
    container.addEventListener("pointerleave", leave);
    el.addEventListener("webglcontextlost", contextLost);
    document.addEventListener("visibilitychange", resume);
    reduced.addEventListener("change", resume);
    resize();
    // The local half-float CubeUV atlas is baked once by scripts/bake-environment.mjs.
    // No PMREM convolution or studio scene rendering runs on a visitor's main thread.
    void fetch(import.meta.env.BASE_URL + "scene/studio.pmrem.bin", {
      signal: assetController.signal,
    })
      .then(async (response) => {
        if (!response.ok || !response.body)
          throw Error("Optional studio reflection unavailable");
        const bytes = await new Response(
          response.body.pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer();
        if (disposed || lost) return;
        const header = new Uint32Array(bytes, 0, 3);
        if (
          header[0] !== 336 ||
          header[1] !== 256 ||
          header[2] !== 156 ||
          bytes.byteLength !== 12 + 336 * 256 * 8
        )
          throw Error("Unexpected reflection atlas");
        environment = new T.DataTexture(
          new Uint16Array(bytes, 12),
          header[0],
          header[1],
          T.RGBAFormat,
          T.HalfFloatType,
        );
        environment.mapping = T.CubeUVReflectionMapping;
        environment.minFilter = T.LinearFilter;
        environment.magFilter = T.LinearFilter;
        environment.generateMipmaps = false;
        environment.needsUpdate = true;
        scene.environment = environment;
        el.dataset.environment = "baked";
      })
      .catch(() => {
        /* Key, fill and rim lights retain a usable surface without the optional atlas. */
      })
      .finally(() => {
        if (!disposed && !lost) {
          environmentReady = true;
          resize();
        }
      });
    return () => {
      disposed = true;
      controller.current = null;
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      observer.disconnect();
      container.removeEventListener("pointermove", move);
      container.removeEventListener("pointerleave", leave);
      el.removeEventListener("webglcontextlost", contextLost);
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
      disposeObject(scene);
      assetController.abort();
      environment?.dispose();
      renderer.dispose();
    };
  }, []);
  return (
    <canvas
      className="arena-canvas"
      ref={canvas}
      aria-hidden="true"
      data-backend="WebGL"
    />
  );
}
