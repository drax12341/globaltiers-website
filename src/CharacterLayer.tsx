import { useEffect, useRef } from "react";
import type { Effects } from "./Scene";
import type { Emote } from "./characterMotion";
import { useCharacterPlayback } from "./characterPlayback";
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
  const { enabled, revision, systemReduced } = useCharacterPlayback();
  const api = useRef<
      import("./graphics/characters").CharacterController | null
    >(null),
    current = useRef(entries);
  current.current = entries;
  const unavailable = useRef(onUnavailable);
  unavailable.current = onUnavailable;
  useEffect(() => {
    const root = host.current;
    if (!root || effects === "off" || !enabled) return;
    let disposed = false,
      generation = 0;
    const change = () => {
      const request = ++generation;
      api.current?.dispose();
      api.current = null;
      if (!disposed) {
        void import("./graphics/characters")
          .then(({ createCharacters }) => {
            if (disposed || request !== generation) return;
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
    return () => {
      disposed = true;
      api.current?.dispose();
      api.current = null;
    };
  }, [effects, host, variant, enabled, revision, systemReduced]);
  useEffect(() => {
    api.current?.setEntries(entries);
  }, [entries]);
  return null;
}
