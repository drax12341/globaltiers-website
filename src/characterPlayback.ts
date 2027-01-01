import { useEffect, useSyncExternalStore } from "react";

export type CharacterPlayback = "system" | "play" | "pause";
const key = "gt.characterPlayback";
let fallback: CharacterPlayback = "system";
let revision = 0;
function preference(): CharacterPlayback {
  try {
    const saved = localStorage.getItem(key);
    if (saved === "play" || saved === "pause") return saved;
    return "system";
  } catch {
    return fallback;
  }
}
function snapshot() {
  return `${preference()}:${matchMedia("(prefers-reduced-motion: reduce)").matches}:${revision}`;
}
function subscribe(changed: () => void) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", changed);
  addEventListener("gt:character-playback", changed);
  addEventListener("storage", changed);
  return () => {
    media.removeEventListener("change", changed);
    removeEventListener("gt:character-playback", changed);
    removeEventListener("storage", changed);
  };
}
export function setCharacterPlayback(value: CharacterPlayback) {
  fallback = value;
  revision++;
  try {
    localStorage.setItem(key, value);
  } catch {
    // The preference still works for this visit if storage is unavailable.
  }
  document.documentElement.dataset.characterPlayback = value;
  dispatchEvent(new Event("gt:character-playback"));
}
export function useCharacterPlayback() {
  const state = useSyncExternalStore(subscribe, snapshot),
    [value, reduced, version] = state.split(":"),
    selection = value as CharacterPlayback,
    systemReduced = reduced === "true";
  useEffect(() => {
    document.documentElement.dataset.characterPlayback = selection;
  }, [selection]);
  return {
    selection,
    systemReduced,
    revision: Number(version),
    enabled: selection === "play" || (selection === "system" && !systemReduced),
  };
}
