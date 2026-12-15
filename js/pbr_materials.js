(function (global) {
  "use strict";

  const root = (global.MorgueB2 = global.MorgueB2 || {});

  function applySRGB(target) {
    if (!target || typeof global.THREE === "undefined") {
      return target;
    }
    const THREE = global.THREE;
    if ("outputColorSpace" in target && THREE.SRGBColorSpace) {
      target.outputColorSpace = THREE.SRGBColorSpace;
    } else if ("outputEncoding" in target && typeof THREE.sRGBEncoding !== "undefined") {
      target.outputEncoding = THREE.sRGBEncoding;
    } else if ("colorSpace" in target && THREE.SRGBColorSpace) {
      target.colorSpace = THREE.SRGBColorSpace;
    } else if ("encoding" in target && typeof THREE.sRGBEncoding !== "undefined") {
      target.encoding = THREE.sRGBEncoding;
    }
    return target;
  }

  function applyLinear(target) {
    if (!target || typeof global.THREE === "undefined") {
      return target;
    }
    const THREE = global.THREE;
    if ("colorSpace" in target && typeof THREE.NoColorSpace !== "undefined") {
      target.colorSpace = THREE.NoColorSpace;
    } else if ("encoding" in target && typeof THREE.LinearEncoding !== "undefined") {
      target.encoding = THREE.LinearEncoding;
    }
    return target;
  }

  function makeCanvas(width, height) {
    if (typeof document !== "undefined" && document.createElement) {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      return c;
    }
    const noop = function () {};
    const stubCtx = {
      fillStyle: "#000",
      strokeStyle: "#000",
      lineWidth: 1,
      font: "12px monospace",
      textAlign: "left",
      textBaseline: "top",
      globalAlpha: 1,
      shadowColor: "transparent",
      shadowBlur: 0,
      lineCap: "butt",
      fillRect: noop,
      clearRect: noop,
      strokeRect: noop,
      beginPath: noop,
      closePath: noop,
      moveTo: noop,
      lineTo: noop,
      quadraticCurveTo: noop,
      bezierCurveTo: noop,
      arc: noop,
      ellipse: noop,
      fill: noop,
      stroke: noop,
      fillText: noop,
      strokeText: noop,
      drawImage: noop,
      save: noop,
      restore: noop,
      translate: noop,
      rotate: noop,
      scale: noop,
      createLinearGradient: function () {
        return { addColorStop: noop };
      },
      createRadialGradient: function () {
        return { addColorStop: noop };
      },
      getImageData: function (x, y, w, h) {
        return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h };
      },
      createImageData: function (w, h) {
        return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h };
      },
      putImageData: noop
    };
    return {
      width: width,
      height: height,
      getContext: function () {
        return stubCtx;
      }
    };
  }

  function seededRand(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createDummyDataTexture(r, g, b, a, isSRGB) {
    const THREE = global.THREE;
    const data = new Uint8Array([r, g, b, a]);
    const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    if (isSRGB) {
      applySRGB(tex);
    } else {
      applyLinear(tex);
    }
    tex.needsUpdate = true;
    return tex;
  }

  function configureTexture(tex, repeatX, repeatY, isSRGB, anisotropy) {
    const THREE = global.THREE;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    if (anisotropy && anisotropy > 1) {
      tex.anisotropy = Math.min(8, anisotropy);
    }
    if (isSRGB) {
      applySRGB(tex);
    } else {
      applyLinear(tex);
    }
    tex.needsUpdate = true;
    return tex;
  }

  function paintTileFallback(canvas, baseColor, groutColor, grimeColor, gridN, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, w, h);

    const step = w / gridN;
    const groutW = Math.max(2, Math.round(w / 96));
    for (let gy = 0; gy < gridN; gy++) {
      for (let gx = 0; gx < gridN; gx++) {
        const tx = gx * step;
        const ty = gy * step;
        const shade = Math.floor((rand() - 0.5) * 24);
        ctx.fillStyle = shade >= 0
          ? "rgba(255,255,255," + (shade / 210).toFixed(3) + ")"
          : "rgba(0,0,0," + (-shade / 170).toFixed(3) + ")";
        ctx.fillRect(tx + groutW, ty + groutW, step - groutW * 2, step - groutW * 2);

        const glaze = ctx.createLinearGradient(tx, ty, tx + step, ty + step);
        glaze.addColorStop(0, "rgba(255,255,255,0.09)");
        glaze.addColorStop(0.35, "rgba(255,255,255,0.0)");
        glaze.addColorStop(0.85, "rgba(10,16,16,0.06)");
        glaze.addColorStop(1, "rgba(6,10,10,0.16)");
        ctx.fillStyle = glaze;
        ctx.fillRect(tx + groutW, ty + groutW, step - groutW * 2, step - groutW * 2);

        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(tx + groutW, ty + groutW, step - groutW * 2, 1.5);
        ctx.fillRect(tx + groutW, ty + groutW, 1.5, step - groutW * 2);
        ctx.fillStyle = "rgba(8,12,12,0.22)";
        ctx.fillRect(tx + groutW, ty + step - groutW - 1.5, step - groutW * 2, 1.5);
        ctx.fillRect(tx + step - groutW - 1.5, ty + groutW, 1.5, step - groutW * 2);

        if (rand() > 0.68) {
          ctx.strokeStyle = "rgba(28,34,34,0.26)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          const cx0 = tx + step * (0.18 + rand() * 0.64);
          const cy0 = ty + step * (0.18 + rand() * 0.64);
          ctx.moveTo(cx0, cy0);
          ctx.lineTo(cx0 + (rand() - 0.5) * step * 0.55, cy0 + (rand() - 0.5) * step * 0.55);
          ctx.stroke();
        }
      }
    }

    ctx.strokeStyle = groutColor;
    ctx.lineWidth = groutW;
    for (let i = 0; i <= gridN; i++) {
      const p = Math.round(i * step);
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(w, p);
      ctx.stroke();
    }

    for (let m = 0; m < 26; m++) {
      const mx = Math.floor(rand() * gridN) * step;
      const my = Math.floor(rand() * gridN) * step;
      const rad = 8 + rand() * 18;
      const mg = ctx.createRadialGradient(mx, my, 1, mx, my, rad);
      mg.addColorStop(0, m % 3 === 0 ? "rgba(86,44,18,0.34)" : "rgba(14,20,18,0.42)");
      mg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mg;
      ctx.fillRect(mx - rad, my - rad, rad * 2, rad * 2);
    }

    for (let s = 0; s < 48; s++) {
      const sx = rand() * w;
      const sy = rand() * h;
      const len = 18 + rand() * 88;
      const grad = ctx.createLinearGradient(sx, sy, sx, sy + len);
      grad.addColorStop(0, grimeColor);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(sx, sy, 1.5 + rand() * 4.5, len);
    }
    return canvas;
  }

  function paintBrushedStainless(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, "#758287");
    baseGrad.addColorStop(0.28, "#8e9ba0");
    baseGrad.addColorStop(0.55, "#9aa8ac");
    baseGrad.addColorStop(0.80, "#7d8a8f");
    baseGrad.addColorStop(1, "#6c787d");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y++) {
      const a = (0.03 + rand() * 0.085).toFixed(3);
      ctx.fillStyle = rand() > 0.48 ? "rgba(255,255,255," + a + ")" : "rgba(16,24,28," + a + ")";
      ctx.fillRect(0, y, w, 1);
    }
    for (let sc = 0; sc < 28; sc++) {
      const sx = rand() * w;
      const sy = rand() * h;
      const sl = 16 + rand() * 64;
      ctx.strokeStyle = sc % 2 === 0 ? "rgba(230,244,248,0.14)" : "rgba(22,30,34,0.18)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + sl, sy + (rand() - 0.5) * 4);
      ctx.stroke();
    }
    for (let i = 0; i < 48; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 4 + rand() * 24;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, i % 4 === 0 ? "rgba(58,42,32,0.16)" : "rgba(26,38,42,0.18)");
      g.addColorStop(1, "rgba(26,38,42,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return canvas;
  }

  function paintRustedIron(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = "#2b2c2d";
    ctx.fillRect(0, 0, w, h);

    for (let m = 0; m < 120; m++) {
      const x = rand() * w;
      const y = rand() * h;
      const rw = 8 + rand() * 34;
      const rh = 4 + rand() * 22;
      const v = Math.floor(46 + rand() * 34);
      ctx.fillStyle = "rgba(" + v + "," + (v + 3) + "," + (v + 6) + ",0.22)";
      ctx.fillRect(x, y, rw, rh);
    }
    for (let i = 0; i < 280; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 3 + rand() * 26;
      const roll = rand();
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (roll > 0.62) {
        g.addColorStop(0, "rgba(128,54,24,0.42)");
      } else if (roll > 0.34) {
        g.addColorStop(0, "rgba(86,34,18,0.44)");
      } else {
        g.addColorStop(0, "rgba(16,18,20,0.48)");
      }
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let d = 0; d < 28; d++) {
      const dx = rand() * w;
      const dy = rand() * h;
      const dl = 20 + rand() * 72;
      const dg = ctx.createLinearGradient(dx, dy, dx, dy + dl);
      dg.addColorStop(0, "rgba(116,44,18,0.42)");
      dg.addColorStop(1, "rgba(42,16,8,0)");
      ctx.fillStyle = dg;
      ctx.fillRect(dx, dy, 1.5 + rand() * 3.5, dl);
    }
    for (let p = 0; p < 180; p++) {
      const px = rand() * w;
      const py = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? "rgba(10,10,12,0.52)" : "rgba(148,72,34,0.34)";
      ctx.fillRect(px, py, 1.5 + rand() * 2.5, 1.5 + rand() * 2.5);
    }
    return canvas;
  }

  function paintWetConcrete(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = "#2b3235";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(14,18,20,0.28)";
    for (let seam = 1; seam < 4; seam++) {
      const sy = Math.round((seam / 4) * h);
      ctx.fillRect(0, sy, w, 2);
      ctx.fillStyle = "rgba(140,152,156,0.08)";
      ctx.fillRect(0, sy + 2, w, 1);
      ctx.fillStyle = "rgba(14,18,20,0.28)";
    }

    for (let i = 0; i < 420; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const sz = 1.5 + rand() * 11;
      const v = Math.floor(32 + rand() * 44);
      ctx.fillStyle = "rgba(" + v + "," + (v + 5) + "," + (v + 7) + ",0.24)";
      ctx.fillRect(x, y, sz, sz);
    }
    for (let s = 0; s < 32; s++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 16 + rand() * 48;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, s % 4 === 0 ? "rgba(24,34,30,0.46)" : "rgba(8,13,16,0.52)");
      g.addColorStop(1, "rgba(8,13,16,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let dr = 0; dr < 26; dr++) {
      const dx = rand() * w;
      const dy = rand() * h * 0.7;
      const dl = 28 + rand() * 96;
      const dg = ctx.createLinearGradient(dx, dy, dx, dy + dl);
      dg.addColorStop(0, "rgba(12,18,20,0.42)");
      dg.addColorStop(1, "rgba(12,18,20,0)");
      ctx.fillStyle = dg;
      ctx.fillRect(dx, dy, 2 + rand() * 5, dl);
    }
    return canvas;
  }

  function paintBoothDado(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    const split = Math.floor(h * 0.56);
    ctx.fillStyle = "#626b67";
    ctx.fillRect(0, 0, w, split);
    ctx.fillStyle = "#29423b";
    ctx.fillRect(0, split, w, h - split);
    ctx.fillStyle = "#182823";
    ctx.fillRect(0, split - 5, w, 10);
    ctx.fillStyle = "rgba(210,224,218,0.12)";
    ctx.fillRect(0, split - 6, w, 2);
    for (let p = 0; p < 160; p++) {
      const x = rand() * w;
      const y = rand() * h;
      const sz = 2 + rand() * 10;
      ctx.fillStyle = y < split ? "rgba(220,226,220,0.06)" : "rgba(12,24,20,0.12)";
      ctx.fillRect(x, y, sz, sz);
    }
    for (let i = 0; i < 110; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 14 + rand() * 58;
      const g = ctx.createLinearGradient(x, y, x, y + len);
      g.addColorStop(0, "rgba(14,22,20,0.20)");
      g.addColorStop(1, "rgba(14,22,20,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, 1.5 + rand() * 4, len);
    }
    return canvas;
  }

  function paintBoothSolidBand(canvas, baseColor, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, w, h);
    for (let p = 0; p < 150; p++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 4 + rand() * 18;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, p % 2 === 0 ? "rgba(12,20,18,0.14)" : "rgba(225,230,224,0.06)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 95; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 14 + rand() * 54;
      const g = ctx.createLinearGradient(x, y, x, y + len);
      g.addColorStop(0, "rgba(14,22,20,0.18)");
      g.addColorStop(1, "rgba(14,22,20,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, 1.5 + rand() * 4, len);
    }
    return canvas;
  }

  function paintFurnaceBrick(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = "#141110";
    ctx.fillRect(0, 0, w, h);
    const rows = 8;
    const cols = 4;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * cw + offset;
        const by = r * rh;
        const v = Math.floor(38 + rand() * 28);
        const warm = Math.floor(10 + rand() * 14);
        ctx.fillStyle = "rgb(" + (v + warm) + "," + v + "," + Math.max(12, v - 8) + ")";
        ctx.fillRect(bx + 2.5, by + 2.5, cw - 5, rh - 5);
        ctx.fillStyle = "rgba(255,210,180,0.07)";
        ctx.fillRect(bx + 2.5, by + 2.5, cw - 5, 2);
        ctx.fillStyle = "rgba(6,4,4,0.28)";
        ctx.fillRect(bx + 2.5, by + rh - 4.5, cw - 5, 2);
        for (let sp = 0; sp < 5; sp++) {
          ctx.fillStyle = sp % 2 === 0 ? "rgba(16,12,10,0.30)" : "rgba(96,68,54,0.18)";
          ctx.fillRect(bx + 4 + rand() * (cw - 10), by + 4 + rand() * (rh - 10), 2 + rand() * 4, 2 + rand() * 3);
        }
      }
    }
    for (let i = 0; i < 110; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const rad = 10 + rand() * 36;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, "rgba(6,5,5,0.56)");
      g.addColorStop(1, "rgba(6,5,5,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    return canvas;
  }

  function paintDarkWood(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = "#291d16";
    ctx.fillRect(0, 0, w, h);
    const planks = 6;
    const pw = w / planks;
    for (let i = 0; i < planks; i++) {
      const px = i * pw;
      const v = Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = v > 0 ? "rgba(255,212,174,0.06)" : "rgba(0,0,0,0.18)";
      ctx.fillRect(px + 2, 0, pw - 4, h);
      ctx.fillStyle = "rgba(255,216,184,0.05)";
      ctx.fillRect(px + 2, 0, 1.5, h);
      ctx.fillStyle = "#100a07";
      ctx.fillRect(px, 0, 2.5, h);
    }
    for (let g = 0; g < 220; g++) {
      const gx = rand() * w;
      const gw = 1 + rand() * 2.2;
      ctx.fillStyle = g % 3 === 0 ? "rgba(74,46,30,0.14)" : "rgba(10,6,4,0.20)";
      ctx.fillRect(gx, 0, gw, h);
    }
    for (let k = 0; k < 14; k++) {
      const kx = rand() * w;
      const ky = rand() * h;
      const kr = 4 + rand() * 9;
      ctx.strokeStyle = "rgba(14,8,5,0.32)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(kx, ky, kr * 0.55, kr * 1.4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    return canvas;
  }

  function paintFloodWater(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed || 7331);
    ctx.fillStyle = "#0e1d20";
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 90; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rx = 14 + rand() * 44;
      const ry = 10 + rand() * 34;
      const roll = rand();
      const col = roll > 0.72
        ? "rgba(44,32,20,0.22)"
        : (roll > 0.36 ? "rgba(18,46,48,0.24)" : "rgba(6,12,14,0.36)");
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const px = cx + ox * w;
          const py = cy + oy * h;
          if (px + rx < 0 || px - rx > w || py + ry < 0 || py - ry > h) {
            continue;
          }
          const g = ctx.createRadialGradient(px, py, 2, px, py, rx);
          g.addColorStop(0, col);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(px - rx, py - rx, rx * 2, rx * 2);
        }
      }
    }
    return canvas;
  }

  function createWaterRippleMaps(size, anisotropy, isPuddle) {
    const THREE = global.THREE;
    const n = size || 256;
    const total = n * n;
    const heights = new Float32Array(total);
    const tau = Math.PI * 2;
    for (let y = 0; y < n; y++) {
      const v = y / n;
      const row = y * n;
      for (let x = 0; x < n; x++) {
        const u = x / n;
        const w1 = Math.sin((u * 2 + v * 1) * tau) * 0.34;
        const w2 = Math.cos((u * 1 - v * 3) * tau + 1.1) * 0.26;
        const w3 = Math.sin((u * 4 + v * 3) * tau + 2.4) * 0.18;
        const w4 = Math.cos((u * 5 - v * 4) * tau + 0.6) * 0.12;
        const w5 = Math.sin((u * 8 + v * 7) * tau + 1.8) * 0.06;
        heights[row + x] = w1 + w2 + w3 + w4 + w5;
      }
    }
    const nd = new Uint8Array(total * 4);
    const rd = new Uint8Array(total * 4);
    const mask = n - 1;
    const st = isPuddle ? 1.55 : 2.35;
    const baseR = isPuddle ? 0.14 : 0.18;
    const varR = isPuddle ? 0.16 : 0.24;

    for (let y = 0; y < n; y++) {
      const ym = (y - 1 + n) & mask;
      const yp = (y + 1) & mask;
      const r0 = y * n;
      const rm = ym * n;
      const rp = yp * n;
      for (let x = 0; x < n; x++) {
        const xm = (x - 1 + n) & mask;
        const xp = (x + 1) & mask;
        const dx = (heights[r0 + xp] - heights[r0 + xm]) * st;
        const dy = (heights[rp + x] - heights[rm + x]) * st;
        const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1.0);
        const o = (r0 + x) * 4;
        nd[o] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
        nd[o + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
        nd[o + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        nd[o + 3] = 255;

        const rVal = Math.max(0.06, Math.min(0.68, baseR + (0.5 - heights[r0 + x] * 0.45) * varR));
        const rb = Math.round(rVal * 255);
        rd[o] = rb;
        rd[o + 1] = rb;
        rd[o + 2] = rb;
        rd[o + 3] = 255;
      }
    }

    const aniso = anisotropy || 4;
    const normalTex = new THREE.DataTexture(nd, n, n, THREE.RGBAFormat);
    configureTexture(normalTex, 1, 1, false, aniso);
    const roughTex = new THREE.DataTexture(rd, n, n, THREE.RGBAFormat);
    configureTexture(roughTex, 1, 1, false, aniso);
    return { normalTex: normalTex, roughTex: roughTex };
  }

  function paintShroudCloth(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = "#8d9594";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 3) {
      ctx.fillStyle = "rgba(20,28,30,0.06)";
      ctx.fillRect(x, 0, 1, h);
    }
    for (let i = 0; i < 40; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rad = 12 + rand() * 38;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, "rgba(38,48,46,0.28)");
      g.addColorStop(1, "rgba(38,48,46,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    return canvas;
  }

  function paintStalkerCloth(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0, "#767e7c");
    baseGrad.addColorStop(0.55, "#596260");
    baseGrad.addColorStop(0.82, "#2f3836");
    baseGrad.addColorStop(1, "#141a1a");
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      const shade = Math.sin(x * 0.19) * 0.08 + 0.08;
      ctx.fillStyle = "rgba(10,16,18," + shade.toFixed(3) + ")";
      ctx.fillRect(x, 0, 2, h);
    }
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = "rgba(210,224,220,0.035)";
      ctx.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 55; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rx = 8 + rand() * 22;
      const ry = 18 + rand() * 52;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, ry);
      g.addColorStop(0, cy > h * 0.58 ? "rgba(12,18,16,0.46)" : "rgba(32,42,38,0.28)");
      g.addColorStop(1, "rgba(12,18,16,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    }
    return canvas;
  }

  function paintStalkerSkin(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = "#7e8d8e";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const rad = 10 + rand() * 34;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, i % 3 === 0 ? "rgba(42,50,62,0.34)" : "rgba(18,26,28,0.24)");
      g.addColorStop(1, "rgba(18,26,28,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    ctx.strokeStyle = "rgba(38,44,58,0.28)";
    ctx.lineWidth = 1.2;
    for (let v = 0; v < 18; v++) {
      let vx = rand() * w;
      let vy = rand() * h;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      for (let s = 0; s < 5; s++) {
        vx += (rand() - 0.5) * 26;
        vy += (rand() - 0.5) * 26;
        ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    }
    return canvas;
  }

  function paintShadowPool(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.06, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0, "rgba(3,6,8,0.88)");
    g.addColorStop(0.55, "rgba(4,9,11,0.52)");
    g.addColorStop(1, "rgba(4,9,11,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    return canvas;
  }

  function paintFrostedGlass(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = "#6c8682";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      ctx.fillStyle = x % 12 === 0 ? "rgba(220,248,242,0.14)" : "rgba(18,32,30,0.16)";
      ctx.fillRect(x, 0, 3, h);
    }
    for (let i = 0; i < 65; i++) {
      const cx = rand() * w;
      const cy = rand() * h;
      const r = 8 + rand() * 30;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, "rgba(190,224,218,0.15)");
      g.addColorStop(1, "rgba(190,224,218,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    }
    return canvas;
  }

  function paintWreathPaper(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed);
    ctx.fillStyle = "#adb2ac";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 6 + rand() * 14;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = rand() > 0.35 ? "rgba(225,228,220,0.34)" : "rgba(56,64,58,0.22)";
      ctx.fill();
    }
    return canvas;
  }

  function paintFrostedPalms(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const headGrad = ctx.createRadialGradient(w * 0.5, h * 0.24, 6, w * 0.5, h * 0.24, w * 0.14);
    headGrad.addColorStop(0, "rgba(210,235,230,0.72)");
    headGrad.addColorStop(0.6, "rgba(145,180,175,0.38)");
    headGrad.addColorStop(1, "rgba(145,180,175,0)");
    ctx.fillStyle = headGrad;
    ctx.fillRect(0, 0, w, h);

    function drawPalm(cx, cy, flip) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(flip, 1);
      const pg = ctx.createRadialGradient(0, 12, 4, 0, 12, 54);
      pg.addColorStop(0, "rgba(220,242,238,0.85)");
      pg.addColorStop(0.7, "rgba(150,185,180,0.45)");
      pg.addColorStop(1, "rgba(150,185,180,0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(0, 16, 36, 46, 0, 0, Math.PI * 2);
      ctx.fill();

      const fingers = [
        [-28, -28, -0.35, 11, 34],
        [-12, -46, -0.14, 10, 42],
        [4, -50, 0.02, 10, 44],
        [20, -40, 0.18, 9, 38],
        [36, 4, 0.65, 11, 28]
      ];
      for (let i = 0; i < fingers.length; i++) {
        const f = fingers[i];
        ctx.save();
        ctx.translate(f[0], f[1]);
        ctx.rotate(f[2]);
        ctx.fillStyle = "rgba(215,238,234,0.74)";
        ctx.beginPath();
        ctx.ellipse(0, 0, f[3] * 0.5, f[4] * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (let d = 0; d < 5; d++) {
        const dx = -22 + d * 11;
        const dg = ctx.createLinearGradient(dx, 45, dx, 145);
        dg.addColorStop(0, "rgba(195,228,225,0.48)");
        dg.addColorStop(1, "rgba(195,228,225,0)");
        ctx.fillStyle = dg;
        ctx.fillRect(dx - 2, 45, 4, 100);
      }
      ctx.restore();
    }

    drawPalm(w * 0.30, h * 0.52, 1);
    drawPalm(w * 0.70, h * 0.52, -1);
    return canvas;
  }

  function paintUvFootprint(canvas, isLeft) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    if (!isLeft) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }

    ctx.fillStyle = "rgba(110, 255, 224, 0.88)";
    ctx.shadowColor = "rgba(96, 170, 255, 0.9)";
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.ellipse(w * 0.50, h * 0.76, w * 0.16, h * 0.16, 0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(w * 0.48, h * 0.42, w * 0.21, h * 0.19, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(w * 0.40, h * 0.58, w * 0.11, h * 0.15, -0.05, 0, Math.PI * 2);
    ctx.fill();

    const toes = [
      [0.64, 0.18, 0.075, 0.085],
      [0.50, 0.15, 0.052, 0.068],
      [0.39, 0.17, 0.046, 0.060],
      [0.30, 0.21, 0.042, 0.052],
      [0.23, 0.27, 0.036, 0.044]
    ];
    for (let i = 0; i < toes.length; i++) {
      const t = toes[i];
      ctx.beginPath();
      ctx.ellipse(w * t[0], h * t[1], w * t[2], h * t[3], 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return canvas;
  }

  function paintSignCanvas(lines, opts) {
    const o = opts || {};
    const w = o.width || 512;
    const h = o.height || 256;
    const canvas = makeCanvas(w, h);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = o.bg || "#1a2422";
    ctx.fillRect(0, 0, w, h);

    if (o.borderColor) {
      ctx.strokeStyle = o.borderColor;
      ctx.lineWidth = o.borderWidth || 8;
      ctx.strokeRect(10, 10, w - 20, h - 20);
    }

    if (o.stains) {
      const rand = seededRand(o.seed || 71);
      for (let i = 0; i < 22; i++) {
        const sx = rand() * w;
        const sy = rand() * h;
        const g = ctx.createLinearGradient(sx, sy, sx, sy + 70);
        g.addColorStop(0, o.stainColor || "rgba(70,12,12,0.45)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx, sy, 3 + rand() * 8, 70);
      }
    }

    const list = Array.isArray(lines) ? lines : [String(lines || "")];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lineHeight = h / (list.length + 0.7);
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const text = typeof item === "string" ? item : item.text;
      const size = (typeof item === "object" && item.size) || o.fontSize || Math.floor(lineHeight * 0.56);
      const color = (typeof item === "object" && item.color) || o.fg || "#cfd8d3";
      const weight = (typeof item === "object" && item.bold === false) ? "400" : "700";
      ctx.font = weight + " " + size + "px 'Microsoft YaHei', 'SimHei', monospace";
      ctx.fillStyle = color;
      ctx.fillText(text, w * 0.5, (i + 0.85) * lineHeight);
    }
    return canvas;
  }

  function paintEmberBed(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed || 5151);
    ctx.fillStyle = "#120d0d";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 210; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 3 + rand() * 15;
      const v = Math.floor(14 + rand() * 28);
      ctx.fillStyle = "rgba(" + v + "," + Math.max(7, v - 4) + "," + Math.max(7, v - 5) + ",0.84)";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let f = 0; f < 16; f++) {
      let fx = w * (0.14 + rand() * 0.72);
      let fy = h * (0.14 + rand() * 0.72);
      ctx.strokeStyle = "rgba(255,126,28,0.72)";
      ctx.lineWidth = 2.5 + rand() * 3.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      for (let seg = 0; seg < 4; seg++) {
        fx += (rand() - 0.5) * 44;
        fy += (rand() - 0.5) * 44;
        ctx.lineTo(fx, fy);
      }
      ctx.stroke();
    }
    for (let j = 0; j < 56; j++) {
      const cx = w * (0.14 + rand() * 0.72);
      const cy = h * (0.14 + rand() * 0.72);
      const rr = 6 + rand() * 24;
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rr);
      g.addColorStop(0, "rgba(255,228,128,0.96)");
      g.addColorStop(0.32, "rgba(255,112,24,0.82)");
      g.addColorStop(0.68, "rgba(154,24,10,0.45)");
      g.addColorStop(1, "rgba(32,8,5,0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    }
    return canvas;
  }

  function paintFuneralBanner(canvas, chars) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(6161);
    ctx.fillStyle = "#c4c6bc";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? "rgba(30,36,34,0.06)" : "rgba(255,255,255,0.04)";
      ctx.fillRect(0, y, w, 1);
    }
    for (let s = 0; s < 24; s++) {
      const sx = rand() * w;
      const sy = h * (0.55 + rand() * 0.45);
      const r = 10 + rand() * 34;
      const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
      g.addColorStop(0, "rgba(42,38,28,0.42)");
      g.addColorStop(1, "rgba(42,38,28,0)");
      ctx.fillStyle = g;
      ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }
    ctx.strokeStyle = "rgba(26,28,28,0.68)";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 12, w - 20, h - 24);
    ctx.fillStyle = "#141616";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const list = Array.isArray(chars) ? chars : ["奠", "魂", "归", "炉"];
    const step = (h - 90) / Math.max(1, list.length);
    for (let i = 0; i < list.length; i++) {
      ctx.font = "700 68px 'KaiTi', 'SimSun', serif";
      ctx.fillText(list[i], w * 0.5, 58 + step * (i + 0.5));
    }
    return canvas;
  }

  function paintPressureGauge(canvas, needleAngle) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = w * 0.44;
    ctx.fillStyle = "#181d1e";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#d8d4c4";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#262828";
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let t = 0; t <= 10; t++) {
      const a = Math.PI * 0.78 + (t / 10) * Math.PI * 1.44;
      const x1 = cx + Math.cos(a) * (r * 0.72);
      const y1 = cy + Math.sin(a) * (r * 0.72);
      const x2 = cx + Math.cos(a) * (r * 0.90);
      const y2 = cy + Math.sin(a) * (r * 0.90);
      ctx.strokeStyle = t >= 7 ? "#b82420" : "#1c1f20";
      ctx.lineWidth = t % 2 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    const ang = typeof needleAngle === "number" ? needleAngle : -0.65;
    ctx.strokeStyle = "#b42018";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ang) * (r * 0.74), cy + Math.sin(ang) * (r * 0.74));
    ctx.stroke();
    ctx.fillStyle = "#202224";
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }

  function paintPortraitFallback(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#191c1c";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.42, w * 0.46);
    g.addColorStop(0, "#7f8682");
    g.addColorStop(0.6, "#3a403e");
    g.addColorStop(1, "#121515");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#9aa09a";
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.42, w * 0.20, h * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#080a0a";
    ctx.beginPath();
    ctx.ellipse(w * 0.42, h * 0.39, 14, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.58, h * 0.39, 14, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.50, h * 0.54, 16, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }

  function paintArterialBlood(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed || 9191);
    ctx.clearRect(0, 0, w, h);

    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.04, w * 0.5, h * 0.5, w * 0.46);
    g.addColorStop(0.0, "rgba(164,12,20,0.98)");
    g.addColorStop(0.42, "rgba(126,9,15,0.95)");
    g.addColorStop(0.74, "rgba(54,4,8,0.86)");
    g.addColorStop(0.90, "rgba(30,2,5,0.52)");
    g.addColorStop(1.0, "rgba(22,2,4,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, w * 0.43, h * 0.37, 0.25, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 24; i++) {
      const a = rand() * Math.PI * 2;
      const dist = w * (0.12 + rand() * 0.32);
      const px = w * 0.5 + Math.cos(a) * dist;
      const py = h * 0.5 + Math.sin(a) * dist;
      const rx = 3 + rand() * (w * 0.13);
      const ry = 2.5 + rand() * (h * 0.09);
      ctx.fillStyle = rand() > 0.38 ? "rgba(142,10,16,0.90)" : "rgba(46,3,7,0.92)";
      ctx.beginPath();
      ctx.ellipse(px, py, rx, ry, a, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let d = 0; d < 28; d++) {
      const a = rand() * Math.PI * 2;
      const dist = w * (0.34 + rand() * 0.14);
      const px = w * 0.5 + Math.cos(a) * dist;
      const py = h * 0.5 + Math.sin(a) * dist;
      ctx.fillStyle = d % 3 === 0 ? "rgba(58,4,8,0.88)" : "rgba(138,11,18,0.86)";
      ctx.beginPath();
      ctx.ellipse(px, py, 1.5 + rand() * 4.5, 1.0 + rand() * 2.5, a, 0, Math.PI * 2);
      ctx.fill();
    }

    const sheen = ctx.createRadialGradient(w * 0.43, h * 0.40, 2, w * 0.43, h * 0.40, w * 0.24);
    sheen.addColorStop(0, "rgba(255,144,148,0.48)");
    sheen.addColorStop(0.42, "rgba(218,36,46,0.34)");
    sheen.addColorStop(1, "rgba(140,16,22,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    return canvas;
  }

  function paintBloodStreak(canvas, seed) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(seed || 9341);
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < 9; i++) {
      const x = w * (0.12 + rand() * 0.76);
      const topY = h * (0.04 + rand() * 0.16);
      const len = h * (0.38 + rand() * 0.54);
      const bw = 3 + rand() * 9;
      const g = ctx.createLinearGradient(x, topY, x, topY + len);
      g.addColorStop(0.0, "rgba(96,8,13,0.92)");
      g.addColorStop(0.55, "rgba(68,5,9,0.78)");
      g.addColorStop(0.88, "rgba(42,3,6,0.52)");
      g.addColorStop(1.0, "rgba(32,2,4,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - bw * 0.6, topY);
      ctx.quadraticCurveTo(x + (rand() - 0.5) * 10, topY + len * 0.5, x - bw * 0.22, topY + len);
      ctx.lineTo(x + bw * 0.22, topY + len);
      ctx.quadraticCurveTo(x + (rand() - 0.5) * 10, topY + len * 0.5, x + bw * 0.6, topY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(110,10,16,0.85)";
      ctx.beginPath();
      ctx.arc(x, topY + len * 0.92, bw * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }

  function paintBloodDragTrail(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(9511);
    ctx.clearRect(0, 0, w, h);

    for (let s = 0; s < 5; s++) {
      const sx = w * (0.20 + s * 0.15);
      const g = ctx.createLinearGradient(sx, h * 0.04, sx, h * 0.96);
      g.addColorStop(0.0, "rgba(168,14,22,0.96)");
      g.addColorStop(0.48, "rgba(128,10,16,0.88)");
      g.addColorStop(0.84, "rgba(74,6,10,0.58)");
      g.addColorStop(1.0, "rgba(38,3,5,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 13 + (s % 2) * 8;
      ctx.lineCap = "round";
      const cx1 = sx + (rand() - 0.5) * 22;
      const cx2 = sx + (rand() - 0.5) * 22;
      const ex = sx + (rand() - 0.5) * 14;
      const sx0 = sx + (rand() - 0.5) * 8;
      ctx.beginPath();
      ctx.moveTo(sx0, h * 0.05);
      ctx.bezierCurveTo(cx1, h * 0.35, cx2, h * 0.68, ex, h * 0.94);
      ctx.stroke();

      ctx.strokeStyle = "rgba(240,86,94,0.34)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sx0 - 2, h * 0.07);
      ctx.bezierCurveTo(cx1 - 2, h * 0.35, cx2 - 2, h * 0.66, ex - 2, h * 0.86);
      ctx.stroke();
    }

    const pool = ctx.createRadialGradient(w * 0.48, h * 0.18, 6, w * 0.48, h * 0.18, w * 0.36);
    pool.addColorStop(0, "rgba(176,16,24,0.97)");
    pool.addColorStop(0.55, "rgba(116,10,16,0.86)");
    pool.addColorStop(1, "rgba(44,3,6,0)");
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.ellipse(w * 0.48, h * 0.18, w * 0.36, h * 0.18, 0.12, 0, Math.PI * 2);
    ctx.fill();

    for (let d = 0; d < 32; d++) {
      ctx.fillStyle = rand() > 0.35 ? "rgba(164,16,24,0.88)" : "rgba(74,6,10,0.90)";
      ctx.beginPath();
      ctx.arc(w * (0.12 + rand() * 0.76), h * (0.06 + rand() * 0.88), 2.5 + rand() * 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }

  function paintWallScratches(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(9631);
    ctx.clearRect(0, 0, w, h);

    for (let gIdx = 0; gIdx < 5; gIdx++) {
      const x0 = w * (0.17 + gIdx * 0.155);
      const y0 = h * (0.08 + Math.abs(gIdx - 2) * 0.042);
      const x1 = x0 + w * 0.16 + (rand() - 0.5) * 10;
      const y1 = h * (0.86 - Math.abs(gIdx - 2) * 0.04);

      ctx.strokeStyle = "rgba(236,226,218,0.78)";
      ctx.lineWidth = 10.5 - Math.abs(gIdx - 2) * 0.9;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0 - 2.5, y0 + 2);
      ctx.quadraticCurveTo((x0 + x1) * 0.5 + 6, (y0 + y1) * 0.5, x1 - 2.5, y1 - 3);
      ctx.stroke();

      ctx.strokeStyle = "rgba(46,4,7,0.95)";
      ctx.lineWidth = 8.4 - Math.abs(gIdx - 2) * 0.9;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) * 0.5 + 8, (y0 + y1) * 0.5, x1, y1);
      ctx.stroke();

      ctx.strokeStyle = "rgba(182,18,28,0.96)";
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(x0 + 1, y0 + 2);
      ctx.quadraticCurveTo((x0 + x1) * 0.5 + 9, (y0 + y1) * 0.5, x1 + 1, y1 - 4);
      ctx.stroke();

      const dripG = ctx.createLinearGradient(x1, y1 - 8, x1, h * 0.98);
      dripG.addColorStop(0, "rgba(164,14,22,0.92)");
      dripG.addColorStop(1, "rgba(74,6,10,0)");
      ctx.fillStyle = dripG;
      ctx.fillRect(x1 - 2.5, y1 - 6, 5, h * 0.98 - y1 + 6);
    }

    for (let dr = 0; dr < 22; dr++) {
      const dx = w * (0.14 + rand() * 0.72);
      const dy = h * (0.18 + rand() * 0.74);
      ctx.fillStyle = rand() > 0.35 ? "rgba(154,14,22,0.88)" : "rgba(88,8,13,0.86)";
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.5 + rand() * 4.0, 5 + rand() * 12, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }

  function paintBloodHandprint(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const pg = ctx.createRadialGradient(w * 0.50, h * 0.62, 4, w * 0.50, h * 0.62, w * 0.29);
    pg.addColorStop(0, "rgba(166,14,22,0.96)");
    pg.addColorStop(0.65, "rgba(116,10,16,0.86)");
    pg.addColorStop(1, "rgba(52,4,8,0)");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(w * 0.50, h * 0.62, w * 0.23, h * 0.21, 0, 0, Math.PI * 2);
    ctx.fill();

    const fingers = [
      [0.24, 0.44, -0.45, 0.058, 0.165],
      [0.36, 0.28, -0.14, 0.050, 0.225],
      [0.49, 0.23, 0.0, 0.052, 0.245],
      [0.62, 0.28, 0.14, 0.048, 0.215],
      [0.74, 0.39, 0.34, 0.046, 0.175]
    ];
    for (let i = 0; i < fingers.length; i++) {
      const f = fingers[i];
      ctx.save();
      ctx.translate(w * f[0], h * f[1]);
      ctx.rotate(f[2]);
      ctx.fillStyle = "rgba(154,14,22,0.94)";
      ctx.beginPath();
      ctx.ellipse(0, 0, w * f[3], h * f[4], 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let d = 0; d < 4; d++) {
      const dx = w * (0.34 + d * 0.11);
      const dg = ctx.createLinearGradient(dx, h * 0.68, dx, h * 0.96);
      dg.addColorStop(0, "rgba(146,12,20,0.88)");
      dg.addColorStop(1, "rgba(52,4,8,0)");
      ctx.fillStyle = dg;
      ctx.fillRect(dx - 2.5, h * 0.68, 5, h * 0.28);
    }
    return canvas;
  }

  function paintPortraitCrimsonTears(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const eyes = [
      [w * 0.415, h * 0.415],
      [w * 0.585, h * 0.415]
    ];
    for (let i = 0; i < eyes.length; i++) {
      const ex = eyes[i][0];
      const ey = eyes[i][1];
      const g = ctx.createLinearGradient(ex, ey, ex, h * 0.88);
      g.addColorStop(0.0, "rgba(148,14,22,0.95)");
      g.addColorStop(0.45, "rgba(98,8,14,0.86)");
      g.addColorStop(0.85, "rgba(56,4,8,0.58)");
      g.addColorStop(1.0, "rgba(32,2,4,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ex - 7, ey);
      ctx.quadraticCurveTo(ex - 4, h * 0.65, ex - 2, h * 0.88);
      ctx.lineTo(ex + 3, h * 0.88);
      ctx.quadraticCurveTo(ex + 6, h * 0.65, ex + 7, ey);
      ctx.closePath();
      ctx.fill();

      const glow = ctx.createRadialGradient(ex, ey, 1, ex, ey, 12);
      glow.addColorStop(0, "rgba(220,28,36,0.85)");
      glow.addColorStop(1, "rgba(120,10,16,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(ex, ey, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(22,8,10,0.78)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.12);
    ctx.lineTo(w * 0.42, h * 0.34);
    ctx.lineTo(w * 0.56, h * 0.52);
    ctx.lineTo(w * 0.84, h * 0.78);
    ctx.moveTo(w * 0.42, h * 0.34);
    ctx.lineTo(w * 0.26, h * 0.64);
    ctx.stroke();
    return canvas;
  }

  function paintParticleDot(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 1, w * 0.5, h * 0.5, w * 0.5);
    g.addColorStop(0.0, "rgba(255,255,255,1)");
    g.addColorStop(0.42, "rgba(255,255,255,0.58)");
    g.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    return canvas;
  }

  function paintDawnPortal(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0.0, "#dceeff");
    bg.addColorStop(0.32, "#fff5db");
    bg.addColorStop(0.68, "#ffe2a6");
    bg.addColorStop(1.0, "#d8c6a2");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const sun = ctx.createRadialGradient(w * 0.5, h * 0.34, w * 0.04, w * 0.5, h * 0.34, w * 0.62);
    sun.addColorStop(0.0, "rgba(255,254,244,0.98)");
    sun.addColorStop(0.42, "rgba(255,238,192,0.72)");
    sun.addColorStop(1.0, "rgba(255,220,160,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    for (let r = 0; r < 7; r++) {
      const rx = w * (0.12 + r * 0.125);
      const rayG = ctx.createLinearGradient(rx, 0, rx + w * 0.08, h);
      rayG.addColorStop(0.0, "rgba(255,252,232,0.34)");
      rayG.addColorStop(0.65, "rgba(255,236,188,0.16)");
      rayG.addColorStop(1.0, "rgba(255,220,160,0)");
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(rx - 8, 0);
      ctx.lineTo(rx + 18, 0);
      ctx.lineTo(rx + 42, h);
      ctx.lineTo(rx - 14, h);
      ctx.closePath();
      ctx.fill();
    }
    return canvas;
  }

  function paintAvatarIdBadge(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#eef2f4";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1c3c5a";
    ctx.fillRect(0, 0, w, Math.round(h * 0.24));
    ctx.fillStyle = "#d83a34";
    ctx.fillRect(0, Math.round(h * 0.24), w, 3);
    ctx.fillStyle = "#6c7c88";
    ctx.fillRect(Math.round(w * 0.14), Math.round(h * 0.34), Math.round(w * 0.34), Math.round(h * 0.34));
    ctx.fillStyle = "#222c34";
    ctx.fillRect(Math.round(w * 0.54), Math.round(h * 0.38), Math.round(w * 0.34), 4);
    ctx.fillRect(Math.round(w * 0.54), Math.round(h * 0.50), Math.round(w * 0.28), 3);
    ctx.fillRect(Math.round(w * 0.54), Math.round(h * 0.60), Math.round(w * 0.30), 3);
    ctx.fillStyle = "#182026";
    for (let b = 0; b < 11; b++) {
      const bx = Math.round(w * (0.14 + b * 0.068));
      const bw = b % 3 === 0 ? 3 : 2;
      ctx.fillRect(bx, Math.round(h * 0.78), bw, Math.round(h * 0.14));
    }
    ctx.strokeStyle = "#8a9aa4";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
    return canvas;
  }

  function paintApparitionFallback(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bodyGrad = ctx.createLinearGradient(0, h * 0.05, 0, h * 0.96);
    bodyGrad.addColorStop(0.0, "rgba(182,190,188,0.98)");
    bodyGrad.addColorStop(0.32, "rgba(146,154,152,0.97)");
    bodyGrad.addColorStop(0.64, "rgba(92,82,84,0.96)");
    bodyGrad.addColorStop(0.84, "rgba(58,18,22,0.95)");
    bodyGrad.addColorStop(1.0, "rgba(24,10,12,0.90)");

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.56, h * 0.04);
    ctx.quadraticCurveTo(w * 0.68, h * 0.08, w * 0.63, h * 0.19);
    ctx.quadraticCurveTo(w * 0.74, h * 0.24, w * 0.72, h * 0.63);
    ctx.lineTo(w * 0.66, h * 0.65);
    ctx.lineTo(w * 0.64, h * 0.85);
    ctx.lineTo(w * 0.57, h * 0.86);
    ctx.lineTo(w * 0.57, h * 0.96);
    ctx.lineTo(w * 0.51, h * 0.96);
    ctx.lineTo(w * 0.50, h * 0.85);
    ctx.lineTo(w * 0.45, h * 0.85);
    ctx.lineTo(w * 0.44, h * 0.96);
    ctx.lineTo(w * 0.37, h * 0.96);
    ctx.lineTo(w * 0.37, h * 0.85);
    ctx.lineTo(w * 0.34, h * 0.84);
    ctx.lineTo(w * 0.32, h * 0.63);
    ctx.lineTo(w * 0.27, h * 0.62);
    ctx.quadraticCurveTo(w * 0.27, h * 0.24, w * 0.40, h * 0.19);
    ctx.quadraticCurveTo(w * 0.44, h * 0.06, w * 0.56, h * 0.04);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(8,10,12,0.98)";
    ctx.beginPath();
    ctx.ellipse(w * 0.54, h * 0.142, w * 0.072, h * 0.062, 0.20, 0, Math.PI * 2);
    ctx.fill();

    const faceGrad = ctx.createRadialGradient(w * 0.54, h * 0.136, 3, w * 0.54, h * 0.140, w * 0.065);
    faceGrad.addColorStop(0.0, "rgba(218,226,222,0.96)");
    faceGrad.addColorStop(0.68, "rgba(142,152,150,0.88)");
    faceGrad.addColorStop(1.0, "rgba(18,22,24,0.0)");
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(w * 0.54, h * 0.140, w * 0.056, h * 0.050, 0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(6,4,6,0.98)";
    ctx.beginPath();
    ctx.ellipse(w * 0.515, h * 0.132, w * 0.014, h * 0.008, 0.12, 0, Math.PI * 2);
    ctx.ellipse(w * 0.566, h * 0.138, w * 0.014, h * 0.008, 0.12, 0, Math.PI * 2);
    ctx.ellipse(w * 0.536, h * 0.162, w * 0.018, h * 0.014, 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(235,244,242,0.92)";
    ctx.beginPath();
    ctx.arc(w * 0.516, h * 0.132, 2.2, 0, Math.PI * 2);
    ctx.arc(w * 0.567, h * 0.138, 2.2, 0, Math.PI * 2);
    ctx.fill();

    const bloodStain = ctx.createRadialGradient(w * 0.50, h * 0.44, 6, w * 0.50, h * 0.48, w * 0.22);
    bloodStain.addColorStop(0.0, "rgba(138,14,22,0.88)");
    bloodStain.addColorStop(0.55, "rgba(86,8,14,0.68)");
    bloodStain.addColorStop(1.0, "rgba(42,4,8,0)");
    ctx.fillStyle = bloodStain;
    ctx.fillRect(w * 0.28, h * 0.24, w * 0.44, h * 0.52);

    for (let f = 0; f < 6; f++) {
      const fx = w * (0.33 + f * 0.068);
      const fg = ctx.createLinearGradient(fx, h * 0.22, fx, h * 0.86);
      fg.addColorStop(0, "rgba(24,28,30,0.42)");
      fg.addColorStop(0.6, "rgba(116,12,18,0.58)");
      fg.addColorStop(1, "rgba(156,16,24,0.72)");
      ctx.strokeStyle = fg;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fx, h * 0.22);
      ctx.quadraticCurveTo(fx + (f % 2 === 0 ? 5 : -5), h * 0.54, fx, h * 0.86);
      ctx.stroke();
    }
    return canvas;
  }

  function paintApparitionLungeFallback(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cloakGrad = ctx.createLinearGradient(0, h * 0.06, 0, h * 0.94);
    cloakGrad.addColorStop(0.0, "rgba(178,186,184,0.98)");
    cloakGrad.addColorStop(0.36, "rgba(118,120,120,0.96)");
    cloakGrad.addColorStop(0.72, "rgba(92,14,20,0.95)");
    cloakGrad.addColorStop(1.0, "rgba(32,6,10,0.88)");
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.50, h * 0.08);
    ctx.quadraticCurveTo(w * 0.68, h * 0.14, w * 0.78, h * 0.30);
    ctx.lineTo(w * 0.90, h * 0.48);
    ctx.lineTo(w * 0.82, h * 0.56);
    ctx.lineTo(w * 0.68, h * 0.46);
    ctx.lineTo(w * 0.70, h * 0.86);
    ctx.lineTo(w * 0.58, h * 0.95);
    ctx.lineTo(w * 0.42, h * 0.95);
    ctx.lineTo(w * 0.30, h * 0.86);
    ctx.lineTo(w * 0.32, h * 0.46);
    ctx.lineTo(w * 0.18, h * 0.56);
    ctx.lineTo(w * 0.10, h * 0.48);
    ctx.lineTo(w * 0.22, h * 0.30);
    ctx.quadraticCurveTo(w * 0.32, h * 0.14, w * 0.50, h * 0.08);
    ctx.closePath();
    ctx.fill();

    function drawClawHand(cx, cy, dir) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(dir, 1);
      ctx.fillStyle = "rgba(196,204,200,0.96)";
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.062, h * 0.044, -0.25, 0, Math.PI * 2);
      ctx.fill();
      for (let f = 0; f < 5; f++) {
        const a = -0.85 + f * 0.42;
        const fx = Math.cos(a) * w * 0.092;
        const fy = Math.sin(a) * h * 0.068;
        ctx.strokeStyle = "rgba(190,198,194,0.96)";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        ctx.strokeStyle = "rgba(164,14,22,0.94)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(fx * 0.55, fy * 0.55);
        ctx.lineTo(fx * 1.12, fy * 1.12);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawClawHand(w * 0.14, h * 0.49, -1);
    drawClawHand(w * 0.86, h * 0.49, 1);

    const headGrad = ctx.createRadialGradient(w * 0.50, h * 0.21, 6, w * 0.50, h * 0.22, w * 0.14);
    headGrad.addColorStop(0.0, "rgba(228,234,230,0.99)");
    headGrad.addColorStop(0.68, "rgba(154,162,160,0.95)");
    headGrad.addColorStop(1.0, "rgba(24,18,20,0.0)");
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(w * 0.50, h * 0.22, w * 0.115, h * 0.095, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(5,3,5,0.99)";
    ctx.beginPath();
    ctx.ellipse(w * 0.44, h * 0.185, w * 0.028, h * 0.015, -0.15, 0, Math.PI * 2);
    ctx.ellipse(w * 0.56, h * 0.185, w * 0.028, h * 0.015, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(242,248,246,0.96)";
    ctx.beginPath();
    ctx.arc(w * 0.442, h * 0.185, 3.2, 0, Math.PI * 2);
    ctx.arc(w * 0.558, h * 0.185, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(8,2,4,0.99)";
    ctx.beginPath();
    ctx.ellipse(w * 0.50, h * 0.268, w * 0.058, h * 0.062, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(168,14,22,0.94)";
    ctx.lineWidth = 4;
    ctx.stroke();

    for (let t = 0; t < 6; t++) {
      const tx = w * (0.455 + t * 0.018);
      ctx.fillStyle = "rgba(218,212,198,0.92)";
      ctx.fillRect(tx - 2, h * 0.214, 4, 11);
      ctx.fillRect(tx - 2, h * 0.308, 4, 10);
    }

    for (let d = 0; d < 7; d++) {
      const dx = w * (0.36 + d * 0.048);
      const dg = ctx.createLinearGradient(dx, h * 0.28, dx, h * 0.78);
      dg.addColorStop(0.0, "rgba(168,12,20,0.94)");
      dg.addColorStop(0.65, "rgba(104,8,14,0.78)");
      dg.addColorStop(1.0, "rgba(42,4,8,0)");
      ctx.fillStyle = dg;
      ctx.fillRect(dx - 3, h * 0.28, 6, h * 0.50);
    }
    return canvas;
  }

  function paintDoorSliverHalfFaceFallback(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const shadowBand = ctx.createLinearGradient(0, 0, w * 0.86, 0);
    shadowBand.addColorStop(0.0, "rgba(4,5,6,0.98)");
    shadowBand.addColorStop(0.58, "rgba(12,14,16,0.94)");
    shadowBand.addColorStop(0.84, "rgba(10,12,14,0.35)");
    shadowBand.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = shadowBand;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.04);
    ctx.quadraticCurveTo(w * 0.62, h * 0.05, w * 0.72, h * 0.26);
    ctx.quadraticCurveTo(w * 0.78, h * 0.50, w * 0.66, h * 0.72);
    ctx.quadraticCurveTo(w * 0.52, h * 0.90, 0, h * 0.96);
    ctx.closePath();
    ctx.fill();

    const skinGrad = ctx.createRadialGradient(w * 0.40, h * 0.38, 12, w * 0.36, h * 0.42, w * 0.50);
    skinGrad.addColorStop(0.0, "rgba(224,232,228,0.99)");
    skinGrad.addColorStop(0.55, "rgba(156,166,164,0.96)");
    skinGrad.addColorStop(0.85, "rgba(68,74,76,0.86)");
    skinGrad.addColorStop(1.0, "rgba(14,16,18,0)");
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.ellipse(w * 0.28, h * 0.40, w * 0.42, h * 0.34, -0.05, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.fill();

    ctx.fillStyle = "rgba(8,6,8,0.95)";
    ctx.beginPath();
    ctx.ellipse(w * 0.42, h * 0.34, w * 0.16, h * 0.075, -0.04, 0, Math.PI * 2);
    ctx.fill();

    const scleraG = ctx.createRadialGradient(w * 0.44, h * 0.34, 4, w * 0.44, h * 0.34, w * 0.13);
    scleraG.addColorStop(0.0, "rgba(244,248,244,0.99)");
    scleraG.addColorStop(0.68, "rgba(202,164,162,0.96)");
    scleraG.addColorStop(1.0, "rgba(132,22,26,0.92)");
    ctx.fillStyle = scleraG;
    ctx.beginPath();
    ctx.ellipse(w * 0.43, h * 0.34, w * 0.135, h * 0.056, -0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(20,24,28,0.99)";
    ctx.beginPath();
    ctx.arc(w * 0.46, h * 0.34, w * 0.052, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(2,2,4,0.99)";
    ctx.beginPath();
    ctx.arc(w * 0.465, h * 0.34, w * 0.028, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.beginPath();
    ctx.arc(w * 0.485, h * 0.326, w * 0.014, 0, Math.PI * 2);
    ctx.fill();

    const tearG = ctx.createLinearGradient(w * 0.39, h * 0.38, w * 0.36, h * 0.72);
    tearG.addColorStop(0.0, "rgba(176,14,22,0.96)");
    tearG.addColorStop(0.55, "rgba(128,10,16,0.88)");
    tearG.addColorStop(1.0, "rgba(62,4,8,0)");
    ctx.fillStyle = tearG;
    ctx.beginPath();
    ctx.moveTo(w * 0.36, h * 0.37);
    ctx.quadraticCurveTo(w * 0.41, h * 0.54, w * 0.34, h * 0.72);
    ctx.lineTo(w * 0.42, h * 0.72);
    ctx.quadraticCurveTo(w * 0.46, h * 0.54, w * 0.45, h * 0.37);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(14,4,6,0.95)";
    ctx.beginPath();
    ctx.ellipse(w * 0.32, h * 0.58, w * 0.16, h * 0.042, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(224,218,202,0.90)";
    for (let t = 0; t < 4; t++) {
      ctx.fillRect(w * (0.24 + t * 0.055), h * 0.555, w * 0.036, h * 0.028);
    }

    for (let s = 0; s < 10; s++) {
      const sx = w * (0.04 + s * 0.052);
      ctx.strokeStyle = "rgba(4,5,6,0.92)";
      ctx.lineWidth = 4 + (s % 3) * 2;
      ctx.beginPath();
      ctx.moveTo(sx, h * 0.04);
      ctx.quadraticCurveTo(sx + (s % 2 === 0 ? 12 : -8), h * 0.28, sx + 4, h * (0.48 + (s % 3) * 0.12));
      ctx.stroke();
    }

    const fingerYs = [0.68, 0.745, 0.81, 0.875];
    for (let f = 0; f < fingerYs.length; f++) {
      const fy = h * fingerYs[f];
      const fLen = w * (0.34 - Math.abs(f - 1.5) * 0.04);
      ctx.fillStyle = "rgba(196,204,200,0.98)";
      ctx.beginPath();
      ctx.ellipse(w * 0.52 + fLen * 0.42, fy, fLen * 0.55, h * 0.025, 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(176,14,22,0.94)";
      ctx.beginPath();
      ctx.ellipse(w * 0.52 + fLen * 0.76, fy, fLen * 0.24, h * 0.022, 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(24,8,10,0.96)";
      ctx.beginPath();
      ctx.ellipse(w * 0.52 + fLen * 0.88, fy, w * 0.026, h * 0.015, 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }

  function paintFrostedBloodStreaks(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const rand = seededRand(9823);
    ctx.clearRect(0, 0, w, h);

    function drawHandStreakCluster(cx) {
      const offsets = [-0.088, -0.048, -0.008, 0.036, 0.078];
      for (let i = 0; i < offsets.length; i++) {
        const sx = cx + w * offsets[i];
        const sy = h * (0.34 + rand() * 0.14);
        const len = h * (0.42 + rand() * 0.22);
        const bw = 3.0 + (i === 2 ? 1.8 : 0) + rand() * 2.4;
        const sg = ctx.createLinearGradient(sx, sy, sx, sy + len);
        sg.addColorStop(0.0, "rgba(74,4,8,0.12)");
        sg.addColorStop(0.18, "rgba(116,8,14,0.84)");
        sg.addColorStop(0.76, "rgba(84,5,10,0.72)");
        sg.addColorStop(1.0, "rgba(38,2,5,0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sx - bw * 0.48, sy);
        ctx.quadraticCurveTo(sx + (rand() - 0.5) * 4.5, sy + len * 0.5, sx - bw * 0.22, sy + len);
        ctx.lineTo(sx + bw * 0.22, sy + len);
        ctx.quadraticCurveTo(sx + (rand() - 0.5) * 4.5, sy + len * 0.5, sx + bw * 0.48, sy);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(112,7,13,0.88)";
        ctx.beginPath();
        ctx.ellipse(sx, sy + len * 0.92, bw * 0.34, bw * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawHandStreakCluster(w * 0.20);
    drawHandStreakCluster(w * 0.80);

    for (let d = 0; d < 18; d++) {
      const isLeft = d % 2 === 0;
      const dx = isLeft ? w * (0.08 + rand() * 0.26) : w * (0.66 + rand() * 0.26);
      const dy = h * (0.32 + rand() * 0.56);
      ctx.fillStyle = rand() > 0.4 ? "rgba(112,8,14,0.78)" : "rgba(62,4,8,0.74)";
      ctx.beginPath();
      ctx.ellipse(dx, dy, 1.2 + rand() * 1.8, 3.0 + rand() * 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return canvas;
  }

  function paintPeepEyeFallback(canvas) {
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = "#060809";
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 8, w * 0.5, h * 0.5, w * 0.34);
    g.addColorStop(0, "#cfd6d2");
    g.addColorStop(0.55, "#887676");
    g.addColorStop(1, "#0a0c0d");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.5, w * 0.30, h * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#191c1f";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#020304";
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.arc(w * 0.47, h * 0.44, h * 0.035, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  }

  let sobelScratchCanvas = null;
  let sobelScratchCtx = null;
  let sobelLumBuf = null;

  function deriveSobelAndRoughness(image, strength, baseRoughness, contrast, anisotropy, opts) {
    const THREE = global.THREE;
    const oCfg = opts || {};
    const size = 256;
    if (!sobelScratchCanvas) {
      sobelScratchCanvas = makeCanvas(size, size);
      sobelScratchCtx = sobelScratchCanvas.getContext("2d", { willReadFrequently: true }) || sobelScratchCanvas.getContext("2d");
      sobelLumBuf = new Float32Array(size * size);
    }
    sobelScratchCtx.clearRect(0, 0, size, size);
    sobelScratchCtx.drawImage(image, 0, 0, size, size);
    const srcData = sobelScratchCtx.getImageData(0, 0, size, size).data;

    const lum = sobelLumBuf;
    const total = size * size;
    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      lum[i] = (srcData[idx] * 0.299 + srcData[idx + 1] * 0.587 + srcData[idx + 2] * 0.114) / 255;
    }

    const nd = new Uint8Array(total * 4);
    const rd = new Uint8Array(total * 4);

    const st = strength || 2.2;
    const br = typeof baseRoughness === "number" ? baseRoughness : 0.65;
    const ct = typeof contrast === "number" ? contrast : 0.35;
    const invertRough = Boolean(oCfg.invertRoughness);
    const groutBoost = Boolean(oCfg.groutBoost);
    const rMin = typeof oCfg.roughMin === "number" ? oCfg.roughMin : 0.08;
    const rMax = typeof oCfg.roughMax === "number" ? oCfg.roughMax : 0.98;

    for (let y = 0; y < size; y++) {
      const ym = (y - 1 + size) & 255;
      const yp = (y + 1) & 255;
      const rowOff = y * size;
      const ymOff = ym * size;
      const ypOff = yp * size;
      const outRowOff = (size - 1 - y) * size;
      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) & 255;
        const xp = (x + 1) & 255;

        const tl = lum[ymOff + xm];
        const tc = lum[ymOff + x];
        const tr = lum[ymOff + xp];
        const ml = lum[rowOff + xm];
        const mr = lum[rowOff + xp];
        const bl = lum[ypOff + xm];
        const bc = lum[ypOff + x];
        const brl = lum[ypOff + xp];

        const dx = (tr + 2 * mr + brl - (tl + 2 * ml + bl)) * st;
        const dy = (bl + 2 * bc + brl - (tl + 2 * tc + tr)) * st;
        const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1.0);

        const o = (outRowOff + x) * 4;
        nd[o] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
        nd[o + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
        nd[o + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
        nd[o + 3] = 255;

        const lv = lum[rowOff + x];
        let rVal;
        if (groutBoost) {
          const edgeMag = Math.min(1, Math.sqrt(dx * dx + dy * dy) * 0.32);
          const groutMask = lv < 0.36 ? Math.min(1, (0.36 - lv) / 0.22) : 0;
          rVal = br + (0.52 - lv) * ct + groutMask * 0.42 + edgeMag * 0.14;
        } else if (invertRough) {
          rVal = br + (lv - 0.34) * ct;
        } else {
          rVal = br + (0.5 - lv) * ct;
        }
        rVal = Math.max(rMin, Math.min(rMax, rVal));
        const rByte = Math.round(rVal * 255);
        rd[o] = rByte;
        rd[o + 1] = rByte;
        rd[o + 2] = rByte;
        rd[o + 3] = 255;
      }
    }

    const aniso = anisotropy || 4;
    const normalTex = new THREE.DataTexture(nd, size, size, THREE.RGBAFormat);
    configureTexture(normalTex, 1, 1, false, aniso);

    const roughTex = new THREE.DataTexture(rd, size, size, THREE.RGBAFormat);
    configureTexture(roughTex, 1, 1, false, aniso);

    if (oCfg.clampEdge) {
      normalTex.wrapS = THREE.ClampToEdgeWrapping;
      normalTex.wrapT = THREE.ClampToEdgeWrapping;
      roughTex.wrapS = THREE.ClampToEdgeWrapping;
      roughTex.wrapT = THREE.ClampToEdgeWrapping;
    }

    return { normalTex: normalTex, roughTex: roughTex };
  }

  function deriveBloodMaps(canvas, anisotropy, isDried) {
    const THREE = global.THREE;
    const size = 256;
    if (!sobelScratchCanvas) {
      sobelScratchCanvas = makeCanvas(size, size);
      sobelScratchCtx = sobelScratchCanvas.getContext("2d", { willReadFrequently: true }) || sobelScratchCanvas.getContext("2d");
      sobelLumBuf = new Float32Array(size * size);
    }
    sobelScratchCtx.clearRect(0, 0, size, size);
    sobelScratchCtx.drawImage(canvas, 0, 0, size, size);
    const srcData = sobelScratchCtx.getImageData(0, 0, size, size).data;

    const total = size * size;
    const hBuf = sobelLumBuf;
    for (let i = 0; i < total; i++) {
      const idx = i * 4;
      const a = srcData[idx + 3] / 255;
      const r = srcData[idx] / 255;
      hBuf[i] = a * (0.45 + r * 0.55);
    }

    const nd = new Uint8Array(total * 4);
    const rd = new Uint8Array(total * 4);
    const st = isDried ? 1.8 : 1.35;

    for (let y = 0; y < size; y++) {
      const ym = Math.max(0, y - 1);
      const yp = Math.min(size - 1, y + 1);
      const rowOff = y * size;
      const ymOff = ym * size;
      const ypOff = yp * size;
      const outRowOff = (size - 1 - y) * size;
      for (let x = 0; x < size; x++) {
        const xm = Math.max(0, x - 1);
        const xp = Math.min(size - 1, x + 1);
        const dx = (hBuf[rowOff + xp] - hBuf[rowOff + xm]) * st;
        const dy = (hBuf[ypOff + x] - hBuf[ymOff + x]) * st;
        const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1.0);
        const o = (outRowOff + x) * 4;
        nd[o] = Math.round((-dx * inv * 0.5 + 0.5) * 255);
        nd[o + 1] = Math.round((-dy * inv * 0.5 + 0.5) * 255);
        nd[o + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        nd[o + 3] = 255;

        const srcI = (rowOff + x) * 4;
        const red = srcData[srcI] / 255;
        const alpha = srcData[srcI + 3] / 255;
        const wetFactor = Math.max(0, Math.min(1, red * 1.45 * alpha));
        const rVal = isDried
          ? Math.max(0.16, Math.min(0.84, 0.72 - wetFactor * 0.44))
          : Math.max(0.06, Math.min(0.76, 0.64 - wetFactor * 0.56));
        const rb = Math.round(rVal * 255);
        rd[o] = rb;
        rd[o + 1] = rb;
        rd[o + 2] = rb;
        rd[o + 3] = 255;
      }
    }

    const aniso = anisotropy || 4;
    const normalTex = new THREE.DataTexture(nd, size, size, THREE.RGBAFormat);
    configureTexture(normalTex, 1, 1, false, aniso);
    normalTex.wrapS = THREE.ClampToEdgeWrapping;
    normalTex.wrapT = THREE.ClampToEdgeWrapping;

    const roughTex = new THREE.DataTexture(rd, size, size, THREE.RGBAFormat);
    configureTexture(roughTex, 1, 1, false, aniso);
    roughTex.wrapS = THREE.ClampToEdgeWrapping;
    roughTex.wrapT = THREE.ClampToEdgeWrapping;
    return { normalTex: normalTex, roughTex: roughTex };
  }

  const UV_VERTEX_SHADER = [
    "varying vec2 vUv;",
    "varying vec3 vWorldPos;",
    "void main() {",
    "  vUv = uv;",
    "  vec4 wp = modelMatrix * vec4(position, 1.0);",
    "  vWorldPos = wp.xyz;",
    "  gl_Position = projectionMatrix * viewMatrix * wp;",
    "}"
  ].join("\n");

  const UV_FRAGMENT_SHADER = [
    "uniform sampler2D uMap;",
    "uniform vec3 uGlowColor;",
    "uniform vec3 uUvLightPos;",
    "uniform vec3 uUvLightDir;",
    "uniform float uUvActive;",
    "uniform float uUvRange;",
    "uniform float uUvConeCos;",
    "uniform float uOpacity;",
    "uniform float uForceReveal;",
    "uniform float uFlipX;",
    "varying vec2 vUv;",
    "varying vec3 vWorldPos;",
    "void main() {",
    "  if (uUvActive <= 0.001 && uForceReveal <= 0.001) discard;",
    "  vec2 sampleUv = vec2(mix(vUv.x, 1.0 - vUv.x, uFlipX), vUv.y);",
    "  vec4 tex = texture2D(uMap, sampleUv);",
    "  if (tex.a < 0.02) discard;",
    "  vec3 toFrag = vWorldPos - uUvLightPos;",
    "  float dist = length(toFrag);",
    "  vec3 dir = toFrag / max(dist, 0.0001);",
    "  float spot = dot(dir, normalize(uUvLightDir));",
    "  float cone = smoothstep(uUvConeCos - 0.08, uUvConeCos + 0.07, spot);",
    "  float atten = 1.0 - smoothstep(uUvRange * 0.35, uUvRange, dist);",
    "  float reveal = max(uForceReveal, uUvActive * cone * atten);",
    "  float alpha = tex.a * reveal * uOpacity;",
    "  if (alpha < 0.01) discard;",
    "  vec3 col = tex.rgb * uGlowColor * (0.7 + 0.9 * reveal);",
    "  gl_FragColor = vec4(col, alpha);",
    "}"
  ].join("\n");

  function createMaterialLibrary(options) {
    const THREE = global.THREE;
    const opts = options || {};
    const maxAnisotropy = Math.min(opts.maxAnisotropy || 4, 8);
    const assetBase = opts.assetBase || "assets/";

    const flatNormalTex = createDummyDataTexture(128, 128, 255, 255, false);
    const flatRoughTex = createDummyDataTexture(200, 200, 200, 255, false);
    const flatColorTex = createDummyDataTexture(255, 255, 255, 255, true);

    if (!root.UV_UNIFORMS) {
      root.UV_UNIFORMS = {
        uUvLightPos: { value: new THREE.Vector3(0, -999, 0) },
        uUvLightDir: { value: new THREE.Vector3(0, 0, -1) },
        uUvActive: { value: 0.0 },
        uUvRange: { value: 6.5 },
        uUvConeCos: { value: Math.cos(0.42) }
      };
    }
    const sharedUvUniforms = root.UV_UNIFORMS;

    const allMaterials = [];
    const allTextures = [flatNormalTex, flatRoughTex, flatColorTex];
    const trackedTexSet = new Set(allTextures);
    const dummyTexSet = new Set(allTextures);
    let disposed = false;
    const upgradeBuckets = {
      tileWet: [],
      stainless: [],
      shroud: [],
      portrait: [],
      peepEye: [],
      apparition: [],
      apparitionLunge: [],
      b3Stoker: [],
      doorSliverHalfFace: []
    };

    function trackTex(tex) {
      if (tex && !trackedTexSet.has(tex)) {
        trackedTexSet.add(tex);
        allTextures.push(tex);
      }
      return tex;
    }

    function trackMat(mat) {
      if (mat) {
        allMaterials.push(mat);
      }
      return mat;
    }

    function isTextureReferenced(tex) {
      for (let i = 0; i < allMaterials.length; i++) {
        const m = allMaterials[i];
        if (!m) {
          continue;
        }
        if (m.map === tex || m.normalMap === tex || m.roughnessMap === tex || m.emissiveMap === tex) {
          return true;
        }
        if (m.uniforms && m.uniforms.uMap && m.uniforms.uMap.value === tex) {
          return true;
        }
      }
      return false;
    }

    function releaseOrphanedTextures(candidates) {
      if (!candidates || candidates.length === 0) {
        return;
      }
      const checked = new Set();
      for (let i = 0; i < candidates.length; i++) {
        const tex = candidates[i];
        if (!tex || checked.has(tex) || dummyTexSet.has(tex) || !trackedTexSet.has(tex)) {
          continue;
        }
        checked.add(tex);
        if (!isTextureReferenced(tex)) {
          if (tex.dispose) {
            tex.dispose();
          }
          trackedTexSet.delete(tex);
          const idx = allTextures.indexOf(tex);
          if (idx !== -1) {
            allTextures.splice(idx, 1);
          }
        }
      }
    }

    function createStandardMaterial(spec) {
      const s = spec || {};
      const params = {
        color: typeof s.color !== "undefined" ? s.color : 0xffffff,
        roughness: typeof s.roughness === "number" ? s.roughness : 0.72,
        metalness: typeof s.metalness === "number" ? s.metalness : 0.1,
        map: s.map || flatColorTex,
        normalMap: s.normalMap || flatNormalTex,
        roughnessMap: s.roughnessMap || flatRoughTex,
        normalScale: s.normalScale || new THREE.Vector2(0.85, 0.85),
        side: typeof s.side !== "undefined" ? s.side : THREE.FrontSide,
        transparent: !!s.transparent,
        opacity: typeof s.opacity === "number" ? s.opacity : 1.0,
        depthWrite: typeof s.depthWrite === "boolean" ? s.depthWrite : !s.transparent
      };
      if (typeof s.emissive !== "undefined") {
        params.emissive = new THREE.Color(s.emissive);
        params.emissiveIntensity = typeof s.emissiveIntensity === "number" ? s.emissiveIntensity : 1.0;
      }
      if (s.emissiveMap) {
        params.emissiveMap = s.emissiveMap;
      }
      if (s.polygonOffset) {
        params.polygonOffset = true;
        params.polygonOffsetFactor = typeof s.polygonOffsetFactor === "number" ? s.polygonOffsetFactor : -2;
        params.polygonOffsetUnits = typeof s.polygonOffsetUnits === "number" ? s.polygonOffsetUnits : -2;
      }
      if (typeof s.alphaTest === "number") {
        params.alphaTest = s.alphaTest;
      }
      const mat = new THREE.MeshStandardMaterial(params);
      allMaterials.push(mat);
      return mat;
    }

    function createDecalMaterial(canvasOrTex, spec) {
      const s = spec || {};
      const tex = canvasOrTex && canvasOrTex.isTexture
        ? canvasOrTex
        : trackTex(configureTexture(new THREE.CanvasTexture(canvasOrTex), 1, 1, true, maxAnisotropy));
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return createStandardMaterial({
        map: tex,
        normalMap: s.normalMap || flatNormalTex,
        roughnessMap: s.roughnessMap || flatRoughTex,
        normalScale: s.normalScale || new THREE.Vector2(0.75, 0.75),
        color: typeof s.color !== "undefined" ? s.color : 0xffffff,
        roughness: typeof s.roughness === "number" ? s.roughness : 0.62,
        metalness: typeof s.metalness === "number" ? s.metalness : 0.05,
        transparent: typeof s.transparent === "boolean" ? s.transparent : true,
        opacity: typeof s.opacity === "number" ? s.opacity : 1.0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: typeof s.side !== "undefined" ? s.side : THREE.FrontSide,
        emissive: s.emissive,
        emissiveMap: s.emissiveMap,
        emissiveIntensity: s.emissiveIntensity
      });
    }

    function createUvDecalMaterial(canvasOrTex, spec) {
      const s = spec || {};
      const tex = canvasOrTex && canvasOrTex.isTexture
        ? canvasOrTex
        : trackTex(configureTexture(new THREE.CanvasTexture(canvasOrTex), 1, 1, true, maxAnisotropy));
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      const mat = new THREE.ShaderMaterial({
        vertexShader: UV_VERTEX_SHADER,
        fragmentShader: UV_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: tex },
          uGlowColor: { value: new THREE.Color(s.glowColor || 0x58ffd8) },
          uUvLightPos: sharedUvUniforms.uUvLightPos,
          uUvLightDir: sharedUvUniforms.uUvLightDir,
          uUvActive: sharedUvUniforms.uUvActive,
          uUvRange: sharedUvUniforms.uUvRange,
          uUvConeCos: sharedUvUniforms.uUvConeCos,
          uOpacity: { value: typeof s.opacity === "number" ? s.opacity : 0.95 },
          uForceReveal: { value: 0.0 },
          uFlipX: { value: s.flipX ? 1.0 : 0.0 }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: typeof s.side !== "undefined" ? s.side : THREE.FrontSide
      });
      allMaterials.push(mat);
      return mat;
    }

    const tileWallCanvas = paintTileFallback(makeCanvas(256, 256), "#5d6c67", "#232d2b", "rgba(32,26,18,0.36)", 6, 101);
    const tileWallTex = trackTex(configureTexture(new THREE.CanvasTexture(tileWallCanvas), 1, 1, true, maxAnisotropy));
    const tileWallPbr = deriveSobelAndRoughness(tileWallCanvas, 2.8, 0.36, 0.54, maxAnisotropy, { groutBoost: true, roughMin: 0.16, roughMax: 0.90 });
    trackTex(tileWallPbr.normalTex);
    trackTex(tileWallPbr.roughTex);

    const tileFloorCanvas = paintTileFallback(makeCanvas(256, 256), "#3a4544", "#171f20", "rgba(18,22,22,0.46)", 6, 202);
    const tileFloorTex = trackTex(configureTexture(new THREE.CanvasTexture(tileFloorCanvas), 1, 1, true, maxAnisotropy));
    const tileFloorPbr = deriveSobelAndRoughness(tileFloorCanvas, 2.9, 0.30, 0.56, maxAnisotropy, { groutBoost: true, roughMin: 0.14, roughMax: 0.90 });
    trackTex(tileFloorPbr.normalTex);
    trackTex(tileFloorPbr.roughTex);

    const tileWashCanvas = paintTileFallback(makeCanvas(256, 256), "#7c8886", "#2c3636", "rgba(38,44,42,0.30)", 8, 303);
    const tileWashTex = trackTex(configureTexture(new THREE.CanvasTexture(tileWashCanvas), 1, 1, true, maxAnisotropy));
    const tileWashPbr = deriveSobelAndRoughness(tileWashCanvas, 2.7, 0.30, 0.52, maxAnisotropy, { groutBoost: true, roughMin: 0.14, roughMax: 0.88 });
    trackTex(tileWashPbr.normalTex);
    trackTex(tileWashPbr.roughTex);

    const stainlessCanvas = paintBrushedStainless(makeCanvas(256, 256), 404);
    const stainlessTex = trackTex(configureTexture(new THREE.CanvasTexture(stainlessCanvas), 1, 1, true, maxAnisotropy));
    const stainlessPbr = deriveSobelAndRoughness(stainlessCanvas, 0.72, 0.28, 0.28, maxAnisotropy, { roughMin: 0.14, roughMax: 0.62 });
    trackTex(stainlessPbr.normalTex);
    trackTex(stainlessPbr.roughTex);

    const rustedIronCanvas = paintRustedIron(makeCanvas(256, 256), 505);
    const rustedIronTex = trackTex(configureTexture(new THREE.CanvasTexture(rustedIronCanvas), 1, 1, true, maxAnisotropy));
    const rustedIronPbr = deriveSobelAndRoughness(rustedIronCanvas, 2.6, 0.74, 0.44, maxAnisotropy, { roughMin: 0.34, roughMax: 0.96 });
    trackTex(rustedIronPbr.normalTex);
    trackTex(rustedIronPbr.roughTex);

    const concreteCanvas = paintWetConcrete(makeCanvas(256, 256), 606);
    const concreteTex = trackTex(configureTexture(new THREE.CanvasTexture(concreteCanvas), 1, 1, true, maxAnisotropy));
    const concretePbr = deriveSobelAndRoughness(concreteCanvas, 2.4, 0.76, 0.68, maxAnisotropy, { invertRoughness: true, roughMin: 0.28, roughMax: 0.96 });
    trackTex(concretePbr.normalTex);
    trackTex(concretePbr.roughTex);

    const boothDadoCanvas = paintBoothDado(makeCanvas(256, 256), 707);
    const boothDadoTex = trackTex(configureTexture(new THREE.CanvasTexture(boothDadoCanvas), 1, 1, true, maxAnisotropy));
    const boothDadoPbr = deriveSobelAndRoughness(boothDadoCanvas, 1.5, 0.64, 0.34, maxAnisotropy, { roughMin: 0.38, roughMax: 0.92 });
    trackTex(boothDadoPbr.normalTex);
    trackTex(boothDadoPbr.roughTex);

    const boothUpperPlasterTex = trackTex(configureTexture(
      new THREE.CanvasTexture(paintBoothSolidBand(makeCanvas(256, 256), "#5f6865", 708)),
      1, 1, true, maxAnisotropy
    ));
    const boothLowerDadoTex = trackTex(configureTexture(
      new THREE.CanvasTexture(paintBoothSolidBand(makeCanvas(256, 256), "#2b423c", 709)),
      1, 1, true, maxAnisotropy
    ));

    const furnaceBrickCanvas = paintFurnaceBrick(makeCanvas(256, 256), 808);
    const furnaceBrickTex = trackTex(configureTexture(new THREE.CanvasTexture(furnaceBrickCanvas), 1, 1, true, maxAnisotropy));
    const furnaceBrickPbr = deriveSobelAndRoughness(furnaceBrickCanvas, 3.2, 0.86, 0.38, maxAnisotropy, { roughMin: 0.56, roughMax: 0.98 });
    trackTex(furnaceBrickPbr.normalTex);
    trackTex(furnaceBrickPbr.roughTex);

    const darkWoodCanvas = paintDarkWood(makeCanvas(256, 256), 909);
    const darkWoodTex = trackTex(configureTexture(new THREE.CanvasTexture(darkWoodCanvas), 1, 1, true, maxAnisotropy));
    const darkWoodPbr = deriveSobelAndRoughness(darkWoodCanvas, 2.3, 0.62, 0.48, maxAnisotropy, { roughMin: 0.32, roughMax: 0.92 });
    trackTex(darkWoodPbr.normalTex);
    trackTex(darkWoodPbr.roughTex);

    const shroudCanvas = paintShroudCloth(makeCanvas(256, 256), 1010);
    const shroudTex = trackTex(configureTexture(new THREE.CanvasTexture(shroudCanvas), 1, 1, true, maxAnisotropy));
    const shroudPbr = deriveSobelAndRoughness(shroudCanvas, 1.9, 0.88, 0.24, maxAnisotropy, { roughMin: 0.72, roughMax: 0.98 });
    trackTex(shroudPbr.normalTex);
    trackTex(shroudPbr.roughTex);

    const linenTex = trackTex(configureTexture(
      new THREE.CanvasTexture(paintShroudCloth(makeCanvas(256, 256), 1414)),
      2, 2, true, maxAnisotropy
    ));

    const frostedCanvas = paintFrostedGlass(makeCanvas(256, 256), 1111);
    const frostedTex = trackTex(configureTexture(new THREE.CanvasTexture(frostedCanvas), 2, 1, true, maxAnisotropy));
    const frostedPbr = deriveSobelAndRoughness(frostedCanvas, 1.4, 0.44, 0.32, maxAnisotropy, { roughMin: 0.18, roughMax: 0.76 });
    trackTex(frostedPbr.normalTex);
    trackTex(frostedPbr.roughTex);

    const wreathCanvas = paintWreathPaper(makeCanvas(256, 256), 1212);
    const wreathTex = trackTex(configureTexture(new THREE.CanvasTexture(wreathCanvas), 1, 1, true, maxAnisotropy));
    const wreathPbr = deriveSobelAndRoughness(wreathCanvas, 1.6, 0.90, 0.22, maxAnisotropy, { roughMin: 0.74, roughMax: 0.98 });
    trackTex(wreathPbr.normalTex);
    trackTex(wreathPbr.roughTex);

    const b3WaterColorTex = trackTex(configureTexture(new THREE.CanvasTexture(paintFloodWater(makeCanvas(256, 256), 7331)), 2, 2, true, maxAnisotropy));
    const b3WaterMaps = createWaterRippleMaps(256, maxAnisotropy, false);
    trackTex(b3WaterMaps.normalTex);
    trackTex(b3WaterMaps.roughTex);

    const puddleWaterColorTex = trackTex(configureTexture(new THREE.CanvasTexture(paintFloodWater(makeCanvas(256, 256), 7489)), 1, 1, true, maxAnisotropy));
    const puddleWaterMaps = createWaterRippleMaps(256, maxAnisotropy, true);
    trackTex(puddleWaterMaps.normalTex);
    trackTex(puddleWaterMaps.roughTex);

    const materials = {
      tileWallWet: createStandardMaterial({
        map: tileWallTex,
        normalMap: tileWallPbr.normalTex,
        roughnessMap: tileWallPbr.roughTex,
        normalScale: new THREE.Vector2(0.95, 0.95),
        color: 0xbcc8c4,
        roughness: 0.92,
        metalness: 0.08
      }),
      tileFloorWet: createStandardMaterial({
        map: tileFloorTex,
        normalMap: tileFloorPbr.normalTex,
        roughnessMap: tileFloorPbr.roughTex,
        normalScale: new THREE.Vector2(0.98, 0.98),
        color: 0x8ea09f,
        roughness: 0.80,
        metalness: 0.14
      }),
      tileWashWhite: createStandardMaterial({
        map: tileWashTex,
        normalMap: tileWashPbr.normalTex,
        roughnessMap: tileWashPbr.roughTex,
        normalScale: new THREE.Vector2(0.90, 0.90),
        color: 0xd0dad8,
        roughness: 0.86,
        metalness: 0.10
      }),
      boothDado: createStandardMaterial({
        map: boothDadoTex,
        normalMap: boothDadoPbr.normalTex,
        roughnessMap: boothDadoPbr.roughTex,
        normalScale: new THREE.Vector2(0.55, 0.55),
        color: 0xbac4be,
        roughness: 0.95,
        metalness: 0.05
      }),
      boothUpperPlaster: createStandardMaterial({
        map: boothUpperPlasterTex,
        normalMap: boothDadoPbr.normalTex,
        roughnessMap: boothDadoPbr.roughTex,
        normalScale: new THREE.Vector2(0.48, 0.48),
        color: 0xbac4be,
        roughness: 1.0,
        metalness: 0.03
      }),
      boothLowerDado: createStandardMaterial({
        map: boothLowerDadoTex,
        normalMap: boothDadoPbr.normalTex,
        roughnessMap: boothDadoPbr.roughTex,
        normalScale: new THREE.Vector2(0.42, 0.42),
        color: 0xbac4be,
        roughness: 0.78,
        metalness: 0.06
      }),
      stainless: createStandardMaterial({
        map: stainlessTex,
        normalMap: stainlessPbr.normalTex,
        roughnessMap: stainlessPbr.roughTex,
        color: 0xcbd7da,
        roughness: 0.90,
        metalness: 0.82,
        normalScale: new THREE.Vector2(0.28, 0.28)
      }),
      stainlessDark: createStandardMaterial({
        map: stainlessTex,
        normalMap: stainlessPbr.normalTex,
        roughnessMap: stainlessPbr.roughTex,
        color: 0x849296,
        roughness: 1.0,
        metalness: 0.76,
        normalScale: new THREE.Vector2(0.32, 0.32)
      }),
      rustedIron: createStandardMaterial({
        map: rustedIronTex,
        normalMap: rustedIronPbr.normalTex,
        roughnessMap: rustedIronPbr.roughTex,
        normalScale: new THREE.Vector2(0.98, 0.98),
        color: 0xa49288,
        roughness: 0.96,
        metalness: 0.58
      }),
      concreteWet: createStandardMaterial({
        map: concreteTex,
        normalMap: concretePbr.normalTex,
        roughnessMap: concretePbr.roughTex,
        normalScale: new THREE.Vector2(0.92, 0.92),
        color: 0x8c9698,
        roughness: 0.98,
        metalness: 0.08
      }),
      furnaceBrick: createStandardMaterial({
        map: furnaceBrickTex,
        normalMap: furnaceBrickPbr.normalTex,
        roughnessMap: furnaceBrickPbr.roughTex,
        normalScale: new THREE.Vector2(1.12, 1.12),
        color: 0x9c8880,
        roughness: 0.98,
        metalness: 0.07
      }),
      darkWood: createStandardMaterial({
        map: darkWoodTex,
        normalMap: darkWoodPbr.normalTex,
        roughnessMap: darkWoodPbr.roughTex,
        normalScale: new THREE.Vector2(0.78, 0.78),
        color: 0xa68c7c,
        roughness: 0.92,
        metalness: 0.06
      }),
      shroudCloth: createStandardMaterial({
        map: shroudTex,
        normalMap: shroudPbr.normalTex,
        roughnessMap: shroudPbr.roughTex,
        normalScale: new THREE.Vector2(0.68, 0.68),
        color: 0xc2cac8,
        roughness: 0.98,
        metalness: 0.02
      }),
      linenCloth: createStandardMaterial({
        map: linenTex,
        normalMap: shroudPbr.normalTex,
        roughnessMap: shroudPbr.roughTex,
        normalScale: new THREE.Vector2(0.62, 0.62),
        color: 0xc4ccc8,
        roughness: 0.98,
        metalness: 0.02
      }),
      frostedGlass: createStandardMaterial({
        map: frostedTex,
        normalMap: frostedPbr.normalTex,
        roughnessMap: frostedPbr.roughTex,
        normalScale: new THREE.Vector2(0.55, 0.55),
        color: 0xa6c4be,
        roughness: 0.85,
        metalness: 0.08,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      wiredGlass: createStandardMaterial({
        map: frostedTex,
        normalMap: frostedPbr.normalTex,
        roughnessMap: frostedPbr.roughTex,
        normalScale: new THREE.Vector2(0.35, 0.35),
        color: 0x8aa8a6,
        roughness: 0.58,
        metalness: 0.16,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      waterPuddle: createStandardMaterial({
        map: puddleWaterColorTex,
        normalMap: puddleWaterMaps.normalTex,
        roughnessMap: puddleWaterMaps.roughTex,
        normalScale: new THREE.Vector2(0.48, 0.48),
        color: 0x1a2e34,
        roughness: 0.68,
        metalness: 0.34,
        transparent: true,
        opacity: 0.54,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      }),
      wreathPaper: createStandardMaterial({
        map: wreathTex,
        normalMap: wreathPbr.normalTex,
        roughnessMap: wreathPbr.roughTex,
        normalScale: new THREE.Vector2(0.50, 0.50),
        color: 0xd0d4ce,
        roughness: 0.94,
        metalness: 0.02
      }),
      mourningBlack: createStandardMaterial({ color: 0x0b0c0e, roughness: 0.96, metalness: 0.01 }),
      brassMetal: createStandardMaterial({
        map: stainlessTex,
        normalMap: stainlessPbr.normalTex,
        roughnessMap: stainlessPbr.roughTex,
        normalScale: new THREE.Vector2(0.28, 0.28),
        color: 0xbc9348,
        roughness: 0.44,
        metalness: 0.80
      }),
      valveRed: createStandardMaterial({
        map: rustedIronTex,
        normalMap: rustedIronPbr.normalTex,
        roughnessMap: rustedIronPbr.roughTex,
        normalScale: new THREE.Vector2(0.55, 0.55),
        color: 0xae2a24,
        roughness: 0.58,
        metalness: 0.48
      }),
      valveYellow: createStandardMaterial({
        map: rustedIronTex,
        normalMap: rustedIronPbr.normalTex,
        roughnessMap: rustedIronPbr.roughTex,
        normalScale: new THREE.Vector2(0.55, 0.55),
        color: 0xc6962e,
        roughness: 0.60,
        metalness: 0.46
      }),
      crtHousing: createStandardMaterial({ color: 0x3b4140, roughness: 0.68, metalness: 0.22 }),
      lampCold: createStandardMaterial({ color: 0xbcd8de, emissive: 0x7cb8c8, emissiveIntensity: 0.55, roughness: 0.28, metalness: 0.05 }),
      lampWarm: createStandardMaterial({ color: 0xffe4b0, emissive: 0xffc66e, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.05 }),
      lampRed: createStandardMaterial({ color: 0xff3b30, emissive: 0xff2218, emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.05 }),
      lampGreen: createStandardMaterial({ color: 0x48ff8a, emissive: 0x1ee666, emissiveIntensity: 0.95, roughness: 0.25, metalness: 0.05 }),
      lampAmber: createStandardMaterial({ color: 0xff9a38, emissive: 0xff6e1a, emissiveIntensity: 1.0, roughness: 0.28, metalness: 0.05 }),
      mirrorChrome: createStandardMaterial({
        map: stainlessTex,
        normalMap: stainlessPbr.normalTex,
        roughnessMap: stainlessPbr.roughTex,
        normalScale: new THREE.Vector2(0.10, 0.10),
        color: 0xb8c8ce,
        roughness: 0.14,
        metalness: 0.94
      }),
      candleWax: createStandardMaterial({ color: 0xd8d0bc, emissive: 0x3b2410, emissiveIntensity: 0.24, roughness: 0.44, metalness: 0.02 }),
      candleFlame: createStandardMaterial({ color: 0xffe8a8, emissive: 0xff9b28, emissiveIntensity: 2.1, roughness: 0.12, metalness: 0.0 }),
      darkLeather: createStandardMaterial({
        map: rustedIronTex,
        normalMap: rustedIronPbr.normalTex,
        roughnessMap: rustedIronPbr.roughTex,
        normalScale: new THREE.Vector2(0.45, 0.45),
        color: 0x242628,
        roughness: 0.62,
        metalness: 0.08
      }),
      pipeGalvanized: createStandardMaterial({
        map: stainlessTex,
        normalMap: stainlessPbr.normalTex,
        roughnessMap: stainlessPbr.roughTex,
        normalScale: new THREE.Vector2(0.38, 0.38),
        color: 0x626e72,
        roughness: 0.58,
        metalness: 0.72
      }),
      ashDark: createStandardMaterial({
        map: concreteTex,
        normalMap: concretePbr.normalTex,
        roughnessMap: concretePbr.roughTex,
        normalScale: new THREE.Vector2(0.85, 0.85),
        color: 0x222020,
        roughness: 0.96,
        metalness: 0.04
      }),
      emberBed: null,
      funeralBannerLeft: null,
      funeralBannerRight: null,
      pressureGauge: null
    };

    const emberCanvas = paintEmberBed(makeCanvas(256, 256), 5151);
    const emberTex = trackTex(configureTexture(new THREE.CanvasTexture(emberCanvas), 1, 1, true, maxAnisotropy));
    const emberPbr = deriveSobelAndRoughness(emberCanvas, 2.8, 0.86, 0.34, maxAnisotropy, { roughMin: 0.35, roughMax: 0.98 });
    trackTex(emberPbr.normalTex);
    trackTex(emberPbr.roughTex);
    materials.emberBed = createStandardMaterial({
      map: emberTex,
      normalMap: emberPbr.normalTex,
      roughnessMap: emberPbr.roughTex,
      normalScale: new THREE.Vector2(1.05, 1.05),
      color: 0xffe2c0,
      emissive: 0xff6e1a,
      emissiveMap: emberTex,
      emissiveIntensity: 1.55,
      roughness: 0.92,
      metalness: 0.04
    });

    const bannerLTex = trackTex(configureTexture(new THREE.CanvasTexture(paintFuneralBanner(makeCanvas(192, 512), ["子", "夜", "勿", "回", "头"])), 1, 1, true, maxAnisotropy));
    bannerLTex.wrapS = THREE.ClampToEdgeWrapping;
    bannerLTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.funeralBannerLeft = createStandardMaterial({
      map: bannerLTex,
      color: 0xd0d4cc,
      roughness: 0.90,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const bannerRTex = trackTex(configureTexture(new THREE.CanvasTexture(paintFuneralBanner(makeCanvas(192, 512), ["奠", "阴", "司", "封", "炉"])), 1, 1, true, maxAnisotropy));
    bannerRTex.wrapS = THREE.ClampToEdgeWrapping;
    bannerRTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.funeralBannerRight = createStandardMaterial({
      map: bannerRTex,
      color: 0xd0d4cc,
      roughness: 0.90,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const gaugeTex = trackTex(configureTexture(new THREE.CanvasTexture(paintPressureGauge(makeCanvas(128, 128), -0.72)), 1, 1, true, maxAnisotropy));
    gaugeTex.wrapS = THREE.ClampToEdgeWrapping;
    gaugeTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.pressureGauge = createStandardMaterial({
      map: gaugeTex,
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.14
    });

    const stalkerClothCanvas = paintStalkerCloth(makeCanvas(256, 256), 2121);
    const stalkerClothTex = trackTex(configureTexture(
      new THREE.CanvasTexture(stalkerClothCanvas),
      1, 1, true, maxAnisotropy
    ));
    const stalkerClothPbr = deriveSobelAndRoughness(stalkerClothCanvas, 2.2, 0.86, 0.24, maxAnisotropy);
    trackTex(stalkerClothPbr.normalTex);
    trackTex(stalkerClothPbr.roughTex);
    const stalkerSkinTex = trackTex(configureTexture(
      new THREE.CanvasTexture(paintStalkerSkin(makeCanvas(256, 256), 2222)),
      1, 1, true, maxAnisotropy
    ));
    const shadowPoolTex = trackTex(configureTexture(
      new THREE.CanvasTexture(paintShadowPool(makeCanvas(256, 256))),
      1, 1, true, maxAnisotropy
    ));
    shadowPoolTex.wrapS = THREE.ClampToEdgeWrapping;
    shadowPoolTex.wrapT = THREE.ClampToEdgeWrapping;

    materials.stalkerShroud = createStandardMaterial({
      map: stalkerClothTex,
      normalMap: stalkerClothPbr.normalTex,
      roughnessMap: stalkerClothPbr.roughTex,
      color: 0xa2aca8,
      emissive: 0x080d10,
      emissiveIntensity: 0.18,
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    materials.stalkerSkin = createStandardMaterial({
      map: stalkerSkinTex,
      color: 0x98a8aa,
      emissive: 0x0b1215,
      emissiveIntensity: 0.18,
      roughness: 0.40,
      metalness: 0.04
    });
    materials.stalkerFace = createStandardMaterial({
      map: stalkerSkinTex,
      color: 0xe8f0ee,
      emissive: 0x020405,
      emissiveIntensity: 0.05,
      roughness: 0.78,
      metalness: 0.02
    });
    materials.stalkerHair = createStandardMaterial({
      color: 0x020304,
      roughness: 0.98,
      metalness: 0.0,
      side: THREE.DoubleSide
    });
    materials.stalkerEye = createStandardMaterial({
      color: 0xd0dcdc,
      emissive: 0x3b585c,
      emissiveIntensity: 0.72,
      roughness: 0.06,
      metalness: 0.08
    });
    materials.stalkerVoid = createStandardMaterial({
      color: 0x040506,
      roughness: 0.96,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    materials.stalkerShadowPool = createStandardMaterial({
      map: shadowPoolTex,
      color: 0x081012,
      roughness: 0.14,
      metalness: 0.22,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });

    const appFallbackTex = trackTex(configureTexture(new THREE.CanvasTexture(paintApparitionFallback(makeCanvas(256, 448))), 1, 1, true, maxAnisotropy));
    appFallbackTex.wrapS = THREE.ClampToEdgeWrapping;
    appFallbackTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.corridorApparition = createStandardMaterial({
      map: appFallbackTex,
      color: 0xe6ecea,
      emissive: 0x2c1419,
      emissiveMap: appFallbackTex,
      emissiveIntensity: 0.28,
      roughness: 0.44,
      metalness: 0.14,
      transparent: true,
      opacity: 0.98,
      alphaTest: 0.22,
      depthWrite: true,
      side: THREE.DoubleSide
    });
    materials.corridorApparitionVeil = createStandardMaterial({
      map: appFallbackTex,
      color: 0x3a1820,
      emissive: 0x24060c,
      emissiveMap: appFallbackTex,
      emissiveIntensity: 0.28,
      roughness: 0.62,
      metalness: 0.04,
      transparent: true,
      opacity: 0.38,
      alphaTest: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    materials.corridorApparitionDepth = trackMat(new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: appFallbackTex,
      alphaTest: 0.35
    }));
    upgradeBuckets.apparition.push({ mat: materials.corridorApparition, rx: 1, ry: 1 });
    upgradeBuckets.apparition.push({ mat: materials.corridorApparitionVeil, rx: 1, ry: 1 });

    const appLungeFallbackTex = trackTex(configureTexture(new THREE.CanvasTexture(paintApparitionLungeFallback(makeCanvas(256, 448))), 1, 1, true, maxAnisotropy));
    appLungeFallbackTex.wrapS = THREE.ClampToEdgeWrapping;
    appLungeFallbackTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.corridorApparitionLunge = createStandardMaterial({
      map: appLungeFallbackTex,
      color: 0xeeecea,
      emissive: 0x3e1018,
      emissiveMap: appLungeFallbackTex,
      emissiveIntensity: 0.34,
      roughness: 0.38,
      metalness: 0.16,
      transparent: true,
      opacity: 0.98,
      alphaTest: 0.35,
      depthWrite: true,
      side: THREE.DoubleSide
    });
    materials.corridorApparitionLungeVeil = createStandardMaterial({
      map: appLungeFallbackTex,
      color: 0x48121a,
      emissive: 0x30060c,
      emissiveMap: appLungeFallbackTex,
      emissiveIntensity: 0.32,
      roughness: 0.58,
      metalness: 0.06,
      transparent: true,
      opacity: 0.38,
      alphaTest: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    materials.corridorApparitionLungeDepth = trackMat(new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: appLungeFallbackTex,
      alphaTest: 0.35
    }));
    upgradeBuckets.apparitionLunge.push({ mat: materials.corridorApparitionLunge, rx: 1, ry: 1 });
    upgradeBuckets.apparitionLunge.push({ mat: materials.corridorApparitionLungeVeil, rx: 1, ry: 1 });

    materials.b3StokerCutout = createStandardMaterial({
      map: appFallbackTex,
      color: 0xe8e6de,
      emissive: 0x3a140c,
      emissiveMap: appFallbackTex,
      emissiveIntensity: 0.34,
      roughness: 0.44,
      metalness: 0.22,
      transparent: true,
      opacity: 0.98,
      alphaTest: 0.30,
      depthWrite: true,
      side: THREE.DoubleSide
    });
    materials.b3StokerVeil = createStandardMaterial({
      map: appFallbackTex,
      color: 0x2a1410,
      emissive: 0x240806,
      emissiveMap: appFallbackTex,
      emissiveIntensity: 0.26,
      roughness: 0.68,
      metalness: 0.08,
      transparent: true,
      opacity: 0.36,
      alphaTest: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    materials.b3StokerDepth = trackMat(new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: appFallbackTex,
      alphaTest: 0.30
    }));
    upgradeBuckets.b3Stoker.push({ mat: materials.b3StokerCutout, rx: 1, ry: 1 });
    upgradeBuckets.b3Stoker.push({ mat: materials.b3StokerVeil, rx: 1, ry: 1 });

    materials.b3FloodWater = createStandardMaterial({
      map: b3WaterColorTex,
      normalMap: b3WaterMaps.normalTex,
      roughnessMap: b3WaterMaps.roughTex,
      normalScale: new THREE.Vector2(0.76, 0.76),
      color: 0x162d32,
      emissive: 0x040e12,
      emissiveIntensity: 0.28,
      roughness: 0.72,
      metalness: 0.42,
      transparent: true,
      opacity: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    materials.b3DieselGreen = createStandardMaterial({
      map: rustedIronTex,
      normalMap: rustedIronPbr.normalTex,
      roughnessMap: rustedIronPbr.roughTex,
      normalScale: new THREE.Vector2(0.65, 0.65),
      color: 0x2a4e3a,
      emissive: 0x06140c,
      emissiveIntensity: 0.22,
      roughness: 0.64,
      metalness: 0.54
    });
    materials.b3UrnClay = createStandardMaterial({
      map: concreteTex,
      normalMap: concretePbr.normalTex,
      roughnessMap: concretePbr.roughTex,
      normalScale: new THREE.Vector2(0.70, 0.70),
      color: 0x422d24,
      emissive: 0x2a080a,
      emissiveIntensity: 0.36,
      roughness: 0.72,
      metalness: 0.14
    });
    materials.b3ArchiveSteel = createStandardMaterial({
      map: stainlessTex,
      normalMap: stainlessPbr.normalTex,
      roughnessMap: stainlessPbr.roughTex,
      normalScale: new THREE.Vector2(0.32, 0.32),
      color: 0x46555c,
      roughness: 0.54,
      metalness: 0.64
    });
    materials.hazardYellow = createStandardMaterial({
      map: rustedIronTex,
      normalMap: rustedIronPbr.normalTex,
      roughnessMap: rustedIronPbr.roughTex,
      normalScale: new THREE.Vector2(0.50, 0.50),
      color: 0xbe902c,
      emissive: 0x241604,
      emissiveIntensity: 0.18,
      roughness: 0.68,
      metalness: 0.26
    });
    materials.parchmentPaper = createStandardMaterial({
      map: wreathTex,
      normalMap: wreathPbr.normalTex,
      roughnessMap: wreathPbr.roughTex,
      normalScale: new THREE.Vector2(0.45, 0.45),
      color: 0xdccca6,
      emissive: 0x1a140a,
      emissiveIntensity: 0.14,
      roughness: 0.92,
      metalness: 0.02
    });

    const doorSliverTex = trackTex(configureTexture(new THREE.CanvasTexture(paintDoorSliverHalfFaceFallback(makeCanvas(256, 320))), 1, 1, true, maxAnisotropy));
    doorSliverTex.wrapS = THREE.ClampToEdgeWrapping;
    doorSliverTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.doorSliverHalfFace = createStandardMaterial({
      map: doorSliverTex,
      color: 0xe8eeec,
      emissive: 0x2a1016,
      emissiveMap: doorSliverTex,
      emissiveIntensity: 0.30,
      roughness: 0.36,
      metalness: 0.10,
      transparent: true,
      opacity: 1.0,
      alphaTest: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    upgradeBuckets.doorSliverHalfFace.push({ mat: materials.doorSliverHalfFace, rx: 1, ry: 1 });

    materials.ignitionReadyLed = createStandardMaterial({
      color: 0x661610,
      emissive: 0xff3a16,
      emissiveIntensity: 0.35,
      roughness: 0.24,
      metalness: 0.12
    });

    const portraitCanvas = paintPortraitFallback(makeCanvas(256, 340));
    const portraitTex = trackTex(configureTexture(new THREE.CanvasTexture(portraitCanvas), 1, 1, true, maxAnisotropy));
    portraitTex.wrapS = THREE.ClampToEdgeWrapping;
    portraitTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.farewellPortrait = createStandardMaterial({
      map: portraitTex,
      color: 0xd4d8d4,
      roughness: 0.64,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    upgradeBuckets.portrait.push({ mat: materials.farewellPortrait, rx: 1, ry: 1 });

    const peepEyeCanvas = paintPeepEyeFallback(makeCanvas(320, 140));
    const peepEyeTex = trackTex(configureTexture(new THREE.CanvasTexture(peepEyeCanvas), 1, 1, true, maxAnisotropy));
    peepEyeTex.wrapS = THREE.ClampToEdgeWrapping;
    peepEyeTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.peepSlotEye = createStandardMaterial({
      map: peepEyeTex,
      color: 0xe2e8e6,
      emissive: 0x162022,
      emissiveIntensity: 0.35,
      roughness: 0.32,
      metalness: 0.04,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      side: THREE.DoubleSide
    });
    upgradeBuckets.peepEye.push({ mat: materials.peepSlotEye, rx: 1, ry: 1 });

    const frostedPalmTex = trackTex(configureTexture(new THREE.CanvasTexture(paintFrostedPalms(makeCanvas(512, 384))), 1, 1, true, maxAnisotropy));
    frostedPalmTex.wrapS = THREE.ClampToEdgeWrapping;
    frostedPalmTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.frostedPalms = createDecalMaterial(frostedPalmTex, {
      color: 0xe2f4ef,
      emissive: 0x223836,
      emissiveMap: frostedPalmTex,
      emissiveIntensity: 0.36,
      roughness: 0.30,
      opacity: 0.0,
      side: THREE.FrontSide
    });

    const frostedBloodStreaksTex = trackTex(configureTexture(new THREE.CanvasTexture(paintFrostedBloodStreaks(makeCanvas(512, 384))), 1, 1, true, maxAnisotropy));
    frostedBloodStreaksTex.wrapS = THREE.ClampToEdgeWrapping;
    frostedBloodStreaksTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.frostedBloodStreaks = createDecalMaterial(frostedBloodStreaksTex, {
      color: 0xffffff,
      emissive: 0x5c0810,
      emissiveMap: frostedBloodStreaksTex,
      emissiveIntensity: 0.44,
      roughness: 0.08,
      metalness: 0.22,
      opacity: 0.0,
      side: THREE.FrontSide
    });

    const uvFootL = trackTex(configureTexture(new THREE.CanvasTexture(paintUvFootprint(makeCanvas(128, 256), true)), 1, 1, true, maxAnisotropy));
    materials.uvFootprintLeft = createUvDecalMaterial(uvFootL, { glowColor: 0x58ffd8, opacity: 0.92, flipX: false });
    materials.uvFootprintRight = createUvDecalMaterial(uvFootL, { glowColor: 0x58ffd8, opacity: 0.92, flipX: true });

    const arterialBloodCanvas = paintArterialBlood(makeCanvas(256, 256), 9191);
    const arterialBloodTex = trackTex(configureTexture(new THREE.CanvasTexture(arterialBloodCanvas), 1, 1, true, maxAnisotropy));
    arterialBloodTex.wrapS = THREE.ClampToEdgeWrapping;
    arterialBloodTex.wrapT = THREE.ClampToEdgeWrapping;
    const arterialBloodPbr = deriveBloodMaps(arterialBloodCanvas, maxAnisotropy, false);
    trackTex(arterialBloodPbr.normalTex);
    trackTex(arterialBloodPbr.roughTex);
    materials.arterialBlood = createDecalMaterial(arterialBloodTex, {
      normalMap: arterialBloodPbr.normalTex,
      roughnessMap: arterialBloodPbr.roughTex,
      normalScale: new THREE.Vector2(0.55, 0.55),
      color: 0xffffff,
      emissive: 0x4a070d,
      emissiveIntensity: 0.34,
      roughness: 0.92,
      metalness: 0.24,
      opacity: 0.96
    });

    const bloodStreakCanvas = paintBloodStreak(makeCanvas(128, 256), 9341);
    const bloodStreakTex = trackTex(configureTexture(new THREE.CanvasTexture(bloodStreakCanvas), 1, 1, true, maxAnisotropy));
    bloodStreakTex.wrapS = THREE.ClampToEdgeWrapping;
    bloodStreakTex.wrapT = THREE.ClampToEdgeWrapping;
    const bloodStreakPbr = deriveBloodMaps(bloodStreakCanvas, maxAnisotropy, true);
    trackTex(bloodStreakPbr.normalTex);
    trackTex(bloodStreakPbr.roughTex);
    materials.bloodStreak = createDecalMaterial(bloodStreakTex, {
      normalMap: bloodStreakPbr.normalTex,
      roughnessMap: bloodStreakPbr.roughTex,
      normalScale: new THREE.Vector2(0.48, 0.48),
      color: 0xffffff,
      emissive: 0x3e060b,
      emissiveIntensity: 0.28,
      roughness: 0.94,
      metalness: 0.14,
      opacity: 0.92,
      side: THREE.DoubleSide
    });

    const bloodDragCanvas = paintBloodDragTrail(makeCanvas(256, 256));
    const bloodDragTex = trackTex(configureTexture(new THREE.CanvasTexture(bloodDragCanvas), 1, 1, true, maxAnisotropy));
    bloodDragTex.wrapS = THREE.ClampToEdgeWrapping;
    bloodDragTex.wrapT = THREE.ClampToEdgeWrapping;
    const bloodDragPbr = deriveBloodMaps(bloodDragCanvas, maxAnisotropy, false);
    trackTex(bloodDragPbr.normalTex);
    trackTex(bloodDragPbr.roughTex);
    materials.bloodDragTrail = createDecalMaterial(bloodDragTex, {
      normalMap: bloodDragPbr.normalTex,
      roughnessMap: bloodDragPbr.roughTex,
      normalScale: new THREE.Vector2(0.58, 0.58),
      color: 0xffffff,
      emissive: 0x54080e,
      emissiveIntensity: 0.38,
      roughness: 0.88,
      metalness: 0.22,
      opacity: 0.97
    });

    const wallScratchesCanvas = paintWallScratches(makeCanvas(256, 256));
    const wallScratchesTex = trackTex(configureTexture(new THREE.CanvasTexture(wallScratchesCanvas), 1, 1, true, maxAnisotropy));
    wallScratchesTex.wrapS = THREE.ClampToEdgeWrapping;
    wallScratchesTex.wrapT = THREE.ClampToEdgeWrapping;
    const wallScratchesPbr = deriveBloodMaps(wallScratchesCanvas, maxAnisotropy, true);
    trackTex(wallScratchesPbr.normalTex);
    trackTex(wallScratchesPbr.roughTex);
    materials.wallScratches = createDecalMaterial(wallScratchesTex, {
      normalMap: wallScratchesPbr.normalTex,
      roughnessMap: wallScratchesPbr.roughTex,
      normalScale: new THREE.Vector2(0.85, 0.85),
      color: 0xffffff,
      emissive: 0x52080e,
      emissiveIntensity: 0.36,
      roughness: 0.92,
      metalness: 0.12,
      opacity: 0.97,
      side: THREE.DoubleSide
    });

    const bloodHandCanvas = paintBloodHandprint(makeCanvas(256, 256));
    const bloodHandTex = trackTex(configureTexture(new THREE.CanvasTexture(bloodHandCanvas), 1, 1, true, maxAnisotropy));
    bloodHandTex.wrapS = THREE.ClampToEdgeWrapping;
    bloodHandTex.wrapT = THREE.ClampToEdgeWrapping;
    const bloodHandPbr = deriveBloodMaps(bloodHandCanvas, maxAnisotropy, false);
    trackTex(bloodHandPbr.normalTex);
    trackTex(bloodHandPbr.roughTex);
    materials.bloodHandprint = createDecalMaterial(bloodHandTex, {
      normalMap: bloodHandPbr.normalTex,
      roughnessMap: bloodHandPbr.roughTex,
      normalScale: new THREE.Vector2(0.52, 0.52),
      color: 0xffffff,
      emissive: 0x48070c,
      emissiveIntensity: 0.34,
      roughness: 0.90,
      metalness: 0.18,
      opacity: 0.95,
      side: THREE.DoubleSide
    });

    const portraitTearsTex = trackTex(configureTexture(new THREE.CanvasTexture(paintPortraitCrimsonTears(makeCanvas(256, 340))), 1, 1, true, maxAnisotropy));
    portraitTearsTex.wrapS = THREE.ClampToEdgeWrapping;
    portraitTearsTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.portraitCrimsonTears = createDecalMaterial(portraitTearsTex, {
      color: 0xffffff,
      emissive: 0x360509,
      emissiveIntensity: 0.28,
      roughness: 0.16,
      metalness: 0.14,
      opacity: 0.0,
      side: THREE.DoubleSide
    });

    materials.crimsonBeacon = createStandardMaterial({
      color: 0x5c0c10,
      emissive: 0xe6141e,
      emissiveIntensity: 0.24,
      roughness: 0.22,
      metalness: 0.14
    });
    materials.redWax = createStandardMaterial({
      color: 0xa81c24,
      emissive: 0x5c0a10,
      emissiveIntensity: 0.42,
      roughness: 0.42,
      metalness: 0.04
    });
    materials.crimsonEmber = createStandardMaterial({
      color: 0x5e0e08,
      emissive: 0xff2c12,
      emissiveIntensity: 1.55,
      roughness: 0.42,
      metalness: 0.06
    });
    materials.specimenGlass = createStandardMaterial({
      color: 0x7c9e90,
      emissive: 0x162820,
      emissiveIntensity: 0.22,
      roughness: 0.16,
      metalness: 0.10,
      transparent: true,
      opacity: 0.56,
      depthWrite: false
    });
    materials.crimsonLiquid = createStandardMaterial({
      color: 0x6c0a12,
      emissive: 0x52070d,
      emissiveIntensity: 0.38,
      roughness: 0.07,
      metalness: 0.24
    });
    materials.surgicalLampGlow = createStandardMaterial({
      color: 0xe8f6f2,
      emissive: 0xc2ece4,
      emissiveIntensity: 1.35,
      roughness: 0.20,
      metalness: 0.05
    });
    materials.bloodHemShroud = createStandardMaterial({
      map: materials.shroudCloth.map,
      color: 0xa8585c,
      emissive: 0x32080c,
      emissiveIntensity: 0.24,
      roughness: 0.82,
      metalness: 0.04,
      side: THREE.DoubleSide
    });
    const dawnPortalTex = trackTex(configureTexture(new THREE.CanvasTexture(paintDawnPortal(makeCanvas(256, 256))), 1, 1, true, maxAnisotropy));
    dawnPortalTex.wrapS = THREE.ClampToEdgeWrapping;
    dawnPortalTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.dawnExitGlow = createStandardMaterial({
      map: dawnPortalTex,
      emissiveMap: dawnPortalTex,
      color: 0xfff8e6,
      emissive: 0xffe8b8,
      emissiveIntensity: 1.45,
      roughness: 0.18,
      metalness: 0.0
    });
    materials.scanPulseRing = trackMat(new THREE.MeshBasicMaterial({
      color: 0xd93a44,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    }));

    const particleDotTex = trackTex(configureTexture(new THREE.CanvasTexture(paintParticleDot(makeCanvas(32, 32))), 1, 1, true, 1));
    particleDotTex.wrapS = THREE.ClampToEdgeWrapping;
    particleDotTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.candleHalo = trackMat(new THREE.MeshBasicMaterial({
      color: 0xff6e38,
      map: particleDotTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    }));
    const avatarBadgeTex = trackTex(configureTexture(new THREE.CanvasTexture(paintAvatarIdBadge(makeCanvas(64, 80))), 1, 1, true, maxAnisotropy));
    avatarBadgeTex.wrapS = THREE.ClampToEdgeWrapping;
    avatarBadgeTex.wrapT = THREE.ClampToEdgeWrapping;
    materials.avatarJacket = createStandardMaterial({
      map: shroudTex,
      color: 0x384858,
      emissive: 0x0d141c,
      emissiveIntensity: 0.24,
      roughness: 0.78,
      metalness: 0.04
    });
    materials.avatarTrim = createStandardMaterial({
      color: 0xcbd4da,
      emissive: 0x28323a,
      emissiveIntensity: 0.28,
      roughness: 0.66,
      metalness: 0.04
    });
    materials.avatarIdBadge = createStandardMaterial({
      map: avatarBadgeTex,
      color: 0xffffff,
      emissive: 0x465660,
      emissiveIntensity: 0.36,
      roughness: 0.28,
      metalness: 0.06
    });
    materials.avatarTrousers = createStandardMaterial({
      map: shroudTex,
      color: 0x262e38,
      emissive: 0x080c12,
      emissiveIntensity: 0.20,
      roughness: 0.84,
      metalness: 0.03
    });
    materials.avatarSkin = createStandardMaterial({
      color: 0xdcb89e,
      emissive: 0x2a1d16,
      emissiveIntensity: 0.24,
      roughness: 0.56,
      metalness: 0.02
    });
    materials.avatarHair = createStandardMaterial({
      color: 0x1a1818,
      emissive: 0x060608,
      emissiveIntensity: 0.16,
      roughness: 0.52,
      metalness: 0.08
    });
    materials.avatarGlove = createStandardMaterial({
      color: 0x3f8ed6,
      emissive: 0x122e4a,
      emissiveIntensity: 0.30,
      roughness: 0.32,
      metalness: 0.06
    });
    materials.avatarBoot = createStandardMaterial({
      color: 0x1a1d22,
      emissive: 0x050608,
      emissiveIntensity: 0.14,
      roughness: 0.62,
      metalness: 0.08
    });
    materials.avatarTorchLens = createStandardMaterial({
      color: 0xfff2cc,
      emissive: 0xffd892,
      emissiveIntensity: 1.85,
      roughness: 0.12,
      metalness: 0.05
    });
    materials.dustParticle = trackMat(new THREE.PointsMaterial({
      size: 0.055,
      map: particleDotTex,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      sizeAttenuation: true
    }));
    materials.emberParticle = trackMat(new THREE.PointsMaterial({
      size: 0.068,
      map: particleDotTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      sizeAttenuation: true
    }));

    upgradeBuckets.shroud.push({ mat: materials.bloodHemShroud, rx: 1, ry: 1 });

    upgradeBuckets.tileWet.push({ mat: materials.tileWallWet, rx: 1, ry: 1 });
    upgradeBuckets.tileWet.push({ mat: materials.tileFloorWet, rx: 1, ry: 1 });
    upgradeBuckets.tileWet.push({ mat: materials.tileWashWhite, rx: 1, ry: 1 });
    upgradeBuckets.stainless.push({ mat: materials.stainless, rx: 1, ry: 1 });
    upgradeBuckets.stainless.push({ mat: materials.stainlessDark, rx: 1, ry: 1 });
    upgradeBuckets.shroud.push({ mat: materials.shroudCloth, rx: 1, ry: 1 });

    function createTiledVariant(baseKey, repeatX, repeatY, extraOpts) {
      const base = materials[baseKey] || materials.tileWallWet;
      const clonedMap = base.map ? trackTex(base.map.clone()) : flatColorTex;
      configureTexture(clonedMap, repeatX, repeatY, true, maxAnisotropy);
      const ext = extraOpts || {};
      const mat = createStandardMaterial({
        map: clonedMap,
        normalMap: base.normalMap || flatNormalTex,
        roughnessMap: base.roughnessMap || flatRoughTex,
        color: typeof ext.color !== "undefined" ? ext.color : base.color.getHex(),
        roughness: typeof ext.roughness === "number" ? ext.roughness : base.roughness,
        metalness: typeof ext.metalness === "number" ? ext.metalness : base.metalness,
        normalScale: ext.normalScale || base.normalScale.clone()
      });
      if (baseKey === "tileWallWet" || baseKey === "tileFloorWet" || baseKey === "tileWashWhite") {
        upgradeBuckets.tileWet.push({ mat: mat, rx: repeatX, ry: repeatY });
      } else if (baseKey === "stainless" || baseKey === "stainlessDark") {
        upgradeBuckets.stainless.push({ mat: mat, rx: repeatX, ry: repeatY });
      } else if (baseKey === "shroudCloth") {
        upgradeBuckets.shroud.push({ mat: mat, rx: repeatX, ry: repeatY });
      }
      return mat;
    }

    function createSignMaterial(lines, opts) {
      const canvas = paintSignCanvas(lines, opts);
      const tex = trackTex(configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true, maxAnisotropy));
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return createStandardMaterial({
        map: tex,
        color: 0xffffff,
        roughness: 0.56,
        metalness: 0.08,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      });
    }

    function createSignAtlas(entries, atlasOpts) {
      const cfg = atlasOpts || {};
      const cols = cfg.cols || 2;
      const cellW = cfg.cellW || 384;
      const cellH = cfg.cellH || 112;
      const pad = typeof cfg.pad === "number" ? cfg.pad : 4;
      const rows = Math.max(1, Math.ceil(entries.length / cols));
      const fullW = cols * cellW;
      const fullH = rows * cellH;
      const canvas = makeCanvas(fullW, fullH);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#101616";
      ctx.fillRect(0, 0, fullW, fullH);

      const uvRects = {};
      for (let i = 0; i < entries.length; i++) {
        const ent = entries[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const dx = col * cellW;
        const dy = row * cellH;
        const tileOpts = Object.assign({}, ent.opts || {}, { width: cellW - pad * 2, height: cellH - pad * 2 });
        const sub = paintSignCanvas(ent.lines, tileOpts);
        ctx.drawImage(sub, dx + pad, dy + pad);

        const u0 = (dx + pad + 1) / fullW;
        const u1 = (dx + cellW - pad - 1) / fullW;
        const vTop = 1 - (dy + pad + 1) / fullH;
        const vBot = 1 - (dy + cellH - pad - 1) / fullH;
        uvRects[ent.id] = { u0: u0, u1: u1, v0: vBot, v1: vTop };
      }

      const tex = trackTex(configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true, maxAnisotropy));
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      const mat = createStandardMaterial({
        map: tex,
        color: 0xffffff,
        roughness: typeof cfg.roughness === "number" ? cfg.roughness : 0.54,
        metalness: typeof cfg.metalness === "number" ? cfg.metalness : 0.10,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      });
      return { material: mat, texture: tex, uvRects: uvRects };
    }

    function createDigitalReadout(initialText, colorHex, bgHex) {
      const canvas = makeCanvas(256, 128);
      const ctx = canvas.getContext("2d");
      const tex = trackTex(configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true, maxAnisotropy));
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      let lastText = null;
      let lastCol = null;
      let lastSub = null;
      function update(text, col, subText) {
        const nextText = String(text || "");
        const nextCol = col || colorHex || "#58ffd8";
        const nextSub = subText ? String(subText) : "";
        if (nextText === lastText && nextCol === lastCol && nextSub === lastSub) {
          return;
        }
        lastText = nextText;
        lastCol = nextCol;
        lastSub = nextSub;
        ctx.fillStyle = bgHex || "#071012";
        ctx.fillRect(0, 0, 256, 128);
        ctx.strokeStyle = "#223438";
        ctx.lineWidth = 6;
        ctx.strokeRect(4, 4, 248, 120);
        ctx.fillStyle = nextCol;
        ctx.font = "700 48px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(nextText, 128, nextSub ? 52 : 66);
        if (nextSub) {
          ctx.font = "600 20px 'Microsoft YaHei', monospace";
          ctx.fillStyle = "#9ab2b6";
          ctx.fillText(nextSub, 128, 98);
        }
        tex.needsUpdate = true;
      }
      update(initialText, colorHex);
      const mat = createStandardMaterial({
        map: tex,
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.72,
        roughness: 0.28,
        metalness: 0.1,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      });
      return { canvas: canvas, texture: tex, material: mat, update: update };
    }

    function createUvCipherPanel(initialLines) {
      const canvas = makeCanvas(512, 256);
      const ctx = canvas.getContext("2d");
      const tex = trackTex(configureTexture(new THREE.CanvasTexture(canvas), 1, 1, true, maxAnisotropy));
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      let lastKey = null;
      function update(lines) {
        const arr = Array.isArray(lines) ? lines : [String(lines || "")];
        const key = arr.join("\n");
        if (key === lastKey) {
          return;
        }
        lastKey = key;
        ctx.clearRect(0, 0, 512, 256);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(120, 255, 224, 0.95)";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "rgba(155, 255, 232, 0.96)";
        const step = 256 / (arr.length + 1);
        for (let i = 0; i < arr.length; i++) {
          ctx.font = i === arr.length - 1 ? "700 44px monospace" : "700 28px 'Microsoft YaHei', monospace";
          ctx.fillText(arr[i], 256, step * (i + 1));
        }
        tex.needsUpdate = true;
      }
      update(initialLines || ["紫外消毒批号修正", "0822 + 2372", "3194"]);
      const mat = createUvDecalMaterial(tex, { glowColor: 0x6bffdf, opacity: 0.98 });
      return { canvas: canvas, texture: tex, material: mat, update: update };
    }

    function applyPbrBucketUpgrade(bucket, loadedTex, strength, baseRough, contrast, clampEdge, deriveOpts) {
      if (!loadedTex) {
        return;
      }
      if (disposed || !loadedTex.image || !bucket || bucket.length === 0) {
        if (loadedTex.dispose) {
          loadedTex.dispose();
        }
        return;
      }
      const dOpts = deriveOpts ? Object.assign({}, deriveOpts, { clampEdge: !!clampEdge }) : { clampEdge: !!clampEdge };
      const derived = deriveSobelAndRoughness(loadedTex.image, strength, baseRough, contrast, maxAnisotropy, dOpts);
      trackTex(derived.normalTex);
      trackTex(derived.roughTex);
      trackTex(loadedTex);

      configureTexture(loadedTex, 1, 1, true, maxAnisotropy);
      configureTexture(derived.normalTex, 1, 1, false, maxAnisotropy);
      configureTexture(derived.roughTex, 1, 1, false, maxAnisotropy);
      if (clampEdge) {
        loadedTex.wrapS = THREE.ClampToEdgeWrapping;
        loadedTex.wrapT = THREE.ClampToEdgeWrapping;
        derived.normalTex.wrapS = THREE.ClampToEdgeWrapping;
        derived.normalTex.wrapT = THREE.ClampToEdgeWrapping;
        derived.roughTex.wrapS = THREE.ClampToEdgeWrapping;
        derived.roughTex.wrapT = THREE.ClampToEdgeWrapping;
        loadedTex.needsUpdate = true;
        derived.normalTex.needsUpdate = true;
        derived.roughTex.needsUpdate = true;
      }

      const replaced = [];
      for (let i = 0; i < bucket.length; i++) {
        const entry = bucket[i];
        const m = entry.mat;
        if (m.map) {
          replaced.push(m.map);
        }
        if (m.normalMap) {
          replaced.push(m.normalMap);
        }
        if (m.roughnessMap) {
          replaced.push(m.roughnessMap);
        }
        if (m.emissiveMap) {
          replaced.push(m.emissiveMap);
        }
        let colorTex = loadedTex;
        if (!clampEdge && (entry.rx !== 1 || entry.ry !== 1)) {
          colorTex = trackTex(loadedTex.clone());
          configureTexture(colorTex, entry.rx, entry.ry, true, maxAnisotropy);
        }
        m.map = colorTex;
        m.normalMap = derived.normalTex;
        m.roughnessMap = derived.roughTex;
        if (m.emissiveMap) {
          m.emissiveMap = colorTex;
        }
      }
      releaseOrphanedTextures(replaced);
    }

    function applyColorOnlyUpgrade(bucket, loadedTex) {
      if (!loadedTex) {
        return;
      }
      if (disposed || !bucket || bucket.length === 0) {
        if (loadedTex.dispose) {
          loadedTex.dispose();
        }
        return;
      }
      trackTex(loadedTex);
      configureTexture(loadedTex, 1, 1, true, maxAnisotropy);
      loadedTex.wrapS = THREE.ClampToEdgeWrapping;
      loadedTex.wrapT = THREE.ClampToEdgeWrapping;
      loadedTex.needsUpdate = true;
      const replaced = [];
      for (let i = 0; i < bucket.length; i++) {
        const m = bucket[i].mat;
        if (m.map) {
          replaced.push(m.map);
        }
        m.map = loadedTex;
        if (m.emissiveMap) {
          replaced.push(m.emissiveMap);
          m.emissiveMap = loadedTex;
        }
      }
      releaseOrphanedTextures(replaced);
    }

    let upgradeStarted = false;
    function upgradeAsyncAssets() {
      if (disposed || upgradeStarted || typeof THREE.TextureLoader === "undefined" || typeof Image === "undefined") {
        return;
      }
      upgradeStarted = true;
      const loader = new THREE.TextureLoader();

      loader.load(assetBase + "tex_morgue_tile_wet.jpg", function (tex) {
        applyPbrBucketUpgrade(upgradeBuckets.tileWet, tex, 3.0, 0.34, 0.56, false, { groutBoost: true, roughMin: 0.15, roughMax: 0.90 });
      }, undefined, function () {});

      loader.load(assetBase + "tex_stainless_brushed.jpg", function (tex) {
        applyPbrBucketUpgrade(upgradeBuckets.stainless, tex, 0.72, 0.30, 0.28, false, { roughMin: 0.14, roughMax: 0.62 });
      }, undefined, function () {});

      loader.load(assetBase + "corpse_sheet_shroud_closeup.jpg", function (tex) {
        applyPbrBucketUpgrade(upgradeBuckets.shroud, tex, 2.2, 0.88, 0.24, false, { roughMin: 0.70, roughMax: 0.98 });
      }, undefined, function () {});

      loader.load(assetBase + "farewell_portrait_mutate.jpg", function (tex) {
        applyColorOnlyUpgrade(upgradeBuckets.portrait, tex);
      }, undefined, function () {});

      loader.load(assetBase + "peepslot_eye_wet.jpg", function (tex) {
        applyColorOnlyUpgrade(upgradeBuckets.peepEye, tex);
      }, undefined, function () {});

      loader.load(assetBase + "scare_corridor_face_flash.jpg", function (tex) {
        if (!tex) {
          return;
        }
        if (disposed) {
          if (tex.dispose) {
            tex.dispose();
          }
          return;
        }
        if (tex.image) {
          const fc = makeCanvas(512, 512);
          const fctx = fc.getContext("2d");
          fctx.fillStyle = "#030405";
          fctx.fillRect(0, 0, 512, 512);
          const iw = tex.image.width || 1280;
          const ih = tex.image.height || 720;
          fctx.drawImage(tex.image, iw * 0.22, ih * 0.0, iw * 0.56, ih * 0.98, 12, 6, 488, 500);
          const vig = fctx.createRadialGradient(256, 250, 96, 256, 256, 250);
          vig.addColorStop(0.0, "rgba(0,0,0,0)");
          vig.addColorStop(0.62, "rgba(3,5,6,0.22)");
          vig.addColorStop(0.84, "rgba(2,3,4,0.82)");
          vig.addColorStop(1.0, "rgba(1,2,3,0.99)");
          fctx.fillStyle = vig;
          fctx.fillRect(0, 0, 512, 512);
          if (tex.dispose) {
            tex.dispose();
          }
          const blendedTex = new THREE.CanvasTexture(fc);
          applyPbrBucketUpgrade([{ mat: materials.stalkerFace, rx: 1, ry: 1 }], blendedTex, 1.25, 0.78, 0.16, true);
        } else {
          applyPbrBucketUpgrade([{ mat: materials.stalkerFace, rx: 1, ry: 1 }], tex, 1.25, 0.78, 0.16, true);
        }
      }, undefined, function () {});

      loader.load(assetBase + "frosted_glass_slam.png", function (tex) {
        if (!tex) {
          return;
        }
        if (disposed) {
          if (tex.dispose) {
            tex.dispose();
          }
          return;
        }
        const prevMap = materials.frostedPalms.map;
        const prevEm = materials.frostedPalms.emissiveMap;
        trackTex(tex);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        if (maxAnisotropy > 1) {
          tex.anisotropy = maxAnisotropy;
        }
        applySRGB(tex);
        tex.needsUpdate = true;
        materials.frostedPalms.map = tex;
        materials.frostedPalms.emissiveMap = tex;
        releaseOrphanedTextures([prevMap, prevEm]);
      }, undefined, function () {});

      loader.load(assetBase + "uv_footprint_bare.png", function (tex) {
        if (!tex) {
          return;
        }
        if (disposed || !tex.image) {
          if (tex.dispose) {
            tex.dispose();
          }
          return;
        }
        const prevL = materials.uvFootprintLeft && materials.uvFootprintLeft.uniforms && materials.uvFootprintLeft.uniforms.uMap
          ? materials.uvFootprintLeft.uniforms.uMap.value : null;
        const prevR = materials.uvFootprintRight && materials.uvFootprintRight.uniforms && materials.uvFootprintRight.uniforms.uMap
          ? materials.uvFootprintRight.uniforms.uMap.value : null;
        trackTex(tex);
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        if (maxAnisotropy > 1) {
          tex.anisotropy = maxAnisotropy;
        }
        applySRGB(tex);
        tex.needsUpdate = true;
        if (materials.uvFootprintLeft && materials.uvFootprintLeft.uniforms && materials.uvFootprintLeft.uniforms.uMap) {
          materials.uvFootprintLeft.uniforms.uMap.value = tex;
        }
        if (materials.uvFootprintRight && materials.uvFootprintRight.uniforms && materials.uvFootprintRight.uniforms.uMap) {
          materials.uvFootprintRight.uniforms.uMap.value = tex;
        }
        releaseOrphanedTextures([prevL, prevR]);
      }, undefined, function () {});

      loader.load(assetBase + "corridor_silhouette_shroud.png", function (tex) {
        if (!tex) {
          return;
        }
        if (disposed || !tex.image) {
          if (tex.dispose) {
            tex.dispose();
          }
          return;
        }
        const prevDepthMap = materials.corridorApparitionDepth ? materials.corridorApparitionDepth.map : null;
        if (materials.corridorApparitionDepth) {
          materials.corridorApparitionDepth.map = tex;
          materials.corridorApparitionDepth.needsUpdate = true;
        }
        applyPbrBucketUpgrade(upgradeBuckets.apparition, tex, 1.85, 0.44, 0.34, true);
        if (prevDepthMap) {
          releaseOrphanedTextures([prevDepthMap]);
        }
      }, undefined, function () {});

      loader.load(assetBase + "corridor_stalker_lunge.png", function (tex) {
        if (!tex) {
          return;
        }
        if (disposed || !tex.image) {
          if (tex.dispose) {
            tex.dispose();
          }
          return;
        }
        const prevDepthMap = materials.corridorApparitionLungeDepth ? materials.corridorApparitionLungeDepth.map : null;
        if (materials.corridorApparitionLungeDepth) {
          materials.corridorApparitionLungeDepth.map = tex;
          materials.corridorApparitionLungeDepth.needsUpdate = true;
        }
        applyPbrBucketUpgrade(upgradeBuckets.apparitionLunge, tex, 1.90, 0.38, 0.36, true);
        if (prevDepthMap) {
          releaseOrphanedTextures([prevDepthMap]);
        }
      }, undefined, function () {});

      loader.load(assetBase + "b3_stoker_entity.png", function (tex) {
        if (!tex) {
          return;
        }
        if (disposed || !tex.image) {
          if (tex.dispose) {
            tex.dispose();
          }
          return;
        }
        const prevDepth = materials.b3StokerDepth ? materials.b3StokerDepth.map : null;
        if (materials.b3StokerDepth) {
          materials.b3StokerDepth.map = tex;
          materials.b3StokerDepth.needsUpdate = true;
        }
        applyPbrBucketUpgrade(upgradeBuckets.b3Stoker, tex, 1.85, 0.42, 0.34, true);
        if (prevDepth) {
          releaseOrphanedTextures([prevDepth]);
        }
      }, undefined, function () {});

      loader.load(assetBase + "door_sliver_halfface.png", function (tex) {
        if (!tex) {
          return;
        }
        if (disposed || !tex.image) {
          if (tex.dispose) {
            tex.dispose();
          }
          return;
        }
        applyPbrBucketUpgrade(upgradeBuckets.doorSliverHalfFace, tex, 1.50, 0.36, 0.28, true);
      }, undefined, function () {});
    }

    function dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      for (let i = 0; i < allMaterials.length; i++) {
        if (allMaterials[i] && allMaterials[i].dispose) {
          allMaterials[i].dispose();
        }
      }
      for (let j = 0; j < allTextures.length; j++) {
        if (allTextures[j] && allTextures[j].dispose) {
          allTextures[j].dispose();
        }
      }
      allMaterials.length = 0;
      allTextures.length = 0;
      trackedTexSet.clear();
      dummyTexSet.clear();
      upgradeBuckets.tileWet.length = 0;
      upgradeBuckets.stainless.length = 0;
      upgradeBuckets.shroud.length = 0;
      upgradeBuckets.portrait.length = 0;
      upgradeBuckets.peepEye.length = 0;
      upgradeBuckets.apparition.length = 0;
      upgradeBuckets.apparitionLunge.length = 0;
      upgradeBuckets.b3Stoker.length = 0;
      upgradeBuckets.doorSliverHalfFace.length = 0;
    }

    return {
      flatNormalTex: flatNormalTex,
      flatRoughTex: flatRoughTex,
      flatColorTex: flatColorTex,
      sharedUvUniforms: sharedUvUniforms,
      materials: materials,
      trackTexture: trackTex,
      createStandardMaterial: createStandardMaterial,
      createDecalMaterial: createDecalMaterial,
      createUvDecalMaterial: createUvDecalMaterial,
      createTiledVariant: createTiledVariant,
      createSignMaterial: createSignMaterial,
      createSignAtlas: createSignAtlas,
      createSignCanvas: paintSignCanvas,
      b3WaterColorTex: b3WaterColorTex,
      puddleWaterColorTex: puddleWaterColorTex,
      createDigitalReadout: createDigitalReadout,
      createUvCipherPanel: createUvCipherPanel,
      upgradeAsyncAssets: upgradeAsyncAssets,
      applySRGB: applySRGB,
      applyLinear: applyLinear,
      makeCanvas: makeCanvas,
      dispose: dispose
    };
  }

  root.Materials = {
    applySRGB: applySRGB,
    applyLinear: applyLinear,
    createMaterialLibrary: createMaterialLibrary
  };
})(typeof window !== "undefined" ? window : globalThis);
