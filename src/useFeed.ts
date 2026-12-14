import { useCallback, useEffect, useRef, useState } from "react";
import { validateFeed, type Feed } from "./model";
export const API_URL =
  "https://globaltiers-discord-bot.draxion0.chatgpt.site/public/rankings";
export function useFeed() {
  const [data, setData] = useState<Feed | null>(null),
    [error, setError] = useState(false),
    [loading, setLoading] = useState(true),
    [refreshedAt, setRefreshedAt] = useState(0);
  const active = useRef(false),
    controller = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    if (active.current) return;
    active.current = true;
    const c = new AbortController();
    controller.current = c;
    let timedOut = false;
    const timeout = setTimeout(() => {
      timedOut = true;
      c.abort();
    }, 12000);
    try {
      const response = await fetch(API_URL, {
        signal: c.signal,
        cache: "no-store",
      });
      if (!response.ok) throw Error("Feed unavailable");
      const next: unknown = await response.json();
      if (!validateFeed(next)) throw Error("Unexpected feed");
      if (!c.signal.aborted) {
        setData(next);
        setError(false);
        setRefreshedAt(Date.now());
      }
    } catch {
      if (controller.current === c && (!c.signal.aborted || timedOut))
        setError(true);
    } finally {
      clearTimeout(timeout);
      if (controller.current === c) {
        active.current = false;
        setLoading(false);
      }
    }
  }, []);
  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      if (!document.hidden) void refresh();
    }, 3000);
    const visible = () => {
      if (!document.hidden) void refresh();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      controller.current?.abort();
      controller.current = null;
      active.current = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);
  return { data, error, loading, refreshedAt, refresh };
}
