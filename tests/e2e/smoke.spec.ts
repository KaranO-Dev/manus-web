import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/** The release being tested, as humans.txt and the console credit name it */
const VERSION: string = JSON.parse(readFileSync("package.json", "utf8")).version;

/*
  Browser checks of the first-visit lesson, the toolbar keys, the song score card, the theremin switch, the E4
  knob, text fit at common screen sizes, the bottom bar, installing and offline use, and what search engines and
  language models read.
*/

/** Open the page with the first-visit lesson already seen and no saved settings; a reload in the same tab keeps what the page saved */
async function open(page: Page) {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("e2e.init")) {
      sessionStorage.setItem("e2e.init", "1");
      localStorage.clear();
      localStorage.setItem("manus.lesson.seen", "1");
    }
  });
  await page.goto("/");
  await expect(page.locator(".oled-note-big")).toBeVisible();
  // The display is drawn on the server and shows before the page listens for keys
  await expect(page.locator("html[data-keys=on]")).toBeAttached();
}

// With WebGL in software the page can be busy for a few seconds after the first key starts the sound
const SLOW = 15_000;

const theremin = (page: Page) => page.locator('.ctrl-btn[aria-pressed]', { hasText: "THEREMIN" });
const e1 = (page: Page) => page.getByRole("slider", { name: /^E1 THEREMIN/ });

/** Every place text can be cut or run out of its box */
function findCutText() {
  const out: string[] = [];
  for (const n of document.querySelectorAll<HTMLElement>(".te-key-name")) {
    if (!n.offsetParent) continue;
    if (n.scrollHeight > n.clientHeight + 1) out.push(`tile name cut: ${n.textContent}`);
    if (n.scrollWidth > n.clientWidth + 1) out.push(`tile name cut sideways: ${n.textContent}`);
    // and no word split over two lines
    const text = n.firstChild;
    for (const m of text?.nodeType === Node.TEXT_NODE ? text.textContent!.matchAll(/\S+/g) : []) {
      const r = document.createRange();
      r.setStart(text!, m.index);
      r.setEnd(text!, m.index + m[0].length);
      if (new Set([...r.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top))).size > 1) out.push(`word broken: ${m[0]}`);
    }
  }
  for (const t of document.querySelectorAll<HTMLElement>(".pad-top > span:first-child, .rail-name")) {
    if (t.offsetParent && t.scrollWidth > t.clientWidth + 1) out.push(`label cut: ${t.textContent}`);
  }
  for (const box of document.querySelectorAll<HTMLElement>(".tactile-pad, .te-key, .knob-socket, .ctrl-btn, .rail-key")) {
    const b = box.getBoundingClientRect();
    if (!b.width) continue;
    for (const c of box.querySelectorAll<HTMLElement>("span, strong, .te-key-name")) {
      const r = c.getBoundingClientRect();
      if (!r.width || getComputedStyle(c).visibility === "hidden") continue;
      if (r.right > b.right + 1 || r.left < b.left - 1 || r.bottom > b.bottom + 1) out.push(`outside its key: ${c.textContent}`);
    }
  }
  for (const col of document.querySelectorAll<HTMLElement>(".rack-column, .stage-column, .topbar, .finger-matrix")) {
    const cr = col.getBoundingClientRect();
    for (const c of col.children) if (c.getBoundingClientRect().right > cr.right + 1) out.push(`wider than its column: ${c.className}`);
  }
  // the footer's note and every key with its name, inside the footer and each pair on one line
  const footer = document.querySelector<HTMLElement>(".footerbar");
  if (footer) {
    const fr = footer.getBoundingClientRect();
    for (const c of footer.querySelectorAll<HTMLElement>(":scope > *, .kbd-pair, .kbd-tag")) {
      const r = c.getBoundingClientRect();
      if (r.right > fr.right + 1 || r.bottom > fr.bottom + 1) out.push(`outside the footer: ${c.textContent}`);
      if (c.classList.contains("kbd-pair") && r.height > 22) out.push(`key split from its name: ${c.textContent}`);
    }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1 || document.body.scrollWidth > innerWidth + 1) out.push("page scrolls sideways");
  return [...new Set(out)];
}

test("the first-visit lesson steps forward and back, closes with Start playing, and stays closed", async ({ page }) => {
  await page.goto("/");
  const lesson = page.getByRole("dialog", { name: "Aim, then pinch" });
  await expect(lesson).toBeVisible();
  await expect(page.locator(".lesson-head")).toContainText("Lesson 1 of 3");
  await expect(lesson.getByRole("button", { name: "BACK" })).toHaveCount(0);

  await lesson.getByRole("button", { name: "NEXT" }).click();
  await expect(page.getByRole("heading", { name: "Catch the gem on the white line" })).toBeVisible();
  await page.getByRole("button", { name: "BACK" }).click();
  await expect(page.getByRole("heading", { name: "Aim, then pinch" })).toBeVisible();

  await page.getByRole("button", { name: "NEXT" }).click();
  await page.getByRole("button", { name: "NEXT" }).click();
  // the main key reads Start playing on the last step and stays a dark key under the pointer
  const start = page.getByRole("button", { name: "START PLAYING" });
  await start.hover();
  expect(await start.evaluate((b) => getComputedStyle(b).backgroundColor)).not.toBe("rgb(255, 255, 255)");
  await start.click();
  await expect(page.locator(".lesson")).toHaveCount(0);

  await page.reload();
  await expect(page.locator(".oled-note-big")).toBeVisible();
  await expect(page.locator(".lesson")).toHaveCount(0);
});

// Plays Field Song from the keys, so some gems are caught and some missed, then stops it
test("stopping a song opens its score card, and Replay misses plays that song again", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: /PLAY ALONG/ }).click();
  const keys = ["a", "s", "d", "f", "j", "k", "l", ";"];
  for (let i = 0; i < 70; i++) {
    await page.keyboard.press(keys[i % keys.length]);
    await page.waitForTimeout(110);
  }
  await page.getByRole("button", { name: /STOP SONG/ }).click();

  const card = page.getByRole("dialog", { name: /^\d{6}$/ });
  await expect(card).toBeVisible();
  await expect(card).toHaveAttribute("aria-modal", "true");
  await expect.poll(() => card.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  await expect(card.locator(".lesson-head")).toContainText("Field Song");
  // all 32 beats of the song, not the first 16
  await expect(card.locator(".recap-lamps span")).toHaveCount(32);
  const replay = card.getByRole("button", { name: "REPLAY MISSES" });
  if (await replay.count()) {
    await replay.click();
    await expect(page.getByRole("button", { name: /STOP SONG/ })).toBeVisible();
  } else {
    await page.keyboard.press("Escape");
  }
  await expect(card).toHaveCount(0);
});

test("every toolbar button has a key, written on it, that does what the button does", async ({ page }) => {
  await open(page);
  const buttons = page.locator(".topbar-actions .ctrl-btn");
  for (let i = 0; i < (await buttons.count()); i++) {
    const b = buttons.nth(i);
    const key = await b.getAttribute("aria-keyshortcuts");
    expect(key, await b.innerText()).toBeTruthy();
    await expect(b.locator(".key-hint")).toBeVisible();
  }

  for (const [key, label] of [
    ["p", "PLAY RIFF"],
    ["n", "PLAY ALONG"],
    ["i", "PINCH PLAY"],
    ["t", "THEREMIN"],
    ["e", "RECALL"],
    ["q", "QUANTIZE"],
    ["Space", "DRONE"],
  ]) {
    const b = buttons.filter({ hasText: label }).first();
    const before = await b.getAttribute("data-active");
    await page.keyboard.press(key);
    await expect(b, `${key} turns ${label} over`).not.toHaveAttribute("data-active", before ?? "");
    await page.keyboard.press(key);
    await expect(b, `${key} turns ${label} back`).toHaveAttribute("data-active", before ?? "");
  }

  await page.keyboard.press("x");
  await expect(page.getByRole("tab", { name: "EXPERT" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("x");
  await expect(page.getByRole("tab", { name: "SIMPLE" })).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("w");
  await expect(page.getByRole("dialog", { name: "Aim, then pinch" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".lesson")).toHaveCount(0);
});

test("the page loads with no errors", async ({ page, baseURL }) => {
  const local = !baseURL?.startsWith("https://");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    // only Vercel serves /_vercel/insights, so on a local build Web Analytics' script 404s
    if (local && /\/_vercel\/insights\//.test(`${m.text()} ${m.location().url}`)) return;
    errors.push(m.text());
  });
  await open(page);
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test("the console shows a support email, the contact the App Store's Support URL points to", async ({ page }) => {
  for (const size of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(size);
    await open(page);
    const support = page.getByRole("link", { name: "Support: hello@karano.me" });
    await expect(support).toBeVisible();
    await expect(support).toHaveAttribute("href", "mailto:hello@karano.me");
    // It stays inside the page, with no sideways scroll
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test("hand tracking downloads only when the camera is turned on", async ({ page }) => {
  const tracking: string[] = [];
  page.on("request", (r) => {
    if (/\/(wasm|models)\//.test(r.url())) tracking.push(r.url());
  });
  await open(page);
  await page.waitForTimeout(2000);
  expect(tracking).toEqual([]);
  await expect(page.getByText("1€ VISION // OFF")).toBeVisible();

  // the fake camera: pressing OPEN CAM loads the runtime and the model, and tracking gets ready
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller))).toBe(true);
  await page.getByRole("button", { name: /OPEN CAM/ }).click();
  await expect(page.getByText("1€ VISION // READY")).toBeVisible({ timeout: 45_000 });
  expect(tracking.some((u) => u.endsWith("/models/hand_landmarker.task"))).toBe(true);
  // and from then on the tracker is kept, so hand tracking works offline too. Writing the 7.8 MB model to the
  // cache takes longer than the default 5 s on a slower machine, such as GitHub's Linux runner
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          for (const name of await caches.keys())
            if (await (await caches.open(name)).match("/models/hand_landmarker.task")) return true;
          return false;
        }),
      { timeout: 30_000 }
    )
    .toBe(true);
});

test("the theremin switch turns height off, is remembered, and toggles with T", async ({ page }) => {
  await open(page);
  const button = theremin(page);
  const width = (await button.boundingBox())!.width;
  await expect(button).toHaveAttribute("aria-pressed", "true");

  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".oled-param").first()).toContainText("OFF");
  await expect(e1(page)).toHaveAttribute("aria-disabled", "true");
  // the label swaps without the button changing width, so the toolbar does not jump
  expect((await button.boundingBox())!.width).toBeCloseTo(width, 0);

  await page.reload();
  await expect(theremin(page)).toHaveAttribute("aria-pressed", "false");

  await page.locator("body").press("t");
  await expect(theremin(page)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".oled-param").first()).toContainText("72");
});

test("the E4 knob sets the reverb from the keyboard", async ({ page }) => {
  await open(page);
  const e4 = page.getByRole("slider", { name: "E4 REVERB" });
  await expect(e4).toHaveAttribute("aria-valuenow", "50");
  const readout = page.locator(".oled-param", { hasText: "REVERB" }).locator("strong");
  const before = Number(await readout.textContent());
  await e4.focus();
  await page.keyboard.press("PageUp");
  await expect(e4).toHaveAttribute("aria-valuenow", "60");
  await expect.poll(async () => Number(await readout.textContent())).toBeGreaterThan(before);
});

for (const [width, height] of [
  [1440, 900],
  [1366, 768],
  [1024, 768],
  [412, 961],
  [375, 812],
  [320, 568],
] as const) {
  test(`no text is cut at ${width}×${height}, simple and expert`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    expect(await page.evaluate(findCutText)).toEqual([]);
    await page.getByRole("tab", { name: "EXPERT" }).click();
    expect(await page.evaluate(findCutText)).toEqual([]);
  });
}

// The bar at the bottom of the stage: the hint never cut, the controls one height on one line, and all of it
// clear of the white line's notes, upright and sideways
for (const [width, height] of [
  [1440, 900],
  [1366, 768],
  [1100, 800],
  [1024, 768],
  [375, 667],
  [667, 375],
  [320, 568],
] as const) {
  test(`the stage's bottom bar stays whole and under the white line at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const bar = await page.evaluate(() => {
      const stage = document.querySelector(".stage-viewport")!.getBoundingClientRect();
      const hint = document.querySelector<HTMLElement>(".hud-hint")!;
      const controls = [...document.querySelectorAll<HTMLElement>(".hud-actions .hud-pill")];
      const row = document.querySelector(".stage-bottom-pills")!.getBoundingClientRect();
      const h = stage.height;
      // the white line, as the draw loop places it, and the note names under it (drawn 16px down, and the check allows 3px more)
      const strike = 0.172 * h + 14 + (h - 14 - (0.172 * h + 14)) * 0.78;
      return {
        hintCut: hint.offsetParent !== null && (hint.scrollWidth > hint.clientWidth + 1 || hint.scrollHeight > hint.clientHeight + 1),
        heights: [...new Set(controls.map((c) => Math.round(c.getBoundingClientRect().height)))],
        overflow: Math.max(...controls.map((c) => c.getBoundingClientRect().right)) - row.right,
        clearance: document.querySelector(".stage-bottom")!.getBoundingClientRect().top - (stage.top + strike + 19),
      };
    });
    expect(bar.hintCut).toBe(false);
    expect(bar.heights).toHaveLength(1);
    expect(bar.overflow).toBeLessThanOrEqual(1);
    expect(bar.clearance).toBeGreaterThanOrEqual(0);
  });
}

test("it installs as an app: every icon and screenshot an install needs, and the home-screen settings", async ({ page, request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.id).toBe("/");
  expect(manifest.display).toBe("standalone");
  const icons = manifest.icons.map((i: { sizes: string; purpose?: string }) => `${i.sizes} ${i.purpose ?? "any"}`);
  expect(icons).toEqual(expect.arrayContaining(["192x192 any", "512x512 any", "512x512 maskable"]));
  expect(manifest.screenshots.map((s: { form_factor: string }) => s.form_factor).sort()).toEqual(["narrow", "wide"]);
  for (const { src } of [...manifest.icons, ...manifest.screenshots]) expect((await request.get(src)).status(), src).toBe(200);

  await open(page);
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute("content", "MANUS");
  await expect(page.locator('meta[name="mobile-web-app-capable"]')).toHaveAttribute("content", "yes");
});

test("offline: once opened it opens again, and a mouse player's visit keeps no hand tracker", async ({ page, context }) => {
  await open(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  const kept = await page.evaluate(async () => {
    const paths: string[] = [];
    for (const name of await caches.keys()) for (const r of await (await caches.open(name)).keys()) paths.push(new URL(r.url).pathname);
    return paths;
  });
  expect(kept).toContain("/");
  expect(kept.some((p) => /^\/(wasm|models)\//.test(p))).toBe(false);

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".oled-note-big")).toBeVisible();
  await expect(page.locator(".hud-hint")).toBeVisible();
  await context.setOffline(false);
});

// Only Vercel serves the analytics script, so this runs against the live site (E2E_ORIGIN=https://manus.karano.me).
// Vercel serves it from a random path on the site, named in the tag. The script sends no page views from an
// automated browser (it checks navigator.webdriver), so the view itself is checked by hand in a normal browser.
test("visits are counted: the analytics script is added and loads", async ({ page, baseURL }) => {
  test.skip(!baseURL?.startsWith("https://"), "a local build has no analytics script to load");
  await open(page);
  const tag = page.locator('script[data-sdkn^="@vercel/analytics"]');
  await expect(tag).toHaveCount(1, { timeout: 30_000 });
  const src = await tag.getAttribute("src");
  expect(src).toMatch(/^\/.+\/script\.js$/);
  expect((await page.request.get(src!)).status()).toBe(200);
});

test("search engines and language models get what they need", async ({ page, request }) => {
  const llms = await request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  expect(llms.headers()["content-type"]).toContain("text/plain");
  expect(await llms.text()).toMatch(/^# MANUS/);

  await open(page);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld["@type"]).toBe("WebApplication");
  expect(ld["@id"]).toBe("https://manus.karano.me/#app");
  expect(ld.sameAs).toContain("https://karano.me/work/manus");
  expect(ld.author["@id"]).toBe("https://karano.me/#person");
  expect(ld.offers.price).toBe("0");

  // Every page in the sitemap says when it last changed: the home page, the two apps' privacy policies, the site's, and the licences
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const pages = sitemap.match(/<loc>/g) ?? [];
  expect(pages).toHaveLength(5);
  expect(sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}/g)).toHaveLength(pages.length);
});

test("crawlers that gather AI training data are turned away, and search is not", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/User-Agent: GPTBot\n(User-Agent: .+\n)*Disallow: \//);
  expect(robots).toMatch(/User-Agent: \*\nAllow: \//);
  expect(robots).not.toContain("Googlebot");

  const home = await request.get("/");
  expect(home.headers()["tdm-reservation"]).toBe("1");
  const tdmrep = await request.get("/.well-known/tdmrep.json");
  expect(tdmrep.status()).toBe(200);
  expect(await tdmrep.json()).toEqual([{ location: "/*", "tdm-reservation": 1 }]);
});

test("the Apple apps' privacy policy has its own page, indexed and in the sitemap", async ({ page, request }) => {
  expect(await (await request.get("/sitemap.xml")).text()).toContain("https://manus.karano.me/apple/privacy");

  await page.setViewportSize({ width: 375, height: 812 });
  const response = await page.goto("/apple/privacy");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("MANUS for iPhone, iPad and Mac: privacy policy");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://manus.karano.me/apple/privacy");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("MANUS privacy policy");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld["@type"]).toBe("WebPage");
  expect(ld.about["@id"]).toBe("https://manus.karano.me/#app");
  // MANUS makes no network connections: the hand tracker's built-in report to Google is blocked before it connects
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /makes no network connections/);
  const short = page.locator("section").filter({ has: page.getByRole("heading", { name: "The short version" }) });
  await expect(short).toContainText("MANUS blocks it before it can connect, so nothing is sent.");
  await expect(page.getByRole("heading", { name: /report from the hand tracker/ })).toHaveCount(0);
  const links = page.locator("section").filter({ has: page.getByRole("heading", { name: "Links" }) });
  await expect(links).toContainText("MANUS asks a grown-up to answer a multiplication question");
  // It points to the Android policy, and the contact is the same
  await expect(page.getByRole("link", { name: "its own policy" })).toHaveAttribute("href", "/android/privacy");
  await expect(page.getByRole("link", { name: "privacy@karano.me" })).toHaveAttribute("href", "mailto:privacy@karano.me");

  const contact = page.getByRole("heading", { name: "Contact" });
  await contact.scrollIntoViewIfNeeded();
  await expect(contact).toBeInViewport();
  const box = await page.locator(".policy").evaluate((el) => [el.scrollWidth, el.clientWidth]);
  expect(box[0]).toBeLessThanOrEqual(box[1]);
});

test("the Android app's privacy policy has its own page, indexed and in the sitemap", async ({ page, request }) => {
  expect(await (await request.get("/sitemap.xml")).text()).toContain("https://manus.karano.me/android/privacy");

  await page.setViewportSize({ width: 375, height: 812 });
  const response = await page.goto("/android/privacy");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("MANUS for Android: privacy policy");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://manus.karano.me/android/privacy");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("MANUS privacy policy");
  // The page is about the app, by its @id; the app's own markup stays on the home page
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld["@type"]).toBe("WebPage");
  expect(ld.about["@id"]).toBe("https://manus.karano.me/#app");
  expect(ld.dateModified).toBe("2026-11-26");
  // The text of MANUS for Android 1.2.3: its date, and the grown-up's question before the credit line's two links
  await expect(page.locator(".policy-effective")).toContainText("Effective 26 November 2026.");
  const links = page.locator("section").filter({ has: page.getByRole("heading", { name: "Links" }) });
  await expect(links).toContainText('"Read how it was made" opens karano.me/work/manus');
  await expect(links).toContainText("MANUS asks a grown-up to answer a multiplication question");
  await expect(page.getByRole("link", { name: "privacy@karano.me" })).toHaveAttribute("href", "mailto:privacy@karano.me");

  // The console locks the page, so the policy scrolls in its own box, all the way down and never sideways
  const contact = page.getByRole("heading", { name: "Contact" });
  await contact.scrollIntoViewIfNeeded();
  await expect(contact).toBeInViewport();
  const box = await page.locator(".policy").evaluate((el) => [el.scrollWidth, el.clientWidth]);
  expect(box[0]).toBeLessThanOrEqual(box[1]);
});

test("selected keys say so: one voice at a time, the bank, and the steps with the playing one marked", async ({ page }) => {
  await open(page);
  const voices = page.getByRole("group", { name: /Voices, bank A/ });
  await expect(voices.locator('button[aria-pressed="true"]')).toHaveCount(1);
  const other = voices.getByRole("button").nth(0);
  await expect(other).toHaveAttribute("aria-pressed", "false");
  await other.click();
  await expect(other).toHaveAttribute("aria-pressed", "true");
  await expect(voices.locator('button[aria-pressed="true"]')).toHaveCount(1);

  const bank = page.getByRole("group", { name: "Voice bank" });
  await expect(bank.locator("button[aria-pressed]")).not.toHaveCount(0);
  await expect(bank.locator('button[aria-pressed="true"]')).toHaveCount(1);

  await page.keyboard.press("x");
  await expect(page.getByRole("tab", { name: "EXPERT" })).toHaveAttribute("aria-selected", "true");
  const steps = page.getByRole("group", { name: "16-Step Beam Sequencer" });
  await expect(steps.getByRole("button")).toHaveCount(16);
  await expect(steps.getByRole("button", { name: /^Step 1, beam #\d+$/ })).toHaveCount(1);

  // a riff plays: exactly one step is the current one
  await page.keyboard.press("p");
  await expect.poll(() => steps.locator('[aria-current="step"]').count(), { timeout: 15_000 }).toBe(1);
});

for (const [width, height] of [
  [375, 812],
  [1440, 900],
] as const) {
  test(`every step key is at least 24 px square at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    await page.keyboard.press("x");
    const cells = page.locator(".step-cell");
    await expect(cells).toHaveCount(16);
    await cells.first().scrollIntoViewIfNeeded();
    const boxes = [];
    for (let i = 0; i < 16; i++) boxes.push((await cells.nth(i).boundingBox())!);
    for (const [i, b] of boxes.entries()) {
      expect(b.width, `step ${i + 1} width`).toBeGreaterThanOrEqual(24);
      expect(b.height, `step ${i + 1} height`).toBeGreaterThanOrEqual(24);
    }
    if (width === 375) {
      // two rows of eight
      const rows = new Set(boxes.map((b) => Math.round(b.y)));
      expect(rows.size).toBe(2);
      for (const y of rows) expect(boxes.filter((b) => Math.round(b.y) === y)).toHaveLength(8);
    }
  });
}

test("the site's privacy policy and the licences have their own pages", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("https://manus.karano.me/privacy");
  expect(sitemap).toContain("https://manus.karano.me/licenses");

  await page.setViewportSize({ width: 375, height: 812 });
  const response = await page.goto("/privacy");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle("MANUS website: privacy policy");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://manus.karano.me/privacy");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("MANUS privacy policy");
  await expect(page.locator('.policy a[href="/android/privacy"]').first()).toBeAttached();
  await expect(page.locator('.policy a[href="/apple/privacy"]').first()).toBeAttached();
  await expect(page.locator('a[href="mailto:privacy@karano.me"]').first()).toBeAttached();
  await expect(page.locator(".policy")).toContainText("manus.shortcuts");

  const licences = await page.goto("/licenses");
  expect(licences?.status()).toBe(200);
  await expect(page).toHaveTitle("MANUS: third-party licences");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Third-party licences");
  const blocks = page.locator("pre.policy-licence");
  await expect(blocks).toHaveCount(4);
  const texts = await blocks.allTextContents();
  expect(texts.some((t) => t.includes("Apache License"))).toBe(true);
  expect(texts.some((t) => t.includes("SIL OPEN FONT LICENSE"))).toBe(true);
  const box = await page.locator(".policy").evaluate((el) => [el.scrollWidth, el.clientWidth]);
  expect(box[0]).toBeLessThanOrEqual(box[1]);
});

test("the console links to the privacy policy and the licences", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("link", { name: "Privacy", exact: true })).toHaveAttribute("href", "/privacy");
  await expect(page.getByRole("link", { name: "Licences", exact: true })).toHaveAttribute("href", "/licenses");
});

// The script is not served on the apps' own privacy policies, which say "no analytics" about the apps
test("the analytics script is on the site's pages and not on the apps' privacy policies", async ({ page }) => {
  const tag = page.locator('script[data-sdkn^="@vercel/analytics"]');
  await page.goto("/privacy");
  await expect(tag).toHaveCount(1, { timeout: 15_000 });
  for (const path of ["/android/privacy", "/apple/privacy"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(tag, path).toHaveCount(0);
  }
});

test("the sound is stopped under the page: a pill says so, and its button turns it back on", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __ctxs: AudioContext[]; AudioContext: typeof AudioContext };
    w.__ctxs = [];
    const Real = w.AudioContext;
    w.AudioContext = class extends Real {
      constructor(...args: ConstructorParameters<typeof AudioContext>) {
        super(...args);
        w.__ctxs.push(this);
      }
    } as typeof AudioContext;
  });
  await open(page);
  await page.keyboard.press("a");
  const state = () => page.evaluate(() => (window as unknown as { __ctxs: AudioContext[] }).__ctxs[0]?.state);
  await expect.poll(state, { timeout: SLOW }).toBe("running");
  await page.evaluate(() => (window as unknown as { __ctxs: AudioContext[] }).__ctxs[0].suspend());

  const pill = page.getByRole("status").filter({ hasText: "The sound is off." });
  await expect(pill).toBeVisible({ timeout: SLOW });
  await pill.getByRole("button", { name: "TAP TO TURN IT ON" }).click();
  await expect.poll(state, { timeout: SLOW }).toBe("running");
  await expect(pill).toHaveCount(0);
});

test("samples load on demand: a first note fetches a handful, not all of them", async ({ page }) => {
  const samples: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/samples/surge/")) samples.push(r.url());
  });
  await open(page);
  await page.keyboard.press("a");
  await page.waitForTimeout(2000);
  expect(samples.length).toBeLessThanOrEqual(6);
});

test("an address with no page answers 404 and leads back to the console", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Not found | MANUS");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Not found");
  await expect(page.getByRole("link", { name: "Back to MANUS" })).toHaveAttribute("href", "/");
});

test("humans.txt names who made it, and security.txt says where to report a problem", async ({ request }) => {
  const humans = await request.get("/humans.txt");
  expect(humans.status()).toBe(200);
  expect(humans.headers()["content-type"]).toContain("text/plain");
  const text = await humans.text();
  expect(text).toContain("Karan Oroumchi");
  expect(text).toContain(VERSION);

  const security = await request.get("/.well-known/security.txt");
  expect(security.status()).toBe(200);
  expect(security.headers()["content-type"]).toContain("text/plain");
  const body = await security.text();
  expect(body).toContain("Contact: mailto:hello@karano.me");
  expect(body).toMatch(/^Expires: .+/m);
});

test("the browser's console starts with the credit, logged and not as a warning or an error", async ({ page }) => {
  const messages: { type: string; text: string }[] = [];
  page.on("console", (m) => messages.push({ type: m.type(), text: m.text() }));
  await open(page);
  expect(messages.length).toBeGreaterThan(0);
  expect(messages[0].type).toBe("log");
  expect(messages[0].text).toContain(`MANUS ${VERSION}`);
  expect(messages[0].text).toContain("humans.txt");
});

// White labels sit on these two fills, the same as the apps': the orange is #d42a1e and the blue #1f63d6
test("an active toolbar key and the active mode tab use the fills white text reads on", async ({ page }) => {
  await open(page);
  const key = page.locator('.topbar-actions .ctrl-btn[data-active="true"]').first();
  await expect(key).toBeVisible();
  await expect.poll(() => key.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe("rgb(212, 42, 30)");
  const tab = page.locator('.mode-tab[data-active="true"]').first();
  await expect.poll(() => tab.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe("rgb(31, 99, 214)");
});

for (const [width, height] of [
  [1440, 900],
  [375, 812],
] as const) {
  test(`the legend's links are at least 24 px tall at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const links = page.locator(".topbar-credit");
    expect(await links.count()).toBeGreaterThan(0);
    for (let i = 0; i < (await links.count()); i++) {
      const b = (await links.nth(i).boundingBox())!;
      expect(b.height, await links.nth(i).innerText()).toBeGreaterThanOrEqual(24);
    }
  });
}

test("the optics header keeps [FX 1–6] on one line at 375 px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page);
  const span = page.locator("span.nowrap", { hasText: "[FX 1–6]" }).first();
  await expect(span).toBeAttached();
  expect(await span.evaluate((s) => s.getClientRects().length)).toBe(1);
});
