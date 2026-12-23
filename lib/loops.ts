// The whole catalogue lives here. To add a loop, append an entry to `catalogue`.
//
// Patterns read left to right, one character per step:
//   X  accent    x  normal hit    o  ghost note    .  rest
// Spaces are only for reading. 16 characters = one bar of sixteenths,
// 12 characters = one bar of triplets. Every row in a loop has the same length.

export const TRACKS = ["kick", "snare", "clap", "hat", "open", "perc"] as const;
export type Track = (typeof TRACKS)[number];
export type Kit = "Deep" | "Room" | "Dusty" | "Club";
export type Perc = "conga" | "rim" | "shaker" | "log" | "bell";
export type Pattern = Record<Track, number[]>; // velocity per step, 0 to 1

export type Loop = {
  slug: string;
  name: string;
  genre: string;
  bpm: number;
  swing: number; // 0 to 0.5, how late every second step lands
  kit: Kit;
  perc: Perc;
  about: string;
  pattern: Pattern;
};

export const TRACK_LABEL: Record<Track, string> = {
  kick: "Kick",
  snare: "Snare",
  clap: "Clap",
  hat: "Closed hat",
  open: "Open hat",
  perc: "Percussion",
};

export const PERC_LABEL: Record<Perc, string> = {
  conga: "Conga",
  rim: "Rimshot",
  shaker: "Shaker",
  log: "Log drum",
  bell: "Bell",
};

export const trackLabel = (loop: Loop, t: Track) =>
  t === "perc" ? PERC_LABEL[loop.perc] : TRACK_LABEL[t];

export const KITS: Kit[] = ["Deep", "Room", "Dusty", "Club"];
export const PERCS = Object.keys(PERC_LABEL) as Perc[];

const VELOCITY: Record<string, number> = { X: 1, x: 0.75, o: 0.35, ".": 0 };

type Entry = Omit<Loop, "pattern"> & { p: Partial<Record<Track, string>> };

function toLoop({ p, ...rest }: Entry): Loop {
  const rows = Object.entries(p).map(
    ([t, s]) => [t, [...s.replace(/\s/g, "")].map((c) => VELOCITY[c] ?? 0)] as const,
  );
  const steps = rows[0][1].length;
  if (rows.some(([, r]) => r.length !== steps))
    throw new Error(`Loop "${rest.slug}": every row needs the same number of steps`);
  const pattern = Object.fromEntries(
    TRACKS.map((t) => [t, rows.find(([k]) => k === t)?.[1] ?? Array(steps).fill(0)]),
  ) as Pattern;
  return { ...rest, pattern };
}

const catalogue: Entry[] = [
  {
    slug: "harmattan-morning", name: "Harmattan Morning", genre: "Afrobeats", bpm: 104, swing: 0.12, kit: "Deep", perc: "shaker",
    about: "A steady kick, a snare that leans across it, and a shaker that never sits down.",
    p: { kick: "X... x... x... x...", snare: "...x ..x. ...x ..x.", hat: "..x. ..x. ..x. ..x.", open: ".... .... .... ..x.", perc: "XoxoXoxoXoxoXoxo" },
  },
  {
    slug: "osu-after-dark", name: "Osu After Dark", genre: "Afrobeats", bpm: 98, swing: 0.16, kit: "Room", perc: "conga",
    about: "Half-lit and patient. The conga answers the snare instead of doubling it.",
    p: { kick: "X..x ..x. ..x. ....", snare: "...X ..x. ...X ..x.", hat: "x.x. x.x. x.x. x.xo", perc: "..o. .x.. x.o. .xX." },
  },
  {
    slug: "trotro-shuffle", name: "Trotro Shuffle", genre: "Highlife", bpm: 116, swing: 0.1, kit: "Room", perc: "bell",
    about: "The bell carries the timeline. Everything else hangs off it.",
    p: { kick: "X... .... x.x. ....", snare: "...o x... ...o x..o", hat: "x.x. x.x. x.x. x.x.", perc: "X..x ..x. ..x. x..." },
  },
  {
    slug: "palm-wine-six", name: "Palm Wine Six", genre: "Highlife", bpm: 108, swing: 0, kit: "Room", perc: "bell",
    about: "Twelve steps to the bar, with the long bell pattern over a two-feel kick.",
    p: { kick: "X.. ... X.. ..x", snare: "... X.. ... X..", hat: "x.x x.x x.x x.x", perc: "X.x .xx .x. x.x" },
  },
  {
    slug: "log-lady", name: "Log Lady", genre: "Amapiano", bpm: 112, swing: 0.14, kit: "Club", perc: "log",
    about: "Soft four on the floor, with a log drum that leans into the gaps.",
    p: { kick: "x... x... x... x...", clap: ".... .... .... x...", hat: "xoxoxoxoxoxoxoxo", open: "..x. ..x. ..x. ..x.", perc: "...X ..x. .X.x ..X." },
  },
  {
    slug: "sunday-yard", name: "Sunday Yard", genre: "Amapiano", bpm: 110, swing: 0.18, kit: "Deep", perc: "log",
    about: "Sparser than most. Leave room for keys and it does the rest.",
    p: { kick: "x... x... x... x...", snare: ".... ..o. .... ..o.", hat: "o.xo o.xo o.xo o.xo", perc: "X... ...X ..x. ...." },
  },
  {
    slug: "back-seat-window", name: "Back Seat Window", genre: "Hip hop", bpm: 88, swing: 0.24, kit: "Dusty", perc: "rim",
    about: "Lazy swing, heavy backbeat, one kick arriving early on purpose.",
    p: { kick: "X..x .... ..x. ....", snare: ".... X..o .o.. X...", hat: "x.x. x.x. x.x. x.x.", open: ".... .... .... ..x.", perc: ".... .... ...o ...." },
  },
  {
    slug: "corner-tape", name: "Corner Tape", genre: "Hip hop", bpm: 92, swing: 0.2, kit: "Dusty", perc: "shaker",
    about: "Busy kick, plain snare. Made to be chopped.",
    p: { kick: "X.x. ..x. .xx. ....", snare: ".... X... .... X..o", hat: "x.xo x.x. x.xo x.x.", perc: "..o. ..o. ..o. ..o." },
  },
  {
    slug: "slow-elevator", name: "Slow Elevator", genre: "Trap", bpm: 72, swing: 0, kit: "Deep", perc: "rim",
    about: "Long sub kick and a hat line that stutters into beat four.",
    p: { kick: "X..x .... ..X. .x..", snare: ".... .... X... ....", clap: ".... .... X... ....", hat: "xxxx x.xx xxxx xoXo", open: ".... ..x. .... ....", perc: ".... ...x .... ...x" },
  },
  {
    slug: "glass-knuckles", name: "Glass Knuckles", genre: "Trap", bpm: 75, swing: 0, kit: "Club", perc: "bell",
    about: "Clipped and cold, with a bell on the off-beats.",
    p: { kick: "X... ..x. ...x ..x.", clap: ".... X... .... X...", hat: "x.xx x.x. xxxx x.x.", perc: "..x. .... ..x. ...." },
  },
  {
    slug: "warehouse-lunch", name: "Warehouse Lunch", genre: "House", bpm: 124, swing: 0.1, kit: "Club", perc: "conga",
    about: "Four on the floor, off-beat open hat, conga keeping the middle warm.",
    p: { kick: "X... X... X... X...", clap: ".... x... .... x...", hat: "x.ox x.ox x.ox x.ox", open: "..X. ..X. ..X. ..X.", perc: "...x .o.. x..o .x.." },
  },
  {
    slug: "stairwell", name: "Stairwell", genre: "House", bpm: 122, swing: 0.2, kit: "Room", perc: "rim",
    about: "Shuffled hats and a rimshot that skips every second beat.",
    p: { kick: "X... X... X... X..o", clap: ".... X... .... X...", hat: "xoxx oxxo xoxx oxxo", perc: "...x .... .x.. ..x." },
  },
  {
    slug: "pressure-room", name: "Pressure Room", genre: "Techno", bpm: 134, swing: 0, kit: "Club", perc: "rim",
    about: "Straight, relentless, and mostly kick.",
    p: { kick: "X..o X..o X..o X..o", clap: ".... .... .... x...", hat: "oxox oxox oxox oxox", open: "..x. ..x. ..x. ..x.", perc: "...x ..x. .x.. x..." },
  },
  {
    slug: "night-bus-140", name: "Night Bus 140", genre: "Techno", bpm: 140, swing: 0, kit: "Deep", perc: "bell",
    about: "A rolling low end with a bell going round in threes.",
    p: { kick: "X... X... X... X...", snare: ".... .... .... ..o.", hat: "..x. ..x. ..x. ..x.", perc: "x..x ..x. .x.. x..x" },
  },
  {
    slug: "tunnel-vision", name: "Tunnel Vision", genre: "Drum and bass", bpm: 174, swing: 0, kit: "Room", perc: "shaker",
    about: "The classic two-step, with ghosts between the backbeats.",
    p: { kick: "X... .... ..X. ....", snare: ".... X..o .o.. X..o", hat: "x.x. x.x. x.x. x.x.", perc: ".o.o .o.o .o.o .o.o" },
  },
  {
    slug: "paper-chase-172", name: "Paper Chase 172", genre: "Drum and bass", bpm: 172, swing: 0.06, kit: "Dusty", perc: "rim",
    about: "A broken pattern that sounds chopped from an old record. It isn't.",
    p: { kick: "X.x. .... ..xx ....", snare: ".... X..o .o.. ..X.", hat: "x.x. x.x. x.x. x.x.", open: ".... .... .... x..." },
  },
  {
    slug: "tight-trousers", name: "Tight Trousers", genre: "Funk", bpm: 102, swing: 0.08, kit: "Room", perc: "conga",
    about: "Ghost notes everywhere. Play it quietly and it still moves.",
    p: { kick: "X.x. ..x. ..x. .x..", snare: ".o.o X..o .o.o X..o", hat: "Xoxo Xoxo Xoxo Xo.o", open: ".... .... .... ..x.", perc: "...x .... x... .x.." },
  },
  {
    slug: "one-drop-veranda", name: "One Drop Veranda", genre: "Reggae", bpm: 74, swing: 0.18, kit: "Room", perc: "rim",
    about: "Nothing on the one. Kick and rim land together on beat three.",
    p: { kick: ".... .... X... ....", hat: "x.X. x.X. x.X. x.X.", open: ".... .... .... ..o.", perc: ".... ..o. X... .o.." },
  },
];

export const loops: Loop[] = catalogue.map(toLoop);
export const genres = [...new Set(loops.map((l) => l.genre))];
export const findLoop = (slug: string) => loops.find((l) => l.slug === slug);

export const MY_LOOP = "my-loop";
export const blankLoop: Loop = toLoop({
  slug: MY_LOOP, name: "My loop", genre: "Yours", bpm: 100, swing: 0, kit: "Room", perc: "conga",
  about: "Your own loop.",
  p: { kick: "X... .... X... ....", snare: ".... X... .... X...", hat: "x.x. x.x. x.x. x.x." },
});

/** Seconds from the start of the bar to a given step. A bar is always four beats. */
export function stepTime(loop: Loop, step: number) {
  const steps = loop.pattern.kick.length;
  const dur = barSeconds(loop) / steps;
  return step * dur + (step % 2 ? loop.swing * dur : 0);
}
export const barSeconds = (loop: Loop) => (60 / loop.bpm) * 4;
