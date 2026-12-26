import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");

describe("Scene Hotspot, DOM & Static Asset Contracts", () => {
  it("handles every 3D scene hotspot ID defined in src/scenes.js inside src/story.js", () => {
    const scenesSrc = fs.readFileSync(path.join(ROOT, "src/scenes.js"), "utf8");
    const storySrc = fs.readFileSync(path.join(ROOT, "src/story.js"), "utf8");

    const hotspotIds = [...scenesSrc.matchAll(/\{\s*id:\s*"([a-z0-9_]+)"\s*,\s*label:/g)].map((m) => m[1]);
    assert.ok(hotspotIds.length >= 40, `Expected >=40 hotspots across 10 scenes, found ${hotspotIds.length}`);

    for (const id of hotspotIds) {
      assert.ok(
        storySrc.includes(`"${id}"`),
        `Hotspot "${id}" defined in src/scenes.js has no handler in src/story.js!`
      );
    }
  });

  it("includes every DOM element ID queried by src/ui.js and src/main.js inside index.html", () => {
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const uiSrc = fs.readFileSync(path.join(ROOT, "src/ui.js"), "utf8");
    const mainSrc = fs.readFileSync(path.join(ROOT, "src/main.js"), "utf8");

    // Static page-level IDs queried via document.getElementById
    const staticIds = new Set();
    for (const src of [uiSrc, mainSrc]) {
      for (const m of src.matchAll(/document\.getElementById\("([^"]+)"\)/g)) {
        staticIds.add(m[1]);
      }
    }
    assert.ok(staticIds.size >= 15);
    for (const id of staticIds) {
      assert.ok(html.includes(`id="${id}"`), `DOM id="${id}" missing from index.html!`);
    }
  });

  it("bundles vendored Three.js ES modules cleanly with relative core import", () => {
    const threeMod = path.join(ROOT, "vendor/three.module.min.js");
    const threeCore = path.join(ROOT, "vendor/three.core.min.js");
    assert.ok(fs.existsSync(threeMod), "Missing vendor/three.module.min.js");
    assert.ok(fs.existsSync(threeCore), "Missing vendor/three.core.min.js");
    const content = fs.readFileSync(threeMod, "utf8");
    assert.ok(content.includes('./three.core.min.js'), "Three module must import local ./three.core.min.js");
  });

  it("preserves iPhone Safari viewport, touch-action, safe-area, and 4-walled room enclosure contracts", () => {
    const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const css = fs.readFileSync(path.join(ROOT, "css/styles.css"), "utf8");
    const scenesSrc = fs.readFileSync(path.join(ROOT, "src/scenes.js"), "utf8");

    assert.ok(html.includes("viewport-fit=cover"), "index.html must include viewport-fit=cover for iPhone notch");
    assert.ok(css.includes("touch-action: none"), "3D viewport must lock touch-action: none for iOS Safari");
    assert.ok(css.includes("100dvh"), "Layout must use 100dvh for collapsing iOS Safari toolbar");
    assert.ok(css.includes("safe-area-inset-bottom"), "Layout must respect iPhone Home Indicator safe-area-inset-bottom");
    assert.ok(scenesSrc.includes("d / 2"), "Indoor rooms must include the +Z 4th wall enclosure");
  });
});
