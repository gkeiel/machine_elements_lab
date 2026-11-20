import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../js/app.js", import.meta.url), "utf8");

test("interface keeps gear and belt simulations in separate workspaces", () => {
  assert.match(html, /data-simulation="gears"/);
  assert.match(html, /data-simulation="belt"/);
  assert.match(html, /id="gear-fields"/);
  assert.match(html, /id="belt-fields"/);
  assert.match(html, /id="d1"/);
  assert.match(html, /id="d2"/);
  assert.match(app, /calculateGearPair/);
  assert.match(app, /calculateBeltDrive/);
  assert.match(html, /data-simulation="supports"/);
  assert.match(html, /id="support-fields"/);
  assert.match(html, /id="shaft-span"/);
  assert.match(app, /calculateSupportedShaft/);
});


