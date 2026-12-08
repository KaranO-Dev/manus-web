import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { FIELD_SONG as ENGINE_FIELD_SONG, MODES } from "../../lib/audio";
import { BEAMS, BEAM_COLOURS, FIELD_SONG } from "../../lib/beams";

/*
  Runs in Node, with no browser: lib/beams.ts names the beams apart from the sound engine, so a page can draw them
  before the engine loads. The names must match what the engine plays, and the keys what the console uses
*/

test("the beams are the console's first scale, D Dorian: the same notes and names, left hand first", () => {
  const dorian = MODES.find((m) => m.id === "dorian")!;
  expect(BEAMS.map((b) => b.note)).toEqual([...dorian.solmizationLeft, ...dorian.solmizationRight]);
  expect(BEAMS.map((b) => b.name)).toEqual([...dorian.noteNamesLeft, ...dorian.noteNamesRight]);
});

test("the beams' keys are the console's beam keys, in order", () => {
  const console = readFileSync("app/play/instrument.tsx", "utf8");
  const codes = (name: string) => JSON.parse(console.match(new RegExp(`const ${name} = (\\[[^\\]]+\\])`))![1]) as string[];
  expect(BEAMS.map((b) => b.code)).toEqual([...codes("LEFT_CODES"), ...codes("RIGHT_CODES")]);
  expect(BEAMS.map((b) => b.cap)).toEqual(["A", "S", "D", "F", "J", "K", "L", ";"]);
});

test("the riff is the engine's own Field Song, and every beam has a channel colour", () => {
  expect(FIELD_SONG).toBe(ENGINE_FIELD_SONG);
  expect(FIELD_SONG.every((i) => i >= 0 && i < BEAMS.length)).toBe(true);
  expect(BEAM_COLOURS).toHaveLength(4);
});
