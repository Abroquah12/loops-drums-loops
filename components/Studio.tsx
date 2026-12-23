"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { player, renderMidi, renderWav } from "@/lib/engine";
import { blankLoop, findLoop, loops, MY_LOOP, type Loop, type Track } from "@/lib/loops";
import { saveFile } from "@/lib/save-file";

type Studio = {
  current: Loop; // what the player bar controls
  playing: boolean;
  volume: number;
  saved: string[];
  message: string;
  get: (slug: string) => Loop; // the loop with any edits applied
  isEdited: (slug: string) => boolean;
  play: (slug: string) => void;
  toggle: (slug: string) => void;
  select: (slug: string) => void; // load into the player, unless something is playing
  step: (by: number) => void;
  change: (slug: string, patch: Partial<Loop>) => void;
  togglePad: (slug: string, track: Track, index: number) => void;
  reset: (slug: string) => void;
  setVolume: (v: number) => void;
  toggleSaved: (slug: string) => void;
  /** `minutes` names the file and, for WAV, lets the end ring out instead of looping. */
  download: (slug: string, kind: "wav" | "mid", bars: number, minutes?: number) => void;
};

const Context = createContext<Studio | null>(null);
export function useStudio() {
  const s = useContext(Context);
  if (!s) throw new Error("useStudio needs <StudioProvider>");
  return s;
}

/** The step sounding right now, or -1. Only components that call this re-render on the beat. */
export const useStep = () => useSyncExternalStore(player.subscribe, player.getStep, () => -1);

const STORE = "loops-drums-loops";
const original = (slug: string) => (slug === MY_LOOP ? blankLoop : (findLoop(slug) ?? loops[0]));

export function StudioProvider({ children }: { children: ReactNode }) {
  const [edits, setEdits] = useState<Record<string, Loop>>({});
  const [slug, setSlug] = useState(loops[0].slug);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.8);
  const [saved, setSaved] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const get = useCallback((s: string) => edits[s] ?? original(s), [edits]);
  const current = get(slug);

  // Edits, favourites and volume stay in this browser between visits.
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem(STORE) ?? "{}");
      if (data.edits) setEdits(data.edits);
      if (data.saved) setSaved(data.saved);
      if (typeof data.volume === "number") {
        setVolumeState(data.volume);
        player.setVolume(data.volume);
      }
    } catch {
      /* storage is blocked or unreadable: start fresh */
    }
    setReady(true);
    return () => player.stop();
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ edits, saved, volume }));
    } catch {
      /* storage is blocked: keep working without it */
    }
  }, [ready, edits, saved, volume]);

  useEffect(() => player.update(current), [current]);

  const say = useCallback((text: string) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 4000);
  }, []);

  const play = useCallback((s: string) => {
    setSlug(s);
    player.start(get(s));
    setPlaying(true);
  }, [get]);

  const toggle = useCallback((s: string) => {
    if (playing && s === slug) {
      player.stop();
      setPlaying(false);
    } else play(s);
  }, [playing, slug, play]);

  const select = useCallback((s: string) => {
    if (!playing) setSlug(s);
  }, [playing]);

  // Space plays and pauses, unless a control or field already uses it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" || (e.target as HTMLElement).closest("button,a,input,select,textarea,summary")) return;
      e.preventDefault();
      toggle(slug);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [toggle, slug]);

  const value = useMemo<Studio>(() => {
    const change = (s: string, patch: Partial<Loop>) => setEdits((e) => ({ ...e, [s]: { ...(e[s] ?? original(s)), ...patch } }));
    return {
      current, playing, volume, saved, message, get, play, toggle, select, change,
      isEdited: (s) => s in edits,
      step: (by) => {
        const i = loops.findIndex((l) => l.slug === slug);
        const next = loops[(i + by + loops.length) % loops.length].slug;
        if (playing) play(next);
        else setSlug(next);
      },
      togglePad: (s, track, index) => {
        const loop = get(s);
        const row = [...loop.pattern[track]];
        row[index] = row[index] ? 0 : 0.75;
        const next = { ...loop, pattern: { ...loop.pattern, [track]: row } };
        change(s, { pattern: next.pattern });
        if (row[index] && !playing) player.preview(next, track, row[index]);
      },
      reset: (s) => setEdits(({ [s]: _, ...rest }) => rest),
      setVolume: (v) => {
        setVolumeState(v);
        player.setVolume(v);
      },
      toggleSaved: (s) => setSaved((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s])),
      download: async (s, kind, bars, minutes) => {
        const loop = get(s);
        const length = minutes ? `${minutes}min` : `${bars}bar`;
        const file = `${s}-${loop.bpm}bpm-${length}.${kind}`;
        try {
          say(`Preparing ${file}`);
          await saveFile(kind === "wav" ? await renderWav(loop, bars, !minutes) : renderMidi(loop, bars), file);
          say(`Downloaded ${file}`);
        } catch {
          say(`${file} was not downloaded. Try again.`);
        }
      },
    };
  }, [current, playing, volume, saved, message, get, play, toggle, select, edits, slug, say]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
