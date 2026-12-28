import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "../vendor/three.module.min.js";
import { CHARACTER_KINDS, createCharacter } from "../src/characters.js";

describe("3D Character Face Visibility Audit (All Cast Profiles)", () => {
  it("raycasts front-to-back across eyebrows, eyes, nose, and mouth for EVERY character with zero hair/hat occlusion", () => {
    assert.ok(CHARACTER_KINDS.length >= 14, "Audits all human cast profiles");
    const raycaster = new THREE.Raycaster();
    const dir = new THREE.Vector3(0, 0, -1);

    const probes = [
      { label: "left eyebrow", x: -0.045, y: 0.256 },
      { label: "right eyebrow", x: 0.045, y: 0.256 },
      { label: "left eye", x: -0.045, y: 0.224 },
      { label: "right eye", x: 0.045, y: 0.224 },
      { label: "nose", x: 0.0, y: 0.19 },
      { label: "mouth", x: 0.0, y: 0.14 },
    ];

    for (const kind of CHARACTER_KINDS) {
      const char = createCharacter(kind);
      char.updateMatrixWorld(true);
      const head = char.userData.rig.headGroup;
      const headWorldPos = new THREE.Vector3();
      head.getWorldPosition(headWorldPos);

      // Collect all visible meshes attached to headGroup
      const visibleMeshes = [];
      head.traverse((obj) => {
        if (obj.isMesh && obj.visible) {
          // Ensure every ancestor up to headGroup is visible
          let cur = obj;
          let vis = true;
          while (cur && cur !== head) {
            if (!cur.visible) { vis = false; break; }
            cur = cur.parent;
          }
          if (vis) visibleMeshes.push(obj);
        }
      });

      for (const probe of probes) {
        const origin = new THREE.Vector3(headWorldPos.x + probe.x, headWorldPos.y + probe.y, headWorldPos.z + 1.0);
        raycaster.set(origin, dir);
        const hits = raycaster.intersectObjects(visibleMeshes, false);
        assert.ok(hits.length > 0, `${kind}: ray toward ${probe.label} hit nothing`);
        const first = hits[0].object;
        assert.ok(
          first.name === "face_patch" || first.name === "face_nose",
          `${kind}: ${probe.label} is occluded from the front by "${first.name || first.type}" (expected face_patch or face_nose)`
        );
      }
    }
  });
});
