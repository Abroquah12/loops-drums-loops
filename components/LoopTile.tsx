"use client";

import Link from "next/link";
import { Drum } from "./Drum";
import { Icon } from "./Icons";
import { useStudio } from "./Studio";

export function LoopTile({ slug }: { slug: string }) {
  const s = useStudio();
  const loop = s.get(slug);
  const on = s.current.slug === slug && s.playing;
  const saved = s.saved.includes(slug);
  return (
    <li className="tile" data-flip-id={slug}>
      <button className="tile-drum" onClick={() => s.toggle(slug)} aria-label={`${on ? "Pause" : "Play"} ${loop.name}`}>
        <Drum loop={loop} live={on} />
        <span className="tile-play"><Icon name={on ? "pause" : "play"} /></span>
      </button>
      <h3><Link href={`/loops/${slug}`}>{loop.name}</Link></h3>
      <p>{loop.genre}, {loop.bpm} BPM</p>
      <div className="tile-actions">
        <button aria-pressed={saved} aria-label={`Save ${loop.name} to favourites`} onClick={() => s.toggleSaved(slug)}>
          <Icon name="heart" outline={!saved} />
        </button>
        <button aria-label={`Download ${loop.name} as WAV`} onClick={() => s.download(slug, "wav", 4)}>
          <Icon name="down" />
        </button>
      </div>
    </li>
  );
}
