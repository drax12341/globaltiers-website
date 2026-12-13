import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Footprints,
  PersonStanding,
  RotateCcw,
} from "lucide-react";
import type { SkinViewer } from "skinview3d";
import type { Player } from "./model";
import type { Effects } from "./Scene";
import { Mark } from "./ModeIcon";

type Pose = "idle" | "walk" | "spin";
type SkinCommands = {
  pose: (next: Pose) => void;
  rotate: (direction: number) => void;
  reset: () => void;
};

export function SkinPreview({
  player,
  effects,
}: {
  player: Player;
  effects: Effects;
}) {
  const stage = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const commands = useRef<SkinCommands | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const [pose, setPose] = useState<Pose>("idle");
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setPose("idle");
    setStatus("loading");
    setAvatarFailed(false);
    const container = stage.current,
      surface = canvas.current;
    if (effects === "off" || !container || !surface) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    let active = true,
      visible = false,
      selected: Pose = "idle";
    let viewer: SkinViewer | null = null;

    // SkinViewer owns its animation loop. Idle and calm scenes render only on demand.
    const renderStill = () => {
      if (
        active &&
        viewer &&
        visible &&
        !document.hidden &&
        !viewer.renderer.getContext().isContextLost()
      )
        viewer.render();
    };
    const syncPlayback = () => {
      if (!active || !viewer) return;
      viewer.renderPaused =
        !visible ||
        document.hidden ||
        preference.matches ||
        effects !== "full" ||
        selected === "idle";
      surface.dataset.running = String(!viewer.renderPaused);
      renderStill();
    };
    const lostContext = (event: Event) => {
      event.preventDefault();
      if (!active) return;
      if (viewer) viewer.renderPaused = true;
      surface.dataset.running = "false";
      commands.current = null;
      releaseViewer(viewer);
      viewer = null;
      setStatus("failed");
    };
    const stopMotion = () => {
      setReduced(preference.matches);
      if (preference.matches && viewer) {
        selected = "idle";
        viewer.animation = null;
        viewer.autoRotate = false;
        setPose("idle");
      }
      syncPlayback();
    };
    setReduced(preference.matches);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });
    intersection.observe(container);
    document.addEventListener("visibilitychange", syncPlayback);
    preference.addEventListener("change", stopMotion);
    surface.addEventListener("webglcontextlost", lostContext);
    const resize = new ResizeObserver(() => {
      if (!viewer || !active) return;
      const width = Math.min(300, container.clientWidth);
      if (width > 0) {
        viewer.setSize(width, 330);
        renderStill();
      }
    });
    resize.observe(container);

    // Decode before handing the texture to SkinViewer: its remote loader cannot be cancelled.
    void import("skinview3d")
      .then(async (skin) => {
        if (!active) return;
        const response = await fetch(
          `https://mc-heads.net/skin/${player.uuid}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw Error("Skin unavailable");
        const textureUrl = URL.createObjectURL(await response.blob());
        try {
          const texture = new Image();
          texture.src = textureUrl;
          await texture.decode();
          if (!active) return;
          viewer = new skin.SkinViewer({
            canvas: surface,
            width: Math.min(300, container.clientWidth) || 260,
            height: 330,
            pixelRatio: Math.min(devicePixelRatio, 1.5),
            enableControls: true,
            renderPaused: true,
          });
          // The installed FXAA shader's legacy bias exceeds ANGLE's supported range.
          viewer.fxaaPass.material.fragmentShader =
            viewer.fxaaPass.material.fragmentShader.replaceAll(
              "-100.0",
              "-2.0",
            );
          viewer.fxaaPass.material.needsUpdate = true;
          viewer.zoom = 0.85;
          viewer.fov = 38;
          viewer.autoRotate = false;
          viewer.autoRotateSpeed = 0.3;
          viewer.controls.enableZoom = false;
          viewer.controls.enableDamping = false;
          viewer.loadSkin(texture);
          viewer.controls.addEventListener("change", renderStill);
          commands.current = {
            pose(next) {
              if (!active || !viewer) return;
              selected =
                effects === "full" && !preference.matches ? next : "idle";
              viewer.animation =
                selected === "walk" ? new skin.WalkingAnimation() : null;
              viewer.autoRotate = selected === "spin";
              setPose(selected);
              syncPlayback();
            },
            rotate(direction) {
              if (!active || !viewer) return;
              commands.current?.pose("idle");
              viewer.playerObject.rotation.y += (direction * Math.PI) / 8;
              renderStill();
            },
            reset() {
              if (!active || !viewer) return;
              commands.current?.pose("idle");
              viewer.playerObject.rotation.set(0, 0, 0);
              viewer.resetCameraPose();
              viewer.controls.update();
              renderStill();
            },
          };
          setStatus("ready");
          surface.dataset.ready = "true";
          syncPlayback();
        } finally {
          URL.revokeObjectURL(textureUrl);
        }
      })
      .catch(() => {
        if (!active) return;
        commands.current = null;
        releaseViewer(viewer);
        viewer = null;
        setStatus("failed");
      });

    return () => {
      active = false;
      controller.abort();
      commands.current = null;
      intersection.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      preference.removeEventListener("change", stopMotion);
      surface.removeEventListener("webglcontextlost", lostContext);
      viewer?.controls.removeEventListener("change", renderStill);
      releaseViewer(viewer);
    };
  }, [player.uuid, effects]);

  const disabled = status !== "ready" || effects === "off";
  const animationDisabled = disabled || reduced || effects !== "full";
  const poster = effects === "off" || status === "failed";
  return (
    <div ref={stage} className="skin-stage">
      <div className="skin-orbit" aria-hidden="true" />
      <div className="skin-rune" aria-hidden="true">
        <Mark />
      </div>
      {poster ? (
        <div className="skin-fallback">
          {!avatarFailed ? (
            <img
              src={`https://mc-heads.net/avatar/${player.uuid}/200`}
              width={100}
              height={100}
              alt={`${player.name} Minecraft avatar`}
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <span>{player.name}</span>
          )}
          <p>
            {effects === "off"
              ? "3D preview disabled in Performance mode"
              : "Skin preview unavailable"}
          </p>
        </div>
      ) : null}
      {effects !== "off" && (
        <>
          <canvas
            ref={canvas}
            hidden={status === "failed"}
            aria-label={`Interactive Minecraft skin for ${player.name}`}
            aria-describedby="skin-instructions"
            tabIndex={0}
            data-running="false"
            data-ready="false"
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                commands.current?.rotate(event.key === "ArrowLeft" ? -1 : 1);
              }
              if (event.key === "Home") {
                event.preventDefault();
                commands.current?.reset();
              }
            }}
          />
          {status === "loading" && <p role="status">Loading Minecraft skin…</p>}
        </>
      )}
      <div className="skin-controls" role="group" aria-label="Skin animation">
        <button
          disabled={disabled}
          aria-pressed={pose === "idle"}
          onClick={() => commands.current?.pose("idle")}
        >
          <PersonStanding size={16} />
          Idle
        </button>
        <button
          disabled={animationDisabled}
          aria-pressed={pose === "walk"}
          onClick={() => commands.current?.pose("walk")}
        >
          <Footprints size={16} />
          Walk
        </button>
        <button
          disabled={animationDisabled}
          aria-pressed={pose === "spin"}
          onClick={() => commands.current?.pose("spin")}
        >
          <RotateCcw size={15} />
          Spin
        </button>
      </div>
      <div
        className="skin-rotation skin-controls"
        role="group"
        aria-label="Rotate skin"
      >
        <button
          disabled={disabled}
          aria-label="Rotate skin left"
          onClick={() => commands.current?.rotate(-1)}
        >
          <ArrowLeft size={15} />
        </button>
        <button disabled={disabled} onClick={() => commands.current?.reset()}>
          Reset view
        </button>
        <button
          disabled={disabled}
          aria-label="Rotate skin right"
          onClick={() => commands.current?.rotate(1)}
        >
          <ArrowRight size={15} />
        </button>
      </div>
      <small id="skin-instructions">
        Drag or use arrow keys to rotate. Home resets the view.
      </small>
    </div>
  );
}

function releaseViewer(viewer: SkinViewer | null) {
  if (!viewer || viewer.disposed) return;
  viewer.dispose();
  viewer.composer.dispose();
  viewer.fxaaPass.material.dispose();
  viewer.scene.traverse((object) => {
    const mesh = object as typeof object & {
      geometry?: { dispose: () => void };
      material?: { dispose: () => void } | { dispose: () => void }[];
    };
    mesh.geometry?.dispose();
    if (Array.isArray(mesh.material))
      mesh.material.forEach((material) => material.dispose());
    else mesh.material?.dispose();
  });
}
