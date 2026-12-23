import Link from "next/link";
import { Hero } from "./Hero";
import { Library } from "./Library";
import { RollingDrum } from "./RollingDrum";

export function Home() {
  return (
    <>
      <Hero />
      <Library />
      <section className="make-band with-drum">
        <div>
          <h2>Nothing quite right? Start from an empty drum.</h2>
          <p>
            Pick a kit, tap in a pattern, set the swing, then download it as a WAV for your track or MIDI for your own sounds.
          </p>
          <Link href="/make" className="solid">
            Make your own loop
          </Link>
        </div>
        <RollingDrum />
      </section>
    </>
  );
}
