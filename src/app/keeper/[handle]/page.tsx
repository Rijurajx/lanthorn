import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RANK_LABEL, RANKS, type Rank } from "@/config/archive";
import { STAR_BY_ID } from "@/content/constellation";
import { currentProfile } from "@/lib/auth";
import { db } from "@/lib/db";
import { KeepWatchButton } from "@/components/social/KeepWatchButton";
import { ReportButton } from "@/components/social/ReportButton";

export const dynamic = "force-dynamic";
type Params = Promise<{ handle: string }>;

async function load(handle: string) {
  return db.profile.findUnique({
    omit: { email: true },
    where: { handle: handle.toLowerCase() },
    include: {
      cabinets: { where: { isPublic: true, hidden: false }, orderBy: { updatedAt: "desc" }, include: { items: { orderBy: { addedAt: "desc" }, take: 3 }, _count: { select: { items: true } } } },
      _count: { select: { followers: true, following: true } },
    },
  });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const p = await load((await params).handle);
  return { title: p ? `${p.displayName} · Lanthorn` : "Lanthorn" };
}

export default async function KeeperPage({ params }: { params: Params }) {
  const { handle } = await params;
  const [p, me] = await Promise.all([load(handle), currentProfile()]);
  if (!p) notFound();
  const watching = me ? !!(await db.follow.findUnique({ where: { followerId_followeeId: { followerId: me.id, followeeId: p.id } } })) : false;
  const rank = (RANKS as readonly string[]).includes(p.rank) ? (p.rank as Rank) : "wanderer";

  return (
    <main className="relative min-h-dvh px-4 pb-32 pt-20 sm:px-8 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_0%,#2b2a26_0%,#141c21_40%,#0a0e13_85%)]" />
      <div className="relative mx-auto max-w-6xl">
        <header className="flex flex-col items-center text-center">
          <p className="font-caps text-[0.75rem] uppercase tracking-[0.2em] text-parchment/45">A visitor to the Archive</p>
          <h1 className="mt-3 font-display text-[clamp(1.8rem,5vw,3rem)] text-parchment">{p.displayName}</h1>
          <p className="mt-2 font-display text-lg text-lantern/90">{RANK_LABEL[rank]}</p>
          {p.bio && <p className="mx-auto mt-4 max-w-[46ch] text-[1.05rem] italic text-parchment/70">{p.bio}</p>}
          <p className="mt-3 text-sm italic text-parchment/50">
            Watched over by {p._count.followers} · keeping watch over {p._count.following}
          </p>
          {p.constellation.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {p.constellation.map((id) => {
                const s = STAR_BY_ID.get(id);
                return s ? (
                  <span key={id} className="rounded-full bg-lantern/10 px-3 py-1 font-display text-[0.8rem] text-lantern/90 ring-1 ring-lantern/30">
                    {s.name}
                  </span>
                ) : null;
              })}
            </div>
          )}
          <div className="mt-6 flex items-center gap-4">
            <KeepWatchButton handle={p.handle} initial={watching} isSelf={me?.id === p.id} />
            {me?.id !== p.id && <ReportButton kind="profile" targetId={p.id} />}
          </div>
        </header>

        <section className="mt-16">
          <h2 className="mb-6 font-display text-xl text-parchment/85">Cabinets</h2>
          {p.cabinets.length === 0 ? (
            <p className="italic text-parchment/60">No cabinets shared yet.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {p.cabinets.map((c) => (
                <li key={c.id}>
                  <Link href={`/c/${c.id}`} className="group block">
                    <div className="paper grid aspect-[4/3] grid-cols-3 grid-rows-2 gap-1 overflow-hidden rounded-[2px] p-1.5 transition-transform duration-700 group-hover:-translate-y-1 group-hover:rotate-[-0.6deg]">
                      {c.items.filter((i) => i.thumbSrc).length === 0 ? (
                        <div className="col-span-3 row-span-2 grid place-items-center italic text-ink/40">Empty, for now</div>
                      ) : (
                        c.items
                          .filter((i) => i.thumbSrc)
                          .map((i, idx, arr) => (
                            <div key={i.id} className={`relative overflow-hidden bg-parchment-shadow ${idx === 0 ? (arr.length === 1 ? "col-span-3 row-span-2" : "col-span-2 row-span-2") : arr.length === 2 ? "row-span-2" : ""}`}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={i.thumbSrc!} alt="" loading="lazy" className="plate-img absolute inset-0" />
                              <span aria-hidden className="plate-halftone" />
                            </div>
                          ))
                      )}
                    </div>
                    <p className="mt-2.5 text-[1.05rem] text-parchment/90 transition-colors group-hover:text-lantern">{c.name}</p>
                    <p className="text-sm italic text-parchment/50">
                      {c._count.items} {c._count.items === 1 ? "Folio" : "Folios"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
