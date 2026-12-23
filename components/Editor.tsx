"use client";

import { useEffect, useState } from "react";
import { KITS, MY_LOOP, PERC_LABEL, PERCS, TRACKS, trackLabel, type Kit, type Perc } from "@/lib/loops";
import { Drum } from "./Drum";
import { Icon } from "./Icons";
import { useStep, useStudio } from "./Studio";

function Counter({ steps, live }: { steps: number; live: boolean }) {
  const step = useStep();
  const per = steps / 4;
  return (
    <div className="grid-row counter" aria-hidden="true">
      <span />
      {Array.from({ length: steps }, (_, i) => (
        <span key={i} className={live && i === step ? "now" : undefined}>{i % per ? "" : i / per + 1}</span>
      ))}
    </div>
  );
}

/** Full step editor for one loop: used on every loop page and on /make. */
export function Editor({ slug }: { slug: string }) {
  const s = useStudio();
  const loop = s.get(slug);
  const mine = slug === MY_LOOP;
  const live = s.current.slug === slug && s.playing;
  const saved = s.saved.includes(slug);
  const steps = loop.pattern.kick.length;
  const [bars, setBars] = useState(4);

  // Opening a loop loads it into the player, but never cuts off one that is playing.
  const { select } = s;
  useEffect(() => select(slug), [select, slug]);

  return (
    <section className="editor">
      <div className="editor-top">
        <div className="editor-copy">
          <h1>{mine ? "Make your own loop" : loop.name}</h1>
          <p className="lead">{mine ? "Tap pads to place hits. Your loop is kept in this browser, so you can come back to it." : loop.about}</p>
          <div className="editor-buttons">
            <button className="big-play" onClick={() => s.toggle(slug)}>
              <Icon name={live ? "pause" : "play"} />{live ? "Pause" : "Play"}
            </button>
            {!mine && (
              <button className="outline" aria-pressed={saved} onClick={() => s.toggleSaved(slug)}>
                <Icon name="heart" outline={!saved} />{saved ? "Saved" : "Save"}
              </button>
            )}
            {s.isEdited(slug) && <button className="outline" onClick={() => s.reset(slug)}>{mine ? "Start again" : "Undo my changes"}</button>}
          </div>
        </div>
        <Drum loop={loop} live={live} detail onPad={(t, i) => s.togglePad(slug, t, i)} />
      </div>

      <div className="editor-body">
        <div className="settings">
          <label>Tempo, {loop.bpm} BPM
            <input id="bpm" type="range" min="60" max="180" value={loop.bpm} onChange={(e) => s.change(slug, { bpm: +e.target.value })} />
          </label>
          {steps === 16 && (
            <label>Swing, {Math.round(loop.swing * 100)}%
              <input id="swing" type="range" min="0" max="0.5" step="0.01" value={loop.swing} onChange={(e) => s.change(slug, { swing: +e.target.value })} />
            </label>
          )}
          <label>Kit
            <select id="kit" value={loop.kit} onChange={(e) => s.change(slug, { kit: e.target.value as Kit })}>
              {KITS.map((k) => <option key={k}>{k}</option>)}
            </select>
          </label>
          <label>Percussion
            <select id="perc" value={loop.perc} onChange={(e) => s.change(slug, { perc: e.target.value as Perc })}>
              {PERCS.map((k) => <option key={k} value={k}>{PERC_LABEL[k]}</option>)}
            </select>
          </label>
        </div>

        <div className="grid" style={{ "--steps": steps } as React.CSSProperties}>
          <Counter steps={steps} live={live} />
          {TRACKS.map((t) => (
            <div className="grid-row" key={t} role="group" aria-label={trackLabel(loop, t)}>
              <span className="grid-name">{trackLabel(loop, t)}</span>
              {loop.pattern[t].map((v, i) => (
                <button
                  key={i}
                  className={`step t-${t} ${i % (steps / 4) ? "" : "beat"}`}
                  aria-pressed={v > 0}
                  aria-label={`${trackLabel(loop, t)}, step ${i + 1}`}
                  onClick={() => s.togglePad(slug, t, i)}
                >
                  <i style={{ height: `${v * 100}%` }} />
                </button>
              ))}
            </div>
          ))}
        </div>
        <p className="hint">Taller pads are louder. Press space to play or pause.</p>

        <div className="export">
          <h2>Download</h2>
          <label>Length
            <select id="bars" value={bars} onChange={(e) => setBars(+e.target.value)}>
              {[1, 2, 4, 8].map((b) => <option key={b} value={b}>{b === 1 ? "1 bar" : `${b} bars`}</option>)}
            </select>
          </label>
          <button className="solid" onClick={() => s.download(slug, "wav", bars)}><Icon name="down" />Download WAV</button>
          <button className="outline" onClick={() => s.download(slug, "mid", bars)}><Icon name="down" />Download MIDI</button>
          <p>The WAV is 16-bit, 44.1 kHz stereo and repeats without a gap. Your changes are included.</p>
        </div>
      </div>
    </section>
  );
}
