import { useEffect, useRef } from "react";
import type { Effects } from "./Scene";
import type { Emote } from "./characterMotion";
export type CharacterEntry = {
  id: string;
  uuid: string;
  rank?: number;
  emote?: Emote;
  active?: boolean;
  item?: string;
  cycle?: boolean;
};
export function CharacterLayer({
  entries,
  effects,
  variant = "podium",
  host,
  onUnavailable,
}: {
  entries: CharacterEntry[];
  effects: Effects;
  variant?: "podium" | "row" | "tester";
  host: React.RefObject<HTMLElement | null>;
  onUnavailable?: () => void;
}) {
  const api = useRef<
      import("./graphics/characters").CharacterController | null
    >(null),
    current = useRef(entries);
  current.current = entries;
  const unavailable = useRef(onUnavailable);
  unavailable.current = onUnavailable;
  useEffect(() => {
    const root = host.current;
    if (!root || effects === "off") return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false,
      generation = 0;
    const change = () => {
      const request = ++generation;
      api.current?.dispose();
      api.current = null;
      if (!preference.matches && !disposed) {
        void import("./graphics/characters")
          .then(({ createCharacters }) => {
            if (disposed || preference.matches || request !== generation)
              return;
            try {
              api.current = createCharacters(root, variant, effects, () =>
                unavailable.current?.(),
              );
              api.current.setEntries(current.current);
            } catch {
              root.dataset.characters = "fallback";
              unavailable.current?.();
            }
          })
          .catch(() => {
            if (!disposed && request === generation) {
              root.dataset.characters = "fallback";
              unavailable.current?.();
            }
          });
      }
    };
    change();
    preference.addEventListener("change", change);
    return () => {
      disposed = true;
      preference.removeEventListener("change", change);
      api.current?.dispose();
      api.current = null;
    };
  }, [effects, host, variant]);
  useEffect(() => {
    api.current?.setEntries(entries);
  }, [entries]);
  return null;
}
