/*
  The eight beams as the console sets them up first, and the beam songs, with no sound engine attached, so a page
  can draw the beams and run a song before it loads lib/audio.ts. lib/audio.ts takes the songs from here, and a unit
  test keeps the names in step with its Dorian scale.
*/

/** One beam: its key on the keyboard, its note in D Dorian, what the console calls it, and its header on the stage */
export interface Beam {
  code: string;
  cap: string;
  note: string;
  name: string;
  head: string;
}

/** Left to right: the four chord beams (left hand) and the four lead beams (right hand) */
export const BEAMS: readonly Beam[] = [
  { code: "KeyA", cap: "A", note: "D3", name: "Root I", head: "CHORD I" },
  { code: "KeyS", cap: "S", note: "F3", name: "bIII", head: "CHORD bVI" },
  { code: "KeyD", cap: "D", note: "G3", name: "IV", head: "CHORD IV" },
  { code: "KeyF", cap: "F", note: "A3", name: "V", head: "CHORD V" },
  { code: "KeyJ", cap: "J", note: "C4", name: "bVII", head: "BEAM #5" },
  { code: "KeyK", cap: "K", note: "D4", name: "Oct I", head: "BEAM #6" },
  { code: "KeyL", cap: "L", note: "F4", name: "bIII'", head: "BEAM #7" },
  { code: "Semicolon", cap: ";", note: "A4", name: "V'", head: "BEAM #8" },
];

/** The console's four channel colours, by finger: index, middle, ring, little. Each hand's four beams take them in turn */
export const BEAM_COLOURS = ["#2D7FF9", "#F5A623", "#E2E0DA", "#FF3B2F"] as const;

/** Field Song: 32 beats (8 bars of 4/4), one beam index (0..7) per beat */
export const FIELD_SONG: number[] = [
  5, 1, 2, 3, 3, 2, 1, 0, 5, 4, 3, 2, 1, 2, 3, 5, 7, 6, 5, 4, 4, 5, 6, 7, 7,
  6, 5, 3, 2, 1, 0, 5,
];

/** Harbor: 32 beats that start on the lowest beam, reach the top beam and come back down */
export const HARBOR_SONG: number[] = [
  0, 1, 2, 3, 5, 3, 2, 1, 0, 2, 3, 5, 6, 5, 3, 1, 4, 5, 6, 7, 6, 5, 4, 3, 5,
  3, 2, 1, 0, 1, 3, 5,
];

/** Night Step: 32 beats that open on a high beam and walk down to the lowest one within the first eight */
export const NIGHT_SONG: number[] = [
  5, 7, 6, 4, 5, 3, 2, 0, 1, 2, 3, 5, 7, 6, 5, 4, 3, 1, 0, 2, 3, 5, 6, 7, 5,
  4, 3, 2, 1, 0, 2, 5,
];
