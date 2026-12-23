"use client";

import { useEffect, useState } from "react";
import { barSeconds, KITS, MY_LOOP, PERC_LABEL, PERCS, TRACKS, trackLabel, type Kit, type Perc } from "@/lib/loops";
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

const LOOP_BARS = [1, 2, 4, 8];
const BEAT_MINUTES = [1, 2, 3, 5];
const MAX_MINUTES = 10;

/** 3.5 -> "3:30" */
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`;

/** Full step editor for one loop: used on every loop page and on /make. */
export function Editor({ slug }: { slug: string }) {
  const s = useStudio();
  const loop = s.get(slug);
  const mine = slug === MY_LOOP;
  const live = s.current.slug === slug && s.playing;
  const saved = s.saved.includes(slug);
  const steps = loop.pattern.kick.length;
  // Length is either "b4" (a seamless loop of 4 bars), "m3" (a 3 minute beat) or "custom".
  const [length, setLength] = useState("b4");
  const [customMinutes, setCustomMinutes] = useState(4);
  const minutes = length === "custom" ? customMinutes : length[0] === "m" ? +length.slice(1) : 0;
  // A beat always ends on a whole bar, so round the minutes to the nearest bar at this tempo.
  const bars = minutes ? Math.max(1, Math.round((minutes * 60) / barSeconds(loop))) : +length.slice(1);
  const seconds = bars * barSeconds(loop) + (minutes ? 1 : 0); // a beat keeps a second of ring-out
  const megabytes = (seconds * 44100 * 4) / 1_000_000;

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
            <select id="length" value={length} onChange={(e) => setLength(e.target.value)}>
              <optgroup label="Seamless loop">
                {LOOP_BARS.map((b) => <option key={b} value={`b${b}`}>{b === 1 ? "1 bar" : `${b} bars`}</option>)}
              </optgroup>
              <optgroup label="Full beat">
                {BEAT_MINUTES.map((m) => <option key={m} value={`m${m}`}>{m === 1 ? "1 minute" : `${m} minutes`}</option>)}
                <option value="custom">Choose minutes…</option>
              </optgroup>
            </select>
          </label>
          {length === "custom" && (
            <label>Minutes
              <input
                id="minutes"
                type="number"
                min="0.5"
                max={MAX_MINUTES}
                step="0.5"
                value={customMinutes}
                onChange={(e) => setCustomMinutes(Math.min(MAX_MINUTES, Math.max(0.5, +e.target.value || 0.5)))}
              />
            </label>
          )}
          <button className="solid" onClick={() => s.download(slug, "wav", bars, minutes || undefined)}><Icon name="down" />Download WAV</button>
          <button className="outline" onClick={() => s.download(slug, "mid", bars, minutes || undefined)}><Icon name="down" />Download MIDI</button>
          <p className="export-length" aria-live="polite">
            {clock(seconds)} long, {bars === 1 ? "1 bar" : `${bars} bars`} at {loop.bpm} BPM. The WAV is about {megabytes < 10 ? megabytes.toFixed(1) : Math.round(megabytes)} MB.
          </p>
          <p>
            {minutes
              ? `A full beat plays your loop for about ${minutes === 1 ? "a minute" : `${minutes} minutes`}, rounded to a whole bar, and lets the last hits ring out. Up to ${MAX_MINUTES} minutes.`
              : "A seamless loop repeats without a gap, ready to drop into a DAW."}{" "}
            The WAV is 16-bit, 44.1 kHz stereo. Your changes are included.
          </p>
        </div>
      </div>
    </section>
  );
}
