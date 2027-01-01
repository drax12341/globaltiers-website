import { useSyncExternalStore } from "react";
let revision = 0;
const snapshot = () =>
  `${matchMedia("(prefers-reduced-motion: reduce)").matches}:${revision}`;
function subscribe(changed: () => void) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", changed);
  addEventListener("gt:character-playback", changed);
  return () => {
    media.removeEventListener("change", changed);
    removeEventListener("gt:character-playback", changed);
  };
}
export function restartCharacterPlayback() {
  revision++;
  dispatchEvent(new Event("gt:character-playback"));
}
export function useCharacterPlayback() {
  const [reduced, version] = useSyncExternalStore(subscribe, snapshot).split(
    ":",
  );
  // Performance is the single pause control. Device preferences soften the
  // automatic character clips rather than silently preventing them from loading.
  return {
    enabled: true,
    systemReduced: reduced === "true",
    revision: Number(version),
  };
}
