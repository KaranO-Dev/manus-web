<div align="center">
  <img src="./public/manus-banner.png" alt="MANUS: pinch the light to play" width="100%" />
</div>

# MANUS

Pinch the light to play. MANUS is a laser harp in the browser: the webcam finds your hands, you pinch one of eight beams of light to play a note, and the height of your hand shapes the sound. Hand tracking runs on your device, so nothing from the camera is uploaded.

**[Play it in your browser](https://manus.karano.me/play)** · [How it was made](https://karano.me/work/manus) · [Changelog](./CHANGELOG.md)

![The MANUS stage: two tracked hands over eight beams, with the voice, look and song panels on the right](./public/pwa/screen-wide.webp)

It plays best on a laptop with a webcam. Without a camera, the mouse and the keyboard reach every part of it. On a phone the controls stack under the stage and the page scrolls.

## Playing it

| You | MANUS |
|---|---|
| Move a hand left or right | Aims at one of the eight beams |
| Pinch thumb and index on a beam | Plays it. Hold the pinch and drag to strum |
| Raise or lower the hand | Sweeps the filter, moves the vowel between U and I, adds reverb and bends the pitch |
| Close the left hand for about half a second | Holds a low drone and plays a chord |
| Reach into the five buttons along the top | Changes the voice, the look, the scale, the drone or the tape loop |

The height range stops just under those five buttons, so playing a melody never changes a setting by accident. Every control has a key as well: `A S D F` and `J K L ;` play the beams, `1` to `6` pick a voice, and `?` lists the rest.

There are 12 voices in two banks, six looks for the camera picture, four backing loops to jam over, and three songs to play along with. In a song, a gem falls toward each beam, and catching it on the line scores it.

## How it works

Everything runs in one browser tab: camera, hand tracking, smoothing, gestures, then sound and picture.

- MediaPipe's Hand Landmarker finds 21 points on each hand, on the GPU, with the CPU as a fallback. The model and its WebAssembly, about 10 MB, load only when the camera turns on, so a first visit stays small. It runs on the page's thread, where it answers soonest; `?tracker=worker` moves it to a Web Worker. Gestures are read as each answer comes in, once per camera frame.
- Every point goes through a 1-Euro filter, which holds still while the hand is still and keeps up when it moves fast. The pinch is read from the points before the filter, so a note starts on the frame the fingers close. `lib/gestures.ts` turns the points into a beam, a pinch, a height and a fist. The pinch can be calibrated to a player's hand, and the browser remembers it.
- `lib/audio.ts` is the sound, in Web Audio. Each of the 12 voices has four sampled pitch zones (48 samples, rendered from Surge XT presets) layered with oscillators, plus a vowel filter, a drum machine with sidechain and a tape looper. The backing is scheduled on the audio clock up to 100 ms ahead, so a busy frame doesn't move the beat. Each chord has its own stretched take of the backing stem, so the stem keeps the tempo at any pitch. In Expert mode it follows an external MIDI clock.
- `lib/shader.ts` is a WebGL2 shader with six looks. It reads a mask of the hands, so the picture bends behind them while the hands stay sharp.
- `lib/camera.ts` picks the selfie camera that faces the player, including on a foldable with one camera per screen, and `lib/camera-fit.ts` crops the picture to the stage without stretching it.
- A service worker (`public/sw.js`) caches the app. Once opened, MANUS plays without a connection, and hand tracking works offline after the camera has been on once.

In Chrome on a Mac with a recorded hand, it runs at 56 frames a second, and a note is heard about 27 ms after it is triggered.

## Privacy

Camera frames and sound stay on the device. Vercel Web Analytics counts page views and a few steps of a first play, once per visit each: the camera turned on or refused, the first note, the first song, the first gem caught, and a browser coming back. It uses no cookies and never sees the camera or the sound. The full policy is at [/privacy](https://manus.karano.me/privacy).

## Run it

Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://127.0.0.1:3320, which opens the instrument at /play
npm run check      # type-check, lint, unit tests and build
```

## Test it

The browser tests run against a production build:

```bash
npm run build && npm run start -- --port 3322
npm run test:e2e   # in a second terminal
```

They drive Playwright's own Chromium (`npx playwright install chromium` once), never the Google Chrome installed on the machine, with WebGL in software and a fake camera, so the hand-tracking path runs headless. `E2E_ORIGIN=https://manus.karano.me npm run test:e2e` points them at the live app.

`npm run test:unit` runs the rest in Node, with no browser and no build: the gesture rules against a recorded hand, the camera crop, the stem stretch, the song clock, the structured data and the image credits. CI runs both on every push to `main` and every pull request.

Other scripts: `node scripts/render-banner.mjs` draws the banner above from its SVG, `node scripts/pwa-screenshots.mjs` takes the install sheet's screenshots from a running build, and `node scripts/credit.mjs` writes the author credit into every image the app serves.

## Layout

```
app/play/instrument.tsx    the console: controls, panels, keys, setlists
app/play/console.css       the console's styles, loaded at /play only
app/page.tsx               the root, which opens the instrument
app/privacy, app/licenses  the privacy policy and the third-party licences
components/StageCanvas.tsx camera, tracking loop, beams and the shader stage
lib/audio.ts               the sound engine
lib/beams.ts               the beams' names and keys, and the beam songs
lib/beat-clock.ts          the song clock that places the backing and the stem
lib/stretch.ts             the backing stem at another tempo or chord
lib/gestures.ts            smoothing and the gesture rules
lib/hand-pipeline.ts       from the tracker's hands to the stage's
lib/tracker.ts             hand tracking on the page or in a worker
lib/frame-clock.ts         one timeline for the camera's frames
lib/keys.ts, lib/modal-focus.ts  key and dialog helpers
lib/shader.ts              the six WebGL2 looks
lib/camera.ts              which selfie camera to open
lib/camera-fit.ts          the crop that keeps the picture's shape
lib/events.ts              the cookie-free play counters
lib/site.ts                the app's address, names and descriptions
lib/structured-data.ts     the structured data search engines read
public/sw.js               the service worker
public/samples             the rendered voices and loops
public/wasm, public/models MediaPipe's runtime and hand model, served by the app
tests/e2e                  Playwright tests in Chromium
tests/unit                 Node tests
```

## Credits and licence

Hand tracking is [MediaPipe](https://github.com/google-ai-edge/mediapipe) and its Hand Landmarker model, under the Apache License 2.0. The voices are renders of [Surge XT](https://surge-synthesizer.github.io/) presets. The fonts are Mona Sans and Monaspace by GitHub and Anybody by Etcetera Type Co, under the SIL Open Font License 1.1. Details and licence texts are in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) and [licenses/](./licenses).

MANUS itself is © 2026 Karan Oroumchi, all rights reserved. The code is published for reading. Copying or reusing it needs written permission; see [LICENSE](./LICENSE). To report a security problem, see [SECURITY.md](./SECURITY.md).

Designed and built by Karan Oroumchi, [karano.me](https://karano.me).
