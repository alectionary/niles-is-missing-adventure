// Pure math helpers for the Authentic 1999 Gabriel Knight 3 Glide Camera.
// Left-drag: horizontal turns yaw left/right; vertical glides forward/backward.
// Right-drag / Shift-drag: horizontal strafes left/right; vertical tilts pitch up/down.

export const MIN_PITCH = -0.75;
export const MAX_PITCH = 0.45;

export function clampCameraState(cam, bounds) {
  const b = bounds || { minX: -5.2, maxX: 5.2, minZ: -4.0, maxZ: 4.0, maxY: 4.2 };
  const minX = b.camMinX ?? b.minX;
  const maxX = b.camMaxX ?? b.maxX;
  const minZ = b.camMinZ ?? b.minZ;
  const maxZ = b.camMaxZ ?? b.maxZ;
  const maxY = b.camMaxY ?? ((b.maxY || 4.4) - 0.35);

  cam.x = Math.max(minX, Math.min(maxX, cam.x));
  cam.z = Math.max(minZ, Math.min(maxZ, cam.z));
  cam.y = Math.max(0.85, Math.min(maxY, cam.y));
  cam.pitch = Math.max(MIN_PITCH, Math.min(MAX_PITCH, cam.pitch));
  return cam;
}

/**
 * Applies one smooth drag delta (dx, dy in screen pixels) using GK3 Glide Camera rules.
 * Desktop mouse uses authentic 1999 GK3 steering; touchscreens pass { naturalTouch: true }
 * so the 3D scene pans/glides naturally with the user's finger (iOS direct-manipulation feel).
 * @param {{ x: number, y: number, z: number, yaw: number, pitch: number }} cam
 * @param {number} dx - screen X delta (+ = right, - = left)
 * @param {number} dy - screen Y delta (+ = down, - = up)
 * @param {"glide"|"tilt_strafe"} dragMode
 * @param {{ minX: number, maxX: number, minZ: number, maxZ: number, maxY?: number }} bounds
 * @param {{ naturalTouch?: boolean }} [options]
 */
export function applyGk3CameraDrag(cam, dx, dy, dragMode, bounds, options) {
  const sign = options?.naturalTouch ? -1 : 1;
  const effDx = dx * sign;
  const effDy = dy * sign;

  const fwdX = -Math.sin(cam.yaw);
  const fwdZ = -Math.cos(cam.yaw);
  const rightX = Math.cos(cam.yaw);
  const rightZ = -Math.sin(cam.yaw);

  if (dragMode === "tilt_strafe") {
    // Right-drag / Shift-drag / 2-finger touch: strafe horizontally + tilt pitch vertically
    const strafe = effDx * 0.014;
    cam.x += rightX * strafe;
    cam.z += rightZ * strafe;
    cam.pitch -= effDy * 0.0044;
  } else {
    // Primary Glide: turn yaw horizontally + glide forward/backward vertically
    cam.yaw -= effDx * 0.0046;
    const glide = -effDy * 0.017;
    cam.x += fwdX * glide;
    cam.z += fwdZ * glide;
  }

  return clampCameraState(cam, bounds);
}

/**
 * Applies a 2-finger pinch delta (positive = fingers spreading apart => glide forward)
 * along the camera's horizontal forward direction.
 */
export function applyGk3PinchGlide(cam, pinchDeltaPx, bounds) {
  const fwdX = -Math.sin(cam.yaw);
  const fwdZ = -Math.cos(cam.yaw);
  const glide = pinchDeltaPx * 0.016;
  cam.x += fwdX * glide;
  cam.z += fwdZ * glide;
  return clampCameraState(cam, bounds);
}
