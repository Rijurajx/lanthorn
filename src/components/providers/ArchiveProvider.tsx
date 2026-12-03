"use client";

/**
 * Rehydrates the Archive's memory from localStorage after mount (avoids SSR mismatch),
 * mirrors settings onto <html> (Clear Sight), and starts the visit session once.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useArchive } from "@/store/archive";

const HydratedContext = createContext(false);

export function useHydrated() {
  return useContext(HydratedContext);
}

export function ArchiveProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const clearSight = useArchive((s) => s.settings.clearSight);

  useEffect(() => {
    const done = () => {
      useArchive.getState().startSession();
      setHydrated(true);
    };
    if (useArchive.persist.hasHydrated()) done();
    const unsub = useArchive.persist.onFinishHydration(done);
    void useArchive.persist.rehydrate();
    return unsub;
  }, []);

  useEffect(() => {
    document.documentElement.dataset.clearSight = String(clearSight);
  }, [clearSight]);

  return <HydratedContext.Provider value={hydrated}>{children}</HydratedContext.Provider>;
}
