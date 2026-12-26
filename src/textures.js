// Procedural 1999-era painted CanvasTextures for crisp low-poly 3D environments.
import * as THREE from "../vendor/three.module.min.js";

const cache = new Map();

function makeTex(key, w, h, draw, repeatX = 1, repeatY = 1) {
  const fullKey = `${key}_${repeatX}_${repeatY}`;
  if (cache.has(fullKey)) return cache.get(fullKey);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  // Subtle 1999 texture grain
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  let seed = key.length * 1337 + w * 17;
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = ((seed & 15) - 7) * 1.1;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  cache.set(fullKey, tex);
  return tex;
}

export function woodTexture(base = "#5d3b24", grain = "#3f2514", rx = 2, ry = 2) {
  return makeTex(`wood_${base}_${grain}`, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = grain;
    for (let y = 0; y < h; y += 16) {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      ctx.globalAlpha = 0.25;
      for (let g = 2; g < 15; g += 3) {
        ctx.beginPath();
        ctx.moveTo(0, y + g);
        ctx.bezierCurveTo(w * 0.3, y + g + 1.5, w * 0.7, y + g - 1.5, w, y + g);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }, rx, ry);
}

export function plasterTexture(base = "#d6c5a3", trim = "#b49f79", rx = 2, ry = 1) {
  return makeTex(`plaster_${base}`, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = trim;
    ctx.fillRect(0, h - 18, w, 18);
    ctx.fillStyle = "#4b301c";
    ctx.fillRect(0, h - 20, w, 3);
    ctx.globalAlpha = 0.14;
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x, 0, 2, h - 20);
    }
    ctx.globalAlpha = 1;
  }, rx, ry);
}

export function marbleTexture(rx = 4, ry = 4) {
  return makeTex("marble", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#dfd7c4";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#2b3733";
    ctx.fillRect(0, 0, w / 2, h / 2);
    ctx.fillRect(w / 2, h / 2, w / 2, h / 2);
    ctx.strokeStyle = "rgba(196, 174, 120, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, w / 2 - 2, h / 2 - 2);
    ctx.strokeRect(w / 2 + 1, h / 2 + 1, w / 2 - 2, h / 2 - 2);
  }, rx, ry);
}

export function brickTexture(base = "#5d2e26", mortar = "#291c18", rx = 4, ry = 2) {
  return makeTex(`brick_${base}`, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, w, h);
    const bh = 16;
    const bw = 32;
    for (let row = 0; row < h / bh; row++) {
      const off = (row % 2) * (bw / 2);
      for (let x = -bw; x < w + bw; x += bw) {
        ctx.fillStyle = (row + x) % 3 === 0 ? "#4f251e" : base;
        ctx.fillRect(x + off + 1, row * bh + 1, bw - 2, bh - 2);
      }
    }
  }, rx, ry);
}

export function rugTexture() {
  return makeTex("rug", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#6e2620";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#d9b566";
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = "#1f3c42";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = "#c99b49";
    ctx.beginPath();
    ctx.moveTo(w / 2, 26);
    ctx.lineTo(w - 26, h / 2);
    ctx.lineTo(w / 2, h - 26);
    ctx.lineTo(26, h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#2b4d52";
    ctx.fillRect(w / 2 - 12, h / 2 - 12, 24, 24);
  });
}

export function plaidTexture() {
  return makeTex("plaid", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#5f6e49";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(154, 79, 41, 0.55)";
    for (let i = 0; i < w; i += 24) {
      ctx.fillRect(i, 0, 8, h);
      ctx.fillRect(0, i, w, 8);
    }
    ctx.fillStyle = "rgba(232, 206, 138, 0.45)";
    for (let i = 12; i < w; i += 24) {
      ctx.fillRect(i, 0, 2, h);
      ctx.fillRect(0, i, w, 2);
    }
  }, 2, 2);
}

export function skylineTexture(night = false) {
  return makeTex(night ? "skyline_night" : "skyline_rain", 256, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (night) {
      grad.addColorStop(0, "#0b1220");
      grad.addColorStop(1, "#1f2e42");
    } else {
      grad.addColorStop(0, "#3a4b5c");
      grad.addColorStop(0.65, "#607384");
      grad.addColorStop(1, "#2a3947");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Space Needle silhouette
    ctx.fillStyle = "#16212c";
    ctx.fillRect(54, 18, 5, 110);
    ctx.fillRect(42, 30, 29, 7);
    ctx.fillRect(48, 24, 17, 6);
    ctx.fillRect(56, 8, 2, 16);

    // Seattle towers
    const bldgs = [
      [6, 62, 24], [32, 72, 18], [80, 48, 28], [112, 34, 24],
      [140, 56, 32], [176, 42, 26], [206, 60, 22], [230, 50, 24],
    ];
    for (const [x, y, bw] of bldgs) {
      ctx.fillStyle = "#18232f";
      ctx.fillRect(x, y, bw, h - y);
      ctx.fillStyle = "#e8c474";
      for (let wy = y + 6; wy < h - 8; wy += 9) {
        for (let wx = x + 4; wx < x + bw - 4; wx += 7) {
          if ((wx * 3 + wy) % 5 !== 0) ctx.fillRect(wx, wy, 3, 4);
        }
      }
    }
    // Diagonal rain streaks
    ctx.strokeStyle = "rgba(210, 228, 245, 0.25)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      const rx = (i * 19) % w;
      const ry = (i * 27) % h;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 14);
      ctx.stroke();
    }
  });
}

export function wineRackTexture(labelText = "") {
  return makeTex(`winerack_${labelText}`, 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#2b1910";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#5c3921";
    ctx.lineWidth = 3;
    for (let y = 16; y < h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 16; x < w; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#4d1219" : "#224024";
        ctx.beginPath();
        ctx.arc(10 + c * 22, 10 + r * 22, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#c8a165";
        ctx.beginPath();
        ctx.arc(10 + c * 22, 10 + r * 22, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (labelText) {
      ctx.fillStyle = "#d9b76a";
      ctx.fillRect(24, 4, 80, 18);
      ctx.fillStyle = "#1e120a";
      ctx.font = "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(labelText, 64, 17);
    }
  });
}

export function signTexture(title, subtitle = "", bg = "#1c1410", fg = "#e6c77c") {
  return makeTex(`sign_${title}_${subtitle}_${bg}`, 256, 128, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillText(title, w / 2, subtitle ? 58 : 74);
    if (subtitle) {
      ctx.font = "16px Georgia, serif";
      ctx.fillText(subtitle, w / 2, 94);
    }
  });
}

export function bookshelfTexture() {
  return makeTex("books", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#3c2313";
    ctx.fillRect(0, 0, w, h);
    const colors = ["#7a2020", "#1f4232", "#263a5c", "#8c6b32", "#4e2a3a", "#5c3d22"];
    for (let row = 0; row < 4; row++) {
      const y = row * 32 + 4;
      ctx.fillStyle = "#26150a";
      ctx.fillRect(4, y + 24, w - 8, 4);
      let x = 6;
      while (x < w - 10) {
        const bw = 6 + ((x * 7 + row * 5) % 8);
        const bh = 18 + ((x + row * 3) % 6);
        ctx.fillStyle = colors[(x + row) % colors.length];
        ctx.fillRect(x, y + (24 - bh), bw - 1, bh);
        ctx.fillStyle = "#d9ba6c";
        ctx.fillRect(x + 1, y + (24 - bh) + 4, bw - 3, 2);
        x += bw;
      }
    }
  });
}

export function pavementTexture(rx = 4, ry = 4) {
  return makeTex("pavement", 128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#343b42";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#23282e";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w / 2, h / 2);
    ctx.strokeRect(w / 2, h / 2, w / 2, h / 2);
    ctx.fillStyle = "rgba(130, 165, 195, 0.12)";
    ctx.beginPath();
    ctx.ellipse(60, 70, 28, 14, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }, rx, ry);
}
