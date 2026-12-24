import { useCallback, useSyncExternalStore } from "react";

export interface Route {
  gameId?: string;
  levelId?: string;
}
const read = () => window.location.hash;
const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

export function parseRoute(hash: string): Route {
  const [gameId, levelId] = hash.replace(/^#\/?/, "").split("/");
  return { gameId: gameId || undefined, levelId: levelId || undefined };
}

export function useRoute(): [Route, (gameId?: string, levelId?: string) => void] {
  const hash = useSyncExternalStore(subscribe, read);
  const go = useCallback((gameId?: string, levelId?: string) => {
    window.location.hash = `/${[gameId, levelId].filter(Boolean).join("/")}`;
  }, []);
  return [parseRoute(hash), go];
}
