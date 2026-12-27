import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  makeBoxCollider,
  pointInsideAnyCollider,
  resolveCameraColliders,
  resolveCircleColliders,
  stepActorWithCollision,
} from "../src/collision.js";
import { CLUE_LOUPES, hasClueLoupe } from "../src/clues.js";

const ROOT = path.resolve(import.meta.dirname, "..");

describe("3D Collision Detection, Steering & Close-Up Clue Loupes", () => {
  it("pushes actors smoothly outside solid furniture colliders and room bounds", () => {
    const piano = makeBoxCollider("piano", -1.2, -2.1, 2.05, 1.85, 1.65);
    const bounds = { minX: -5.2, maxX: 5.2, minZ: -3.9, maxZ: 3.9 };

    // Attempting to stand dead-center inside the Steinway gets pushed strictly outside
    const resolved = resolveCircleColliders({ x: -1.2, z: -2.1 }, 0.34, [piano], bounds);
    assert.equal(pointInsideAnyCollider(resolved.x, resolved.z, 0.33, [piano]), null);

    // Attempting to walk past room walls clamps cleanly inside bounds
    const clamped = resolveCircleColliders({ x: 99, z: -99 }, 0.34, [piano], bounds);
    assert.ok(clamped.x <= bounds.maxX - 0.34 + 1e-4);
    assert.ok(clamped.z >= bounds.minZ + 0.34 - 1e-4);
  });

  it("steers an actor around an obstacle without ever penetrating it", () => {
    const sofa = makeBoxCollider("sofa", 0, 0, 2.4, 1.0, 1.0);
    const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
    let pos = { x: 0, z: 2.0 };
    const target = { x: 0, z: -2.0 };

    for (let step = 0; step < 160; step++) {
      const res = stepActorWithCollision(pos, target, 0.08, 0.34, [sofa], bounds);
      pos = { x: res.x, z: res.z };
      assert.equal(
        pointInsideAnyCollider(pos.x, pos.z, 0.32, [sofa]),
        null,
        `step ${step} penetrated sofa at (${pos.x.toFixed(2)}, ${pos.z.toFixed(2)})`
      );
      if (Math.hypot(target.x - pos.x, target.z - pos.z) < 0.25) break;
    }

    assert.ok(
      Math.hypot(target.x - pos.x, target.z - pos.z) < 0.35,
      `actor should steer around sofa to reach target, ended at (${pos.x.toFixed(2)}, ${pos.z.toFixed(2)})`
    );
  });

  it("blocks eye-level camera against tall columns/racks while letting it glide above low furniture", () => {
    const rack = makeBoxCollider("rack", 0, -4.0, 3.0, 0.9, 3.2);
    const lowTable = makeBoxCollider("table", 0, 0, 1.2, 1.2, 0.9, { blocksCamera: true });

    // Eye-level camera colliding with tall wine rack gets pushed back cleanly
    const camTall = { x: 0, y: 1.8, z: -3.7 };
    resolveCameraColliders(camTall, 0.28, [rack]);
    assert.ok(camTall.z >= rack.maxZ + 0.27);

    // Overhead camera glides cleanly over a low table without interference
    const camHigh = { x: 0, y: 2.2, z: 0 };
    resolveCameraColliders(camHigh, 0.28, [lowTable]);
    assert.equal(camHigh.x, 0);
    assert.equal(camHigh.z, 0);
  });

  it("defines 6 valid interactive forensic close-up clue loupes linked to real scene hotspots", () => {
    const scenesSrc = fs.readFileSync(path.join(ROOT, "src", "scenes.js"), "utf8");
    const ids = Object.keys(CLUE_LOUPES);
    assert.equal(ids.length, 6);

    for (const id of ids) {
      assert.equal(hasClueLoupe(id), true);
      assert.ok(scenesSrc.includes(`id: "${id}"`), `Clue loupe ${id} should match a hotspot in src/scenes.js`);
      const clue = CLUE_LOUPES[id];
      assert.ok(clue.points.length >= 2, `${id} should have at least 2 interactive forensic points`);
      for (const pt of clue.points) {
        assert.ok(pt.x > 5 && pt.x < 95 && pt.y > 5 && pt.y < 95, `${id}.${pt.id} pin inside board`);
        assert.ok(pt.note && pt.comment, `${id}.${pt.id} has forensic note and comment`);
      }
    }
    assert.equal(hasClueLoupe("nonexistent_hotspot"), false);
  });

  it("keeps every scene's colliders array present and every hotspot walkPos strictly outside colliders", () => {
    const scenesSrc = fs.readFileSync(path.join(ROOT, "src", "scenes.js"), "utf8");
    const fnMatches = [...scenesSrc.matchAll(/^function (build[A-Z]\w+)\(/gm)].filter(
      (m) => m[1] !== "buildRoomShell"
    );
    assert.equal(fnMatches.length, 10, "expected 10 scene builders");

    for (let i = 0; i < fnMatches.length; i++) {
      const name = fnMatches[i][1];
      const start = fnMatches[i].index;
      const end = i + 1 < fnMatches.length ? fnMatches[i + 1].index : scenesSrc.length;
      const body = scenesSrc.slice(start, end);

      assert.ok(body.includes("const colliders = ["), `${name} must define solid colliders`);
      assert.ok(body.includes("colliders,"), `${name} must return colliders`);

      // Parse makeBoxCollider calls in this scene builder
      const colliders = [];
      for (const m of body.matchAll(/makeBoxCollider\("([^"]+)",\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)/g)) {
        colliders.push(makeBoxCollider(m[1], Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5])));
      }
      assert.ok(colliders.length >= 3, `${name} should register at least 3 solid colliders`);

      // Verify every hotspot walkPos in this scene sits cleanly outside all colliders (r = 0.28 tolerance)
      for (const hm of body.matchAll(/id:\s*"([^"]+)"[^}]+walkPos:\s*\[\s*([-\d.]+),\s*([-\d.]+)\s*\]/g)) {
        const [, hid, wx, wz] = hm;
        const hit = pointInsideAnyCollider(Number(wx), Number(wz), 0.28, colliders);
        assert.equal(
          hit,
          null,
          `${name}: hotspot ${hid} walkPos [${wx}, ${wz}] overlaps collider ${hit?.id}`
        );
      }
    }
  });
});
