(function (global) {
  "use strict";

  var root = global.MorgueB2 = global.MorgueB2 || {};

  var RT_WIDTH = 360;
  var RT_HEIGHT = 270;
  var OUT_WIDTH = 720;
  var OUT_HEIGHT = 540;
  var TARGET_FPS = 12;
  var DESK_FPS = 2;
  var FRAME_INTERVAL = 1 / TARGET_FPS;
  var DESK_FRAME_INTERVAL = 1 / DESK_FPS;
  var CHANNEL_ORDER = ["CAM-01", "CAM-02", "CAM-03", "CAM-04"];
  var QUAD_COORDS = [
    [0, 0],
    [OUT_WIDTH / 2, 0],
    [0, OUT_HEIGHT / 2],
    [OUT_WIDTH / 2, OUT_HEIGHT / 2]
  ];
  var IS_LITTLE_ENDIAN = (function () {
    var buf = new ArrayBuffer(4);
    new DataView(buf).setUint32(0, 0x01020304, true);
    return new Uint8Array(buf)[0] === 0x04;
  })();

  var EMPTY_OPTS = {};
  var NOISE_W = 180;
  var NOISE_H = 135;

  function packRGBA32(r, g, b, a) {
    return IS_LITTLE_ENDIAN
      ? (((a & 0xff) << 24) | ((b & 0xff) << 16) | ((g & 0xff) << 8) | (r & 0xff)) >>> 0
      : (((r & 0xff) << 24) | ((g & 0xff) << 16) | ((b & 0xff) << 8) | (a & 0xff)) >>> 0;
  }

  function drawCrispText(ctx, text, x, y, color) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.90)";
    ctx.fillText(text, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  var DEFAULT_FEEDS = [
    {
      id: "CAM-01",
      label: "CAM-01 · B2 环形冷廊北西岔口",
      shortLabel: "CAM-01 冷廊岔口",
      zoneId: "corridor_b2",
      pos: [-6.42, 2.66, -7.15],
      lookAt: [2.80, 1.05, -6.15],
      fov: 78,
      blindSpotDesc: "盲区：无法拍到南廊与值班室钢门正下方"
    },
    {
      id: "CAM-02",
      label: "CAM-02 · 一号冷藏停尸库",
      shortLabel: "CAM-02 一号冷库",
      zoneId: "cold_storage",
      pos: [3.52, 2.66, -4.58],
      lookAt: [-1.50, 1.05, -2.05],
      fov: 76,
      blindSpotDesc: "盲区：镜头正下方东北墙角与洗消连通门口"
    },
    {
      id: "CAM-03",
      label: "CAM-03 · 旧告别厅灵台",
      shortLabel: "CAM-03 旧告别厅",
      zoneId: "farewell_hall",
      pos: [-7.26, 2.66, 3.05],
      lookAt: [-11.35, 1.18, -0.25],
      fov: 76,
      blindSpotDesc: "盲区：北侧白挽联布帘背后与南侧花圈死角"
    },
    {
      id: "CAM-04",
      label: "CAM-04 · 备用内线",
      shortLabel: "CAM-04 备用内线",
      zoneId: "guard_booth",
      pos: [2.72, 2.66, 11.32],
      lookAt: [-1.45, 1.08, 8.95],
      fov: 76,
      defaultNoSignal: false,
      blindSpotDesc: "值班室内置广角暗探头：持续俯拍值班室门窗与椅背区域，请警惕背后暗角异常"
    }
  ];

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function pad2(n) {
    var v = Math.floor(Math.max(0, n)) % 60;
    return v < 10 ? "0" + v : String(v);
  }

  function formatTimestamp(simSeconds) {
    var total = Math.max(0, Math.floor(simSeconds));
    var hours = Math.floor(total / 3600) % 24;
    var mins = Math.floor((total % 3600) / 60);
    var secs = total % 60;
    return "1999-08-22 " + pad2(hours) + ":" + pad2(mins) + ":" + pad2(secs);
  }

  function applySRGB(tex) {
    if (!tex || typeof global.THREE === "undefined") {
      return;
    }
    if ("colorSpace" in tex && global.THREE.SRGBColorSpace) {
      tex.colorSpace = global.THREE.SRGBColorSpace;
    } else if ("encoding" in tex && global.THREE.sRGBEncoding) {
      tex.encoding = global.THREE.sRGBEncoding;
    }
  }

  function createCanvas(w, h) {
    if (typeof document === "undefined") {
      return null;
    }
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function CCTVController() {
    this.initialized = false;
    this.renderer = null;
    this.scene = null;
    this._world = null;
    this._playerAvatar = null;
    this.hiddenObjects = [];
    this.irRig = {
      ambientLight: null,
      hemiLight: null,
      pointLightPool: null,
      spotLight: null
    };

    this.activeChannel = "CAM-01";
    this.viewMode = "single";
    this.powered = true;
    this.interference = 0.14;
    this._burstInterference = 0;

    this.simTimeSeconds = 0;
    this._clockOverride = null;
    this._frameAccum = FRAME_INTERVAL;
    this._tickIndex = 0;
    this._quadCursor = 0;
    this._quadPrimed = false;
    this._rngState = 19990822;

    this.renderCount = 0;
    this.readbackCount = 0;
    this.skippedFrameCount = 0;
    this._monitorBoundToRT = false;

    this.coldroomAnomaly = false;
    this.coldroomAnomalyIntensity = 0.92;
    this.coldroomShroudCovered = false;
    this.coldTempAlarm = false;
    this.coldTempLabel = "+8.6°C";

    this.betrayalActive = false;
    this._betrayalFlashTimer = 0;
    this.crimsonAlert = 0;
    this.nightmareMode = false;
    this._monitorCrimsonTint = false;

    this.deadFrame = {
      active: false,
      channel: null,
      remaining: 0,
      frozenTimestamp: "",
      captured: false
    };

    this._feeds = [];
    this._feedMap = {};
    this._cameras = {};
    this._renderTarget = null;
    this._pixelBuf = new Uint8Array(RT_WIDTH * RT_HEIGHT * 4);

    this._stageCanvas = null;
    this._stageCtx = null;
    this._stageImgData = null;
    this._stagePixels32 = null;
    this._gammaLut = null;
    this._pal32Green = null;
    this._pal32Amber = null;
    this._pal32Blend = null;
    this._pal32BlendKey = -1;
    this._lensVignetteCanvas = null;
    this._noiseFrames = [];
    this._staticFrames = [];
    this._shroudVignette = null;
    this._savedPool = [];
    this._prevVis = [];
    this._cachedTsSec = -1;
    this._cachedTsStr = "1999-08-22 00:00:00";
    this._deskStaticRenderedKey = "";
    this._deskTexDirty = true;

    this._displayCanvas = null;
    this._displayCtx = null;
    this._tearTempCanvas = null;
    this._tearTempCtx = null;
    this._bezelMaskCanvas = null;
    this._quadBezelMaskCanvas = null;

    this._channelCanvases = {};
    this._channelCtxs = {};
    this._channelHasFrame = {};
    this._freezeCanvas = null;
    this._freezeCtx = null;

    this.screenTexture = null;
    this._modalCanvas = null;
    this._modalCtx = null;
    this._monitorMaterials = [];

    this._assetsPreloaded = false;
    this._preloadScheduled = false;
    this._assets = {
      coldroom: null,
      betrayal: null,
      shroud: null,
      faceFlash: null
    };

    this._initCanvases();
  }

  CCTVController.prototype._nextRand = function () {
    var x = this._rngState | 0;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this._rngState = x;
    return ((x >>> 0) % 10000) / 10000;
  };

  CCTVController.prototype._initCanvases = function () {
    if (typeof document === "undefined") {
      return;
    }
    this._stageCanvas = createCanvas(RT_WIDTH, RT_HEIGHT);
    this._stageCtx = this._stageCanvas.getContext("2d", { willReadFrequently: false });
    this._stageImgData = this._stageCtx.createImageData(RT_WIDTH, RT_HEIGHT);
    this._stagePixels32 = new Uint32Array(this._stageImgData.data.buffer);
    this._buildLookupTables();

    this._displayCanvas = createCanvas(OUT_WIDTH, OUT_HEIGHT);
    this._displayCtx = this._displayCanvas.getContext("2d", { alpha: false });

    this._tearTempCanvas = createCanvas(OUT_WIDTH, OUT_HEIGHT);
    this._tearTempCtx = this._tearTempCanvas.getContext("2d", { alpha: false });

    this._freezeCanvas = createCanvas(RT_WIDTH, RT_HEIGHT);
    this._freezeCtx = this._freezeCanvas.getContext("2d", { alpha: false });

    for (var i = 0; i < DEFAULT_FEEDS.length; i++) {
      var id = DEFAULT_FEEDS[i].id;
      var chCanvas = createCanvas(RT_WIDTH, RT_HEIGHT);
      var chCtx = chCanvas.getContext("2d", { alpha: false });
      chCtx.fillStyle = "#060b08";
      chCtx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
      this._channelCanvases[id] = chCanvas;
      this._channelCtxs[id] = chCtx;
      this._channelHasFrame[id] = false;
    }

    this._buildBezelMask();
    this._buildLensVignette();
    this._buildNoiseBuffers();

    if (typeof global.THREE !== "undefined") {
      this.screenTexture = new global.THREE.CanvasTexture(this._displayCanvas);
      this.screenTexture.minFilter = global.THREE.LinearFilter;
      this.screenTexture.magFilter = global.THREE.LinearFilter;
      this.screenTexture.generateMipmaps = false;
      applySRGB(this.screenTexture);
    }
  };

  CCTVController.prototype._fillPhosphorPalette = function (targetPal, rW, gW, bW, floorLift) {
    var lut = this._gammaLut;
    for (var i = 0; i < 256; i++) {
      var v = lut[i];
      var r = clamp(((v * rW) >> 8) + floorLift, 0, 255);
      var g = clamp(((v * gW) >> 8) + floorLift, 0, 255);
      var b = clamp(((v * bW) >> 8) + floorLift, 0, 255);
      targetPal[i] = packRGBA32(r, g, b, 255);
    }
  };

  CCTVController.prototype._buildLookupTables = function () {
    var lut = new Uint8Array(256);
    for (var i = 0; i < 256; i++) {
      var lum = i / 255;
      var lifted = Math.pow(clamp(lum * 1.16, 0, 1), 0.78);
      var sCurve = lifted * lifted * (3.0 - 2.0 * lifted);
      var shaped = lifted * 0.72 + sCurve * 0.28;
      var contrast = clamp((shaped - 0.032) * 1.16, 0, 1);
      var knee = contrast > 0.86 ? (0.86 + (contrast - 0.86) * 0.65) : contrast;
      lut[i] = Math.round(clamp(knee, 0, 1) * 246);
    }
    this._gammaLut = lut;

    this._pal32Green = new Uint32Array(256);
    this._pal32Amber = new Uint32Array(256);
    this._pal32Blend = new Uint32Array(256);
    this._fillPhosphorPalette(this._pal32Green, 178, 254, 198, 2);
    this._fillPhosphorPalette(this._pal32Amber, 224, 240, 168, 2);
    this._pal32BlendKey = -1;
  };

  CCTVController.prototype._resolvePhosphorPalette = function (channelId) {
    var alertBlend = clamp(this.crimsonAlert * (this.nightmareMode ? 1.15 : 1.0), 0, 1);
    var isWarmCh = channelId === "CAM-03" || channelId === "CAM-04";
    if (alertBlend <= 0.015) {
      return isWarmCh ? this._pal32Amber : this._pal32Green;
    }
    var qKey = (Math.round(alertBlend * 32) << 1) | (isWarmCh ? 1 : 0);
    if (this._pal32BlendKey !== qKey) {
      var baseR = isWarmCh ? 224 : 178;
      var baseG = isWarmCh ? 240 : 254;
      var baseB = isWarmCh ? 168 : 198;
      var rW = Math.round(baseR + (255 - baseR) * alertBlend);
      var gW = Math.round(baseG + (88 - baseG) * alertBlend);
      var bW = Math.round(baseB + (92 - baseB) * alertBlend);
      this._fillPhosphorPalette(this._pal32Blend, rW, gW, bW, 2);
      this._pal32BlendKey = qKey;
    }
    return this._pal32Blend;
  };

  CCTVController.prototype._buildLensVignette = function () {
    var c = createCanvas(RT_WIDTH, RT_HEIGHT);
    if (!c) {
      return;
    }
    var ctx = c.getContext("2d");
    var cx = RT_WIDTH * 0.5;
    var cy = RT_HEIGHT * 0.5;
    var maxR = Math.hypot(cx, cy);
    var grad = ctx.createRadialGradient(cx, cy, maxR * 0.24, cx, cy, maxR * 1.02);
    grad.addColorStop(0.0, "rgba(0,0,0,0)");
    grad.addColorStop(0.55, "rgba(2,7,4,0.10)");
    grad.addColorStop(0.84, "rgba(1,5,3,0.34)");
    grad.addColorStop(1.0, "rgba(0,2,1,0.62)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
    this._lensVignetteCanvas = c;
  };

  CCTVController.prototype._buildNoiseBuffers = function () {
    this._noiseFrames = [];
    this._staticFrames = [];
    if (typeof document === "undefined") {
      return;
    }
    var seed = 19990822;
    for (var f = 0; f < 4; f++) {
      var nc = createCanvas(NOISE_W, NOISE_H);
      var nctx = nc.getContext("2d");
      var nImg = nctx.createImageData(NOISE_W, NOISE_H);
      var n32 = new Uint32Array(nImg.data.buffer);

      var sc = createCanvas(NOISE_W, NOISE_H);
      var sctx = sc.getContext("2d");
      var sImg = sctx.createImageData(NOISE_W, NOISE_H);
      var s32 = new Uint32Array(sImg.data.buffer);

      var total = NOISE_W * NOISE_H;
      for (var i = 0; i < total; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        var v = (seed >>> 24) & 0xff;
        var a = v > 152 ? Math.min(220, (v - 152) * 2) : (v < 96 ? Math.min(180, (96 - v) * 2) : 0);
        var bright = v >= 128;
        n32[i] = bright
          ? packRGBA32(188, 248, 206, a)
          : packRGBA32(2, 8, 5, a);

        var sv = ((v * 116) >> 8) + 14;
        s32[i] = packRGBA32((sv * 182) >> 8, (sv * 246) >> 8, (sv * 198) >> 8, 255);
      }
      nctx.putImageData(nImg, 0, 0);
      sctx.putImageData(sImg, 0, 0);
      this._noiseFrames.push(nc);
      this._staticFrames.push(sc);
    }
  };

  CCTVController.prototype._buildBezelMask = function () {
    var c = createCanvas(OUT_WIDTH, OUT_HEIGHT);
    if (!c) {
      return;
    }
    var ctx = c.getContext("2d");
    var cx = OUT_WIDTH * 0.5;
    var cy = OUT_HEIGHT * 0.5;

    var grad = ctx.createRadialGradient(cx, cy, OUT_HEIGHT * 0.36, cx, cy, OUT_WIDTH * 0.64);
    grad.addColorStop(0.0, "rgba(0,0,0,0)");
    grad.addColorStop(0.68, "rgba(2,7,5,0.18)");
    grad.addColorStop(0.88, "rgba(1,4,3,0.58)");
    grad.addColorStop(1.0, "rgba(0,0,0,0.92)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT);

    ctx.fillStyle = "rgba(0,0,0,0.20)";
    for (var y = 0; y < OUT_HEIGHT; y += 2) {
      ctx.fillRect(0, y, OUT_WIDTH, 1);
    }

    ctx.fillStyle = "rgba(180,240,200,0.024)";
    for (var x = 0; x < OUT_WIDTH; x += 3) {
      ctx.fillRect(x, 0, 1, OUT_HEIGHT);
    }

    var sheen = ctx.createLinearGradient(0, 0, 0, OUT_HEIGHT * 0.22);
    sheen.addColorStop(0.0, "rgba(204,245,220,0.065)");
    sheen.addColorStop(0.45, "rgba(176,228,198,0.018)");
    sheen.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(10, 6, OUT_WIDTH - 20, OUT_HEIGHT * 0.22);

    ctx.strokeStyle = "rgba(0,0,0,0.78)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(2, 2, OUT_WIDTH - 4, OUT_HEIGHT - 4, 24);
    } else {
      ctx.rect(2, 2, OUT_WIDTH - 4, OUT_HEIGHT - 4);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(148,212,172,0.11)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(7, 7, OUT_WIDTH - 14, OUT_HEIGHT - 14, 18);
    } else {
      ctx.rect(7, 7, OUT_WIDTH - 14, OUT_HEIGHT - 14);
    }
    ctx.stroke();

    this._bezelMaskCanvas = c;

    var qc = createCanvas(OUT_WIDTH, OUT_HEIGHT);
    if (qc) {
      var qctx = qc.getContext("2d");
      qctx.drawImage(c, 0, 0);
      var qw = OUT_WIDTH * 0.5;
      var qh = OUT_HEIGHT * 0.5;
      qctx.strokeStyle = "rgba(0,0,0,0.65)";
      qctx.lineWidth = 4;
      qctx.beginPath();
      qctx.moveTo(qw, 0);
      qctx.lineTo(qw, OUT_HEIGHT);
      qctx.moveTo(0, qh);
      qctx.lineTo(OUT_WIDTH, qh);
      qctx.stroke();
      this._quadBezelMaskCanvas = qc;
    }
  };

  CCTVController.prototype._preloadAssets = function () {
    if (this._assetsPreloaded || typeof global.Image !== "function") {
      return;
    }
    this._assetsPreloaded = true;
    var coldPath = (root.StorySpec && root.StorySpec.ASSETS && root.StorySpec.ASSETS.cctvColdroom)
      ? root.StorySpec.ASSETS.cctvColdroom
      : "assets/cctv_anomaly_coldroom.png";
    var betrayPath = (root.StorySpec && root.StorySpec.ASSETS && root.StorySpec.ASSETS.cctvBetrayal)
      ? root.StorySpec.ASSETS.cctvBetrayal
      : "assets/cctv_betrayal_behind_player.png";

    var imgCold = new global.Image();
    imgCold.decoding = "async";
    imgCold.src = coldPath;
    this._assets.coldroom = imgCold;

    var imgBetray = new global.Image();
    imgBetray.decoding = "async";
    imgBetray.src = betrayPath;
    this._assets.betrayal = imgBetray;

    var imgShroud = new global.Image();
    imgShroud.decoding = "async";
    imgShroud.src = (root.StorySpec && root.StorySpec.ASSETS && root.StorySpec.ASSETS.shroudCloseup)
      ? root.StorySpec.ASSETS.shroudCloseup
      : "assets/corpse_sheet_shroud_closeup.jpg";
    this._assets.shroud = imgShroud;

    var imgFaceFlash = new global.Image();
    imgFaceFlash.decoding = "async";
    imgFaceFlash.src = (root.StorySpec && root.StorySpec.ASSETS && root.StorySpec.ASSETS.scareCorridorFaceFlash)
      ? root.StorySpec.ASSETS.scareCorridorFaceFlash
      : "assets/scare_corridor_face_flash.jpg";
    this._assets.faceFlash = imgFaceFlash;
  };

  CCTVController.prototype.preloadAssets = function () {
    this._preloadAssets();
  };

  CCTVController.prototype._scheduleDeferredPreload = function () {
    if (this._assetsPreloaded || this._preloadScheduled) {
      return;
    }
    this._preloadScheduled = true;
    var self = this;
    var run = function () {
      self._preloadAssets();
    };
    if (typeof global.requestIdleCallback === "function") {
      global.requestIdleCallback(run, { timeout: 2400 });
    } else if (typeof global.setTimeout === "function") {
      global.setTimeout(run, 1200);
    }
  };

  CCTVController.prototype._resolveFeeds = function () {
    var specFeeds = (root.StorySpec && Array.isArray(root.StorySpec.CCTV_CAMERAS) && root.StorySpec.CCTV_CAMERAS.length === 4)
      ? root.StorySpec.CCTV_CAMERAS
      : DEFAULT_FEEDS;
    this._feeds = [];
    this._feedMap = {};
    for (var i = 0; i < specFeeds.length; i++) {
      var item = specFeeds[i];
      var copy = {
        id: item.id,
        label: item.label || item.id,
        shortLabel: item.shortLabel || item.id,
        zoneId: item.zoneId || "guard_booth",
        pos: item.pos ? item.pos.slice() : [0, 2.8, 0],
        lookAt: item.lookAt ? item.lookAt.slice() : [0, 1.0, 0],
        fov: item.fov || 66,
        defaultNoSignal: Boolean(item.defaultNoSignal),
        blindSpotDesc: item.blindSpotDesc || ""
      };
      this._feeds.push(copy);
      this._feedMap[copy.id] = copy;
    }
  };

  CCTVController.prototype._initThreeResources = function () {
    if (typeof global.THREE === "undefined") {
      return;
    }
    var THREE = global.THREE;
    this._resolveFeeds();

    if (!this._renderTarget) {
      this._renderTarget = new THREE.WebGLRenderTarget(RT_WIDTH, RT_HEIGHT, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false
      });
    }

    for (var i = 0; i < this._feeds.length; i++) {
      var f = this._feeds[i];
      var cam = this._cameras[f.id] || new THREE.PerspectiveCamera(f.fov, RT_WIDTH / RT_HEIGHT, 0.12, 28.0);
      cam.fov = f.fov;
      cam.aspect = RT_WIDTH / RT_HEIGHT;
      cam.near = 0.12;
      cam.far = 28.0;
      cam.position.set(f.pos[0], f.pos[1], f.pos[2]);
      cam.lookAt(f.lookAt[0], f.lookAt[1], f.lookAt[2]);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld(true);
      this._cameras[f.id] = cam;
    }

    if (!this.screenTexture && this._displayCanvas) {
      this.screenTexture = new THREE.CanvasTexture(this._displayCanvas);
      this.screenTexture.minFilter = THREE.LinearFilter;
      this.screenTexture.magFilter = THREE.LinearFilter;
      this.screenTexture.generateMipmaps = false;
      applySRGB(this.screenTexture);
    }
  };

  CCTVController.prototype.init = function (options) {
    var opts = options || {};
    if (opts.renderer) {
      this.renderer = opts.renderer;
    }
    if (opts.scene) {
      this.scene = opts.scene;
    }
    if (opts.world) {
      this.setWorld(opts.world);
    }
    if (opts.playerAvatar) {
      this.setPlayerAvatar(opts.playerAvatar);
    }
    if (Array.isArray(opts.hiddenObjects)) {
      this.hiddenObjects = opts.hiddenObjects.slice();
    }
    if (opts.irRig && typeof opts.irRig === "object") {
      this.irRig.ambientLight = opts.irRig.ambientLight || this.irRig.ambientLight;
      this.irRig.hemiLight = opts.irRig.hemiLight || this.irRig.hemiLight;
      this.irRig.pointLightPool = Array.isArray(opts.irRig.pointLightPool) ? opts.irRig.pointLightPool : this.irRig.pointLightPool;
      this.irRig.spotLight = opts.irRig.spotLight || this.irRig.spotLight;
    }
    if (opts.modalCanvas) {
      this.bindModalCanvas(opts.modalCanvas);
    }
    this._initThreeResources();
    if (opts.monitorMesh) {
      this.attachToMonitorMesh(opts.monitorMesh);
    }
    this._scheduleDeferredPreload();
    this.initialized = true;
    return this;
  };

  CCTVController.prototype.bindModalCanvas = function (canvasEl) {
    if (typeof canvasEl === "string" && typeof document !== "undefined") {
      canvasEl = document.getElementById(canvasEl);
    }
    if (canvasEl && typeof canvasEl.getContext === "function") {
      this._modalCanvas = canvasEl;
      if (canvasEl.width !== OUT_WIDTH) {
        canvasEl.width = OUT_WIDTH;
      }
      if (canvasEl.height !== OUT_HEIGHT) {
        canvasEl.height = OUT_HEIGHT;
      }
      this._modalCtx = canvasEl.getContext("2d", { alpha: false });
    }
  };

  CCTVController.prototype.getScreenTexture = function () {
    if (!this.screenTexture) {
      this._initThreeResources();
    }
    return this.screenTexture;
  };

  CCTVController.prototype.attachToMonitorMesh = function (meshOrMaterial) {
    if (!meshOrMaterial) {
      return;
    }
    var tex = this.getScreenTexture();
    if (!tex) {
      return;
    }
    var mat = meshOrMaterial.isMaterial ? meshOrMaterial : meshOrMaterial.material;
    if (!mat) {
      return;
    }
    if (Array.isArray(mat)) {
      for (var i = 0; i < mat.length; i++) {
        this.attachToMonitorMesh(mat[i]);
      }
      return;
    }
    mat.map = tex;
    if ("emissiveMap" in mat) {
      mat.emissiveMap = tex;
      if (mat.emissive && typeof mat.emissive.setHex === "function") {
        mat.emissive.setHex(0xb8e8c8);
      }
      if ("emissiveIntensity" in mat) {
        mat.emissiveIntensity = 0.85;
      }
    }
    mat.needsUpdate = true;
    if (this._monitorMaterials.indexOf(mat) === -1) {
      this._monitorMaterials.push(mat);
    }
  };

  CCTVController.prototype.setHiddenObjects = function (objects) {
    this.hiddenObjects = Array.isArray(objects) ? objects.slice() : [];
  };

  CCTVController.prototype.setWorld = function (world) {
    this._world = world || null;
    if (world && world.playerAvatar) {
      this._playerAvatar = world.playerAvatar;
    }
  };

  CCTVController.prototype.setPlayerAvatar = function (avatar) {
    this._playerAvatar = avatar || null;
  };

  CCTVController.prototype._resolvePlayerAvatar = function () {
    if (this._playerAvatar) {
      return this._playerAvatar;
    }
    if (this._world && this._world.playerAvatar) {
      this._playerAvatar = this._world.playerAvatar;
      return this._playerAvatar;
    }
    if (root.World && root.World.instance && root.World.instance.playerAvatar) {
      this._playerAvatar = root.World.instance.playerAvatar;
      return this._playerAvatar;
    }
    if (this.scene && typeof this.scene.getObjectByName === "function") {
      var found = this.scene.getObjectByName("PlayerAvatar") ||
        this.scene.getObjectByName("playerAvatar") ||
        this.scene.getObjectByName("ProtagonistAvatar");
      if (found) {
        this._playerAvatar = found;
        return this._playerAvatar;
      }
    }
    return null;
  };

  CCTVController.prototype._getFormattedTimestamp = function () {
    var sec = Math.max(0, Math.floor(this.simTimeSeconds));
    if (this._cachedTsSec !== sec) {
      this._cachedTsSec = sec;
      this._cachedTsStr = formatTimestamp(sec);
    }
    return this._cachedTsStr;
  };

  CCTVController.prototype.setChannel = function (channelId, options) {
    var opts = options || EMPTY_OPTS;
    var silent = Boolean(opts.silent);
    var id = String(channelId || "CAM-01").toUpperCase();
    if (id === "QUAD" || id === "Q") {
      var modeChanged = this.viewMode !== "quad";
      this.viewMode = "quad";
      if (modeChanged) {
        this._burstInterference = Math.max(this._burstInterference, 0.45);
        this._frameAccum = FRAME_INTERVAL;
        this._deskStaticRenderedKey = "";
        this._deskTexDirty = true;
      }
      return this.activeChannel;
    }
    if (id === "1") { id = "CAM-01"; }
    if (id === "2") { id = "CAM-02"; }
    if (id === "3") { id = "CAM-03"; }
    if (id === "4") { id = "CAM-04"; }
    if (this._channelCanvases[id]) {
      var changed = this.activeChannel !== id || this.viewMode !== "single";
      this.activeChannel = id;
      this.viewMode = "single";
      if (changed) {
        this._burstInterference = Math.max(this._burstInterference, 0.55);
        this._frameAccum = FRAME_INTERVAL;
        this._deskStaticRenderedKey = "";
        this._deskTexDirty = true;
      }
      if (!silent && root.Audio && typeof root.Audio.playCctvStaticPop === "function") {
        root.Audio.playCctvStaticPop(false);
      }
    }
    return this.activeChannel;
  };

  CCTVController.prototype.setViewMode = function (mode) {
    this.viewMode = mode === "quad" ? "quad" : "single";
    this._burstInterference = Math.max(this._burstInterference, 0.42);
    this._frameAccum = FRAME_INTERVAL;
    this._deskStaticRenderedKey = "";
    this._deskTexDirty = true;
  };

  CCTVController.prototype.setPowered = function (powered) {
    var next = Boolean(powered);
    if (next !== this.powered) {
      this.powered = next;
      this._burstInterference = 0.85;
      this._frameAccum = FRAME_INTERVAL;
      this._deskStaticRenderedKey = "";
      this._deskTexDirty = true;
    }
  };

  CCTVController.prototype.setInterference = function (level01) {
    this.interference = clamp(Number(level01) || 0, 0, 1);
  };

  CCTVController.prototype.setCrimsonAlert = function (intensity, nightmare) {
    var next = clamp(Number(intensity) || 0, 0, 1);
    var nm = Boolean(nightmare);
    var changed = Math.abs(next - this.crimsonAlert) > 0.005 || nm !== this.nightmareMode;
    this.crimsonAlert = next;
    this.nightmareMode = nm;
    if (changed && this._monitorBoundToRT) {
      var wantCrimson = next >= 0.45;
      if (wantCrimson !== this._monitorCrimsonTint) {
        this._monitorCrimsonTint = wantCrimson;
        for (var i = 0; i < this._monitorMaterials.length; i++) {
          var mat = this._monitorMaterials[i];
          if (!mat) continue;
          if (mat.color && typeof mat.color.setHex === "function") {
            mat.color.setHex(wantCrimson ? 0xff9a9e : 0x9ef0b4);
          }
          if (mat.emissive && typeof mat.emissive.setHex === "function") {
            mat.emissive.setHex(wantCrimson ? 0xc83842 : 0x52c478);
          }
        }
      }
    }
  };

  CCTVController.prototype.setSimTimeSeconds = function (seconds) {
    this.simTimeSeconds = Math.max(0, Number(seconds) || 0);
    this._clockOverride = null;
  };

  CCTVController.prototype.setClock = function (hour, minute, second) {
    var h = clamp(Number(hour) || 0, 0, 23);
    var m = clamp(Number(minute) || 0, 0, 59);
    var s = clamp(Number(second) || 0, 0, 59);
    this.simTimeSeconds = h * 3600 + m * 60 + s;
    this._clockOverride = null;
  };

  CCTVController.prototype.setColdroomAnomaly = function (active, intensity) {
    this.coldroomAnomaly = Boolean(active);
    if (intensity != null) {
      this.coldroomAnomalyIntensity = clamp(Number(intensity), 0.2, 1.0);
    }
    if (this.coldroomAnomaly) {
      this._preloadAssets();
      this._burstInterference = Math.max(this._burstInterference, 0.65);
    }
  };

  CCTVController.prototype.setColdroomShroudCovered = function (covered) {
    this.coldroomShroudCovered = Boolean(covered);
    if (this.coldroomShroudCovered) {
      this._preloadAssets();
    }
    this._burstInterference = Math.max(this._burstInterference, 0.5);
  };

  CCTVController.prototype.setColdTempAlarm = function (active, label) {
    this.coldTempAlarm = Boolean(active);
    if (typeof label === "string" && label.length > 0) {
      this.coldTempLabel = label;
    }
  };

  CCTVController.prototype.setBetrayalActive = function (active, options) {
    var next = Boolean(active);
    var opts = options || {};
    var changed = next !== this.betrayalActive;
    this.betrayalActive = next;
    if (next) {
      this._preloadAssets();
      this._betrayalFlashTimer = 0.24;
      this._burstInterference = 1.0;
      if (opts.switchChannel !== false) {
        this.activeChannel = "CAM-04";
        this.viewMode = "single";
      }
      this._frameAccum = FRAME_INTERVAL;
      if (changed && root.Audio && typeof root.Audio.playCctvStaticPop === "function") {
        root.Audio.playCctvStaticPop(true);
      }
    } else if (changed) {
      this._burstInterference = 0.9;
      this._frameAccum = FRAME_INTERVAL;
      if (root.Audio && typeof root.Audio.playCctvStaticPop === "function") {
        root.Audio.playCctvStaticPop(false);
      }
    }
  };

  CCTVController.prototype.triggerDeadFrame = function (channelId, durationSec) {
    var ch = channelId || this.activeChannel;
    if (!this._channelCanvases[ch]) {
      ch = "CAM-01";
    }
    var dur = clamp(Number(durationSec) || 5.0, 1.5, 12.0);
    this.deadFrame.active = true;
    this.deadFrame.channel = ch;
    this.deadFrame.remaining = dur;
    this.deadFrame.frozenTimestamp = formatTimestamp(this.simTimeSeconds);
    this.deadFrame.captured = false;
    if (this._freezeCtx && this._channelCanvases[ch] && this._channelHasFrame[ch]) {
      this._freezeCtx.drawImage(this._channelCanvases[ch], 0, 0);
      this.deadFrame.captured = true;
    }
  };

  CCTVController.prototype.clearDeadFrame = function () {
    if (this.deadFrame.active) {
      this.deadFrame.active = false;
      this.deadFrame.remaining = 0;
      this.deadFrame.channel = null;
      this.deadFrame.captured = false;
      this._burstInterference = Math.max(this._burstInterference, 0.78);
    }
  };

  CCTVController.prototype.isDeadFrameActive = function (channelId) {
    if (!this.deadFrame.active) {
      return false;
    }
    if (!channelId) {
      return true;
    }
    return this.deadFrame.channel === channelId;
  };

  CCTVController.prototype._setMonitorMaterialsTexture = function (useRenderTarget) {
    if (!this._monitorMaterials.length) {
      return;
    }
    var wantRT = Boolean(useRenderTarget && this._renderTarget && this._renderTarget.texture);
    var targetTex = wantRT ? this._renderTarget.texture : this.screenTexture;
    if (!targetTex) {
      return;
    }
    if (this._monitorBoundToRT === wantRT) {
      return;
    }
    this._monitorBoundToRT = wantRT;
    var wantCrimson = Boolean(wantRT && this.crimsonAlert >= 0.45);
    this._monitorCrimsonTint = wantCrimson;
    for (var i = 0; i < this._monitorMaterials.length; i++) {
      var mat = this._monitorMaterials[i];
      if (!mat) {
        continue;
      }
      mat.map = targetTex;
      if ("emissiveMap" in mat) {
        mat.emissiveMap = targetTex;
      }
      if (mat.color && typeof mat.color.setHex === "function") {
        mat.color.setHex(wantRT ? (wantCrimson ? 0xff9a9e : 0x9ef0b4) : 0xffffff);
      }
      if (mat.emissive && typeof mat.emissive.setHex === "function") {
        mat.emissive.setHex(wantRT ? (wantCrimson ? 0xc83842 : 0x52c478) : 0xb8e8c8);
      }
      if ("emissiveIntensity" in mat) {
        mat.emissiveIntensity = wantRT ? 0.92 : 0.85;
      }
    }
  };

  CCTVController.prototype._renderCameraGpuOnly = function (channelId) {
    if (!this.renderer || !this.scene || !this._renderTarget || !this._cameras[channelId]) {
      return false;
    }
    var r = this.renderer;
    var s = this.scene;
    var cam = this._cameras[channelId];
    var feed = this._feedMap[channelId] || DEFAULT_FEEDS[0];
    var prevTarget = r.getRenderTarget();
    var prevShadow = r.shadowMap ? r.shadowMap.autoUpdate : false;
    var prevExposure = r.toneMappingExposure;
    var prevFogDensity = s.fog && typeof s.fog.density === "number" ? s.fog.density : null;
    var prevFogColor = s.fog && s.fog.color ? s.fog.color.getHex() : null;
    var amb = this.irRig.ambientLight;
    var hemi = this.irRig.hemiLight;
    var pool = this.irRig.pointLightPool;
    var spot = this.irRig.spotLight;

    var prevAmbInt = amb ? amb.intensity : 0;
    var prevAmbCol = amb && amb.color ? amb.color.getHex() : 0;
    var prevHemiInt = hemi ? hemi.intensity : 0;
    var prevHemiCol = hemi && hemi.color ? hemi.color.getHex() : 0;
    var prevHemiGnd = hemi && hemi.groundColor ? hemi.groundColor.getHex() : 0;
    var prevSpotInt = spot ? spot.intensity : 0;
    var savedPool = this._savedPool;
    var savedPoolLen = 0;
    if (Array.isArray(pool)) {
      savedPoolLen = pool.length;
      for (var p = 0; p < savedPoolLen; p++) {
        var pl = pool[p];
        var slot = savedPool[p];
        if (!slot) {
          slot = { x: 0, y: 0, z: 0, color: 0, intensity: 0, distance: 0 };
          savedPool[p] = slot;
        }
        slot.x = pl.position.x;
        slot.y = pl.position.y;
        slot.z = pl.position.z;
        slot.color = pl.color.getHex();
        slot.intensity = pl.intensity;
        slot.distance = pl.distance;
      }
    }

    var prevVis = this._prevVis;
    var hiddenLen = this.hiddenObjects.length;
    for (var i = 0; i < hiddenLen; i++) {
      var obj = this.hiddenObjects[i];
      prevVis[i] = obj ? obj.visible : false;
      if (obj) {
        obj.visible = false;
      }
    }

    var wasBoundToRT = this._monitorBoundToRT;
    if (wasBoundToRT && this.screenTexture) {
      for (var mi = 0; mi < this._monitorMaterials.length; mi++) {
        var mm = this._monitorMaterials[mi];
        if (!mm) continue;
        mm.map = this.screenTexture;
        if ("emissiveMap" in mm) {
          mm.emissiveMap = this.screenTexture;
        }
      }
    }
    var avatar = this._resolvePlayerAvatar();
    var showAvatar = Boolean(avatar && !(channelId === "CAM-04" && this.betrayalActive));

    try {
      if (showAvatar) {
        avatar.visible = true;
        if (typeof avatar.updateMatrixWorld === "function") {
          avatar.updateMatrixWorld(true);
        }
      }
      if (r.shadowMap) {
        r.shadowMap.autoUpdate = false;
      }
      if (s.fog && typeof s.fog.density === "number") {
        s.fog.density = 0.040;
        if (s.fog.color) {
          s.fog.color.setHex(0x030806);
        }
      }
      if (amb) {
        amb.color.setHex(0x88cca2);
        amb.intensity = 0.30;
      }
      if (hemi) {
        hemi.color.setHex(0xaae6be);
        hemi.groundColor.setHex(0x101c16);
        hemi.intensity = 0.25;
      }
      if (spot) {
        spot.intensity = 0.0;
      }
      if (Array.isArray(pool) && pool.length >= 4 && feed) {
        var cx = feed.pos[0];
        var cy = feed.pos[1];
        var cz = feed.pos[2];
        var lx = feed.lookAt[0];
        var ly = feed.lookAt[1];
        var lz = feed.lookAt[2];
        var dx = lx - cx;
        var dy = ly - cy;
        var dz = lz - cz;
        var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;

        pool[0].position.set(cx + (dx / len) * 0.55, Math.min(2.82, cy + (dy / len) * 0.55 - 0.08), cz + (dz / len) * 0.55);
        pool[0].color.setHex(0xd4ffe4);
        pool[0].intensity = 2.48;
        pool[0].distance = 17.0;

        pool[1].position.set(cx + dx * 0.48, 2.46, cz + dz * 0.48);
        pool[1].color.setHex(0xb4ecc8);
        pool[1].intensity = 1.50;
        pool[1].distance = 14.5;

        pool[2].position.set(cx + dx * 0.88, 1.92, cz + dz * 0.88);
        pool[2].color.setHex(0x9be0b4);
        pool[2].intensity = 1.20;
        pool[2].distance = 12.5;

        if (channelId === "CAM-01") {
          pool[3].position.set(2.30, 2.58, -6.30);
          pool[3].color.setHex(0xa8e2d0);
          pool[3].intensity = 1.28;
          pool[3].distance = 12.0;
        } else if (channelId === "CAM-02") {
          pool[3].position.set(-1.10, 1.70, -2.50);
          pool[3].color.setHex(0x98e6dc);
          pool[3].intensity = 1.22;
          pool[3].distance = 10.0;
        } else if (channelId === "CAM-03") {
          pool[3].position.set(-10.40, 1.48, 0.0);
          pool[3].color.setHex(0xffd090);
          pool[3].intensity = 1.22;
          pool[3].distance = 9.5;
        } else {
          pool[3].position.set(-1.35, 1.68, 8.75);
          pool[3].color.setHex(0xffd288);
          pool[3].intensity = 1.18;
          pool[3].distance = 8.0;
        }

        for (var k = 4; k < pool.length; k++) {
          pool[k].intensity = 0.0;
          pool[k].position.set(0, -999, 0);
        }
      }

      r.toneMappingExposure = 1.48;
      r.setRenderTarget(this._renderTarget);
      r.clear();
      r.render(s, cam);
      this.renderCount++;
    } finally {
      r.setRenderTarget(prevTarget);
      if (r.shadowMap) {
        r.shadowMap.autoUpdate = prevShadow;
      }
      r.toneMappingExposure = prevExposure;
      if (s.fog && prevFogDensity !== null) {
        s.fog.density = prevFogDensity;
        if (s.fog.color && prevFogColor !== null) {
          s.fog.color.setHex(prevFogColor);
        }
      }
      if (amb) {
        amb.intensity = prevAmbInt;
        amb.color.setHex(prevAmbCol);
      }
      if (hemi) {
        hemi.intensity = prevHemiInt;
        hemi.color.setHex(prevHemiCol);
        hemi.groundColor.setHex(prevHemiGnd);
      }
      if (spot) {
        spot.intensity = prevSpotInt;
      }
      if (Array.isArray(pool)) {
        for (var rIdx = 0; rIdx < savedPoolLen; rIdx++) {
          var sp = savedPool[rIdx];
          pool[rIdx].position.set(sp.x, sp.y, sp.z);
          pool[rIdx].color.setHex(sp.color);
          pool[rIdx].intensity = sp.intensity;
          pool[rIdx].distance = sp.distance;
        }
      }
      for (var j = 0; j < hiddenLen; j++) {
        if (this.hiddenObjects[j]) {
          this.hiddenObjects[j].visible = prevVis[j];
        }
      }
      if (wasBoundToRT && this._renderTarget && this._renderTarget.texture) {
        for (var ri = 0; ri < this._monitorMaterials.length; ri++) {
          var rm = this._monitorMaterials[ri];
          if (!rm) continue;
          rm.map = this._renderTarget.texture;
          if ("emissiveMap" in rm) {
            rm.emissiveMap = this._renderTarget.texture;
          }
        }
      }
      if (avatar) {
        avatar.visible = false;
      }
    }
    return true;
  };

  CCTVController.prototype.prewarm = function (renderer, scene) {
    var r = renderer || this.renderer;
    var s = scene || this.scene;
    if (!r || !s) {
      return false;
    }
    this.renderer = r;
    this.scene = s;
    this._initThreeResources();
    if (!this._renderTarget || !this._cameras["CAM-01"]) {
      return false;
    }
    this._setMonitorMaterialsTexture(false);
    var prevTarget = r.getRenderTarget();
    var prevShadow = r.shadowMap ? r.shadowMap.autoUpdate : false;
    var preAvatar = this._resolvePlayerAvatar();
    try {
      if (preAvatar) {
        preAvatar.visible = true;
      }
      if (r.shadowMap) {
        r.shadowMap.autoUpdate = false;
      }
      r.setRenderTarget(this._renderTarget);
      r.render(s, this._cameras["CAM-01"]);
    } finally {
      if (preAvatar) {
        preAvatar.visible = false;
      }
      r.setRenderTarget(prevTarget);
      if (r.shadowMap) {
        r.shadowMap.autoUpdate = prevShadow;
      }
    }
    return true;
  };

  CCTVController.prototype._renderCameraToChannelCanvas = function (channelId) {
    var chCtx = this._channelCtxs[channelId];
    if (!chCtx) {
      return;
    }

    if (channelId === "CAM-02" && this.coldroomShroudCovered) {
      this._drawShroudObstruction(chCtx, RT_WIDTH, RT_HEIGHT);
      this._channelHasFrame[channelId] = true;
      return;
    }

    if (this.deadFrame.active && this.deadFrame.channel === channelId && this.deadFrame.captured && this._freezeCanvas) {
      chCtx.drawImage(this._freezeCanvas, 0, 0);
      this._channelHasFrame[channelId] = true;
      return;
    }

    if (channelId === "CAM-02" && this.coldroomAnomaly && this._assets.coldroom && this._assets.coldroom.complete && this._assets.coldroom.naturalWidth > 0) {
      chCtx.fillStyle = "#08140d";
      chCtx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
      this._compositeAnomalyPlate(chCtx, this._assets.coldroom, this.coldroomAnomalyIntensity, false);
      this._channelHasFrame[channelId] = true;
      if (this.deadFrame.active && this.deadFrame.channel === channelId && !this.deadFrame.captured && this._freezeCtx) {
        this._freezeCtx.drawImage(this._channelCanvases[channelId], 0, 0);
        this.deadFrame.captured = true;
      }
      return;
    }

    if (channelId === "CAM-04" && this.betrayalActive && this._assets.betrayal && this._assets.betrayal.complete && this._assets.betrayal.naturalWidth > 0) {
      chCtx.fillStyle = "#020704";
      chCtx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
      this._compositeAnomalyPlate(chCtx, this._assets.betrayal, 0.94, true);
      this._channelHasFrame[channelId] = true;
      if (this.deadFrame.active && this.deadFrame.channel === channelId && !this.deadFrame.captured && this._freezeCtx) {
        this._freezeCtx.drawImage(this._channelCanvases[channelId], 0, 0);
        this.deadFrame.captured = true;
      }
      return;
    }

    if (this._renderCameraGpuOnly(channelId)) {
      this.renderer.readRenderTargetPixels(this._renderTarget, 0, 0, RT_WIDTH, RT_HEIGHT, this._pixelBuf);
      this.readbackCount++;
      this._convertBufferToPhosphorStage(channelId);
      chCtx.drawImage(this._stageCanvas, 0, 0);
      if (this._lensVignetteCanvas) {
        chCtx.drawImage(this._lensVignetteCanvas, 0, 0);
      }
      if (this._noiseFrames.length > 0) {
        var nf = this._noiseFrames[this._tickIndex & 3];
        var nAlpha = clamp(0.06 + (this.interference + this._burstInterference) * 0.22 + this.crimsonAlert * 0.06, 0.05, 0.34);
        var ox = ((this._tickIndex * 29) & 15) - 8;
        var oy = ((this._tickIndex * 17) & 15) - 8;
        chCtx.save();
        chCtx.globalAlpha = nAlpha;
        chCtx.drawImage(nf, ox, oy, RT_WIDTH + 16, RT_HEIGHT + 16);
        chCtx.restore();
      }
      this._channelHasFrame[channelId] = true;
    } else {
      chCtx.fillStyle = "#08120c";
      chCtx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
    }

    if (channelId === "CAM-02" && this.coldroomAnomaly) {
      this._compositeAnomalyPlate(chCtx, this._assets.coldroom, this.coldroomAnomalyIntensity, false);
      this._channelHasFrame[channelId] = true;
    } else if (channelId === "CAM-04" && this.betrayalActive) {
      this._compositeAnomalyPlate(chCtx, this._assets.betrayal, 0.94, true);
      this._channelHasFrame[channelId] = true;
    }

    if (this.deadFrame.active && this.deadFrame.channel === channelId && !this.deadFrame.captured && this._freezeCtx && this._channelHasFrame[channelId]) {
      this._freezeCtx.drawImage(this._channelCanvases[channelId], 0, 0);
      this.deadFrame.captured = true;
    }
  };

  CCTVController.prototype._convertBufferToPhosphorStage = function (channelId) {
    var src = this._pixelBuf;
    var dst32 = this._stagePixels32;
    var pal32 = this._resolvePhosphorPalette(channelId || this.activeChannel);
    var rowStride = RT_WIDTH * 4;

    for (var y = 0; y < RT_HEIGHT; y++) {
      var srcRow = (RT_HEIGHT - 1 - y) * rowStride;
      var dstRow = y * RT_WIDTH;
      for (var x = 0; x < RT_WIDTH; x++) {
        var si = srcRow + (x << 2);
        dst32[dstRow + x] = pal32[(src[si] * 77 + src[si + 1] * 150 + src[si + 2] * 29) >> 8];
      }
    }
    this._stageCtx.putImageData(this._stageImgData, 0, 0);
  };

  CCTVController.prototype._compositeAnomalyPlate = function (ctx, img, alpha, fisheyeMatte) {
    var loaded = Boolean(img && img.complete && img.naturalWidth > 0);
    var alertBlend = clamp(this.crimsonAlert * (this.nightmareMode ? 1.15 : 1.0), 0, 1);
    ctx.save();
    if (fisheyeMatte) {
      ctx.fillStyle = alertBlend >= 0.35 ? "rgba(12, 3, 5, 0.88)" : "rgba(2, 7, 4, 0.88)";
      ctx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
    }
    if (loaded) {
      var tremorX = (this._nextRand() - 0.5) * (fisheyeMatte ? 2.4 : 1.2);
      var tremorY = (this._nextRand() - 0.5) * (fisheyeMatte ? 1.6 : 0.8);
      ctx.globalAlpha = clamp(alpha, 0.25, 0.98);
      if (!fisheyeMatte && img.naturalWidth > 64 && img.naturalHeight > 64) {
        var cropX = Math.floor(img.naturalWidth * 0.065);
        var cropY = Math.floor(img.naturalHeight * 0.065);
        ctx.drawImage(img, cropX, cropY, img.naturalWidth - cropX * 2, img.naturalHeight - cropY * 2, tremorX, tremorY, RT_WIDTH, RT_HEIGHT);
      } else {
        ctx.drawImage(img, tremorX, tremorY, RT_WIDTH, RT_HEIGHT);
      }
      ctx.globalCompositeOperation = "multiply";
      var mr = Math.round(182 + 66 * alertBlend);
      var mg = Math.round(245 - 125 * alertBlend);
      var mb = Math.round(202 - 86 * alertBlend);
      ctx.fillStyle = "rgba(" + mr + ", " + mg + ", " + mb + ", 0.84)";
      ctx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
    } else {
      ctx.fillStyle = alertBlend >= 0.35 ? "rgba(220, 95, 105, 0.2)" : "rgba(165, 220, 185, 0.16)";
      ctx.beginPath();
      ctx.ellipse(RT_WIDTH * 0.56, RT_HEIGHT * 0.45, 36, 78, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  CCTVController.prototype._drawNoSignalStatic = function (ctx, w, h) {
    var alertBlend = clamp(this.crimsonAlert * (this.nightmareMode ? 1.15 : 1.0), 0, 1);
    var barY = (this._tickIndex * 7) % h;
    if (this._staticFrames.length > 0) {
      var sf = this._staticFrames[this._tickIndex & 3];
      var ox = ((this._tickIndex * 23) & 15) - 8;
      var oy = ((this._tickIndex * 19) & 15) - 8;
      ctx.drawImage(sf, ox, oy, w + 16, h + 16);
      if (alertBlend > 0.08) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = "rgba(255, 118, 124, " + clamp(0.35 + alertBlend * 0.55, 0, 0.9).toFixed(2) + ")";
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = "#08120c";
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    ctx.fillStyle = alertBlend >= 0.4 ? "rgba(232, 92, 102, 0.20)" : "rgba(182, 245, 202, 0.16)";
    ctx.fillRect(0, Math.max(0, barY - 10), w, 20);
    if (this._lensVignetteCanvas) {
      ctx.drawImage(this._lensVignetteCanvas, 0, 0, w, h);
    }
    ctx.fillStyle = alertBlend >= 0.4 ? "rgba(18, 4, 6, 0.78)" : "rgba(3, 10, 6, 0.74)";
    ctx.fillRect(w * 0.14, h * 0.38, w * 0.72, h * 0.24);
    ctx.strokeStyle = alertBlend >= 0.4 ? "rgba(232, 92, 102, 0.65)" : "rgba(148, 224, 174, 0.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(w * 0.14, h * 0.38, w * 0.72, h * 0.24);
    ctx.fillStyle = alertBlend >= 0.4 ? "#ffc2c6" : "#b9f0cb";
    ctx.font = "bold 12px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NO SIGNAL - 备用内线", w * 0.5, h * 0.465);
    ctx.font = "9px Consolas, monospace";
    ctx.fillStyle = alertBlend >= 0.4 ? "rgba(242, 146, 152, 0.85)" : "rgba(165, 225, 185, 0.78)";
    ctx.fillText("CH-04 AUX LINE STANDBY", w * 0.5, h * 0.555);
    ctx.restore();
  };

  CCTVController.prototype._drawShroudObstruction = function (ctx, w, h) {
    this._preloadAssets();
    ctx.save();
    var shImg = this._assets.shroud;
    var faceImg = this._assets.faceFlash;
    var breath = Math.sin(this._tickIndex * 0.28);
    var tx = (this._nextRand() - 0.5) * 3.0;
    var ty = breath * 4.0 + (this._nextRand() - 0.5) * 2.2;

    if (shImg && shImg.complete && shImg.naturalWidth > 0) {
      ctx.drawImage(shImg, -14 + tx, -14 + ty, w + 28, h + 28);
      if (faceImg && faceImg.complete && faceImg.naturalWidth > 0) {
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = 0.52 + 0.14 * Math.abs(breath);
        ctx.drawImage(faceImg, faceImg.naturalWidth * 0.18, 0, faceImg.naturalWidth * 0.64, faceImg.naturalHeight, w * 0.12 + tx * 0.6, -12 + ty * 0.7, w * 0.76, h * 1.06);
      }
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 1.0;
      ctx.fillStyle = "rgba(148, 224, 174, 0.76)";
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = "#1a241e";
      ctx.fillRect(0, 0, w, h);
    }

    ctx.globalCompositeOperation = "source-over";
    if (!this._shroudVignette) {
      var vig = ctx.createRadialGradient(w * 0.5, h * 0.5, h * 0.18, w * 0.5, h * 0.5, w * 0.62);
      vig.addColorStop(0.0, "rgba(0,0,0,0.08)");
      vig.addColorStop(0.75, "rgba(2,8,5,0.58)");
      vig.addColorStop(1.0, "rgba(0,0,0,0.92)");
      this._shroudVignette = vig;
    }
    ctx.fillStyle = this._shroudVignette;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(4, 10, 6, 0.78)";
    ctx.fillRect(w * 0.12, h * 0.78, w * 0.76, 26);
    ctx.fillStyle = "#f2c17e";
    ctx.font = "bold 10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LENS OBSTRUCTED · 湿尸布贴紧镜头", w * 0.5, h * 0.78 + 13);
    ctx.restore();
  };

  CCTVController.prototype._drawPoweredOffScreen = function (ctx) {
    ctx.fillStyle = "#030504";
    ctx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT);
    ctx.fillStyle = "rgba(130, 170, 145, 0.55)";
    ctx.font = "bold 18px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("POWER LOST · 值班监控分路断电", OUT_WIDTH * 0.5, OUT_HEIGHT * 0.47);
    ctx.font = "13px Consolas, monospace";
    ctx.fillStyle = "rgba(130, 170, 145, 0.38)";
    ctx.fillText("CHECK 32A BREAKER PANEL [BR-A]", OUT_WIDTH * 0.5, OUT_HEIGHT * 0.54);
    if (this._bezelMaskCanvas) {
      ctx.drawImage(this._bezelMaskCanvas, 0, 0);
    }
  };

  CCTVController.prototype._applyTrackingTear = function (ctx, strength) {
    if (!this._tearTempCtx || strength < 0.04) {
      return;
    }
    this._tearTempCtx.drawImage(this._displayCanvas, 0, 0);
    var bands = strength > 0.6 ? 7 : (strength > 0.3 ? 4 : 2);
    for (var i = 0; i < bands; i++) {
      var y = Math.floor(this._nextRand() * (OUT_HEIGHT - 24));
      var bh = 4 + Math.floor(this._nextRand() * (strength > 0.5 ? 24 : 12));
      var shift = Math.round((this._nextRand() * 2 - 1) * (2 + strength * 12));
      ctx.drawImage(this._tearTempCanvas, 0, y, OUT_WIDTH, bh, shift, y, OUT_WIDTH, bh);
      if (strength > 0.45) {
        ctx.fillStyle = this.crimsonAlert >= 0.35
          ? "rgba(255, 110, 122, " + (0.08 + strength * 0.14).toFixed(2) + ")"
          : "rgba(195, 255, 215, " + (0.06 + strength * 0.12).toFixed(2) + ")";
        ctx.fillRect(0, y, OUT_WIDTH, 2);
      }
    }
  };

  CCTVController.prototype._drawOsd = function (ctx, channelId, x, y, w, h, compact) {
    var feed = this._feedMap[channelId] || DEFAULT_FEEDS[0];
    var frozen = this.deadFrame.active && this.deadFrame.channel === channelId;
    var ts = frozen ? this.deadFrame.frozenTimestamp : this._getFormattedTimestamp();
    var blinkOn = Math.floor(this._tickIndex / 6) % 2 === 0;
    var pad = compact ? 8 : 16;
    var fontMain = compact ? "bold 11px Consolas, monospace" : "bold 15px Consolas, monospace";
    var fontSub = compact ? "10px Consolas, monospace" : "13px Consolas, monospace";
    var crimsonActive = this.crimsonAlert >= 0.32;
    var isWarmCh = (channelId === "CAM-03" || channelId === "CAM-04") && this.crimsonAlert < 0.35;
    var primaryInk = this.crimsonAlert >= 0.52 ? "#ffc2c8" : (isWarmCh ? "#e4f0c0" : "#cbf8da");
    var secondaryInk = this.crimsonAlert >= 0.52 ? "rgba(255, 170, 178, 0.92)" : (isWarmCh ? "rgba(226, 240, 186, 0.92)" : "rgba(198, 246, 214, 0.94)");
    var metaInk = this.crimsonAlert >= 0.52 ? "rgba(242, 134, 144, 0.86)" : (isWarmCh ? "rgba(202, 218, 162, 0.84)" : "rgba(166, 224, 186, 0.84)");

    ctx.save();

    var topBarH = compact ? 15 : 21;
    var botBarH = compact ? 15 : 20;
    var isHijackedCam04 = channelId === "CAM-04" && this.betrayalActive;
    var trBarW = isHijackedCam04 ? (compact ? 144 : 204) : (compact ? 102 : 146);
    ctx.fillStyle = "rgba(2, 7, 4, 0.56)";
    ctx.fillRect(x + pad - 4, y + pad - 2, compact ? 142 : 196, topBarH);
    ctx.fillRect(x + w - pad - trBarW + 4, y + pad - 2, trBarW, topBarH);
    ctx.fillRect(x + pad - 4, y + h - pad - botBarH + 2, compact ? 146 : 268, botBarH);
    ctx.fillRect(x + w - pad - (compact ? 128 : 182), y + h - pad - botBarH + 2, compact ? 132 : 186, botBarH);

    ctx.font = fontMain;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    drawCrispText(ctx, ts, x + pad, y + pad, frozen ? "#ffe4a8" : primaryInk);

    if (isHijackedCam04 || crimsonActive || this.nightmareMode) {
      ctx.font = fontSub;
      var alertLabel = isHijackedCam04
        ? "SIGNAL HIJACKED"
        : (this.crimsonAlert >= 0.68
          ? "BREACH RISK"
          : (crimsonActive ? "BLOOD ALERT" : "NIGHTMARE CH"));
      var alertColor = isHijackedCam04 || this.crimsonAlert >= 0.68
        ? (blinkOn ? "#ff4e5c" : "#ffb4ba")
        : (blinkOn ? "#ff707c" : "#ffadb4");
      drawCrispText(ctx, alertLabel, x + pad, y + pad + (compact ? 16 : 23), alertColor);
      ctx.font = fontMain;
    }

    var camTag = isHijackedCam04
      ? "CAM-04 [信号劫持]"
      : channelId;
    ctx.textAlign = "right";
    drawCrispText(
      ctx,
      camTag + (blinkOn ? "  REC ●" : "  REC ○"),
      x + w - pad,
      y + pad,
      isHijackedCam04 ? "#ff8e96" : primaryInk
    );

    if (channelId === "CAM-02" && this.coldTempAlarm) {
      ctx.textAlign = "right";
      ctx.font = fontSub;
      drawCrispText(
        ctx,
        "TEMP ALARM " + this.coldTempLabel,
        x + w - pad,
        y + pad + (compact ? 16 : 23),
        blinkOn ? "#ff6b6b" : "#ffd08a"
      );
    }

    var locLabel = isHijackedCam04
      ? "值班监控室 · 东北顶角俯拍 [异常]"
      : (compact ? feed.shortLabel : feed.label);
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.font = fontSub;
    drawCrispText(ctx, locLabel, x + pad, y + h - pad, isHijackedCam04 ? "#ffb8be" : secondaryInk);

    ctx.textAlign = "right";
    drawCrispText(ctx, "IR-850NM  B2-SEC 12FPS", x + w - pad, y + h - pad, metaInk);

    if (!compact) {
      var br = 18;
      var topBracketY = y + pad + ((isHijackedCam04 || crimsonActive || this.nightmareMode) ? 42 : 26);
      ctx.strokeStyle = this.crimsonAlert >= 0.45 ? "rgba(240, 88, 100, 0.46)" : (isWarmCh ? "rgba(214, 228, 168, 0.32)" : "rgba(182, 240, 200, 0.34)");
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + pad, topBracketY + br);
      ctx.lineTo(x + pad, topBracketY);
      ctx.lineTo(x + pad + br, topBracketY);
      ctx.moveTo(x + w - pad - br, topBracketY);
      ctx.lineTo(x + w - pad, topBracketY);
      ctx.lineTo(x + w - pad, topBracketY + br);
      ctx.moveTo(x + pad, y + h - pad - 24 - br);
      ctx.lineTo(x + pad, y + h - pad - 24);
      ctx.lineTo(x + pad + br, y + h - pad - 24);
      ctx.moveTo(x + w - pad - br, y + h - pad - 24);
      ctx.lineTo(x + w - pad, y + h - pad - 24);
      ctx.lineTo(x + w - pad, y + h - pad - 24 - br);
      var midX = x + w * 0.5;
      var midY = y + h * 0.5;
      ctx.moveTo(midX - 8, midY);
      ctx.lineTo(midX - 3, midY);
      ctx.moveTo(midX + 3, midY);
      ctx.lineTo(midX + 8, midY);
      ctx.moveTo(midX, midY - 8);
      ctx.lineTo(midX, midY - 3);
      ctx.moveTo(midX, midY + 3);
      ctx.lineTo(midX, midY + 8);
      ctx.stroke();
    }

    ctx.restore();
  };

  CCTVController.prototype._composeOutputFrame = function (modalOpen) {
    var ctx = this._displayCtx;
    if (!ctx) {
      return;
    }

    if (!this.powered) {
      if (!modalOpen && this._deskStaticRenderedKey === "POWER_OFF") {
        return;
      }
      if (this._deskStaticRenderedKey !== "POWER_OFF") {
        this._drawPoweredOffScreen(ctx);
        this._deskStaticRenderedKey = "POWER_OFF";
        this._deskTexDirty = true;
      }
      this._flushOutputs(modalOpen);
      return;
    }
    this._deskStaticRenderedKey = "";

    ctx.fillStyle = "#040806";
    ctx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT);

    var qw = OUT_WIDTH / 2;
    var qh = OUT_HEIGHT / 2;

    if (this.viewMode === "quad") {
      for (var i = 0; i < 4; i++) {
        var cid = CHANNEL_ORDER[i];
        var ox = QUAD_COORDS[i][0];
        var oy = QUAD_COORDS[i][1];
        if (this._channelCanvases[cid]) {
          ctx.drawImage(this._channelCanvases[cid], ox, oy, qw, qh);
        }
      }
    } else {
      var activeCanvas = this._channelCanvases[this.activeChannel] || this._channelCanvases["CAM-01"];
      if (activeCanvas) {
        ctx.drawImage(activeCanvas, 0, 0, OUT_WIDTH, OUT_HEIGHT);
      }
    }

    var totalInterference = clamp(this.interference + this._burstInterference + this.crimsonAlert * 0.16, 0, 1);
    this._applyTrackingTear(ctx, totalInterference);

    var rollY = (this._tickIndex * 11) % (OUT_HEIGHT + 44) - 44;
    if (this.crimsonAlert >= 0.2) {
      ctx.fillStyle = "rgba(148, 12, 22, " + (this.crimsonAlert * 0.13).toFixed(3) + ")";
      ctx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT);
      var redBarY = (this._tickIndex * 15 + 180) % (OUT_HEIGHT + 52) - 52;
      ctx.fillStyle = "rgba(224, 34, 48, " + (0.06 + this.crimsonAlert * 0.15).toFixed(3) + ")";
      ctx.fillRect(0, redBarY, OUT_WIDTH, 26);
      ctx.fillStyle = "rgba(255, 118, 128, " + (0.04 + this.crimsonAlert * 0.1).toFixed(3) + ")";
      ctx.fillRect(0, redBarY + 12, OUT_WIDTH, 2);
      if (this.nightmareMode && (this._tickIndex % 47 === 0 || this._tickIndex % 47 === 1)) {
        var sx = OUT_WIDTH * (0.28 + ((this._tickIndex * 17) % 44) * 0.01);
        var sy = OUT_HEIGHT * 0.56;
        ctx.save();
        ctx.fillStyle = "rgba(20, 2, 4, 0.34)";
        ctx.beginPath();
        ctx.ellipse(sx, sy - 64, 28, 36, 0, 0, Math.PI * 2);
        ctx.ellipse(sx, sy + 28, 56, 78, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 62, 74, 0.28)";
        ctx.fillRect(sx - 11, sy - 68, 4, 2);
        ctx.fillRect(sx + 7, sy - 68, 4, 2);
        ctx.fillStyle = "rgba(210, 28, 42, 0.14)";
        ctx.fillRect(0, sy - 74, OUT_WIDTH, 18);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = "rgba(175, 240, 198, 0.042)";
      ctx.fillRect(0, rollY, OUT_WIDTH, 32);
    }

    if (this.viewMode === "quad") {
      ctx.strokeStyle = this.crimsonAlert >= 0.45 ? "rgba(224, 82, 94, 0.56)" : "rgba(155, 220, 175, 0.44)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(qw, 0);
      ctx.lineTo(qw, OUT_HEIGHT);
      ctx.moveTo(0, qh);
      ctx.lineTo(OUT_WIDTH, qh);
      ctx.stroke();
      for (var oi = 0; oi < 4; oi++) {
        this._drawOsd(ctx, CHANNEL_ORDER[oi], QUAD_COORDS[oi][0], QUAD_COORDS[oi][1], qw, qh, true);
      }
    } else {
      this._drawOsd(ctx, this.activeChannel, 0, 0, OUT_WIDTH, OUT_HEIGHT, false);
    }

    if (this._betrayalFlashTimer > 0) {
      var bNorm = clamp(this._betrayalFlashTimer / 0.24, 0, 1);
      ctx.fillStyle = "rgba(28, 96, 56, " + (bNorm * 0.24).toFixed(3) + ")";
      ctx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT);
      var syncBarY = Math.round((1.0 - bNorm) * (OUT_HEIGHT - 36));
      ctx.fillStyle = "rgba(128, 212, 160, " + (bNorm * 0.22).toFixed(3) + ")";
      ctx.fillRect(0, syncBarY, OUT_WIDTH, 28);
    }

    if (this.viewMode === "quad" && this._quadBezelMaskCanvas) {
      ctx.drawImage(this._quadBezelMaskCanvas, 0, 0);
    } else if (this._bezelMaskCanvas) {
      ctx.drawImage(this._bezelMaskCanvas, 0, 0);
    }

    this._flushOutputs(modalOpen);
  };

  CCTVController.prototype._flushOutputs = function (modalOpen) {
    if (this.screenTexture && (!modalOpen || this._deskTexDirty)) {
      this.screenTexture.needsUpdate = true;
      this._deskTexDirty = false;
    }
    if (!modalOpen) {
      return;
    }
    if (!this._modalCanvas && typeof document !== "undefined") {
      var found = document.getElementById("cctv-canvas");
      if (found) {
        this.bindModalCanvas(found);
      }
    }
    if (this._modalCtx && this._displayCanvas) {
      this._modalCtx.drawImage(this._displayCanvas, 0, 0, this._modalCanvas.width, this._modalCanvas.height);
    }
  };

  CCTVController.prototype.update = function (dt, options) {
    var safeDt = clamp(Number(dt) || 0, 0, 0.25);
    var opts = options || EMPTY_OPTS;

    if (opts.renderer && !this.renderer) {
      this.renderer = opts.renderer;
    }
    if (opts.scene && !this.scene) {
      this.scene = opts.scene;
    }
    if (opts.simTimeSeconds != null) {
      this.simTimeSeconds = Number(opts.simTimeSeconds) || 0;
    } else {
      this.simTimeSeconds += safeDt;
    }

    if (this._burstInterference > 0) {
      this._burstInterference = Math.max(0, this._burstInterference - safeDt * 1.6);
    }
    if (this._betrayalFlashTimer > 0) {
      this._betrayalFlashTimer = Math.max(0, this._betrayalFlashTimer - safeDt);
    }

    if (this.deadFrame.active) {
      this.deadFrame.remaining -= safeDt;
      if (this.deadFrame.remaining <= 0) {
        this.clearDeadFrame();
      }
    }

    if (!opts.forceRender && root.Modals && typeof root.Modals.isOpen === "function") {
      if (root.Modals.isOpen("title") || root.Modals.isOpen("pause") || root.Modals.isOpen("lethal")) {
        this.skippedFrameCount++;
        return false;
      }
    }

    var modalOpen = Boolean(opts.modalOpen);
    var isVisible = Boolean(modalOpen || opts.inGuardBooth || opts.monitorVisible || opts.forceRender);
    if (!isVisible) {
      this.skippedFrameCount++;
      return false;
    }

    var targetInterval = modalOpen
      ? ((this.viewMode === "quad" && !this._quadPrimed) ? Math.min(FRAME_INTERVAL, 0.032) : FRAME_INTERVAL)
      : DESK_FRAME_INTERVAL;
    this._frameAccum += safeDt;
    if (!opts.forceRender && this._frameAccum < targetInterval) {
      this.skippedFrameCount++;
      return false;
    }
    this._frameAccum = this._frameAccum >= targetInterval ? (this._frameAccum % targetInterval) : 0;
    this._tickIndex++;

    if (!this._renderTarget && this.renderer && this.scene) {
      this._initThreeResources();
    }

    if (!modalOpen) {
      var deskCh = this.activeChannel;
      var canUseDirectGpu = Boolean(
        this.powered &&
        this.viewMode === "single" &&
        !this.deadFrame.active &&
        !(deskCh === "CAM-02" && (this.coldroomAnomaly || this.coldroomShroudCovered)) &&
        !(deskCh === "CAM-04" && this.betrayalActive) &&
        this._monitorMaterials.length > 0 &&
        this.renderer &&
        this.scene &&
        this._renderTarget &&
        this._cameras[deskCh]
      );
      if (canUseDirectGpu) {
        this._renderCameraGpuOnly(deskCh);
        this._setMonitorMaterialsTexture(true);
        return true;
      }
      this._setMonitorMaterialsTexture(false);
      if (this.powered) {
        if (this.viewMode === "quad") {
          var deskQuadCh = CHANNEL_ORDER[this._quadCursor % 4];
          this._quadCursor = (this._quadCursor + 1) % 4;
          if (!this._channelHasFrame[deskQuadCh]) {
            this._renderCameraToChannelCanvas(deskQuadCh);
          }
        } else if (deskCh === "CAM-02" && this.coldroomShroudCovered) {
          this._drawShroudObstruction(this._channelCtxs["CAM-02"], RT_WIDTH, RT_HEIGHT);
        } else if (deskCh === "CAM-02" && this.coldroomAnomaly) {
          var cam02Ctx = this._channelCtxs["CAM-02"];
          cam02Ctx.fillStyle = "#08140d";
          cam02Ctx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
          this._compositeAnomalyPlate(cam02Ctx, this._assets.coldroom, this.coldroomAnomalyIntensity, false);
        } else if (deskCh === "CAM-04" && this.betrayalActive) {
          var cam04Ctx = this._channelCtxs["CAM-04"];
          cam04Ctx.fillStyle = "#020704";
          cam04Ctx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
          this._compositeAnomalyPlate(cam04Ctx, this._assets.betrayal, 0.94, true);
          this._channelHasFrame["CAM-04"] = true;
        } else if (this.deadFrame.active && this.deadFrame.channel === deskCh && !this._channelHasFrame[deskCh]) {
          this._renderCameraToChannelCanvas(deskCh);
        }
      }
      this._composeOutputFrame(false);
      return true;
    }

    this._setMonitorMaterialsTexture(false);
    this._preloadAssets();

    if (this.powered) {
      if (this.viewMode === "quad") {
        var targetCh = CHANNEL_ORDER[this._quadCursor % 4];
        this._quadCursor = (this._quadCursor + 1) % 4;
        this._renderCameraToChannelCanvas(targetCh);
        if (!this._quadPrimed) {
          var allPrimed = true;
          for (var qi = 0; qi < CHANNEL_ORDER.length; qi++) {
            if (!this._channelHasFrame[CHANNEL_ORDER[qi]]) {
              allPrimed = false;
              break;
            }
          }
          if (allPrimed) {
            this._quadPrimed = true;
          }
        }
      } else {
        this._renderCameraToChannelCanvas(this.activeChannel);
      }
    }

    this._composeOutputFrame(true);
    return true;
  };

  CCTVController.prototype.setSignalInterference = function (level01) {
    this.setInterference(level01);
  };

  CCTVController.prototype.setCam02Anomaly = function (active, intensity) {
    this.setColdroomAnomaly(active, intensity);
  };

  CCTVController.prototype.setCam02SheetBlocked = function (blocked) {
    this.setColdroomShroudCovered(blocked);
  };

  CCTVController.prototype.triggerCam04Betrayal = function (active, mode) {
    var switchCh = Boolean(active) && mode !== "silent";
    this.setBetrayalActive(Boolean(active), { switchChannel: switchCh });
  };

  CCTVController.prototype.triggerDeadFrameFreeze = function (channelId, durationSec) {
    this.triggerDeadFrame(channelId, durationSec);
  };

  CCTVController.prototype.getFeedInfo = function (channelId) {
    if (this._feeds.length === 0) {
      this._resolveFeeds();
    }
    var id = channelId || this.activeChannel;
    return this._feedMap[id] || this._feeds[0];
  };

  CCTVController.prototype.getAllFeeds = function () {
    if (this._feeds.length === 0) {
      this._resolveFeeds();
    }
    return this._feeds.slice();
  };

  CCTVController.prototype.getDebugStats = function () {
    return {
      initialized: this.initialized,
      activeChannel: this.activeChannel,
      viewMode: this.viewMode,
      powered: this.powered,
      targetFps: TARGET_FPS,
      renderTargetSize: RT_WIDTH + "x" + RT_HEIGHT,
      outputSize: OUT_WIDTH + "x" + OUT_HEIGHT,
      renderCount: this.renderCount,
      readbackCount: this.readbackCount,
      deskDirectGpu: this._monitorBoundToRT,
      skippedFrameCount: this.skippedFrameCount,
      coldroomAnomaly: this.coldroomAnomaly,
      coldroomShroudCovered: this.coldroomShroudCovered,
      betrayalActive: this.betrayalActive,
      crimsonAlert: this.crimsonAlert,
      nightmareMode: this.nightmareMode,
      deadFrameActive: this.deadFrame.active,
      deadFrameChannel: this.deadFrame.channel
    };
  };

  CCTVController.prototype.resetState = function () {
    this.activeChannel = "CAM-01";
    this.viewMode = "single";
    this.powered = true;
    this.interference = 0.14;
    this._burstInterference = 0;
    this._frameAccum = FRAME_INTERVAL;
    this._quadCursor = 0;
    this._quadPrimed = false;
    this.coldroomAnomaly = false;
    this.coldroomAnomalyIntensity = 0.92;
    this.coldroomShroudCovered = false;
    this.coldTempAlarm = false;
    this.coldTempLabel = "+8.6°C";
    this.betrayalActive = false;
    this._betrayalFlashTimer = 0;
    this.crimsonAlert = 0;
    this.nightmareMode = false;
    this._monitorCrimsonTint = false;
    this.deadFrame.active = false;
    this.deadFrame.channel = null;
    this.deadFrame.remaining = 0;
    this.deadFrame.frozenTimestamp = "";
    this.deadFrame.captured = false;
    this._cachedTsSec = -1;
    this._deskStaticRenderedKey = "";
    this._deskTexDirty = true;
    this._pal32BlendKey = -1;
    for (var i = 0; i < CHANNEL_ORDER.length; i++) {
      var chId = CHANNEL_ORDER[i];
      var chCtx = this._channelCtxs[chId];
      this._channelHasFrame[chId] = false;
      if (chCtx) {
        chCtx.fillStyle = "#060b08";
        chCtx.fillRect(0, 0, RT_WIDTH, RT_HEIGHT);
      }
    }
    this._setMonitorMaterialsTexture(false);
  };

  CCTVController.prototype.dispose = function () {
    if (this._renderTarget) {
      this._renderTarget.dispose();
      this._renderTarget = null;
    }
    if (this.screenTexture) {
      this.screenTexture.dispose();
      this.screenTexture = null;
    }
    this._monitorMaterials.length = 0;
    this._cameras = {};
    this._world = null;
    this._playerAvatar = null;
    this._modalCanvas = null;
    this._modalCtx = null;
    this._shroudVignette = null;
    this._lensVignetteCanvas = null;
    this._quadBezelMaskCanvas = null;
    this._noiseFrames = [];
    this._staticFrames = [];
    this._deskStaticRenderedKey = "";
    this._deskTexDirty = true;
    this._assets = {
      coldroom: null,
      betrayal: null,
      shroud: null,
      faceFlash: null
    };
    this._assetsPreloaded = false;
    this._preloadScheduled = false;
    this.initialized = false;
  };

  var defaultController = new CCTVController();
  defaultController.CCTVController = CCTVController;
  defaultController.create = function (options) {
    var inst = new CCTVController();
    if (options) {
      inst.init(options);
    }
    return inst;
  };
  defaultController.getInstance = function () {
    return defaultController;
  };

  root.CCTV = defaultController;
})(typeof window !== "undefined" ? window : globalThis);
