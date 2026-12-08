# Changelog

All notable changes to MANUS are listed here.

## [6.8.3] - 2026-12-08

### Changed
- The root opens the instrument at /play.
- Privacy policy pages load no analytics, and the policy says so. It also says that links to other sites are under those sites' policies.
- The privacy policy and the licences use the instrument's share card.
- The credit in the browser's console points to /licenses.
- The service worker doesn't keep a root page that only redirects.
- `countStep(name)` in `lib/events.ts` counts a step by any name. `count()` keeps the instrument's own steps.
- The manifest doesn't list any other app.
- The structured data lives in `lib/structured-data.ts`, and the share card in `lib/share-card.ts`.

### Tests
- `tests/unit/structured-data.spec.ts` covers the structured data. The browser tests check the manifest, the policy pages, security.txt and the text and data mining header.

### Security
- cross-spawn, which ESLint uses, is updated from 7.0.6 to 7.1.2 for two advisories about command injection on Windows (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh). Only the lint step runs it.

## [6.8.2] - 2026-12-08

### Tests
- The test that stops a riff counts notes from the moment of the stop. On a slow machine the second beat can sound before the click lands, which is not a fault.

## [6.8.0] - 2026-12-08

### Changed
- The instrument plays at /play, and installs open there. The manifest's `start_url` is /play and its `id` stays /, so an existing install remains the same app.
- The service worker is registered from /play.
- The console's styles moved to `app/play/console.css`, so only /play loads them.
- Page titles use the template "%s · MANUS", and phone numbers, addresses and emails are no longer turned into links on iOS.
- The share poster for /play is now `public/cards/play.jpg`.
- The console's support address is privacy@karano.me.

### Added
- The manifest has a launch handler that focuses an open app window.

### Tests
- The console's end-to-end tests and `scripts/pwa-screenshots.mjs` open /play.
- The smoke test checks the manifest's new fields, the title template and the format-detection meta.

## [6.7.3] - 2026-11-26

### Changed
- Fills under white labels are a little deeper: vermilion is #d42a1e and blue is #1f63d6, for contrast ratios of 5.06:1 and 5.51:1. This covers lit toolbar buttons and pads, the SIMPLE and EXPERT tabs, the guide's CLOSE and TRY buttons and the badges. Beams, lamps, rails and the stage keep their colours.

### Tests
- The fill test checks the new colours.

## [6.7.0] - 2026-11-26

### Added
- A privacy policy at /privacy, linked from the console. It says what the analytics record (no cookies, page views and the seven steps of play), lists each setting kept in local storage, says what the service worker keeps for offline play, and repeats that camera frames are read in the browser and never sent.
- A licences page at /licenses with the hand tracker's runtime and model (Apache License 2.0) and the three fonts (SIL Open Font License 1.1), each with its full text.
- A switch in the guide that turns the keyboard shortcuts off, for screen reader, switch and speech-input users. Escape still closes a dialog, and the choice is kept.
- A "The sound is off." notice on the stage, with a button that turns the sound on.
- A page for addresses that don't exist, with a link back to the console.
- `/.well-known/security.txt` says where to report a security problem.
- The browser's console opens with a credit: who made MANUS and where its licences are.

### Changed
- Space presses a button reached with Tab, as on any page. After a mouse click on a button, Space is still the drone.
- While the guide, the lesson or the score card is open, no shortcut works behind it. The score card takes focus when it opens and gives it back when it closes.
- Screen readers hear which voice, bank, look, scale, song, riff and chord is on. Sequencer steps are named by step and beam, and the playing step is marked as current.
- Where sixteen steps would be under 24 pixels wide, they take two rows of eight.
- Samples load as needed: the drone, the active voice and the playing riff's stem first, the rest when picked or a few seconds later. The first camera tap no longer asks for 53 files at once.
- White labels on blue and vermilion sit on deeper fills (#1f66d1 and #d92b20) for 5.4:1 and 4.9:1 contrast.
- Credit and support links on the console are 24 pixels tall to tap.
- The stage's shader compiles off the main thread where the browser supports `KHR_parallel_shader_compile`, which removes a stall of about 380 ms on the first visit.
- On a phone, the optics header keeps "[FX 1-6]" in one piece.

### Fixed
- The camera stayed on, light and all, in a background tab or a minimised window. It now stops there and opens again when MANUS is back in view.
- After a call, Siri or an alarm, the sound could stay off until a reload. MANUS now asks for the sound back whenever it isn't running, when the page shows again and at the next tap or key.
- Hand tracking that failed to load stayed failed until a reload. TRY AGAIN, or turning the camera off and on, now loads it again.
- A sample that failed to load left its voice on the synth for the rest of the visit. The next note that needs it asks again, waiting 2 seconds after the first failure and longer after each one, up to a minute.

### Tests
- The shortcuts switch, Space on a focused button, and nothing playing behind an open dialog.
- The score card is modal and has focus. Voices and banks are pressed one at a time, and steps are named by step and beam.
- Steps are at least 24 pixels square at 375 and 1440 pixels wide, and [FX 1-6] stays on one line at 375.
- Camera tracks end in a hidden tab and a live one returns with it. A model that fails to download shows the alert, and TRY AGAIN loads hand tracking.
- A suspended sound shows the notice, and its button restores the sound. The first note asks for at most six samples.
- /privacy, /licenses, their links on the console, the 404 page and the contrast of the fills under white labels.

## [6.6.4] - 2026-11-17

### Added
- A support line on the console beside the credit, with a contact email. On a phone it sits on its own line.

### Tests
- The support email shows, opens the mail app, and keeps the page from scrolling sideways on a desktop and a phone.

## [6.6.2] - 2026-11-17

### Changed
- Next.js 16.4.6, from 16.4.2. It fixes a security advisory (GHSA-mfr8-8qww-v76h) about functions cached with `'use cache'` and called through `unstable_cache`, which MANUS doesn't use, so the app was never exposed.

## [6.6.0] - 2026-11-11

### Changed
- FX-VI is Lumen Haze, in place of Vitrum Sacrum. The room goes dark and fills with haze lit from above the stage, hands cast shafts of light and shadow, and the eight beams flare when played. A patch saved with Vitrum Sacrum opens with Lumen Haze.
- The other five looks are materials instead of tints on the camera picture: glass shards (Mirror Dimension), parchment with ruled lines (Rubric Vellum), lapis stone with gold flecks (Lapis Vortex), engraved cut lines (1480 Woodcut) and liquid chrome (Liquid Mercury). Each look draws the hand's edge in its own material. In headless Chrome on an M4 Pro every look holds 60 frames a second with the hand tracker running.
- The backing plays on the audio clock. Every drum, bass note and chart note is scheduled up to 100 ms ahead at its step's exact time, so the kicks of a 120 BPM riff come 500 ms apart instead of 467 to 533 ms. A change of song, tempo, chord or voice reschedules what hasn't sounded yet. The stage lights each chart note as it sounds.
- The stem stays on the drums under every chord. Each chord has its own take of the stem, stretched to keep the song's tempo at the new pitch, and a chord change crossfades to it in 25 ms. Before, the stem was pitched by playing it faster or slower and drifted off the beat. After a stutter or a tempo change the stem rejoins the song clock.
- A song and its stem start 15 ms after the button, so the first kick and the stem's first beat land together.
- Gestures are read as soon as the tracker answers, once per camera frame. The tracker always gets the newest frame, the camera picture goes to the GPU once per camera frame, and the stage's easing is timed in sixtieths of a second, so a 120 Hz screen moves at the same speed. The footer shows how long a gesture took to be seen next to how long a note took to be heard.
- The pinch is read from the fingertips before smoothing, so a note starts on the frame the fingers close. Each hand keeps its own slot from frame to frame, so two hands that cross don't swap pinches. A hand that has just come into view plays nothing for 120 ms, and one-frame tracker mistakes play nothing.
- `?tracker=worker` runs hand tracking in a Web Worker. On an M4 Pro the page thread was fastest (27 ms from frame to gesture), so it stays the default.

### Fixed
- The camera's background no longer shows as a pale outline around each finger.
- The seams of Mirror Dimension and the leading of Vitrum Sacrum no longer show as dots in the middle of each glass cell.
- Note ripples use the console's four channel colours. The fourth was an emerald the console doesn't use.
- The stretched stem's beats land on time. They had been early by up to 31 ms and now land within 1 ms.
- The lesson and the gesture guide behave as dialogs: focus goes in when they open, Tab stays inside, and focus returns to what opened them.
- Keys go by position, so shortcuts sit in the same place on AZERTY, QWERTZ and Dvorak. Nothing plays while you type in a text field or compose with an input method.
- Two fingers on a touch screen strum on their own, and lifting one no longer ends the other's strum. A press on a stage button no longer plays the beam underneath. On a phone a vertical swipe over the stage still scrolls the page.
- When the browser takes the WebGL context away, the stage builds itself again once it returns instead of staying blank. Its textures, buffer and program are freed when it closes.
- The page re-renders only when something it shows changes.

### Added
- Node tests in `tests/unit` for the gesture rules (played against a recorded hand in `tests/fixtures/hands.json`), the frame clock, the song clock and where a stretched stem's beats land. `tests/e2e/keys.spec.ts` covers the keys and the dialogs.

## [6.5.15] - 2026-11-11

### Changed
- Every response says `tdm-reservation: 1`, and `/.well-known/tdmrep.json` states the same: text and data mining is reserved.

## [6.5.14] - 2026-10-31

### Fixed
- A riff played at another tempo loops without a gap. The stretched backing stem used to leave the last 500 to 1,150 samples of every loop silent at 96 BPM, with a dip in level either side of the seam. The stretch now goes round the loop. A stem is left unstretched only at exactly its own tempo, where within 1.5% it used to drift against the chart.

### Changed
- The stretch lives in `lib/stretch.ts`, with Node tests for the take's length, a steady level through the seam, and a tone that loops cleanly before and after.

## [6.5.13] - 2026-10-31

### Changed
- The tagline is "Pinch the light to play", in the page title, the share image, the README and the banner. It replaces "An instrument you play with your hands".

## Earlier releases

### 6.0.0 to 6.5.12
- Songs and scoring. A continuous song clock drives a falling-note highway with PERFECT, GREAT and GOOD hits, a combo multiplier and a score card with Replay misses. There is a song book (Field Song, Harbor and Night Step) with a tempo for each song and riff, and a 32-note Play Along.
- Backing tempo time-stretches the loop, so a slower BPM keeps the original pitch. Also added: pinch calibration, four patch slots, a four-song setlist and MIDI clock input.
- Expert micro-faders for attack, release, sub, drive, chorus and tempo. The theremin can be turned off, and its height now sweeps the full range.
- Every toolbar button has a key, shown as a small keycap. Control keys and knobs work from the keyboard, and screen readers hear the state of toggles.
- MANUS installs as an app and plays offline through a service worker. Hand tracking downloads only when the camera is first turned on, so a first visit costs about 470 KB instead of about 9.5 MB.
- Layouts for phones, short laptops and phones held sideways. The camera picture keeps its true shape on any stage, the camera follows the screen in use on foldable phones, and a camera that stops on its own comes back.
- Page views and the first steps of play are counted without cookies.
- The repository gained a LICENSE, THIRD_PARTY_NOTICES.md, SECURITY.md, a new README, CI that runs the type check, lint, build and browser tests, and unit and end-to-end tests.

### 5.x
- 5.0.0: Pinch to play became the default, with a PINCH PLAY and GLIDE STRUM switch. An open hand aims silently, a pinch plucks a beam, and a held pinch strums across beams.
- Studio sound controls: a stereo chorus, a sub-harmonic oscillator and an ADSR envelope, with `HYBRID` (a studio sample under a stereo unison synth) as the default voice.
- EXPERT mode unlocks the six-parameter synth, the 16-step beam sequencer, the scale selector and WebMIDI output.
- The Surge XT backing stems returned, locked to the active chord root and in step with the sequencer. The HUD became five pills (voice, optics, scale, drone, tape) and the gesture guide was rebuilt with four diagrams and audition buttons.

### 4.x
- 4.0.0: A falling-note highway on the eight beams, and HAND GUIDE, a play-along mode with a target ring on each note.
- Hand roles during a riff: the left hand sets the four-chord progression and a fist starts a stutter, and the right hand sweeps the filter, the vowel talkbox and the reverb.
- A SIMPLE and EXPERT mode switch. The pre-baked loops were replaced by a real-time 16-step beam sequencer playing four riffs through any of the 12 voices.

### 3.x
- 3.0.0: A multi-zone sample engine, a formant talkbox vowel filter, a sidechain drum sequencer, auto-strum and the theremin height axis.
- 3.2.0: Bank B brought the soundpack to 12 multi-sampled instruments, with a bank selector, a live oscilloscope in the readout and four knobs that respond to drag, scroll and double-click reset.
- Third-party brand and artist names were replaced with original ones throughout. The edge mouse was removed, so the left hand no longer triggers false pointer events.

### 2.x
- 2.0.0: A WebGL2 Mirror Dimension look that separates the hands from the background, 1-Euro adaptive landmark smoothing, a WebMIDI output and a WebM video and audio performance recorder.
