"use client";

/**
 * The Threshold (home): a round room seen from above the great table (docs/04 section 3.3).
 * Layered for gentle parallax. Doors lead to the Chambers with a walk-forward transition.
 */

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { rankAtLeast } from "@/config/archive";
import { CHAMBER_ORDER, type ChamberId } from "@/content/chambers";
import { LINES, STAIR } from "@/content/strings";
import { audio } from "@/lib/audio";
import { useArchive, useRank } from "@/store/archive";
import { useUI } from "@/store/ui";
import { useLanternMode } from "@/components/lantern/Lantern";
import { ChamberDoor } from "./ChamberDoor";
import { Placard } from "./Placard";
import { DomeLayer, TableLayer, WallLayer } from "./ThresholdArt";
import { IronKey, KeepersLamp, OpenBook, RibbonRack, RolledChart } from "./TableObjects";
import { LANDSCAPE, PORTRAIT, pct, type SceneLayout } from "./layout";

function subscribeAspect(cb: () => void) {
  const mq = window.matchMedia("(min-aspect-ratio: 1/1)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const getAspect = () => window.matchMedia("(min-aspect-ratio: 1/1)").matches;

export function Threshold({ arriving, greeting }: { arriving: boolean; greeting: string | null }) {
  const landscape = useSyncExternalStore(subscribeAspect, getAspect, () => true);
  const L: SceneLayout = landscape ? LANDSCAPE : PORTRAIT;
  const rank = useRank();
  const regions = useArchive((s) => s.progress.regions);
  const glimpse = useArchive((s) => s.glimpseChamber);
  const enterJudge = useArchive((s) => s.enterJudge);
  const say = useUI((s) => s.say);
  const router = useRouter();

  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const leaving = useRef(false);

  useLanternMode("explore");

  const allOpen = rankAtLeast(rank, "scribe");
  const doorLit = (id: ChamberId) => id === "veiled" || allOpen;

  useEffect(() => {
    CHAMBER_ORDER.forEach((id) => doorLit(id) && glimpse(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allOpen]);

  // Arrival: the room rises beneath the drawing-back Reach, then the Archive speaks once.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (arriving && !reduce) {
      gsap.fromTo(
        scene.current,
        { scale: 1.14, opacity: 0, filter: "blur(8px)" },
        { scale: 1, opacity: 1, filter: "blur(0px)", duration: 2.2, ease: "power2.out", clearProps: "filter" },
      );
    } else {
      gsap.fromTo(scene.current, { opacity: 0 }, { opacity: 1, duration: reduce ? 0.3 : 1 });
    }
    if (greeting) {
      const t = window.setTimeout(() => say(greeting, 5.5), arriving ? 2000 : 700);
      return () => window.clearTimeout(t);
    }
  }, [arriving, greeting, say]);

  // Parallax: each depth drifts a little with the light.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const depths = [5, 11, 20];
    const setters = layers.current.map((el, i) =>
      el
        ? {
            x: gsap.quickTo(el, "x", { duration: 1.6, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 1.6, ease: "power3.out" }),
            d: depths[i] ?? 10,
          }
        : null,
    );
    const onMove = (e: PointerEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      setters.forEach((s) => {
        if (!s) return;
        s.x(-nx * s.d);
        s.y(-ny * s.d * 0.6);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [landscape]);

  const enter = useCallback(
    (id: ChamberId, el: HTMLElement) => {
      if (leaving.current) return;
      leaving.current = true;
      audio.play("door");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const go = () => router.push(`/chamber/${id}`);
      if (reduce) return go();
      const r = el.getBoundingClientRect();
      const box = scene.current!.getBoundingClientRect();
      gsap.to(scene.current, {
        scale: 2.4,
        opacity: 0,
        filter: "blur(6px)",
        transformOrigin: `${r.left + r.width / 2 - box.left}px ${r.top + r.height * 0.55 - box.top}px`,
        duration: 1.05,
        ease: "power2.in",
        onComplete: go,
      });
    },
    [router],
  );

  const openKey = useCallback(() => {
    audio.play("key", { force: true });
    enterJudge(rank);
    try {
      sessionStorage.setItem("lanthorn.reached", "1");
    } catch {}
    say(STAIR.keyLine, 5);
  }, [enterJudge, rank, say]);

  const coverW = `max(100vw, calc(100dvh * ${L.w / L.h}))`;
  const coverH = `max(100dvh, calc(100vw * ${L.h / L.w}))`;
  const at = (x: number, y: number, w: number) => ({ left: pct(x, L.w), top: pct(y, L.h), width: pct(w, L.w) });

  return (
    <div ref={root} className="threshold-enter fixed inset-0 overflow-hidden bg-night">
      <h1 className="sr-only">The Threshold</h1>
      <div
        ref={scene}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform [container-type:size]"
        style={{ width: coverW, height: coverH }}
      >
        <div ref={(el) => void (layers.current[0] = el)} className="scene-layer absolute -inset-[1%] will-change-transform">
          <DomeLayer L={L} />
        </div>
        <div ref={(el) => void (layers.current[1] = el)} className="scene-layer absolute -inset-[1%] will-change-transform">
          <WallLayer L={L} rank={rank} />
          <nav aria-label="The Chambers">
            {CHAMBER_ORDER.map((id) => {
              const d = L.doors[id];
              return (
                <ChamberDoor
                  key={id}
                  id={id}
                  lit={doorLit(id)}
                  visited={regions[id] === "visited" || regions[id] === "known"}
                  style={at(d.x, d.y, d.w)}
                  onEnter={enter}
                />
              );
            })}
          </nav>
        </div>
        <div ref={(el) => void (layers.current[2] = el)} className="scene-layer absolute -inset-[1%] will-change-transform">
          <TableLayer L={L} />
          <OpenBook style={at(L.objects.scrying.x, L.objects.scrying.y, L.objects.scrying.w)} />
          <RolledChart style={at(L.objects.chart.x, L.objects.chart.y, L.objects.chart.w)} />
          <RibbonRack
            style={at(L.objects.ribbons.x, L.objects.ribbons.y, L.objects.ribbons.w)}
            visible={rankAtLeast(rank, "acolyte")}
          />
          <IronKey style={at(L.objects.key.x, L.objects.key.y, L.objects.key.w)} onOpen={openKey} />
          {rank === "keeper" && <KeepersLamp style={at(L.table.cx, L.table.cy - L.table.ry * 0.78, landscape ? 62 : 70)} />}
        </div>
      </div>
      <Placard />
    </div>
  );
}

export function greetingFor(firstVisit: boolean, rank: ReturnType<typeof useRank>): string {
  if (firstVisit) return LINES.arrivalFirst;
  return rank === "wanderer" ? LINES.returningWanderer : LINES.returningScribePlus;
}
