# Loops Drums Loops

A drum loop library built with Next.js, React and TypeScript. Visitors can play loops, edit them on a step grid, and download them as WAV or MIDI.

All sounds are synthesised in the browser with the Web Audio API, so there are no audio files, no backend and no API keys.

## Run it

Needs Node 20.9 or newer.

    npm install
    npm run dev

Then open http://localhost:3000.

## Put it online

`npm run build` writes a static site to `out/`. Upload that folder to any static host, or import the project into Vercel or Netlify. Run `npm start` to check the built site locally.

On Vercel, `package.json` must be at the top level of what you upload. If it sits inside a folder, set Root Directory to that folder in the project's build settings, then redeploy.

The site expects to sit at the root of a domain. For a subfolder, set `basePath` in `next.config.ts`.

## Where things are

| Change | File |
| --- | --- |
| Loops, names, genres, tempos | `lib/loops.ts` |
| Drum sounds, kits, WAV and MIDI export | `lib/engine.ts` |
| Colours, type and layout | `app/globals.css` |
| Animation setup (GSAP) | `lib/motion.ts` |
| Header and footer | `components/Shell.tsx` |
| Saved edits, favourites, player state | `components/Studio.tsx` |

## Add a loop

Append an entry to `catalogue` in `lib/loops.ts`. The page, search and filters pick it up.

    {
      slug: "my-new-loop", name: "My New Loop", genre: "House", bpm: 124, swing: 0.1, kit: "Club", perc: "conga",
      about: "One line about it.",
      p: { kick: "X... X... X... X...", clap: ".... x... .... x...", hat: "..x. ..x. ..x. ..x." },
    }

`X` is loud, `x` is normal, `o` is quiet and `.` is silent. For a new genre, add a `--g-your-genre` colour in `app/globals.css`.
