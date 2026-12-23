"use client";

import Link from "next/link";
import { useRef } from "react";
import { findLoop, loops, MY_LOOP } from "@/lib/loops";
import { canMove, gsap, SplitText, useGSAP } from "@/lib/motion";
import { Drum } from "./Drum";
import { Icon } from "./Icons";
import { useStudio } from "./Studio";

export function Hero() {
  const s = useStudio();
  const { current, playing } = s;
  const picks = ["harmattan-morning", "log-lady", "back-seat-window", "warehouse-lunch", "tunnel-vision"].map((x) => findLoop(x)!);
  const title = useRef<HTMLHeadingElement>(null);

  // The title is hit letter by letter: squash, hop, land. It is never hidden.
  useGSAP(() => {
    if (!canMove()) return;
    const split = new SplitText(title.current, { type: "words,chars" });
    gsap.timeline({ defaults: { stagger: 0.045 }, onComplete: () => split.revert() })
      .to(split.chars, { scaleY: 0.72, scaleX: 1.12, transformOrigin: "50% 85%", duration: 0.12, ease: "power2.in" }, 0.15)
      .to(split.chars, { y: "-0.22em", scaleY: 1.1, scaleX: 0.95, duration: 0.2, ease: "power2.out" }, 0.27)
      .to(split.chars, { y: 0, scaleY: 1, scaleX: 1, duration: 0.6, ease: "bounce.out" }, 0.47);
  }, { scope: title });

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1 ref={title}>Loops Drums Loops</h1>
        <p className="lead">
          {loops.length} drum loops you can play, change and take home as WAV or MIDI. Hit play, then click the drum to add or
          remove hits while it turns.
        </p>
        <button className="big-play" onClick={() => s.toggle(current.slug)}>
          <Icon name={playing ? "pause" : "play"} />
          {playing ? "Pause" : "Play"} {current.name}
        </button>
        <div className="picks" role="group" aria-label="Quick picks">
          {picks.map((l) => (
            <button key={l.slug} aria-pressed={current.slug === l.slug} onClick={() => s.play(l.slug)}>
              {l.genre}
            </button>
          ))}
        </div>
      </div>
      <figure className="hero-drum">
        <Drum loop={current} live detail onPad={(t, i) => s.togglePad(current.slug, t, i)} />
        <figcaption>
          One turn is one bar, starting at the top. The kick is the outer ring.{" "}
          <Link href={current.slug === MY_LOOP ? "/make" : `/loops/${current.slug}`}>Open in the step editor</Link>
        </figcaption>
      </figure>
    </section>
  );
}
