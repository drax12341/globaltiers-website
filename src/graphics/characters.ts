import * as T from "three";
import { SkinObject } from "skinview3d";
import { inferModelType, loadSkinToCanvas } from "skinview-utils";
import {
  blendFactor,
  characterPose,
  characterSeed,
  emoteFor,
} from "../characterMotion";
import type { CharacterEntry } from "../CharacterLayer";
import type { Effects } from "../Scene";
import { FramePacer } from "./framePacer";

export type CharacterController = {
  setEntries: (entries: CharacterEntry[]) => void;
  dispose: () => void;
};
type Actor = {
  entry: CharacterEntry;
  slot: HTMLElement;
  scene: T.Scene;
  camera: T.PerspectiveCamera;
  skin: SkinObject;
  rig: T.Group;
  item: T.Group;
  thrown: T.Group;
  hand: T.Vector3;
  particles: T.Mesh[];
  hitAt: number;
  ready: boolean;
  resources: Set<{ dispose: () => void }>;
  phase: number;
};
// Small, bounded decoded-image cache. GPU resources belong exclusively to each renderer.
const images = new Map<string, Promise<HTMLImageElement>>();
function skinImage(uuid: string) {
  let promise = images.get(uuid);
  if (promise) return promise;
  promise = (async () => {
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 12000);
    let url: string | undefined;
    try {
      const r = await fetch(`https://mc-heads.net/skin/${uuid}`, {
        signal: controller.signal,
      });
      if (!r.ok) throw Error("Skin unavailable");
      const blob = await r.blob();
      if (blob.size > 1024 * 1024) throw Error("Skin too large");
      url = URL.createObjectURL(blob);
      const image = new Image();
      image.src = url;
      await image.decode();
      if (image.width > 1024 || image.height > 1024)
        throw Error("Skin dimensions invalid");
      return image;
    } finally {
      clearTimeout(timeout);
      if (url) URL.revokeObjectURL(url);
    }
  })();
  images.set(uuid, promise);
  promise.catch(() => images.delete(uuid));
  while (images.size > 32) images.delete(images.keys().next().value!);
  return promise;
}
export function createCharacters(
  root: HTMLElement,
  variant: "podium" | "row" | "tester",
  effects: Effects,
  onUnavailable: () => void = () => {},
): CharacterController {
  const canvas = document.createElement("canvas");
  canvas.className = "character-canvas";
  canvas.setAttribute("aria-hidden", "true");
  root.append(canvas);
  let renderer: T.WebGLRenderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch (error) {
    canvas.remove();
    throw error;
  }
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, variant === "tester" ? 1 : 1.5),
  );
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.info.autoReset = false;
  const actors = new Map<string, Actor>();
  const pacer = new FramePacer(effects === "full" ? 60 : 30);
  let disposed = false,
    frame = 0,
    last = 0,
    elapsed = 0,
    visible = false,
    dirty = true,
    width = 1,
    height = 1;
  let desired: CharacterEntry[] = [],
    rects = new Map<string, DOMRect>(),
    base: DOMRect;
  const disposeActor = (actor: Actor) => {
    actor.slot.removeAttribute("data-character-ready");
    actor.scene.traverse((o) => {
      const mesh = o as T.Mesh;
      if (mesh.geometry) actor.resources.add(mesh.geometry);
      if (mesh.material) {
        const m = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        m.forEach((v) => actor.resources.add(v));
      }
    });
    actor.resources.forEach((r) => r.dispose());
    actor.scene.clear();
  };
  const create = (entry: CharacterEntry, slot: HTMLElement): Actor => {
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(34, 1, 1, 300);
    camera.position.set(32, 17, 68);
    if (variant === "row") camera.position.set(18, 12, 60);
    camera.lookAt(0, 0, 0);
    scene.add(new T.AmbientLight(0xfff0d7, 1.9));
    const light = new T.DirectionalLight(0xfff6dd, 2.1);
    light.position.set(-25, 40, 60);
    scene.add(light);
    const rim = new T.DirectionalLight(0xd0e7ff, 0.8);
    rim.position.set(25, 15, -30);
    scene.add(rim);
    const skin = new SkinObject(),
      rig = new T.Group();
    skin.position.y = 8;
    rig.add(skin);
    scene.add(rig);
    skin.visible = false;
    const resources = new Set<{ dispose: () => void }>(),
      item = new T.Group();
    skin.rightArm.add(item);
    item.position.set(-0.5, -8, 3);
    item.rotation.set(0.2, 0, -0.35);
    const block = (
      w: number,
      h: number,
      d: number,
      color: string,
      x = 0,
      y = 0,
      z = 0,
      parent: T.Object3D = item,
    ) => {
      const mesh = new T.Mesh(
        new T.BoxGeometry(w, h, d),
        new T.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.25 }),
      );
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };
    // Original practice props; no borrowed game textures/models.
    const prop =
      entry.item || ["sword", "axe", "crystal"][characterSeed(entry.uuid) % 3];
    if (prop === "smp" || prop === "crystal") {
      const gem = new T.Mesh(
        new T.OctahedronGeometry(prop === "crystal" ? 3.5 : 2.6),
        new T.MeshStandardMaterial({
          color: prop === "crystal" ? "#d59ddc" : "#6ed3be",
          roughness: 0.2,
          metalness: 0.45,
        }),
      );
      gem.position.y = -1;
      item.add(gem);
    } else if (prop === "netpot" || prop === "diapot" || prop === "uhc") {
      block(
        3.2,
        4,
        3.2,
        prop === "uhc" ? "#e1ad45" : prop === "diapot" ? "#7bd4e4" : "#c5759e",
        0,
        -1,
      );
      block(1.4, 2, 1.4, "#c9e6d9", 0, 2);
      block(2, 0.8, 2, "#9d7347", 0, 3.3);
    } else {
      block(1.3, 7, 1.3, "#82613e", 0, -1);
      if (prop === "mace") {
        block(4.5, 4, 4.5, "#858f9e", 0, 4);
        block(5, 1, 5, "#b9bdc6", 0, 6);
      } else if (prop === "axe") {
        block(1.6, 5, 1.5, "#876647", 0, 4);
        block(4, 4, 1, "#8ed1c8", -1.6, 5);
        block(2, 5, 1, "#c5f3d9", -3.5, 5);
      } else {
        block(5, 0.9, 1.5, "#e9bf65", 0, 2);
        block(2, 8, 0.9, "#a2e3d2", 0, 6);
        block(1, 2, 0.9, "#e5fff2", 0, 11);
      }
    }
    if (variant !== "row") {
      const color =
        entry.rank === 1
          ? "#a67a30"
          : entry.rank === 2
            ? "#878787"
            : entry.rank === 3
              ? "#996241"
              : "#786044";
      block(26, 3, 20, color, 0, -18, 0, scene);
      block(27, 0.5, 21, "#ebd4a0", 0, -16.3, 0, scene);
      block(26, 5, 20, "#28231e", 0, -22, 0, scene);
    }
    const thrown = item.clone(true);
    scene.add(thrown);
    thrown.visible = false;
    const shadow = new T.Mesh(
      new T.PlaneGeometry(24, 18),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader:
          "varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
        fragmentShader:
          "varying vec2 vUv; void main(){float d=length((vUv-.5)*vec2(1.,1.4));float a=(1.-smoothstep(.06,.5,d))*.32;gl_FragColor=vec4(0.,0.,0.,a);}",
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -16.01;
    scene.add(shadow);
    const particles = Array.from({ length: 12 }, (_, i) => {
      const mesh = new T.Mesh(
        new T.BoxGeometry(0.8, 0.8, 0.8),
        new T.MeshBasicMaterial({
          color: i % 3 === 0 ? "#fff0bb" : "#c9995d",
          transparent: true,
        }),
      );
      mesh.visible = false;
      scene.add(mesh);
      return mesh;
    });
    const actor = {
      entry,
      slot,
      scene,
      camera,
      skin,
      rig,
      item,
      thrown,
      hand: new T.Vector3(),
      particles,
      resources,
      hitAt: -100,
      ready: false,
      phase: characterSeed(entry.uuid) % 50,
    };
    void skinImage(entry.uuid)
      .then((image) => {
        if (disposed || actors.get(entry.id) !== actor) return;
        const surface = document.createElement("canvas");
        loadSkinToCanvas(surface, image);
        const texture = new T.CanvasTexture(surface);
        texture.magFilter = T.NearestFilter;
        texture.minFilter = T.NearestFilter;
        texture.colorSpace = T.SRGBColorSpace;
        resources.add(texture);
        skin.map = texture;
        skin.modelType = inferModelType(surface);
        skin.visible = true;
        actor.ready = true;
        wake();
      })
      .catch(() => {
        if (!disposed) slot.dataset.characterReady = "failed";
      });
    return actor;
  };
  const measure = () => {
    base = root.getBoundingClientRect();
    const nextWidth = Math.max(1, Math.round(base.width)),
      nextHeight = Math.max(1, Math.round(base.height));
    if (width !== nextWidth || height !== nextHeight) {
      width = nextWidth;
      height = nextHeight;
      renderer.setSize(width, height, false);
    }
    rects = new Map(
      [...actors].map(([key, a]) => [key, a.slot.getBoundingClientRect()]),
    );
    dirty = false;
  };
  const draw = (now: number) => {
    frame = 0;
    if (
      disposed ||
      !visible ||
      document.hidden ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const covered =
      !root.closest("dialog[open]") && !!document.querySelector("dialog[open]");
    if (covered) {
      canvas.dataset.running = "false";
      return;
    }
    if (dirty) measure();
    const paced = pacer.step(now);
    if (paced === null) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const delta = Math.min(paced || (now - last) / 1000 || 0.016, 0.05);
    last = now;
    elapsed += delta;
    renderer.setScissorTest(false);
    renderer.info.reset();
    renderer.clear();
    renderer.setScissorTest(true);
    let count = 0;
    for (const a of actors.values()) {
      const rect = rects.get(a.entry.id);
      if (
        !rect ||
        rect.bottom < 0 ||
        rect.top > innerHeight ||
        a.entry.active === false ||
        !a.ready
      )
        continue;
      const t = elapsed + a.phase,
        energy = effects === "full" ? 1 : 0.22,
        p = characterPose(
          t,
          a.entry.cycle
            ? emoteFor(
                a.entry.uuid,
                Math.floor(elapsed / 12) + (a.entry.rank || 0),
              )
            : a.entry.emote || emoteFor(a.entry.uuid, Math.floor(elapsed / 12)),
          energy,
        ),
        blend = blendFactor(delta),
        hit = Math.max(0, 1 - (elapsed - a.hitAt) / 0.42);
      a.rig.position.x += (p.x - a.rig.position.x) * blend;
      a.rig.position.y += (p.y - a.rig.position.y) * blend;
      a.rig.rotation.set(0, p.turn + 0.12, p.lean - hit * 0.12);
      a.skin.head.rotation.y += (p.head - a.skin.head.rotation.y) * blend;
      const parts = [
          a.skin.rightArm,
          a.skin.leftArm,
          a.skin.rightLeg,
          a.skin.leftLeg,
        ],
        targets = [p.arms[0], p.arms[1], p.legs[0], p.legs[1]];
      parts.forEach((part, i) => {
        part.rotation.x += (targets[i] - part.rotation.x) * blend;
      });
      a.skin.rightArm.rotation.z +=
        (p.arms[2] - a.skin.rightArm.rotation.z) * blend;
      a.skin.leftArm.rotation.z +=
        (p.arms[3] - a.skin.leftArm.rotation.z) * blend;
      a.item.position.y = -8 + p.item * 10;
      a.item.rotation.z = -0.35 + p.item * Math.PI * 2;
      a.item.visible = variant !== "row" || a.entry.emote === "item";
      const tossing = p.item > 0.03 && effects === "full";
      a.thrown.visible = tossing;
      if (tossing) {
        a.rig.updateMatrixWorld(true);
        a.hand.set(-0.5, -8, 3);
        a.skin.rightArm.localToWorld(a.hand);
        a.thrown.position.copy(a.hand);
        a.thrown.position.y += p.item * 20;
        a.thrown.position.x += Math.sin(t * 0.8) * p.item * 5;
        a.thrown.rotation.set(
          p.item * 2,
          p.item * Math.PI * 2,
          0.3 + p.item * 3,
        );
        a.item.visible = false;
      }
      a.skin.traverse((o) => {
        const mesh = o as T.Mesh;
        const materials = mesh.material
          ? Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material]
          : [];
        materials.forEach((m) => {
          if (m instanceof T.MeshStandardMaterial) {
            m.emissive.setRGB(hit * 0.75, hit * 0.045, hit * 0.025);
          }
        });
      });
      a.particles.forEach((mesh, i) => {
        mesh.visible = hit > 0;
        const age = 1 - hit,
          angle = i * 2.399;
        mesh.position.set(
          Math.cos(angle) * age * 18,
          3 + Math.sin(angle) * age * 15 - age * age * 10,
          8 + age * (i % 3) * 3,
        );
        (mesh.material as T.MeshBasicMaterial).opacity = hit;
        mesh.rotation.set(age * 4, age * 3, 0);
      });
      a.camera.aspect = rect.width / rect.height;
      a.camera.updateProjectionMatrix();
      renderer.setViewport(
        rect.left - base.left,
        height - (rect.bottom - base.top),
        rect.width,
        rect.height,
      );
      renderer.setScissor(
        rect.left - base.left,
        height - (rect.bottom - base.top),
        rect.width,
        rect.height,
      );
      renderer.render(a.scene, a.camera);
      a.slot.dataset.characterReady = "true";
      count++;
    }
    canvas.dataset.running = String(count > 0);
    canvas.dataset.views = String(count);
    canvas.dataset.frames = String(Number(canvas.dataset.frames || 0) + 1);
    canvas.dataset.drawCalls = String(renderer.info.render.calls);
    canvas.dataset.textures = String(renderer.info.memory.textures);
    canvas.dataset.active = [...actors.values()]
      .filter((a) => a.entry.active !== false && a.ready)
      .map((a) => a.entry.id)
      .join(",");
    root.dataset.characters = "ready";
    if (count) frame = requestAnimationFrame(draw);
  };
  function wake() {
    if (disposed) return;
    dirty = true;
    if (!frame && visible && !document.hidden) {
      pacer.reset();
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  const observe = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
    else {
      cancelAnimationFrame(frame);
      frame = 0;
      canvas.dataset.running = "false";
    }
  });
  observe.observe(root);
  const resize = new ResizeObserver(wake);
  resize.observe(root);
  const mutation = new MutationObserver(wake);
  mutation.observe(document.body, {
    attributes: true,
    attributeFilter: ["open"],
    subtree: true,
  });
  const hit = (event: Event) => {
    const slot = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-hit-character]",
    );
    const a = slot && actors.get(slot.dataset.hitCharacter!);
    if (a && effects === "full") {
      a.hitAt = elapsed;
      canvas.dataset.impacts = String(Number(canvas.dataset.impacts || 0) + 1);
      wake();
    }
  };
  const lost = (event: Event) => {
    event.preventDefault();
    dispose();
    root.dataset.characters = "fallback";
    onUnavailable();
  };
  root.addEventListener("click", hit);
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", wake);
  addEventListener("scroll", wake, true);
  addEventListener("resize", wake);
  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    observe.disconnect();
    resize.disconnect();
    mutation.disconnect();
    root.removeEventListener("click", hit);
    canvas.removeEventListener("webglcontextlost", lost);
    document.removeEventListener("visibilitychange", wake);
    removeEventListener("scroll", wake, true);
    removeEventListener("resize", wake);
    actors.forEach(disposeActor);
    actors.clear();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  return {
    setEntries(entries) {
      desired = entries.slice(0, 24);
      const keys = new Set(desired.map((e) => e.id));
      for (const [key, a] of actors)
        if (!keys.has(key)) {
          disposeActor(a);
          actors.delete(key);
        }
      for (const entry of desired) {
        const slot = [
          ...root.querySelectorAll<HTMLElement>("[data-character-slot]"),
        ].find((el) => el.dataset.characterSlot === entry.id);
        if (!slot) continue;
        const previous = actors.get(entry.id);
        if (
          previous &&
          previous.entry.uuid === entry.uuid &&
          previous.entry.item === entry.item
        ) {
          previous.entry = entry;
          previous.slot = slot;
        } else {
          if (previous) disposeActor(previous);
          if (variant !== "row" || entry.active !== false)
            actors.set(entry.id, create(entry, slot));
          else actors.delete(entry.id);
        }
      }
      if (variant === "row")
        for (const [key, a] of actors) {
          if (actors.size <= 8) break;
          if (a.entry.active === false) {
            disposeActor(a);
            actors.delete(key);
          }
        }
      wake();
    },
    dispose,
  };
}
