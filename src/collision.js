// Pure 3D/2D Collision Detection & Local Obstacle Steering for Actors and GK3 Camera.
// Prevents Frasier, Niles, Eddie, and the free-roam camera from clipping through
// pianos, sofas, desks, counters, wine racks, holding cell bars, or walls.

export function makeBoxCollider(id, cx, cz, width, depth, maxY = 2.2, opts = {}) {
  const hx = Math.max(0.05, width / 2);
  const hz = Math.max(0.05, depth / 2);
  return {
    id,
    minX: cx - hx,
    maxX: cx + hx,
    minZ: cz - hz,
    maxZ: cz + hz,
    minY: opts.minY ?? 0,
    maxY,
    blocksActor: opts.blocksActor ?? true,
    blocksCamera: opts.blocksCamera ?? true,
  };
}

export function pointInsideAnyCollider(x, z, radius, colliders = []) {
  for (const c of colliders) {
    if (c.blocksActor === false) continue;
    const closestX = Math.max(c.minX, Math.min(c.maxX, x));
    const closestZ = Math.max(c.minZ, Math.min(c.maxZ, z));
    const dx = x - closestX;
    const dz = z - closestZ;
    if (dx * dx + dz * dz < radius * radius - 1e-6) {
      return c;
    }
  }
  return null;
}

export function resolveCircleColliders(pos, radius, colliders = [], bounds = null) {
  let x = pos.x;
  let z = pos.z;

  for (let pass = 0; pass < 3; pass++) {
    for (const c of colliders) {
      if (c.blocksActor === false) continue;
      const closestX = Math.max(c.minX, Math.min(c.maxX, x));
      const closestZ = Math.max(c.minZ, Math.min(c.maxZ, z));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist + 0.002;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          // Center is strictly inside AABB: push out toward nearest face
          const penLeft = Math.abs(x - c.minX);
          const penRight = Math.abs(c.maxX - x);
          const penTop = Math.abs(z - c.minZ);
          const penBot = Math.abs(c.maxZ - z);
          const m = Math.min(penLeft, penRight, penTop, penBot);
          if (m === penLeft) x = c.minX - radius - 0.002;
          else if (m === penRight) x = c.maxX + radius + 0.002;
          else if (m === penTop) z = c.minZ - radius - 0.002;
          else z = c.maxZ + radius + 0.002;
        }
      }
    }

    if (bounds) {
      const pad = Math.min(0.45, radius);
      x = Math.max(bounds.minX + pad, Math.min(bounds.maxX - pad, x));
      z = Math.max(bounds.minZ + pad, Math.min(bounds.maxZ - pad, z));
    }
  }

  return { x, z };
}

export function stepActorWithCollision(pos, target, maxStep, radius, colliders = [], bounds = null) {
  const dx = target.x - pos.x;
  const dz = target.z - pos.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 1e-4) {
    return { x: pos.x, z: pos.z, moved: 0, blocked: false };
  }

  const step = Math.min(dist, maxStep);
  const ux = dx / dist;
  const uz = dz / dist;

  // 1. Check if direct step hits a collider
  const rawNextX = pos.x + ux * step;
  const rawNextZ = pos.z + uz * step;
  const blocker = pointInsideAnyCollider(rawNextX, rawNextZ, radius, colliders);

  if (!blocker) {
    const direct = resolveCircleColliders({ x: rawNextX, z: rawNextZ }, radius, colliders, bounds);
    return {
      x: direct.x,
      z: direct.z,
      moved: Math.hypot(direct.x - pos.x, direct.z - pos.z),
      blocked: false,
    };
  }

  // 2. Deterministic corner-detour steering around the blocking obstacle (prevents dead-center oscillation!)
  const pad = radius + 0.18;
  const corners = [
    { x: blocker.minX - pad, z: blocker.minZ - pad, tie: 0.01 },
    { x: blocker.maxX + pad, z: blocker.minZ - pad, tie: 0.0 },
    { x: blocker.minX - pad, z: blocker.maxZ + pad, tie: 0.01 },
    { x: blocker.maxX + pad, z: blocker.maxZ + pad, tie: 0.0 },
  ];

  // Choose the closest clear flank corner minimizing (pos -> corner -> target)
  const hitZFace = pos.z >= blocker.maxZ || pos.z <= blocker.minZ;
  const preferred = hitZFace
    ? [
        { x: blocker.maxX + pad, z: pos.z, tie: 0.0 },
        { x: blocker.minX - pad, z: pos.z, tie: 0.015 },
      ]
    : [
        { x: pos.x, z: blocker.maxZ + pad, tie: 0.0 },
        { x: pos.x, z: blocker.minZ - pad, tie: 0.015 },
      ];

  let bestWaypoint = null;
  let bestCost = Infinity;
  for (const wp of [...preferred, ...corners]) {
    if (bounds) {
      if (wp.x < bounds.minX + radius || wp.x > bounds.maxX - radius) continue;
      if (wp.z < bounds.minZ + radius || wp.z > bounds.maxZ - radius) continue;
    }
    const toWp = Math.hypot(wp.x - pos.x, wp.z - pos.z);
    if (toWp < 0.05) continue;
    const cost = toWp + Math.hypot(target.x - wp.x, target.z - wp.z) + (wp.tie || 0);
    if (cost < bestCost) {
      bestCost = cost;
      bestWaypoint = wp;
    }
  }

  if (bestWaypoint) {
    const wx = bestWaypoint.x - pos.x;
    const wz = bestWaypoint.z - pos.z;
    const wd = Math.hypot(wx, wz) || 1;
    const steered = resolveCircleColliders(
      { x: pos.x + (wx / wd) * step, z: pos.z + (wz / wd) * step },
      radius,
      colliders,
      bounds
    );
    const moved = Math.hypot(steered.x - pos.x, steered.z - pos.z);
    if (moved >= step * 0.2) {
      return { x: steered.x, z: steered.z, moved, blocked: false };
    }
  }

  // Fallback smooth wall slide
  const slide = resolveCircleColliders({ x: rawNextX, z: rawNextZ }, radius, colliders, bounds);
  const moved = Math.hypot(slide.x - pos.x, slide.z - pos.z);
  return { x: slide.x, z: slide.z, moved, blocked: moved < step * 0.12 };
}

export function resolveCameraColliders(cam, radius = 0.28, colliders = []) {
  for (let pass = 0; pass < 2; pass++) {
    for (const c of colliders) {
      if (c.blocksCamera === false) continue;
      // Camera can pass freely over low furniture (tables, sofas, chairs)
      if (cam.y < (c.minY ?? 0) - radius || cam.y > (c.maxY ?? 2.2) + radius) continue;

      const closestX = Math.max(c.minX, Math.min(c.maxX, cam.x));
      const closestZ = Math.max(c.minZ, Math.min(c.maxZ, cam.z));
      const dx = cam.x - closestX;
      const dz = cam.z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist + 0.002;
          cam.x += (dx / dist) * push;
          cam.z += (dz / dist) * push;
        } else {
          const penLeft = Math.abs(cam.x - c.minX);
          const penRight = Math.abs(c.maxX - cam.x);
          const penTop = Math.abs(cam.z - c.minZ);
          const penBot = Math.abs(c.maxZ - cam.z);
          const m = Math.min(penLeft, penRight, penTop, penBot);
          if (m === penLeft) cam.x = c.minX - radius - 0.002;
          else if (m === penRight) cam.x = c.maxX + radius + 0.002;
          else if (m === penTop) cam.z = c.minZ - radius - 0.002;
          else cam.z = c.maxZ + radius + 0.002;
        }
      }
    }
  }
  return cam;
}
