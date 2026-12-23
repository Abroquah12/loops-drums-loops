import Link from "next/link";
import type { ReactNode } from "react";
import { PlayerBar } from "./PlayerBar";
import { StudioProvider } from "./Studio";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <StudioProvider>
      <header className="top">
        <Link href="/" className="logo">Loops Drums Loops</Link>
        <nav>
          <Link href="/#library">All loops</Link>
          <Link href="/make">Make your own</Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer>
        <p className="foot-big">Same four beats, different every time.</p>
        <p>Every sound here is synthesised in your browser. There are no samples from other records in any loop.</p>
        <nav aria-label="Footer">
          <Link href="/#library">All loops</Link>
          <Link href="/make">Make your own</Link>
        </nav>
      </footer>
      <PlayerBar />
    </StudioProvider>
  );
}
