"use client";

import { useSyncExternalStore } from "react";
import { useSessionStore } from "@/store/use-session-store";

// True once the session store has loaded from sessionStorage (false on the server).
export function useSessionHydrated() {
  return useSyncExternalStore(
    (onChange) => useSessionStore.persist.onFinishHydration(onChange),
    () => useSessionStore.persist.hasHydrated(),
    () => false
  );
}
