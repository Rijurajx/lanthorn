import { ScriptText } from "@/components/script/ScriptText";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center bg-night">
      <ScriptText label="archive" as="h1" className="font-display text-3xl text-parchment" />
    </main>
  );
}
