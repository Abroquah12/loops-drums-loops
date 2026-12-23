"use client";

import Link from "next/link";
import { MY_LOOP } from "@/lib/loops";
import { Icon } from "./Icons";
import { useStudio } from "./Studio";

export function PlayerBar() {
  const s = useStudio();
  const l = s.current;
  return (
    <aside className="bar" aria-label="Player">
      <div className="bar-buttons">
        <button aria-label="Previous loop" onClick={() => s.step(-1)}><Icon name="prev" /></button>
        <button className="bar-play" aria-label={s.playing ? "Pause" : "Play"} onClick={() => s.toggle(l.slug)}><Icon name={s.playing ? "pause" : "play"} /></button>
        <button aria-label="Next loop" onClick={() => s.step(1)}><Icon name="next" /></button>
      </div>
      <div className="bar-name">
        <Link href={l.slug === MY_LOOP ? "/make" : `/loops/${l.slug}`}>{l.name}</Link>
        <span role="status">{s.message || l.genre}</span>
      </div>
      <label className="bar-bpm"><span>{l.bpm} BPM</span>
        <input id="bar-bpm" type="range" min="60" max="180" value={l.bpm} onChange={(e) => s.change(l.slug, { bpm: +e.target.value })} aria-label="Tempo" />
      </label>
      <label className="bar-volume"><span>Volume</span>
        <input id="bar-volume" type="range" min="0" max="1" step="0.01" value={s.volume} onChange={(e) => s.setVolume(+e.target.value)} />
      </label>
      <button className="bar-down" onClick={() => s.download(l.slug, "wav", 4)}><Icon name="down" /><span>Download WAV</span></button>
    </aside>
  );
}
