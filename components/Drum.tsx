"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { player } from "@/lib/engine";
import { TRACKS, trackLabel, type Loop, type Track } from "@/lib/loops";
import { canMove, gsap, useGSAP } from "@/lib/motion";
import { useStep } from "./Studio";

const OUTER = 88;
const RING = 10.4;
const p = (r: number, a: number) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;

function arc(r0: number, r1: number, a0: number, a1: number) {
  return `M${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`;
}

function Playhead({ steps }: { steps: number }) {
  const step = useStep();
  if (step < 0) return null;
  const w = (Math.PI * 2) / steps;
  return <path className="playhead" d={arc(OUTER - RING * 6, OUTER + 1.5, (step - 0.5) * w, (step + 0.5) * w)} />;
}

/**
 * A loop drawn as a drum seen from above. One trip round the head is one bar,
 * starting at the top. Each ring is a sound, with the kick at the rim.
 */
export function Drum({
  loop,
  live,
  onPad,
  detail,
}: {
  loop: Loop;
  live?: boolean;
  detail?: boolean;
  onPad?: (t: Track, i: number) => void;
}) {
  const steps = loop.pattern.kick.length;
  const w = (Math.PI * 2) / steps;
  const gap = detail ? 0.022 : 0.04;
  const lugs = detail ? 16 : 8;
  const svg = useRef<SVGSVGElement>(null);
  const latest = useRef(loop);
  useEffect(() => void (latest.current = loop), [loop]);

  // Everything turns and scales around the middle of the drum. This has to be set
  // before the first transform, or GSAP shifts the shape to make up the difference.
  useGSAP(
    () => {
      gsap.set(svg.current!.querySelectorAll(".turn, .pad"), { svgOrigin: "0 0" });
    },
    { dependencies: [loop.pattern], scope: svg },
  );

  // On the beat: every pad that sounds pops outwards, and the kick pumps the whole drum.
  useGSAP(
    () => {
      if (!live || !canMove()) return;
      return player.subscribe(() => {
        const el = svg.current;
        const step = player.getStep();
        if (!el || step < 0) return;
        const pads = el.querySelectorAll(`[data-hit="${step}"]`);
        // Silent steps have no pads, and GSAP warns about empty targets.
        if (pads.length) gsap.fromTo(pads, { scale: 1.1 }, { scale: 1, duration: 0.28, ease: "power2.out", overwrite: true });
        const kick = latest.current.pattern.kick[step];
        if (kick)
          gsap.fromTo(el, { scale: 1 + kick * 0.035 }, { scale: 1, duration: 0.3, ease: "power3.out", overwrite: "auto" });
      });
    },
    { dependencies: [live], scope: svg },
  );

  // A new loop on a big drum spins into place, like changing a record.
  useGSAP(
    () => {
      if (!detail || !canMove()) return;
      gsap.fromTo(svg.current!.querySelector(".turn"), { rotation: -140 }, { rotation: 0, duration: 0.9, ease: "back.out(1.3)" });
    },
    { dependencies: [loop.slug], scope: svg },
  );

  return (
    <svg
      ref={svg}
      viewBox="-110 -110 220 220"
      className="drum"
      style={{ "--shell": `var(--g-${loop.genre.toLowerCase().replaceAll(" ", "-")}, var(--maroon))` } as CSSProperties}
      aria-hidden="true"
    >
      <g className="turn">
        <circle r="106" className="shell" />
        <circle r="97" className="hoop" />
        {Array.from({ length: lugs }, (_, i) => (
          <rect
            key={i}
            x="-3"
            y="-109"
            width="6"
            height="14"
            rx="2"
            className="lug"
            transform={`rotate(${((i + 0.5) * 360) / lugs})`}
          />
        ))}
        <circle r="93" className="head" />
        {TRACKS.map((t, ti) =>
          loop.pattern[t].map((v, i) => {
            if (!v && !detail) return null;
            const r1 = OUTER - ti * RING;
            return (
              <path
                key={t + i}
                data-hit={v ? i : undefined}
                d={arc(r1 - RING + 1.4, r1, (i - 0.5) * w + gap, (i + 0.5) * w - gap)}
                className={`pad ${v ? `t-${t}` : i % (steps / 4) ? "off" : "off beat"}`}
                style={v ? { opacity: v < 0.5 ? 0.45 : 1 } : undefined}
                onClick={onPad && (() => onPad(t, i))}
              >
                {onPad && <title>{`${trackLabel(loop, t)}, step ${i + 1}`}</title>}
              </path>
            );
          }),
        )}
        {live && <Playhead steps={steps} />}
      </g>
    </svg>
  );
}