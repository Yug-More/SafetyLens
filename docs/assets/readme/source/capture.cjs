// Run from the root of a disposable build. No live installation or provider.
const { createRequire } = require("node:module");
const { resolve, join } = require("node:path");
const { randomBytes, createHash } = require("node:crypto");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs");
const assert = require("node:assert/strict");
const pause = require("node:timers/promises").setTimeout;
const { chromium, expect } = createRequire(resolve("frontend/package.json"))("@playwright/test");
const [model, out] = process.argv.slice(2).map(p => resolve(p));
const path = name => join(out, name);
const api = "http://127.0.0.1:8107";
const ui = "http://127.0.0.1:3100";
const python = resolve("backend/.venv/bin/python");
const digest = file => createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const tools = name => join(__dirname, name);
const password = randomBytes(24).toString("hex");
const env = {
  PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: out,
  MPLCONFIGDIR: path("mpl"), NEXT_TELEMETRY_DISABLED: "1",
  SAFETYLENS_E2E_PASSWORD: password, DETECTOR_API_TOKEN: randomBytes(32).toString("hex"),
  DETECTOR_CAMERA_IDS: "cam-03", AI_PROVIDER: "demo", AI_DEMO_MODE: "true",
};
const processes = [];
async function start(cmd, args, url, options = {}) {
  const child = spawn(cmd, args, { env, stdio: "inherit", ...options });
  processes.push(child);
  for (let i = 0; i < 100; i++) {
    await pause(200);
    assert.equal(child.exitCode, null, "Local test server stopped");
    if (await fetch(url).then(r => r.ok).catch(() => false)) return;
  }
  throw Error("Test server did not start");
}
async function capture(page) {
  page.setDefaultTimeout(15000);
  const button = name => page.getByRole("button", { name, exact: true });
  const shot = async (name, target) => {
    await pause(350);
    await target.screenshot({ path: path(name + ".png"), animations: "disabled" });
  };
  const article = title => page.getByText(title, { exact: true }).first().locator("xpath=ancestor::article[1]");
  const data = async url => {
    const res = await page.request.get(api + "/api/" + url);
    assert.equal(res.ok(), true, url);
    return (await res.json()).data;
  };
  await page.goto(ui);
  await page.getByLabel("Username", { exact: true }).fill("qa-admin");
  await page.getByLabel("Password", { exact: true }).fill(password);
  await button("Sign in").click();
  await page.getByRole("heading", { name: "Operations overview" }).waitFor();
  const me = await data("auth/me");
  const config = await page.request.put(api + "/api/cameras/cam-03", {
    headers: { "X-CSRF-Token": me.csrf_token, Origin: ui },
    data: { name: "Camera 03", location: "Synthetic replay", source_kind: "replay",
      source: path("scene.mp4"), enabled: true,
      policy: { sample_fps: 12, pre_event_seconds: 3, post_event_seconds: 2,
        detectors: ["fall", "camera_health"] } }
  });
  assert(config.ok(), "Replay configuration rejected");
  execFileSync("detector/.venv/bin/python", [tools("observe.py"), "--backend", api,
    "--camera-ids", "cam-03", "--pose-model", model, "--state-dir", out, "--max-seconds", "30"],
    { env: { ...env, PYTHONPATH: resolve("detector/src") }, stdio: "inherit", timeout: 60000 });
  const samples = JSON.parse(fs.readFileSync(path("observations.json")));
  const incidents = samples.filter(s => s.event);
  assert.equal(incidents.length, 1);
  const event = incidents[0].event;
  assert(event.trigger_signals.includes("rapid_drop"));
  let message;
  await expect.poll(async () => {
    message = await data("detector/events/" + event.event_id);
    return message.analysis_code;
  }, { timeout: 20000 }).toBeTruthy();
  const code = message.analysis_code;
  await page.reload();
  await page.getByRole("button", { name: /Notifications, / }).click();
  const link = page.locator('a[href*="' + code + '"]').filter({ hasText: "Review Incident" }).first();
  await link.waitFor();
  await shot("alert", page.getByText("Operator alerts", { exact: true }).locator("../.."));
  await link.click();
  await button("Confirm Incident").waitFor();
  const video = page.locator("video").first();
  const clip = video.locator("xpath=ancestor::article[1]");
  await video.evaluate(async v => { v.muted = true; await v.play(); });
  await expect.poll(() => video.evaluate(v => v.currentTime)).toBeGreaterThan(0);
  await video.evaluate(v => v.pause());
  await page.mouse.move(1, 1);
  const seek = async time => {
    await video.evaluate((v, time) => new Promise(done => {
      v.onseeked = () => requestAnimationFrame(() => requestAnimationFrame(done));
      v.currentTime = time;
    }), time);
  };
  await seek(0.7);
  await shot("standing", clip);
  await seek(event.occurred_at_seconds);
  await shot("down", clip);
  await shot("confirm", article("Incident confirmation"));
  await shot("evidence", article("Strongest evidence"));
  const grid = clip.locator("../..");
  const box = await grid.boundingBox();
  const top = box.y + await page.evaluate(() => scrollY) - 8;
  const region = { x: box.x - 8, y: top, width: box.width + 16, height: 342 };
  await page.screenshot({ path: path("review.png"), fullPage: true, clip: region });
  await button("Confirm Incident").click();
  const approve = button("Approve selected actions");
  await expect(approve).toBeEnabled();
  await page.screenshot({ path: path("workspace.png"), fullPage: true,
    clip: { ...region, height: 512 } });
  await shot("procedures", article("Matched procedures"));
  const cite = page.getByRole("button", { name: /^Citation / }).first();
  await cite.click();
  await shot("citation", cite.locator("xpath=ancestor::li[1]"));
  const actions = article("Response plan actions").getByRole("checkbox");
  const count = await actions.count();
  for (let i = 1; i < count; i++) await actions.nth(i).uncheck();
  await expect(actions.first()).toBeChecked();
  await cite.click();
  await shot("selected", article("Response plan actions").locator("li").first());
  await approve.click();
  const dialog = name => button(name).locator("xpath=ancestor::*[@role='dialog' or @role='alertdialog'][1]");
  await shot("approve", dialog("Confirm approval"));
  await button("Confirm approval").click();
  await button("Run approved actions").click();
  await shot("execute", dialog("Execute simulated actions"));
  await button("Execute simulated actions").click();
  const download = page.getByRole("link", { name: "Download PDF" });
  await download.waitFor();
  await shot("results", article("Simulated execution status"));
  await shot("download", download.locator("xpath=ancestor::article[1]"));
  await page.getByText("Technical details", { exact: true }).click();
  await shot("audit", page.getByText("Audit timeline", { exact: true }).locator(".."));
  const pdf = await page.request.get(await download.getAttribute("href"));
  const bytes = await pdf.body();
  assert.equal(bytes.subarray(0,4).toString(), "%PDF");
  fs.writeFileSync(path("incident.pdf"), bytes);
  const workflow = await data("analyses/" + code + "/workflow");
  const audit = await data("incidents/" + workflow.incident_code + "/audit");
  assert(audit.length >= 4);
  const receipt = { model: digest(model), input: digest(path("scene.mp4")),
    event: event.event_id, video: message.asset_code, analysis: code, incident: workflow.incident_code,
    seconds: event.occurred_at_seconds, signals: event.trigger_signals, audit: audit.length,
    report: digest(path("incident.pdf")), selected: 1, proposed: count };
  console.log(receipt);
  fs.writeFileSync(path("receipt.json"), JSON.stringify(receipt, null, 2));
}
async function main() {
  assert.equal(digest(model), "59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a");
  fs.mkdirSync(out, { mode: 0o700 });
  fs.mkdirSync(path("input"));
  execFileSync(process.execPath, [tools("fixture.cjs"), path("input")]);
  const ffmpeg = execFileSync(python, ["-c", "import imageio_ffmpeg as ff;print(ff.get_ffmpeg_exe())"]).toString().trim();
  execFileSync(ffmpeg, ["-loglevel", "error", "-framerate", "12", "-i", path("input/%d.png"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "15", path("scene.mp4")]);
  for (const url of [api, ui]) {
    try { await fetch(url, { signal: AbortSignal.timeout(1500) }); }
    catch (error) { if (error.cause?.code === "ECONNREFUSED") continue; throw error; }
    throw Error("Use free loopback ports 8107 and 3100");
  }
  await start(python, ["scripts/e2e_backend.py"], api + "/api/health");
  await start(process.execPath, ["server.js"], ui, { cwd: resolve("frontend/.next/standalone"),
    env: { PATH: env.PATH, HOME: env.HOME, HOSTNAME: "127.0.0.1", PORT: "3100", NEXT_TELEMETRY_DISABLED: "1" } });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1392, height: 940 }, deviceScaleFactor: 2 });
    await capture(page);
  } finally { await browser.close(); }
}
main().finally(() => processes.forEach(child => child.kill()));
