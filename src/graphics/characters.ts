import * as T from "three";
import { SkinObject } from "skinview3d";
import { inferModelType, loadSkinToCanvas } from "skinview-utils";
import {
  blendFactor,
  characterPose,
  characterSeed,
  emoteFor,
  podiumEmote,
} from "../characterMotion";
import type { CharacterEntry } from "../CharacterLayer";
import type { Effects } from "../Scene";
import { FramePacer } from "./framePacer";
import { createPodiumStage } from "./podium";
import { applyMinecraftGrip, itemGeometry, ITEM_ARM_PITCH } from "./itemGrip";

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
  chest: T.Group;
  item: T.Group;
  thrown: T.Group;
  hand: T.Vector3;
  release: T.Vector3;
  releaseRotation: T.Quaternion;
  holdRotation: T.Quaternion;
  sceneRotation: T.Quaternion;
  spinRotation: T.Quaternion;
  wasTossing: boolean;
  prop: "pearl" | "sword" | "none";
  materials: T.MeshStandardMaterial[];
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
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  canvas.dataset.fps = String(effects === "full" && !reduced ? 60 : 30);
  const pacer = new FramePacer(effects === "full" && !reduced ? 60 : 30);
  const podium = variant === "podium" ? createPodiumStage() : null;
  const targetEuler = new T.Euler(0, 0, 0, "YXZ"),
    targetRotation = new T.Quaternion(),
    spinAxis = new T.Vector3(0, 1, 0);
  const rotate = (
    part: T.Object3D,
    x: number,
    y: number,
    z: number,
    blend: number,
  ) => {
    targetEuler.set(x, y, z);
    targetRotation.setFromEuler(targetEuler);
    part.quaternion.slerp(targetRotation, blend);
  };
  let disposed = false,
    frame = 0,
    elapsed = 0,
    visible = false,
    dirty = true,
    width = 1,
    height = 1;
  let desired: CharacterEntry[] = [],
    rects = new Map<string, DOMRect>(),
    base: DOMRect,
    podiumRect: DOMRect | undefined;
  const disposeActor = (actor: Actor) => {
    actor.slot.removeAttribute("data-character-ready");
    actor.slot.removeAttribute("data-held-item");
    actor.slot.removeAttribute("data-emote");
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
    actor.scene.removeFromParent();
  };
  const create = (entry: CharacterEntry, slot: HTMLElement): Actor => {
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(34, 1, 1, 300);
    camera.position.set(32, 17, 68);
    if (variant === "row") camera.position.set(18, 12, 60);
    camera.lookAt(0, 0, 0);
    if (!podium) scene.add(new T.AmbientLight(0xfffaf0, 1.05));
    const light = new T.DirectionalLight(0xfff6df, 1.35);
    light.position.set(-25, 40, 60);
    if (!podium) scene.add(light);
    const rim = new T.DirectionalLight(0xd0e7ff, 0.35);
    rim.position.set(25, 15, -30);
    if (!podium) scene.add(rim);
    const skin = new SkinObject(),
      rig = new T.Group();
    skin.position.y = 8;
    const chest = new T.Group();
    chest.position.y = -12;
    for (const part of [skin.head, skin.body, skin.rightArm, skin.leftArm]) {
      part.position.y += 12;
      chest.add(part);
    }
    skin.add(chest);
    rig.add(skin);
    scene.add(rig);
    skin.visible = false;
    const resources = new Set<{ dispose: () => void }>(),
      item = new T.Group();
    skin.rightArm.add(item);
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
    const prop =
      entry.item === "mace" || entry.item === "none"
        ? "none"
        : entry.item === "sword"
          ? "sword"
          : "pearl";
    let held: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial> | null = null;
    if (prop !== "none") {
      applyMinecraftGrip(item, prop);
      held = new T.Mesh(
        new T.BufferGeometry(),
        new T.MeshBasicMaterial({
          transparent: true,
          alphaTest: 0.5,
          side: T.DoubleSide,
          vertexColors: true,
        }),
      );
      resources.add(held.geometry);
      item.add(held);
    }
    if (variant === "tester") {
      const base = block(25, 2, 19, "#6f6b65", 0, -17, 0, scene);
      const map = new T.TextureLoader().load(
        `${import.meta.env.BASE_URL}textures/minecraft/polished_deepslate.png`,
      );
      map.magFilter = T.NearestFilter;
      map.minFilter = T.NearestFilter;
      map.colorSpace = T.SRGBColorSpace;
      resources.add(map);
      (base.material as T.MeshStandardMaterial).map = map;
      block(25, 0.2, 19, "#76613e", 0, -18, 0, scene);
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
    shadow.position.y = -15.98;
    scene.add(shadow);
    if (podium) {
      scene.position.copy(podium.position(entry.rank));
      podium.scene.add(scene);
    }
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
    const materialSet = new Set<T.MeshStandardMaterial>();
    skin.traverse((object) => {
      const material = (object as T.Mesh).material;
      for (const m of Array.isArray(material)
        ? material
        : material
          ? [material]
          : [])
        if (m instanceof T.MeshStandardMaterial) materialSet.add(m);
    });
    const actor: Actor = {
      entry,
      slot,
      scene,
      camera,
      skin,
      rig,
      chest,
      item,
      thrown,
      hand: new T.Vector3(),
      release: new T.Vector3(),
      releaseRotation: new T.Quaternion(),
      holdRotation: new T.Quaternion(),
      sceneRotation: new T.Quaternion(),
      spinRotation: new T.Quaternion(),
      wasTossing: false,
      prop,
      materials: [...materialSet],
      particles,
      resources,
      hitAt: -100,
      ready: false,
      phase: (characterSeed(entry.uuid) % 5) * 0.17,
    };
    if (held && prop !== "none") {
      const mesh = held;
      const map = new T.TextureLoader().load(
        `${import.meta.env.BASE_URL}textures/minecraft/${prop === "sword" ? "diamond_sword" : "ender_pearl"}.png`,
        (texture) => {
          if (disposed || actors.get(entry.id) !== actor) return;
          const image = texture.image as HTMLImageElement,
            surface = document.createElement("canvas");
          surface.width = image.width;
          surface.height = image.height;
          const ctx = surface.getContext("2d");
          if (!ctx) return;
          ctx.drawImage(image, 0, 0);
          const geometry = itemGeometry(
            ctx.getImageData(0, 0, surface.width, surface.height).data,
            surface.width,
            surface.height,
          );
          resources.add(geometry);
          mesh.geometry = geometry;
          thrown.traverse((object) => {
            if (object instanceof T.Mesh) object.geometry = geometry;
          });
          wake();
        },
      );
      map.magFilter = T.NearestFilter;
      map.minFilter = T.NearestFilter;
      map.colorSpace = T.SRGBColorSpace;
      resources.add(map);
      mesh.material.map = map;
    }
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
        if (prop !== "none")
          applyMinecraftGrip(item, prop, skin.modelType === "slim");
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
    if (podium) {
      podiumRect = root
        .querySelector<HTMLElement>(".podium-characters")
        ?.getBoundingClientRect();
      if (podiumRect)
        podium.resize(podiumRect.width / Math.max(100, podiumRect.height - 66));
    }
    dirty = false;
  };
  const draw = (now: number) => {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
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
    // Keep FramePacer's initial zero: the first RAF timestamp can precede
    // performance.now() from wake(), so a wall-clock fallback can be negative.
    const delta = Math.max(0, Math.min(paced, 0.05));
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
        energy = reduced ? 0.55 : effects === "full" ? 1 : 0.65,
        selected = a.entry.cycle
          ? podiumEmote(a.entry.rank || 1, t)
          : a.entry.emote || emoteFor(a.entry.uuid),
        p = characterPose(
          t,
          selected === "item" && a.prop === "none" ? "wave" : selected,
          energy,
        ),
        blend = blendFactor(delta),
        hit = Math.max(0, 1 - (elapsed - a.hitAt) / 0.26);
      a.rig.position.x += (p.x - a.rig.position.x) * blend;
      const grounded = Math.min(
        12 * (1 - Math.cos(p.legs[0])),
        12 * (1 - Math.cos(p.legs[1])),
      );
      a.rig.position.y += (p.y - grounded - a.rig.position.y) * blend;
      rotate(a.rig, 0, p.turn + 0.06, p.lean - hit * 0.085, blend);
      rotate(a.chest, ...p.chest, blend);
      rotate(a.skin.head, p.headPitch, p.head, 0, blend);
      const heldPitch =
        a.prop !== "none" && selected !== "item"
          ? p.arms[0] * 0.5 + ITEM_ARM_PITCH
          : p.arms[0];
      rotate(a.skin.rightArm, heldPitch, p.armYaw[0], p.arms[2], blend);
      rotate(a.skin.leftArm, p.arms[1], p.armYaw[1], p.arms[3], blend);
      rotate(a.skin.rightLeg, p.legs[0], 0, p.legRoll[0], blend);
      rotate(a.skin.leftLeg, p.legs[1], 0, p.legRoll[1], blend);
      a.item.visible =
        a.prop !== "none" && (variant !== "row" || selected === "item");
      const tossing = p.item > 0 && a.prop === "pearl";
      a.thrown.visible = tossing;
      if (tossing) {
        a.rig.updateMatrixWorld(true);
        a.item.getWorldPosition(a.hand);
        a.scene.worldToLocal(a.hand);
        a.item.getWorldQuaternion(a.holdRotation);
        a.scene.getWorldQuaternion(a.sceneRotation).invert();
        a.holdRotation.premultiply(a.sceneRotation);
        if (!a.wasTossing) {
          a.release.copy(a.hand);
          a.releaseRotation.copy(a.holdRotation);
        }
        a.thrown.position.lerpVectors(a.release, a.hand, p.item * p.item);
        a.thrown.position.y += 4 * p.item * (1 - p.item) * 13 * energy;
        a.thrown.quaternion
          .copy(a.releaseRotation)
          .slerp(a.holdRotation, p.item * p.item);
        a.spinRotation.setFromAxisAngle(spinAxis, p.item * Math.PI * 2);
        a.thrown.quaternion.multiply(a.spinRotation);
        a.item.visible = false;
      }
      a.wasTossing = tossing;
      a.slot.dataset.emote = selected;
      a.slot.dataset.heldItem = a.prop;
      a.materials.forEach((m) => {
        m.color.setRGB(1, 1 - hit * 0.72, 1 - hit * 0.72);
        m.emissive.setRGB(hit * 0.15, 0, 0);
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
      if (!podium) {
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
      }
      a.slot.dataset.characterReady = "true";
      count++;
    }
    if (podium && count) {
      const area = podiumRect!;
      const stageHeight = Math.max(100, area.height - 66);
      renderer.setViewport(
        area.left - base.left,
        height - (area.top - base.top) - stageHeight,
        area.width,
        stageHeight,
      );
      renderer.setScissor(
        area.left - base.left,
        height - (area.top - base.top) - stageHeight,
        area.width,
        stageHeight,
      );
      renderer.render(podium.scene, podium.camera);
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
    if (a && effects !== "off") {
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
    podium?.dispose();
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
          if (
            (previous.entry.active === false && entry.active !== false) ||
            previous.entry.emote !== entry.emote
          )
            previous.phase = -elapsed;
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
