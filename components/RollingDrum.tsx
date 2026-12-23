"use client";

import { useRef } from "react";
import { blankLoop } from "@/lib/loops";
import { canMove, gsap, useGSAP } from "@/lib/motion";
import { Drum } from "./Drum";

/** A drum that rolls in from the right as the page scrolls. */
export function RollingDrum() {
  const box = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (!canMove()) return;
    const el = box.current!;
    const distance = () => window.innerWidth * 0.55;
    gsap.from(el.firstElementChild, {
      x: distance,
      // Turn exactly as far as a wheel this size would over that distance.
      rotation: () => (distance() / (Math.PI * el.offsetWidth)) * 360,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "center 55%", scrub: 0.6, invalidateOnRefresh: true },
    });
  }, { scope: box });
  return <div className="rolling" ref={box}><Drum loop={blankLoop} detail /></div>;
}
