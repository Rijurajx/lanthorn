import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { currentProfile } from "@/lib/auth";
import { db } from "@/lib/db";
import { PublicCabinetWall } from "@/components/social/PublicCabinetWall";
import { KeepWatchButton } from "@/components/social/KeepWatchButton";
import { ReportButton } from "@/components/social/ReportButton";

export const dynamic = "force-dynamic";
type Params = Promise<{ id: string }>;

async function load(id: string) {
  if (!/^c[a-z0-9]{6,40}$/.test(id)) return null;
  return db.cabinet.findFirst({
    where: { id, isPublic: true, hidden: false },
    include: { owner: { select: { id: true, handle: true, displayName: true } }, items: { orderBy: { addedAt: "desc" } } },
  });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const c = await load((await params).id);
  return { title: c ? `${c.name} · a cabinet in Lanthorn` : "Lanthorn" };
}

export default async function PublicCabinet({ params }: { params: Params }) {
  const { id } = await params;
  const [c, me] = await Promise.all([load(id), currentProfile()]);
  if (!c) notFound();
  const watching = me ? !!(await db.follow.findUnique({ where: { followerId_followeeId: { followerId: me.id, followeeId: c.owner.id } } })) : false;

  return (
    <main className="relative min-h-dvh px-3 pb-32 pt-20 sm:px-6 sm:pt-24">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,#2b2a26_0%,#141c21_40%,#0a0e13_85%)]" />
      <div className="relative mx-auto max-w-[110rem]">
        <header className="mb-10 flex flex-col items-center text-center">
          <p className="font-caps text-[0.75rem] uppercase tracking-[0.2em] text-parchment/45">A cabinet kept by</p>
          <Link href={`/keeper/${c.owner.handle}`} className="mt-1 text-lg text-lantern/90 underline-offset-4 hover:underline">
            {c.owner.displayName}
          </Link>
          <h1 className="mt-4 font-display text-[clamp(1.7rem,4.5vw,2.8rem)] text-parchment">{c.name}</h1>
          {c.note && <p className="mx-auto mt-3 max-w-[50ch] italic text-parchment/65">{c.note}</p>}
          <div className="mt-6 flex items-center gap-4">
            <KeepWatchButton handle={c.owner.handle} initial={watching} isSelf={me?.id === c.owner.id} />
            {me?.id !== c.owner.id && <ReportButton kind="cabinet" targetId={c.id} />}
          </div>
        </header>
        <PublicCabinetWall items={c.items} />
      </div>
    </main>
  );
}
