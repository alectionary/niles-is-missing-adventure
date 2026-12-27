import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MAX_PITCH, MIN_PITCH, applyGk3CameraDrag, applyGk3PinchGlide, clampCameraState } from "../src/camera_math.js";

describe("Authentic 1999 Gabriel Knight 3 Glide Camera", () => {
  const bounds = { minX: -5, maxX: 5, minZ: -4, maxZ: 4, maxY: 5 };

  it("left-drag glide turns right on +dx, turns left on -dx, and glides forward on -dy / backward on +dy", () => {
    const cam = { x: 0, y: 2.5, z: 3, yaw: 0, pitch: -0.2 };
    // Push mouse UP (dy = -50) while facing -Z (yaw = 0) => glides forward (z decreases)
    applyGk3CameraDrag(cam, 0, -50, "glide", bounds);
    assert.ok(cam.z < 3, `Expected forward glide (-z), got z=${cam.z}`);
    assert.equal(cam.pitch, -0.2, "Glide vertical drag should move forward/back, not tilt pitch");

    // Pull mouse DOWN (dy = +100) => glides backward (z increases)
    const prevZ = cam.z;
    applyGk3CameraDrag(cam, 0, 100, "glide", bounds);
    assert.ok(cam.z > prevZ, `Expected backward glide (+z), got z=${cam.z}`);

    // Move mouse RIGHT (dx = +100) => turns right (yaw decreases in right-handed Three.js)
    const prevYaw = cam.yaw;
    applyGk3CameraDrag(cam, 100, 0, "glide", bounds);
    assert.ok(cam.yaw < prevYaw, `Expected right turn (-yaw), got yaw=${cam.yaw}`);

    // Move mouse LEFT (dx = -200) => turns left (yaw increases)
    const yawAfterRight = cam.yaw;
    applyGk3CameraDrag(cam, -200, 0, "glide", bounds);
    assert.ok(cam.yaw > yawAfterRight, `Expected left turn (+yaw), got yaw=${cam.yaw}`);
  });

  it("right-drag / shift-drag tilts pitch up on -dy, down on +dy, and strafes horizontally on dx", () => {
    const cam = { x: 0, y: 2.5, z: 2, yaw: 0, pitch: -0.2 };

    // Push mouse UP (dy = -40) => look UP (pitch increases)
    applyGk3CameraDrag(cam, 0, -40, "tilt_strafe", bounds);
    assert.ok(cam.pitch > -0.2, `Expected pitch up, got ${cam.pitch}`);

    // Pull mouse DOWN (dy = +80) => look DOWN (pitch decreases)
    const pUp = cam.pitch;
    applyGk3CameraDrag(cam, 0, 80, "tilt_strafe", bounds);
    assert.ok(cam.pitch < pUp, `Expected pitch down, got ${cam.pitch}`);

    // Move mouse RIGHT (dx = +50) while yaw=0 => strafe right (+x)
    applyGk3CameraDrag(cam, 50, 0, "tilt_strafe", bounds);
    assert.ok(cam.x > 0, `Expected strafe right (+x), got x=${cam.x}`);
    assert.equal(cam.yaw, 0, "Tilt/strafe mode should not rotate yaw");
  });

  it("clamps camera position and pitch strictly inside room bounds (never clipping into void)", () => {
    const cam = { x: 999, y: -10, z: -999, yaw: 0, pitch: 5 };
    clampCameraState(cam, bounds);
    assert.equal(cam.x, bounds.maxX);
    assert.equal(cam.z, bounds.minZ);
    assert.equal(cam.y, 0.85);
    assert.equal(cam.pitch, MAX_PITCH);

    cam.pitch = -5;
    cam.y = 999;
    clampCameraState(cam, bounds);
    assert.equal(cam.pitch, MIN_PITCH);
    assert.equal(cam.y, bounds.maxY - 0.35);

    // Custom camBounds override (used in Niles's Holding Cell to peek through bars while staying inside brick walls)
    const cellBounds = { minX: -4.4, maxX: 4.4, minZ: 0.25, maxZ: 3.5, camMinZ: -3.5, camMaxZ: 3.6, maxY: 3.8 };
    const cellCam = { x: 0, y: 2.0, z: -99, yaw: 0, pitch: 0 };
    clampCameraState(cellCam, cellBounds);
    assert.equal(cellCam.z, -3.5);
  });

  it("2-finger pinch glide moves forward on spread (+delta) and backward on pinch (-delta) within bounds", () => {
    const cam = { x: 0, y: 2.2, z: 2.5, yaw: 0, pitch: -0.15 };
    applyGk3PinchGlide(cam, 60, bounds);
    assert.ok(cam.z < 2.5, "Spreading fingers apart should glide forward (-z)");

    const zFwd = cam.z;
    applyGk3PinchGlide(cam, -120, bounds);
    assert.ok(cam.z > zFwd, "Pinching fingers together should glide backward (+z)");

    // Extreme pinch stays strictly clamped inside room
    applyGk3PinchGlide(cam, 9999, bounds);
    assert.equal(cam.z, bounds.minZ);
  });

  it("uses iOS natural touch direction ({ naturalTouch: true }) so scene follows finger on iPhone without changing desktop mouse", () => {
    const cam = { x: 0, y: 2.5, z: 2.0, yaw: 0, pitch: -0.2 };
    // Swipe finger LEFT (dx = -100) => scene moves left with finger => camera turns right (-yaw)
    applyGk3CameraDrag(cam, -100, 0, "glide", bounds, { naturalTouch: true });
    assert.ok(cam.yaw < 0, `Expected right turn (-yaw) when swiping finger left, got yaw=${cam.yaw}`);

    // Pull finger DOWN (dy = +80) => pulls scene closer => camera glides forward (-z)
    const cam2 = { x: 0, y: 2.5, z: 2.0, yaw: 0, pitch: -0.2 };
    applyGk3CameraDrag(cam2, 0, 80, "glide", bounds, { naturalTouch: true });
    assert.ok(cam2.z < 2.0, `Expected forward glide (-z) when pulling finger down, got z=${cam2.z}`);

    // 2-finger drag RIGHT (+dx) & DOWN (+dy) => scene moves right & down with fingers (camera strafes -x and tilts pitch up)
    const cam3 = { x: 0, y: 2.5, z: 2.0, yaw: 0, pitch: -0.2 };
    applyGk3CameraDrag(cam3, 60, 50, "tilt_strafe", bounds, { naturalTouch: true });
    assert.ok(cam3.x < 0, `Expected strafe left (-x) when 2-finger dragging right, got x=${cam3.x}`);
    assert.ok(cam3.pitch > -0.2, `Expected pitch up (+pitch) when 2-finger dragging down, got pitch=${cam3.pitch}`);
  });
});
