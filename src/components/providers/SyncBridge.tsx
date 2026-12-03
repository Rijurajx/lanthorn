"use client";

/**
 * Keeps a signed-in visitor's memory in step with their account.
 * On taking the lamp: merge this browser's memory with the account's, carry local cabinets
 * into the account, then mirror every change (cabinets, candles, rank, stars) as it happens.
 * Guests are untouched: everything stays in the browser. Judge mode is never synced.
 */

import { AUTH } from "@/content/strings";
import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { computeRank, mergeProgress, type Cabinet, type Progress } from "@/lib/ascent";
import { api, toLocalCabinet, type ServerCabinet } from "@/lib/client/social";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { useArchive } from "@/store/archive";
import { useUI } from "@/store/ui";
import { useViewer } from "@/store/viewer";
import { useHydrated } from "./ArchiveProvider";

const MEMORY_DEBOUNCE_MS = 6000;

function memoryPayload(p: Progress) {
  // Cabinets live in their own tables; everything else travels as one memory.
  const { cabinets: _cabinets, ...rest } = p;
  void _cabinets;
  return rest;
}

function cardOf(i: Cabinet["items"][number]) {
  return { title: i.title, displayTitle: i.displayTitle, description: i.description, thumb: i.thumb };
}

export function SyncBridge() {
  const hydrated = useHydrated();
  const status = useViewer((s) => s.status);
  const refresh = useViewer((s) => s.refresh);
  const synced = useRef(false);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const enqueue = (task: () => Promise<unknown>) => {
    queue.current = queue.current.then(task).catch(() => undefined);
  };

  // Know who is here, and listen for the lamp being taken or put down.
  useEffect(() => {
    void refresh();
    const { data } = supabaseBrowser().auth.onAuthStateChange((event: string) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") void refresh();
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  // The Archive acknowledges the lamp, once, and tidies the address bar.
  useEffect(() => {
    const lamp = params.get("lamp");
    if (!lamp) return;
    const say = useUI.getState().say;
    if (lamp === "taken") say("You have taken the lamp. The Archive will know you anywhere now.", 6);
    if (lamp === "failed") say(AUTH.linkFailed, 6);
    if (lamp === "reset-failed") {
      say(AUTH.resetNoSession, 6);
      useViewer.getState().openLamp(true);
    }
    const next = new URLSearchParams(params.toString());
    next.delete("lamp");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  }, [params, pathname, router]);

  // First sync after taking the lamp.
  useEffect(() => {
    if (status === "guest") synced.current = false;
    if (!hydrated || status !== "signed" || synced.current) return;
    if (useArchive.getState().judge) return;
    synced.current = true;
    enqueue(async () => {
      const store = useArchive.getState();
      const remote = await api<{ data: Partial<Progress> | null }>("/api/memory").catch(() => ({ data: null }));
      const merged = mergeProgress(store.progress, remote.data);
      const { cabinets } = await api<{ cabinets: ServerCabinet[] }>("/api/cabinets/sync", {
        method: "POST",
        json: {
          cabinets: store.progress.cabinets.map((c) => ({ id: c.id, name: c.name, note: c.note, items: c.items.map((i) => ({ ...cardOf(i), at: i.at })) })),
        },
      });
      useArchive.getState().replaceProgress({ ...merged, cabinets: cabinets.map(toLocalCabinet) });
      const now = useArchive.getState().progress;
      await api("/api/memory", { method: "PUT", json: memoryPayload(now) });
      const me = await api<{ profile: unknown }>("/api/me", { method: "PATCH", json: { rank: computeRank(now), constellation: now.constellation } });
      if (me.profile) void refresh();
    });
  }, [hydrated, status, refresh]);

  // Mirror changes as they happen.
  useEffect(() => {
    let memoryTimer = 0;
    const unsub = useArchive.subscribe((state, prev) => {
      if (!synced.current || useViewer.getState().status !== "signed" || state.judge || prev.judge) return;
      const a = prev.progress;
      const b = state.progress;
      if (a === b) return;

      // Cabinets
      if (a.cabinets !== b.cabinets) {
        const before = new Map(a.cabinets.map((c) => [c.id, c]));
        const after = new Map(b.cabinets.map((c) => [c.id, c]));
        for (const [id, c] of after) {
          const old = before.get(id);
          if (!old) {
            enqueue(() => api("/api/cabinets", { method: "POST", json: { id, name: c.name, note: c.note, isPublic: c.isPublic ?? true } }));
            c.items.forEach((i) => enqueue(() => api(`/api/cabinets/${id}/items`, { method: "POST", json: cardOf(i) })));
            continue;
          }
          if (old.name !== c.name || old.note !== c.note || old.isPublic !== c.isPublic) {
            enqueue(() => api(`/api/cabinets/${id}`, { method: "PATCH", json: { name: c.name, note: c.note, isPublic: c.isPublic ?? true } }));
          }
          const oldKeys = new Set(old.items.map((i) => i.key));
          const newKeys = new Set(c.items.map((i) => i.key));
          c.items.filter((i) => !oldKeys.has(i.key)).forEach((i) => enqueue(() => api(`/api/cabinets/${id}/items`, { method: "POST", json: cardOf(i) })));
          old.items
            .filter((i) => !newKeys.has(i.key))
            .forEach((i) => enqueue(() => api(`/api/cabinets/${id}/items?title=${encodeURIComponent(i.title)}`, { method: "DELETE" })));
        }
        for (const id of before.keys()) if (!after.has(id)) enqueue(() => api(`/api/cabinets/${id}`, { method: "DELETE" }));
      }

      // Candles
      if (a.candles !== b.candles) {
        const lit = b.candles.filter((k) => !a.candles.includes(k));
        const out = a.candles.filter((k) => !b.candles.includes(k));
        const titleFor = (k: string) => b.folios[k]?.title ?? b.cabinets.flatMap((c) => c.items).find((i) => i.key === k)?.title ?? k;
        lit.forEach((k) => enqueue(() => api("/api/candles", { method: "POST", json: { title: titleFor(k), lit: true } })));
        out.forEach((k) => enqueue(() => api("/api/candles", { method: "POST", json: { title: titleFor(k), lit: false } })));
      }

      // Rank and stars
      const rankA = computeRank(a);
      const rankB = computeRank(b);
      if (rankA !== rankB || a.constellation !== b.constellation) {
        enqueue(() => api("/api/me", { method: "PATCH", json: { rank: rankB, constellation: b.constellation } }).then(() => useViewer.getState().refresh()));
      }

      // Everything else, gently.
      window.clearTimeout(memoryTimer);
      memoryTimer = window.setTimeout(() => {
        const p = useArchive.getState().progress;
        enqueue(() => api("/api/memory", { method: "PUT", json: memoryPayload(p) }));
      }, MEMORY_DEBOUNCE_MS);
    });
    const flush = () => {
      if (!synced.current || useViewer.getState().status !== "signed" || useArchive.getState().judge) return;
      const body = JSON.stringify(memoryPayload(useArchive.getState().progress));
      if (body.length < 60_000) void fetch("/api/memory", { method: "PUT", body, headers: { "Content-Type": "application/json" }, keepalive: true });
    };
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      unsub();
      window.clearTimeout(memoryTimer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  return null;
}
