// Three.js WebGL 3D Engine with authentic Gabriel Knight 3 free-roam & follow camera,
// click-to-walk navigation, Eddie companion AI, rain particles, and hotspot raycasting.
import * as THREE from "../vendor/three.module.min.js";
import { applyGk3CameraDrag, applyGk3PinchGlide, clampCameraState } from "./camera_math.js";
import { animateCharacter, createCharacter } from "./characters.js";
import {
  resolveCameraColliders,
  resolveCircleColliders,
  stepActorWithCollision,
} from "./collision.js";

export class Engine3D {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.cb = callbacks;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 140);

    this.clock = new THREE.Clock();
    this.elapsed = 0;

    // GK3 Camera State (Free-Roam + Follow + Optical Zoom)
    this.camMode = "follow"; // "follow" | "free"
    this.camPos = new THREE.Vector3(0, 3.2, 6.2);
    this.camYaw = 0;
    this.camPitch = -0.22;
    this.targetCamPos = null;
    this.targetYaw = null;
    this.targetPitch = null;
    this.targetFov = 48;
    this._preZoomPose = null;
    this.bounds = { minX: -6, maxX: 6, minZ: -5, maxZ: 5, maxY: 6.5 };
    this.colliders = [];

    // Actors & Hotspots
    this.sceneGroup = null;
    this.protagonist = null;
    this.eddie = null;
    this.npcs = new Map();
    this.hotspots = []; // { mesh, id, label, type, lookAt, walkPos }
    this.floorMesh = null;
    this.rainSystem = null;
    this.windStrength = 0;
    this.customUpdater = null;
    this.cutsceneMode = false;
    this.cutsceneActors = [];
    this.cutsceneUpdater = null;

    // Navigation
    this.walkTarget = null;
    this.onWalkDone = null;
    this.walkStuckTime = 0;
    this.talkingActor = null;

    // Raycasting & Input
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hovered = null;
    this.keys = new Set();
    this.dragging = false;
    this.dragButton = 0;
    this.dragMoved = false;
    this.lastMouse = { x: 0, y: 0 };

    // Highlight ring for floor click / hover
    const ringGeo = new THREE.RingGeometry(0.18, 0.28, 24);
    ringGeo.rotateX(-Math.PI / 2);
    this.walkMarker = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color: 0xe6c36a, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
    );
    this.walkMarker.visible = false;
    this.scene.add(this.walkMarker);

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("keydown", (e) => {
      if (this.cutsceneMode) return;
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === "c" && !e.repeat) {
        this.toggleCameraMode();
      } else if ((k === "z" || k === "=" || k === "+") && !e.repeat) {
        this.adjustZoom(-6);
      } else if ((k === "x" || k === "-" || k === "_") && !e.repeat) {
        this.adjustZoom(6);
      }
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });

    this.activePointers = new Map();
    this.pinchLastDist = null;
    this.pinchLastCenter = null;

    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    this.canvas.addEventListener("pointerdown", (e) => {
      if (this.cutsceneMode) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      if (this.activePointers.size === 1) {
        this.dragging = true;
        this.dragButton = e.button;
        this.dragPointerType = e.pointerType;
        this.dragMoved = false;
        this.dragOrigin = { x: e.clientX, y: e.clientY };
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this.pinchLastDist = null;
        this.pinchLastCenter = null;
      } else if (this.activePointers.size === 2) {
        // Two-finger gesture on iPhone: tilt pitch, strafe, and pinch-glide
        this.dragMoved = true;
        const [p1, p2] = [...this.activePointers.values()];
        this.pinchLastDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        this.pinchLastCenter = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      }
    });
    window.addEventListener("pointermove", (e) => {
      if (this.cutsceneMode) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      }

      if (this.activePointers.size >= 2) {
        const [p1, p2] = [...this.activePointers.values()];
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const center = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
        if (this.pinchLastDist !== null && this.pinchLastCenter) {
          this.targetCamPos = null;
          if (this.camMode === "follow") this.toggleCameraMode("free");
          const cam = { x: this.camPos.x, y: this.camPos.y, z: this.camPos.z, yaw: this.camYaw, pitch: this.camPitch };
          const cdx = center.x - this.pinchLastCenter.x;
          const cdy = center.y - this.pinchLastCenter.y;
          const isTouch = [...this.activePointers.values()].some((p) => p.type === "touch");
          applyGk3CameraDrag(cam, cdx, cdy, "tilt_strafe", this.bounds, { naturalTouch: isTouch });
          applyGk3PinchGlide(cam, dist - this.pinchLastDist, this.bounds);
          resolveCameraColliders(cam, 0.28, this.colliders);
          clampCameraState(cam, this.bounds);
          this.camPos.set(cam.x, cam.y, cam.z);
          this.camYaw = cam.yaw;
          this.camPitch = cam.pitch;
        }
        this.pinchLastDist = dist;
        this.pinchLastCenter = center;
        return;
      }

      if (this.dragging) {
        const deadzone = this.dragPointerType === "touch" ? 11 : 5;
        const totalDist = Math.abs(e.clientX - this.dragOrigin.x) + Math.abs(e.clientY - this.dragOrigin.y);
        if (totalDist > deadzone) this.dragMoved = true;

        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.lastMouse = { x: e.clientX, y: e.clientY };

        if (this.dragMoved && (dx !== 0 || dy !== 0)) {
          this.targetCamPos = null;
          this._preZoomPose = null;
          if (this.camMode === "follow") this.toggleCameraMode("free");
          const dragMode = this.dragButton === 2 || e.shiftKey ? "tilt_strafe" : "glide";
          const cam = {
            x: this.camPos.x,
            y: this.camPos.y,
            z: this.camPos.z,
            yaw: this.camYaw,
            pitch: this.camPitch,
          };
          applyGk3CameraDrag(cam, dx, dy, dragMode, this.bounds, {
            naturalTouch: this.dragPointerType === "touch",
          });
          resolveCameraColliders(cam, 0.28, this.colliders);
          clampCameraState(cam, this.bounds);
          this.camPos.set(cam.x, cam.y, cam.z);
          this.camYaw = cam.yaw;
          this.camPitch = cam.pitch;
        }
      } else if (e.pointerType !== "touch") {
        this._updateHover(e.clientX, e.clientY);
      }
    });
    const endPointer = (e, cancelled) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.pinchLastDist = null;
        this.pinchLastCenter = null;
      }
      if (!this.dragging) return;
      if (this.activePointers.size > 0) return;
      const wasDrag = this.dragMoved;
      const btn = this.dragButton;
      const pType = this.dragPointerType;
      this.dragging = false;
      if (cancelled || wasDrag) return;
      if (e.target !== this.canvas) return;
      if (btn === 0 || pType === "touch") {
        // Ensure pointer NDC is fresh for touch taps (which may not fire pointermove!)
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        this._handleClick(e.clientX, e.clientY);
      }
    };
    window.addEventListener("pointerup", (e) => endPointer(e, false));
    window.addEventListener("pointercancel", (e) => endPointer(e, true));
    this.canvas.addEventListener("wheel", (e) => {
      if (this.cutsceneMode) return;
      e.preventDefault();
      this.targetCamPos = null;
      const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.camPitch, this.camYaw, 0, "YXZ"));
      this.camPos.addScaledVector(forward, -Math.sign(e.deltaY) * 0.65);
      this._clampCamera();
    }, { passive: false });
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  toggleCameraMode(forceMode) {
    this.camMode = forceMode || (this.camMode === "follow" ? "free" : "follow");
    this.cb.onCameraMode?.(this.camMode);
  }

  applyCameraPreset(pos, lookAt) {
    this._preZoomPose = null;
    this.targetFov = 48;
    this.targetCamPos = new THREE.Vector3(pos[0], pos[1], pos[2]);
    const dir = new THREE.Vector3(lookAt[0] - pos[0], lookAt[1] - pos[1], lookAt[2] - pos[2]).normalize();
    this.targetYaw = Math.atan2(-dir.x, -dir.z);
    this.targetPitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
  }

  snapCamera(pos, lookAt) {
    this.camPos.set(pos[0], pos[1], pos[2]);
    const dir = new THREE.Vector3(lookAt[0] - pos[0], lookAt[1] - pos[1], lookAt[2] - pos[2]).normalize();
    this.camYaw = Math.atan2(-dir.x, -dir.z);
    this.camPitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
    this.targetCamPos = null;
    this.targetFov = 48;
    this._preZoomPose = null;
  }

  adjustZoom(deltaFov) {
    this.targetFov = Math.max(24, Math.min(56, (this.targetFov || 48) + deltaFov));
    this.cb.onZoomChange?.(this.targetFov);
  }

  resetZoom() {
    this.targetFov = 48;
    this.cb.onZoomChange?.(this.targetFov);
  }

  focusHotspotCamera(hotspot, verb = "look") {
    if (!hotspot?.object) return;
    if (!this._preZoomPose) {
      this._preZoomPose = {
        pos: this.camPos.clone(),
        yaw: this.camYaw,
        pitch: this.camPitch,
        fov: this.targetFov,
      };
    }

    const box = new THREE.Box3().setFromObject(hotspot.object);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    if (!Number.isFinite(center.x)) return;

    // Frame slightly above mid-height for characters/props
    const lookY = Math.max(0.55, Math.min(center.y + size.y * 0.14, 2.25));
    const look = new THREE.Vector3(center.x, lookY, center.z);

    // Choose flattering camera offset toward the protagonist or room center
    const refX = this.protagonist ? this.protagonist.position.x : 0;
    const refZ = this.protagonist ? this.protagonist.position.z : 1.5;
    let vx = refX - center.x;
    let vz = refZ - center.z;
    const vLen = Math.hypot(vx, vz);
    if (vLen < 0.25) {
      vx = -center.x;
      vz = 1.5 - center.z;
    }
    const norm = Math.hypot(vx, vz) || 1;
    vx /= norm;
    vz /= norm;

    // Add slight GK3 over-the-shoulder angle for dialogue/inspection depth
    const sideAngle = verb === "talk" ? 0.35 : 0.22;
    const rx = vx * Math.cos(sideAngle) - vz * Math.sin(sideAngle);
    const rz = vx * Math.sin(sideAngle) + vz * Math.cos(sideAngle);
    const dist = verb === "talk" ? 2.15 : Math.max(1.55, Math.min(2.4, Math.max(size.x, size.z) + 1.1));

    const cam = {
      x: center.x + rx * dist,
      y: Math.max(1.1, Math.min(lookY + 0.38, (this.bounds.maxY ?? 4.2) - 0.3)),
      z: center.z + rz * dist,
      yaw: 0,
      pitch: 0,
    };
    clampCameraState(cam, this.bounds);
    resolveCameraColliders(cam, 0.28, this.colliders);
    clampCameraState(cam, this.bounds);

    this.targetCamPos = new THREE.Vector3(cam.x, cam.y, cam.z);
    const dir = new THREE.Vector3(look.x - cam.x, look.y - cam.y, look.z - cam.z).normalize();
    this.targetYaw = Math.atan2(-dir.x, -dir.z);
    this.targetPitch = Math.asin(Math.max(-0.85, Math.min(0.85, dir.y)));
    this.targetFov = verb === "talk" ? 38 : 34;
    this.cb.onZoomChange?.(this.targetFov);
  }

  restoreZoomCamera() {
    if (!this._preZoomPose) {
      this.targetFov = 48;
      this.cb.onZoomChange?.(48);
      return;
    }
    const prev = this._preZoomPose;
    this._preZoomPose = null;
    this.targetCamPos = prev.pos.clone();
    this.targetYaw = prev.yaw;
    this.targetPitch = prev.pitch;
    this.targetFov = prev.fov || 48;
    this.cb.onZoomChange?.(this.targetFov);
  }

  setCutsceneMode(active, onUpdate = null) {
    this.cutsceneMode = !!active;
    this.cutsceneUpdater = active ? onUpdate : null;
    if (active) {
      this.dragging = false;
      this.activePointers?.clear();
      this.keys.clear();
      this.walkTarget = null;
      this.walkMarker.visible = false;
      this._setHotspotHighlight(this.hovered, false);
      this.hovered = null;
      this.canvas.style.cursor = "default";
    } else {
      this.cutsceneActors = [];
      this.targetFov = 48;
      if (this.camera.fov !== 48) {
        this.camera.fov = 48;
        this.camera.updateProjectionMatrix();
      }
      this.camera.rotation.z = 0;
    }
  }

  setCameraLookAt(pos, lookAt, fov = 48) {
    this.camera.position.set(pos[0], pos[1], pos[2]);
    this.camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    if (Math.abs(this.camera.fov - fov) > 0.05) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }

  loadCutsceneSet(built) {
    if (this.sceneGroup) {
      this.scene.remove(this.sceneGroup);
    }
    this.sceneGroup = built.group;
    this.scene.add(this.sceneGroup);

    this.scene.background = new THREE.Color(built.bgColor ?? 0x0c121a);
    this.scene.fog = new THREE.FogExp2(built.fogColor ?? 0x0c121a, built.fogDensity ?? 0.022);
    this.windStrength = built.windStrength || 0;
    this.cutsceneActors = built.actors || [];
    this.protagonist = null;
    this.eddie = null;
    this.hotspots = [];
    this.colliders = [];
    this.npcs = new Map();
    this.floorMesh = null;
    this.customUpdater = null;
    this.walkMarker.visible = false;

    if (this.rainSystem) {
      this.scene.remove(this.rainSystem);
      this.rainSystem = null;
    }
    if (built.rain) {
      this._createRain(built.rain === "heavy" ? 900 : 380);
    }
  }

  loadBuiltScene(built, protagonistKind, hasEddie, wearingDisguise) {
    this._setHotspotHighlight(this.hovered, false);
    this.hovered = null;
    if (this.sceneGroup) {
      this.scene.remove(this.sceneGroup);
    }
    this.sceneGroup = built.group;
    this.scene.add(this.sceneGroup);

    this.scene.background = new THREE.Color(built.bgColor ?? 0x161d26);
    this.scene.fog = new THREE.FogExp2(built.fogColor ?? 0x1a222d, built.fogDensity ?? 0.032);

    this.bounds = built.bounds || { minX: -5.5, maxX: 5.5, minZ: -4.5, maxZ: 4.5, maxY: 6.2 };
    this.colliders = built.colliders || [];
    this.floorMesh = built.floorMesh;
    this.hotspots = built.hotspots || [];
    this.npcs = built.npcs || new Map();
    this.windStrength = built.windStrength || 0;
    this.customUpdater = built.onUpdate || null;
    this.walkTarget = null;
    this.onWalkDone = null;
    this.walkStuckTime = 0;
    this.walkMarker.visible = false;
    this.targetFov = 48;
    this._preZoomPose = null;

    // Protagonist (resolved cleanly outside any collider!)
    this.protagonist = createCharacter(protagonistKind, { disguise: wearingDisguise && protagonistKind === "frasier" });
    const sp = built.spawn || [0, 0, 2.2];
    const safeSp = resolveCircleColliders({ x: sp[0], z: sp[2] }, 0.34, this.colliders, this.bounds);
    this.protagonist.position.set(safeSp.x, sp[1], safeSp.z);
    this.protagonist.rotation.y = built.spawnRot ?? Math.PI;
    this.sceneGroup.add(this.protagonist);

    // Companion Eddie (when recruited and playing Frasier)
    this.eddie = null;
    if (hasEddie && protagonistKind === "frasier") {
      this.eddie = createCharacter("eddie");
      this.eddie.position.set(sp[0] - 0.85, sp[1], sp[2] + 0.55);
      this.sceneGroup.add(this.eddie);
      // Allow clicking Eddie directly (for fur/petting/talking!)
      this.hotspots.push({
        id: "eddie_companion",
        label: "Eddie",
        object: this.eddie,
        walkPos: null,
        verbs: ["look", "talk", "take", "bonmot"],
      });
    }

    // Rain particle curtain if exterior or panoramic
    if (this.rainSystem) {
      this.scene.remove(this.rainSystem);
      this.rainSystem = null;
    }
    if (built.rain) {
      this._createRain(built.rain === "heavy" ? 750 : 320);
    }

    // Snap camera to initial GK3 establishing angle
    const cam = built.defaultCam || { pos: [0, 3.0, 6.8], look: [0, 1.3, 0] };
    this.snapCamera(cam.pos, cam.look);
  }

  setDisguiseVisible(visible) {
    if (this.protagonist?.userData?.rig?.disguiseGroup) {
      this.protagonist.userData.rig.disguiseGroup.visible = !!visible;
    }
  }

  setTalkingActor(actorId) {
    // Clear previous
    if (this.protagonist?.userData?.rig) this.protagonist.userData.rig.talking = false;
    for (const npc of this.npcs.values()) {
      if (npc.userData?.rig) npc.userData.rig.talking = false;
    }
    if (!actorId) return;
    if (actorId === "frasier" || actorId === "niles") {
      if (this.protagonist?.userData?.rig?.kind === actorId) {
        this.protagonist.userData.rig.talking = true;
      }
    }
    const npc = this.npcs.get(actorId);
    if (npc?.userData?.rig) npc.userData.rig.talking = true;
  }

  stageEncounter({
    doorHotspot = null,
    actors = [],
    protagonistPos = null,
    protagonistRot = null,
    camPos = null,
    camLook = null,
  } = {}) {
    if (doorHotspot?.object?.userData?.openDoor) {
      doorHotspot.object.userData.openDoor();
    }
    if (this.sceneGroup) {
      for (const spec of actors) {
        let mesh = this.npcs.get(spec.id);
        if (!mesh) {
          mesh = createCharacter(spec.kind || "thug");
          this.sceneGroup.add(mesh);
          this.npcs.set(spec.id, mesh);
        }
        mesh.visible = true;
        mesh.position.set(spec.pos[0], spec.pos[1] ?? 0, spec.pos[2]);
        mesh.rotation.y = spec.rotY ?? 0;
      }
    }
    if (protagonistPos && this.protagonist) {
      const safe = resolveCircleColliders(
        { x: protagonistPos[0], z: protagonistPos[1] },
        0.34,
        this.colliders,
        this.bounds
      );
      this.protagonist.position.set(safe.x, 0, safe.z);
      if (protagonistRot != null) this.protagonist.rotation.y = protagonistRot;
      if (this.eddie) {
        const safeEd = resolveCircleColliders(
          { x: safe.x - 0.55, z: safe.z + 0.65 },
          0.24,
          this.colliders,
          this.bounds
        );
        this.eddie.position.set(safeEd.x, 0, safeEd.z);
        if (protagonistRot != null) this.eddie.rotation.y = protagonistRot;
      }
    }
    if (camPos && camLook) {
      this.applyCameraPreset(camPos, camLook);
    }
  }

  walkProtagonistTo(x, z, onDone) {
    const safe = resolveCircleColliders({ x, z }, 0.34, this.colliders, this.bounds);
    this.walkTarget = new THREE.Vector3(safe.x, 0, safe.z);
    this.onWalkDone = onDone || null;
    this.walkStuckTime = 0;
    this.walkMarker.position.set(safe.x, 0.03, safe.z);
    this.walkMarker.visible = true;
  }

  _createRain(count) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = Math.random() * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xb9cee0,
      size: 0.08,
      transparent: true,
      opacity: 0.55,
    });
    this.rainSystem = new THREE.Points(geo, mat);
    this.scene.add(this.rainSystem);
  }

  _raycastHotspot() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = [];
    for (const h of this.hotspots) {
      if (!h.object || !h.object.visible) continue;
      h.object.traverse((child) => {
        if (child.isMesh) {
          child.userData._hotspot = h;
          meshes.push(child);
        }
      });
    }
    const hits = this.raycaster.intersectObjects(meshes, false);
    return hits.length ? hits[0].object.userData._hotspot : null;
  }

  _setHotspotHighlight(hotspot, active) {
    if (!hotspot?.object) return;
    hotspot.object.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (!m || !m.emissive) continue;
        if (active) {
          if (m.userData._origEmissive === undefined) {
            m.userData._origEmissive = m.emissive.getHex();
            m.userData._origEmissiveInt = m.emissiveIntensity ?? 1;
          }
          m.emissive.setHex(0x4b3518);
          m.emissiveIntensity = Math.max(0.55, m.userData._origEmissiveInt);
        } else if (m.userData._origEmissive !== undefined) {
          m.emissive.setHex(m.userData._origEmissive);
          m.emissiveIntensity = m.userData._origEmissiveInt;
        }
      }
    });
  }

  _updateHover(clientX, clientY) {
    const hit = this._raycastHotspot();
    if (hit !== this.hovered) {
      this._setHotspotHighlight(this.hovered, false);
      this.hovered = hit;
      this._setHotspotHighlight(this.hovered, true);
      this.canvas.style.cursor = hit ? "pointer" : "crosshair";
      this.cb.onHover?.(hit, clientX, clientY);
    } else if (hit) {
      this.cb.onHoverMove?.(clientX, clientY);
    }
  }

  _handleClick(clientX, clientY) {
    const hit = this._raycastHotspot();
    if (hit) {
      this.cb.onHotspotClick?.(hit, clientX, clientY);
      return;
    }
    if (this.floorMesh) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObject(this.floorMesh, false);
      if (hits.length) {
        const pt = hits[0].point;
        this.cb.onFloorClick?.(pt.x, pt.z);
        this.walkProtagonistTo(pt.x, pt.z);
      }
    }
  }

  _clampCamera() {
    const cam = { x: this.camPos.x, y: this.camPos.y, z: this.camPos.z, yaw: this.camYaw, pitch: this.camPitch };
    clampCameraState(cam, this.bounds);
    resolveCameraColliders(cam, 0.28, this.colliders);
    clampCameraState(cam, this.bounds);
    this.camPos.set(cam.x, cam.y, cam.z);
    this.camPitch = cam.pitch;
  }

  _updateRain(dt) {
    if (!this.rainSystem) return;
    const attr = this.rainSystem.geometry.getAttribute("position");
    const arr = attr.array;
    const wind = this.windStrength * (Math.sin(this.elapsed * 0.8) > 0.35 ? 1 : 0.2);
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] += wind * dt * 5.5;
      arr[i + 1] -= dt * 11.5;
      if (arr[i + 1] < 0) {
        arr[i + 1] = 13 + Math.random() * 2;
        arr[i] = (Math.random() - 0.5) * 28;
      }
    }
    attr.needsUpdate = true;
  }

  update() {
    const dt = Math.min(0.05, this.clock.getDelta());
    this.elapsed += dt;

    if (this.cutsceneMode) {
      this.cutsceneUpdater?.(dt, this.elapsed);
      for (const actor of this.cutsceneActors) {
        animateCharacter(actor, dt, this.elapsed);
      }
      this._updateRain(dt);
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // 1. Camera controls (GK3 Free-Roam WASD / Arrows + Q/E orbit + Smooth Optical Zoom)
    const moveSpeed = 4.6 * dt;
    const rotSpeed = 1.65 * dt;
    const forward = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));

    let manualCam = false;
    if (this.keys.has("w") || this.keys.has("arrowup")) {
      this.camPos.addScaledVector(forward, moveSpeed);
      manualCam = true;
    }
    if (this.keys.has("s") || this.keys.has("arrowdown")) {
      this.camPos.addScaledVector(forward, -moveSpeed);
      manualCam = true;
    }
    if (this.keys.has("a") || this.keys.has("arrowleft")) {
      this.camPos.addScaledVector(right, -moveSpeed);
      manualCam = true;
    }
    if (this.keys.has("d") || this.keys.has("arrowright")) {
      this.camPos.addScaledVector(right, moveSpeed);
      manualCam = true;
    }
    if (this.keys.has("q")) {
      this.camYaw += rotSpeed;
      manualCam = true;
    }
    if (this.keys.has("e")) {
      this.camYaw -= rotSpeed;
      manualCam = true;
    }
    if (this.keys.has("r")) {
      this.camPos.y += moveSpeed * 0.7;
      manualCam = true;
    }
    if (this.keys.has("f")) {
      this.camPos.y -= moveSpeed * 0.7;
      manualCam = true;
    }

    if (manualCam) {
      this.targetCamPos = null;
      this._preZoomPose = null;
      if (this.camMode === "follow") this.toggleCameraMode("free");
      this._clampCamera();
    } else if (this.targetCamPos) {
      this.camPos.lerp(this.targetCamPos, Math.min(1, dt * 4.5));
      if (this.targetYaw !== null) {
        let diff = this.targetYaw - this.camYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.camYaw += diff * Math.min(1, dt * 4.5);
      }
      if (this.targetPitch !== null) {
        this.camPitch += (this.targetPitch - this.camPitch) * Math.min(1, dt * 4.5);
      }
      if (this.camPos.distanceTo(this.targetCamPos) < 0.04) {
        this.targetCamPos = null;
      }
    }

    // Smooth GK3 optical FOV zoom interpolation
    if (Math.abs(this.camera.fov - this.targetFov) > 0.05) {
      this.camera.fov += (this.targetFov - this.camera.fov) * Math.min(1, dt * 6.0);
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.copy(this.camPos);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.y = this.camYaw;
    this.camera.rotation.x = this.camPitch;
    this.camera.rotation.z = 0;

    // 2. Protagonist click-to-walk with real 3D obstacle collision & local steering
    if (this.protagonist && this.walkTarget) {
      const dx = this.walkTarget.x - this.protagonist.position.x;
      const dz = this.walkTarget.z - this.protagonist.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.16) {
        this.walkTarget = null;
        this.walkMarker.visible = false;
        this.walkStuckTime = 0;
        this.protagonist.userData.rig.walking = false;
        const done = this.onWalkDone;
        this.onWalkDone = null;
        if (done) done();
      } else {
        const res = stepActorWithCollision(
          this.protagonist.position,
          this.walkTarget,
          2.85 * dt,
          0.34,
          this.colliders,
          this.bounds
        );
        const mx = res.x - this.protagonist.position.x;
        const mz = res.z - this.protagonist.position.z;
        this.protagonist.position.x = res.x;
        this.protagonist.position.z = res.z;

        if (res.blocked) {
          this.walkStuckTime += dt;
          if (this.walkStuckTime > 0.4) {
            this.walkTarget = null;
            this.walkMarker.visible = false;
            this.walkStuckTime = 0;
            this.protagonist.userData.rig.walking = false;
            const done = this.onWalkDone;
            this.onWalkDone = null;
            if (done) done();
          }
        } else {
          this.walkStuckTime = 0;
          const desiredRot = Math.atan2(mx, mz);
          let rDiff = desiredRot - this.protagonist.rotation.y;
          while (rDiff > Math.PI) rDiff -= Math.PI * 2;
          while (rDiff < -Math.PI) rDiff += Math.PI * 2;
          this.protagonist.rotation.y += rDiff * Math.min(1, dt * 10);
          this.protagonist.userData.rig.walking = true;
        }
      }
    }

    // 3. Eddie follows Frasier faithfully around solid furniture
    if (this.eddie && this.protagonist) {
      const targetX = this.protagonist.position.x - Math.sin(this.protagonist.rotation.y) * 0.95 - 0.35;
      const targetZ = this.protagonist.position.z - Math.cos(this.protagonist.rotation.y) * 0.95 + 0.25;
      const edx = targetX - this.eddie.position.x;
      const edz = targetZ - this.eddie.position.z;
      const edist = Math.hypot(edx, edz);
      if (edist > 0.38) {
        const res = stepActorWithCollision(
          this.eddie.position,
          { x: targetX, z: targetZ },
          3.1 * dt,
          0.22,
          this.colliders,
          this.bounds
        );
        const emx = res.x - this.eddie.position.x;
        const emz = res.z - this.eddie.position.z;
        this.eddie.position.x = res.x;
        this.eddie.position.z = res.z;
        if (Math.hypot(emx, emz) > 0.005) {
          this.eddie.rotation.y = Math.atan2(emx, emz);
          this.eddie.userData.rig.walking = true;
        } else {
          this.eddie.userData.rig.walking = false;
        }
      } else {
        this.eddie.userData.rig.walking = false;
      }
      animateCharacter(this.eddie, dt, this.elapsed);
    }

    if (this.protagonist) animateCharacter(this.protagonist, dt, this.elapsed);
    for (const npc of this.npcs.values()) {
      animateCharacter(npc, dt, this.elapsed);
    }

    // 4. Rain animation
    this._updateRain(dt);

    if (this.walkMarker.visible) {
      const s = 1 + Math.sin(this.elapsed * 7) * 0.12;
      this.walkMarker.scale.set(s, s, s);
    }

    this.customUpdater?.(dt, this.elapsed);
    this.renderer.render(this.scene, this.camera);
  }
}
