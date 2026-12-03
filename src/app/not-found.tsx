import Link from "next/link";
import { LINES } from "@/content/strings";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-night px-6 text-center">
      <div>
        <p className="text-[1.25rem] italic text-parchment/80">{LINES.notFound}</p>
        <Link href="/" className="mt-8 inline-block text-parchment/60 underline-offset-4 transition-colors hover:text-lantern hover:underline">
          {LINES.turnBack}
        </Link>
      </div>
    </main>
  );
}
