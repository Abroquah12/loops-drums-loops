"use client";

import { useRef, useState } from "react";
import { genres, loops } from "@/lib/loops";
import { canMove, Flip, gsap, ScrollTrigger, useGSAP } from "@/lib/motion";
import { LoopTile } from "./LoopTile";
import { useStudio } from "./Studio";

const TEMPOS = { any: [0, 999], slow: [0, 95], mid: [96, 119], fast: [120, 999] } as const;

export function Library() {
  const { saved } = useStudio();
  const [genre, setGenre] = useState("All");
  const [query, setQuery] = useState("");
  const [tempo, setTempo] = useState<keyof typeof TEMPOS>("any");
  const [sort, setSort] = useState("picked");

  const words = query.trim().toLowerCase();
  const [lo, hi] = TEMPOS[tempo];
  const found = loops.filter(
    (l) =>
      (genre === "All" || (genre === "Favourites" ? saved.includes(l.slug) : l.genre === genre)) &&
      l.bpm >= lo && l.bpm <= hi &&
      `${l.name} ${l.genre} ${l.kit} ${l.bpm} ${l.about}`.toLowerCase().includes(words),
  );
  if (sort === "bpm") found.sort((a, b) => a.bpm - b.bpm);
  if (sort === "name") found.sort((a, b) => a.name.localeCompare(b.name));
  const root = useRef<HTMLElement>(null);
  const before = useRef<Flip.FlipState>(null);
  /** Remember where every drum is, so the next render can move them from there. */
  const remember = () => {
    before.current = canMove() ? Flip.getState(root.current!.querySelectorAll(".tile")) : null;
  };

  // Filtering and sorting: drums slide to their new places, new ones pop in.
  useGSAP(() => {
    ScrollTrigger.refresh();
    if (!before.current) return;
    Flip.from(before.current, {
      targets: ".tile",
      duration: 0.55,
      ease: "power3.inOut",
      stagger: 0.012,
      onEnter: (els) => gsap.fromTo(els, { scale: 0.4 }, { scale: 1, duration: 0.5, ease: "back.out(1.8)", clearProps: "transform" }),
    });
    before.current = null;
  }, { dependencies: [found.map((l) => l.slug).join()], scope: root });

  // Scrolling: each row of drums rolls to a stop as it comes into view.
  useGSAP(() => {
    if (!canMove()) return;
    ScrollTrigger.batch(".tile-drum", {
      once: true,
      start: "top 95%",
      onEnter: (els) => gsap.from(els.map((e) => e.querySelector(".turn")), { rotation: -200, duration: 1.1, ease: "power3.out", stagger: 0.06 }),
    });
  }, { scope: root });

  const clear = () => { remember(); setGenre("All"); setQuery(""); setTempo("any"); };

  return (
    <section className="library" id="library" ref={root}>
      <div className="library-head">
        <h2>All loops</h2>
        <div className="fields">
          <label>Search
            <input id="search" type="search" value={query} onChange={(e) => { remember(); setQuery(e.target.value); }} placeholder="Name, genre or BPM" />
          </label>
          <label>Tempo
            <select id="tempo" value={tempo} onChange={(e) => { remember(); setTempo(e.target.value as keyof typeof TEMPOS); }}>
              <option value="any">Any</option>
              <option value="slow">Up to 95 BPM</option>
              <option value="mid">96 to 119 BPM</option>
              <option value="fast">120 BPM and up</option>
            </select>
          </label>
          <label>Sort by
            <select id="sort" value={sort} onChange={(e) => { remember(); setSort(e.target.value); }}>
              <option value="picked">Genre</option>
              <option value="bpm">Slowest first</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
      </div>
      <div className="chips" role="group" aria-label="Genre">
        {["All", ...genres, "Favourites"].map((g) => (
          <button key={g} aria-pressed={genre === g} onClick={() => { remember(); setGenre(g); }}>{g}</button>
        ))}
      </div>
      <p className="count" role="status">{found.length === 1 ? "1 loop" : `${found.length} loops`}</p>
      {found.length ? (
        <ul className="tiles">{found.map((l) => <LoopTile key={l.slug} slug={l.slug} />)}</ul>
      ) : (
        <div className="empty">
          <p>{genre === "Favourites" && !saved.length ? "Tap the heart under a loop and it will be kept here." : "No loop matches those filters."}</p>
          <button className="solid" onClick={clear}>Show all loops</button>
        </div>
      )}
    </section>
  );
}
