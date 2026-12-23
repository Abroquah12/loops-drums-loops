import { findLoop, loops } from "@/lib/loops";
import { Editor } from "./Editor";
import { LoopTile } from "./LoopTile";

export function LoopPage({ slug }: { slug: string }) {
  const loop = findLoop(slug)!;
  // Same genre first, then whatever is closest in tempo.
  const near = loops
    .filter((l) => l.slug !== slug)
    .sort((a, b) => +(b.genre === loop.genre) - +(a.genre === loop.genre) || Math.abs(a.bpm - loop.bpm) - Math.abs(b.bpm - loop.bpm))
    .slice(0, 5);
  return (
    <>
      <Editor slug={slug} />
      <section className="library near">
        <h2>Goes well after this</h2>
        <ul className="tiles">{near.map((l) => <LoopTile key={l.slug} slug={l.slug} />)}</ul>
      </section>
    </>
  );
}
