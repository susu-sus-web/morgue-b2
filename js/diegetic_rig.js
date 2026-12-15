(function (global) {
  "use strict";

  var NS = global.MorgueB2 = global.MorgueB2 || {};

  function createSharedUvUniforms() {
    var hasThree = typeof global.THREE !== "undefined";
    return {
      uUvLightPos: { value: hasThree ? new global.THREE.Vector3(0, 1.6, 0) : { x: 0, y: 1.6, z: 0 } },
      uUvLightDir: { value: hasThree ? new global.THREE.Vector3(0, 0, -1) : { x: 0, y: 0, z: -1 } },
      uUvActive: { value: 0.0 },
      uUvRange: { value: 6.5 },
      uUvConeCos: { value: Math.cos(0.42) }
    };
  }

  if (!NS.UV_UNIFORMS) {
    NS.UV_UNIFORMS = createSharedUvUniforms();
  }

  var VOLUMETRIC_VERT = [
    "varying vec3 vNormalView;",
    "varying vec3 vViewPos;",
    "varying vec2 vUv;",
    "varying vec2 vNdc;",
    "void main() {",
    "  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);",
    "  vViewPos = -mvPos.xyz;",
    "  vNormalView = normalize(normalMatrix * normal);",
    "  vUv = uv;",
    "  vec4 clipPos = projectionMatrix * mvPos;",
    "  vNdc = clipPos.xy / max(0.0001, clipPos.w);",
    "  gl_Position = clipPos;",
    "}"
  ].join("\n");

  var VOLUMETRIC_FRAG = [
    "uniform vec3 uBeamColor;",
    "uniform float uIntensity;",
    "uniform float uTime;",
    "uniform float uFlashBoost;",
    "varying vec3 vNormalView;",
    "varying vec3 vViewPos;",
    "varying vec2 vUv;",
    "varying vec2 vNdc;",
    "void main() {",
    "  vec3 viewDir = normalize(vViewPos);",
    "  vec3 norm = normalize(vNormalView);",
    "  float ndv = abs(dot(norm, viewDir));",
    "  float rim = smoothstep(0.06, 0.92, ndv);",
    "  rim = rim * rim * pow(max(0.001, ndv), 0.65);",
    "  float t = clamp(1.0 - vUv.y, 0.0, 1.0);",
    "  float nearFade = smoothstep(0.02, 0.22, t);",
    "  float farFade = pow(max(0.0, 1.0 - t), 1.85);",
    "  float axial = nearFade * farFade;",
    "  float dustA = sin(t * 22.0 - uTime * 1.15 + sin(vUv.x * 18.85 + uTime * 0.55));",
    "  float dustB = cos(t * 37.0 + uTime * 0.72 - vUv.x * 12.56);",
    "  float dustC = sin((vUv.x * 6.28318) * 3.0 + t * 14.0 - uTime * 0.42);",
    "  float dust = 0.85 + 0.08 * dustA + 0.045 * dustB + 0.025 * dustC;",
    "  float centerDist = length(vNdc);",
    "  float crosshairClear = smoothstep(0.025, 0.20, centerDist);",
    "  float baseAlpha = rim * axial * dust * uIntensity * mix(0.24, 1.0, crosshairClear);",
    "  float surgeAlpha = uFlashBoost * rim * axial * 0.26 * mix(0.35, 1.0, crosshairClear);",
    "  float alpha = clamp(baseAlpha + surgeAlpha, 0.0, 0.58);",
    "  if (alpha < 0.002) discard;",
    "  gl_FragColor = vec4(uBeamColor, alpha);",
    "}"
  ].join("\n");

  var BROWNOUT_KEYS = [
    { t: 0.00, v: 1.00 },
    { t: 0.24, v: 0.26 },
    { t: 0.52, v: 0.58 },
    { t: 0.74, v: 0.22 },
    { t: 0.92, v: 0.92 },
    { t: 1.00, v: 1.00 }
  ];

  var EMPTY_OBJ = {};
  var TINT_STYLES = [
    "",
    "rgba(12,26,38,1)",
    "rgba(255,228,186,1)",
    "rgba(132,68,255,1)",
    "rgba(196,154,255,1)",
    "rgba(255,186,168,1)"
  ];
  var PERCENT_LABELS = [];
  for (var pi = 0; pi <= 100; pi++) {
    PERCENT_LABELS.push(pi + "%");
  }

  var RIGHT_HAND_LENS_U = 242 / 1024;
  var RIGHT_HAND_LENS_V = 234 / 768;
  var RIGHT_HAND_LED_U = 364 / 1024;
  var RIGHT_HAND_LED_V = 245 / 768;
  var RIGHT_HAND_WRIST_U = 468 / 1024;
  var RIGHT_HAND_WRIST_V = 480 / 768;

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep01(t) {
    var u = clamp(t, 0, 1);
    return u * u * (3.0 - 2.0 * u);
  }

  function sampleBrownoutCurve(normT) {
    var t = clamp(normT, 0, 1);
    for (var i = 0; i < BROWNOUT_KEYS.length - 1; i++) {
      var a = BROWNOUT_KEYS[i];
      var b = BROWNOUT_KEYS[i + 1];
      if (t >= a.t && t <= b.t) {
        var span = Math.max(0.0001, b.t - a.t);
        return lerp(a.v, b.v, smoothstep01((t - a.t) / span));
      }
    }
    return 1.0;
  }

  function loadSprite(src, onReady) {
    if (typeof global.Image === "undefined") return null;
    var img = new global.Image();
    img.decoding = "async";
    img._loaded = false;
    img.onload = function () {
      img._loaded = true;
      if (onReady) onReady(img);
    };
    img.onerror = function () {
      img._loaded = false;
    };
    img.src = src;
    return img;
  }

  function DiegeticRig(opts) {
    opts = opts || {};
    this.THREE = opts.THREE || global.THREE;
    this.scene = opts.scene || null;
    this.camera = opts.camera || null;
    this.assetBase = typeof opts.assetBase === "string" ? opts.assetBase : "assets/";
    this.callbacks = {
      onModeChange: typeof opts.onModeChange === "function" ? opts.onModeChange : null,
      onUvFlash: typeof opts.onUvFlash === "function" ? opts.onUvFlash : null,
      onUvFlashDenied: typeof opts.onUvFlashDenied === "function" ? opts.onUvFlashDenied : null,
      onToggleClick: typeof opts.onToggleClick === "function" ? opts.onToggleClick : null
    };

    this.mode = opts.initialMode || "HALOGEN";
    this.prevModeBeforeFlash = "UV";
    this.uvUnlocked = Boolean(opts.uvUnlocked);
    this.hasSpareCapacitor = Boolean(opts.hasSpareCapacitor);
    this.uvCharge = typeof opts.uvCharge === "number" ? clamp(opts.uvCharge, 0, 100) : 0;
    this.uvTrickleRate = 4.5;
    this.uvTrickleFloor = 50.0;
    this.uvDockChargeRate = 100.0 / 6.0;
    this.uvFlashCost = 50.0;
    this.uvFlashDuration = 0.25;
    this.uvHoldThreshold = 0.28;

    this.flashTimer = 0;
    this.flashAfterglow = 0;
    this.flashDeniedTimer = 0;
    this.uvFlashActive = false;
    this.uvFlashTimer = 0;
    this.brownoutTimer = 0;
    this.brownoutDuration = 0.38;
    this.brownoutMult = 1.0;

    this.uvHoldActive = false;
    this.uvHoldElapsed = 0;
    this.uvHoldFiredFlash = false;

    this.time = 0;
    this.bobPhase = 0;
    this.idleBreathPhase = 0;
    this.moveBlend = 0;
    this.sprintBlend = 0;
    this.swayX = 0;
    this.swayY = 0;
    this.swayVelX = 0;
    this.swayVelY = 0;
    this.swayRoll = 0;
    this.targetSwayX = 0;
    this.targetSwayY = 0;
    this.clickRecoil = 0;
    this.switchDip = 0;
    this.switchTilt = 0;
    this.flinchTimer = 0;
    this.flinchAmp = 0;
    this.leftHandRaise = 0;
    this.uvBlend = this.mode === "UV" ? 1.0 : 0.0;
    this.halogenBlend = this.mode === "HALOGEN" ? 1.0 : 0.0;
    this.activeTool = "none";
    this.toolRaise = 0;
    this._smoothBeamIntensity = this.mode === "HALOGEN" ? 0.13 : 0.0;
    this._smoothBeamScaleX = 1.04;
    this._smoothBeamScaleZ = 1.0;
    this._smoothUvActive = 0.0;
    this._smoothFlashBoost = 0.0;

    this.pulseBPM = 68;
    this.heartbeatPhase = 0;
    this.isHoldingBreath = false;
    this.wasHoldingBreath = false;
    this.breathHoldRatio = 0;
    this.inColdRoom = false;
    this.roomTemperature = 14.0;
    this.currentRoom = "guard_booth";
    this.frostLevel = 0;
    this.targetFrostLevel = 0;
    this.parryUrgency = 0;
    this.dreadLevel = 0;
    this.powerOutage = false;
    this.dockChargingActive = false;
    this.crimsonIntensity = 0;
    this.crimsonHeartbeatPulse = 0;
    this.crimsonNightmare = false;
    this.bloodSplatterTimer = 0;
    this.bloodSplatterDuration = 3.0;
    this.bloodSplatterIntensity = 0;
    this.bloodSplatterElapsed = 0;
    this.bloodSplatterSeed = 0;
    this.glitchTearTimer = 0;
    this.glitchTearDuration = 0.30;
    this.glitchTearSeed = 1;
    this.interactSwayX = 0;
    this.interactSwayY = 0;
    this.pushSwayPhase = 0;
    this.pushingGurney = false;

    this.breathCycleTimer = 0;
    this.vaporPool = [];
    for (var i = 0; i < 20; i++) {
      this.vaporPool.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        radius: 30,
        grow: 45,
        age: 0,
        life: 1.8,
        alpha: 0.22
      });
    }

    this.uvUniforms = NS.UV_UNIFORMS;
    if (this.THREE && !(this.uvUniforms.uUvLightPos.value instanceof this.THREE.Vector3)) {
      this.uvUniforms.uUvLightPos.value = new this.THREE.Vector3(0, 1.6, 0);
      this.uvUniforms.uUvLightDir.value = new this.THREE.Vector3(0, 0, -1);
    }

    this.spotLight = null;
    this.spotTarget = null;
    this.beamGroup = null;
    this.beamMesh = null;
    this.beamMaterial = null;
    this._savedPrecompileVis = true;

    this._tmpOrigin = this.THREE ? new this.THREE.Vector3() : { x: 0, y: 0, z: 0 };
    this._tmpDir = this.THREE ? new this.THREE.Vector3(0, 0, -1) : { x: 0, y: 0, z: -1 };
    this._tmpRight = this.THREE ? new this.THREE.Vector3(1, 0, 0) : { x: 1, y: 0, z: 0 };
    this._tmpUp = this.THREE ? new this.THREE.Vector3(0, 1, 0) : { x: 0, y: 1, z: 0 };
    this._tmpTargetPos = this.THREE ? new this.THREE.Vector3() : { x: 0, y: 0, z: 0 };
    this._smoothLightPos = this.THREE ? new this.THREE.Vector3(0, 1.5, 0) : { x: 0, y: 1.5, z: 0 };
    this._smoothTargetPos = this.THREE ? new this.THREE.Vector3(0, 1.5, -10) : { x: 0, y: 1.5, z: -10 };
    this._tmpDelta = this.THREE ? new this.THREE.Vector3() : { x: 0, y: 0, z: 0 };
    this._tmpLookMatrix = this.THREE ? new this.THREE.Matrix4() : null;
    this._halogenColor = this.THREE ? new this.THREE.Color(0xfff0d4) : null;
    this._crimsonTintColor = this.THREE ? new this.THREE.Color(0xffb4a6) : null;
    this._uvColor = this.THREE ? new this.THREE.Color(0x6d28ff) : null;
    this._uvFlashColor = this.THREE ? new this.THREE.Color(0x9b5cff) : null;
    this._targetSpotColor = this.THREE ? new this.THREE.Color(0xfff0d4) : null;
    this._targetBeamColor = this.THREE ? new this.THREE.Color(1.0, 0.93, 0.78) : null;
    this._hasSyncedOnce = false;

    this.shadowMapSize = opts.shadowMapSize || 1024;
    this.overlayContainer = null;
    this.overlayCanvas = null;
    this.overlayCtx = null;
    this._overlayDirty = false;
    this._rightHandCache = null;
    this._leftHandCache = null;
    this._vaporWispSprite = null;
    this._frostCornerSprite = null;
    this._crimsonVeinSprite = null;
    this._bloodSplatterSprite = null;
    this._bloodDripSprite = null;
    this._halogenLensSprite = null;
    this._uvLensSprite = null;
    this._uvLedSprite = null;
    this._wristRimHalogenSprite = null;
    this._wristRimUvSprite = null;
    this._flashFlareSprite = null;
    this._grainTileCanvas = null;
    this._vignetteCanvas = null;
    this._vignetteCtx = null;
    this._vigQDark = -1;
    this._vigQInner = -1;
    this._vigQRed = -1;
    this._meterLastScaleQ = -1;
    this._meterFontMain = "10px Consolas, monospace";
    this._meterFontSub = "9px Consolas, monospace";
    this.viewportWidth = 1280;
    this.viewportHeight = 800;
    this._boundResize = this._handleResize.bind(this);

    this.povSprites = {
      flashlight: null,
      uvLamp: null,
      breathLeft: null
    };
    this.povHandsEnabled = opts.disableOverlay !== true;

    if (this.scene && this.THREE) {
      this._initThreeRig();
    }
    if (typeof global.document !== "undefined" && opts.disableOverlay !== true) {
      this._initOverlay(opts.container || null);
      this._initPovSprites();
    }

    DiegeticRig.instance = this;
  }

  DiegeticRig.create = function (opts) {
    return new DiegeticRig(opts);
  };

  DiegeticRig.instance = null;

  DiegeticRig.triggerBloodSplatter = function (intensity, durationSec) {
    if (DiegeticRig.instance) {
      return DiegeticRig.instance.triggerBloodSplatter(intensity, durationSec);
    }
    return null;
  };

  DiegeticRig.triggerGlitchTear = function (durationSec) {
    if (DiegeticRig.instance) {
      return DiegeticRig.instance.triggerGlitchTear(durationSec);
    }
    return null;
  };

  DiegeticRig.prototype._initPovSprites = function () {
    var base = this.assetBase;
    this.povSprites.flashlight = loadSprite(base + "fp_hand_flashlight.png");
    this.povSprites.uvLamp = loadSprite(base + "fp_hand_uv_lamp.png");
    this.povSprites.breathLeft = loadSprite(base + "fp_hand_breath_left.png");
  };

  DiegeticRig.prototype._initThreeRig = function () {
    var THREE = this.THREE;
    if (!this._halogenColor) this._halogenColor = new THREE.Color(0xfff0d4);
    if (!this._crimsonTintColor) this._crimsonTintColor = new THREE.Color(0xffb4a6);
    if (!this._uvColor) this._uvColor = new THREE.Color(0x6d28ff);
    if (!this._uvFlashColor) this._uvFlashColor = new THREE.Color(0x9b5cff);
    if (!this._targetSpotColor) this._targetSpotColor = new THREE.Color(0xfff0d4);
    if (!this._targetBeamColor) this._targetBeamColor = new THREE.Color(1.0, 0.93, 0.78);
    this.spotLight = new THREE.SpotLight(0xfff0d4, 2.6, 16.5, 0.48, 0.55, 1.15);
    this.spotLight.name = "MorguePlayerSpotLight";
    this.spotLight.castShadow = true;
    this.spotLight.shadow.bias = -0.00045;
    this.spotLight.shadow.normalBias = 0.032;
    this.spotLight.shadow.mapSize.width = this.shadowMapSize;
    this.spotLight.shadow.mapSize.height = this.shadowMapSize;
    this.spotLight.shadow.camera.near = 0.18;
    this.spotLight.shadow.camera.far = 18.0;
    this.spotLight.shadow.camera.fov = 58;

    this.spotTarget = new THREE.Object3D();
    this.spotTarget.name = "MorguePlayerSpotTarget";
    this.spotLight.target = this.spotTarget;

    this.scene.add(this.spotLight);
    this.scene.add(this.spotTarget);

    var coneHeight = 5.2;
    var geom = new THREE.CylinderGeometry(0.032, 1.38, coneHeight, 24, 1, true);
    geom.rotateX(Math.PI * 0.5);
    geom.translate(0, 0, -coneHeight * 0.5 - 0.18);

    this.beamMaterial = new THREE.ShaderMaterial({
      vertexShader: VOLUMETRIC_VERT,
      fragmentShader: VOLUMETRIC_FRAG,
      uniforms: {
        uBeamColor: { value: new THREE.Color(1.0, 0.93, 0.78) },
        uIntensity: { value: 0.13 },
        uTime: { value: 0.0 },
        uFlashBoost: { value: 0.0 }
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide
    });

    this.beamMesh = new THREE.Mesh(geom, this.beamMaterial);
    this.beamMesh.name = "MorgueVolumetricBeamCone";
    this.beamMesh.position.set(0.14, -0.11, -0.04);
    this.beamMesh.renderOrder = 5;
    this.beamMesh.castShadow = false;
    this.beamMesh.receiveShadow = false;

    this.beamGroup = new THREE.Group();
    this.beamGroup.name = "MorgueRigBeamGroup";
    this.beamGroup.add(this.beamMesh);
    this.scene.add(this.beamGroup);

    this._applyOpticalProfile(0.016);
  };

  DiegeticRig.prototype._initOverlay = function (customContainer) {
    var doc = global.document;
    var host = customContainer || doc.getElementById("diegetic-fx-layer");
    if (!host) {
      host = doc.createElement("div");
      host.id = "diegetic-fx-layer";
      host.style.position = "fixed";
      host.style.inset = "0";
      host.style.pointerEvents = "none";
      host.style.zIndex = "10";
      host.style.overflow = "hidden";
      doc.body.appendChild(host);
    } else {
      host.style.pointerEvents = "none";
      if (!host.style.zIndex) {
        host.style.zIndex = "10";
      }
    }
    this.overlayContainer = host;

    var existingCanvas = host.querySelector("#diegetic-rig-canvas");
    if (existingCanvas) {
      this.overlayCanvas = existingCanvas;
    } else {
      var canvas = doc.createElement("canvas");
      canvas.id = "diegetic-rig-canvas";
      canvas.style.position = "absolute";
      canvas.style.left = "0";
      canvas.style.top = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.pointerEvents = "none";
      host.appendChild(canvas);
      this.overlayCanvas = canvas;
    }

    this.overlayCtx = this.overlayCanvas.getContext("2d");

    var rCan = doc.createElement("canvas");
    rCan.width = 512;
    rCan.height = 384;
    this._rightHandCache = { canvas: rCan, ctx: rCan.getContext("2d"), img: null, w: 0, h: 0, qShade: -1, tintId: -1, qTint: -1 };

    var lCan = doc.createElement("canvas");
    lCan.width = 448;
    lCan.height = 448;
    this._leftHandCache = { canvas: lCan, ctx: lCan.getContext("2d"), img: null, w: 0, h: 0, qShade: -1, tintId: -1, qTint: -1 };

    var vaporCan = doc.createElement("canvas");
    vaporCan.width = 64;
    vaporCan.height = 64;
    var vctx = vaporCan.getContext("2d");
    if (vctx) {
      var vg = vctx.createRadialGradient(32, 32, 2.5, 32, 32, 32);
      vg.addColorStop(0, "rgba(210,232,244,1)");
      vg.addColorStop(0.55, "rgba(176,204,222,0.45)");
      vg.addColorStop(1, "rgba(160,192,212,0)");
      vctx.fillStyle = vg;
      vctx.fillRect(0, 0, 64, 64);
    }
    this._vaporWispSprite = vaporCan;

    var frostCan = doc.createElement("canvas");
    frostCan.width = 256;
    frostCan.height = 256;
    var fctx = frostCan.getContext("2d");
    if (fctx) {
      var fg = fctx.createRadialGradient(0, 0, 4, 0, 0, 256);
      fg.addColorStop(0, "rgba(182,216,232,1)");
      fg.addColorStop(0.5, "rgba(135,176,198,0.35)");
      fg.addColorStop(1, "rgba(135,176,198,0)");
      fctx.fillStyle = fg;
      fctx.fillRect(0, 0, 256, 256);
    }
    this._frostCornerSprite = frostCan;

    var vigCan = doc.createElement("canvas");
    vigCan.width = 256;
    vigCan.height = 144;
    this._vignetteCanvas = vigCan;
    this._vignetteCtx = vigCan.getContext("2d");
    this._vigQDark = -1;
    this._vigQInner = -1;
    this._vigQRed = -1;

    var makeRadialSprite = function (size, innerRatio, stops) {
      var c = doc.createElement("canvas");
      c.width = size;
      c.height = size;
      var sctx = c.getContext("2d");
      if (sctx) {
        var half = size * 0.5;
        var g = sctx.createRadialGradient(half, half, half * innerRatio, half, half, half);
        for (var si = 0; si < stops.length; si++) {
          g.addColorStop(stops[si][0], stops[si][1]);
        }
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, size, size);
      }
      return c;
    };

    this._halogenLensSprite = makeRadialSprite(128, 0.04, [
      [0.0, "rgba(255,244,218,0.88)"],
      [0.34, "rgba(255,228,178,0.34)"],
      [0.72, "rgba(255,212,152,0.09)"],
      [1.0, "rgba(255,204,142,0)"]
    ]);

    this._uvLensSprite = makeRadialSprite(192, 0.04, [
      [0.0, "rgba(232,208,255,0.92)"],
      [0.28, "rgba(154,84,255,0.52)"],
      [0.64, "rgba(116,44,242,0.18)"],
      [1.0, "rgba(92,26,220,0)"]
    ]);

    this._uvLedSprite = makeRadialSprite(64, 0.05, [
      [0.0, "rgba(222,184,255,0.92)"],
      [0.48, "rgba(139,70,255,0.38)"],
      [1.0, "rgba(120,44,235,0)"]
    ]);

    this._wristRimHalogenSprite = makeRadialSprite(192, 0.06, [
      [0.0, "rgba(255,232,188,0.36)"],
      [0.46, "rgba(255,212,158,0.14)"],
      [1.0, "rgba(255,196,136,0)"]
    ]);

    this._wristRimUvSprite = makeRadialSprite(192, 0.06, [
      [0.0, "rgba(176,120,255,0.48)"],
      [0.48, "rgba(126,56,245,0.18)"],
      [1.0, "rgba(96,30,210,0)"]
    ]);

    this._flashFlareSprite = makeRadialSprite(256, 0.04, [
      [0.0, "rgba(226,204,255,0.86)"],
      [0.32, "rgba(132,64,255,0.58)"],
      [0.68, "rgba(86,32,196,0.22)"],
      [1.0, "rgba(58,18,142,0)"]
    ]);

    var veinCan = doc.createElement("canvas");
    veinCan.width = 512;
    veinCan.height = 288;
    var vc = veinCan.getContext("2d");
    if (vc) {
      var vRad = Math.hypot(256, 144);
      var edgeG = vc.createRadialGradient(256, 144, vRad * 0.48, 256, 144, vRad);
      edgeG.addColorStop(0.0, "rgba(0,0,0,0)");
      edgeG.addColorStop(0.58, "rgba(76,4,9,0.16)");
      edgeG.addColorStop(0.84, "rgba(116,8,15,0.52)");
      edgeG.addColorStop(1.0, "rgba(42,2,5,0.84)");
      vc.fillStyle = edgeG;
      vc.fillRect(0, 0, 512, 288);

      if (typeof vc.quadraticCurveTo === "function") {
        var seed = 88421;
        var nextR = function () {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          return seed / 4294967296;
        };
        var drawBranch = function (x0, y0, ang, len, width, depth) {
          if (depth <= 0 || len < 8) return;
          var x1 = x0 + Math.cos(ang) * len;
          var y1 = y0 + Math.sin(ang) * len;
          var mx = (x0 + x1) * 0.5 + (nextR() - 0.5) * len * 0.34;
          var my = (y0 + y1) * 0.5 + (nextR() - 0.5) * len * 0.34;
          vc.strokeStyle = depth >= 3
            ? "rgba(124,10,18,0.58)"
            : (depth === 2 ? "rgba(162,18,26,0.42)" : "rgba(190,26,34,0.26)");
          vc.lineWidth = width;
          vc.lineCap = "round";
          vc.beginPath();
          vc.moveTo(x0, y0);
          vc.quadraticCurveTo(mx, my, x1, y1);
          vc.stroke();
          var splitA = ang + (0.22 + nextR() * 0.34);
          var splitB = ang - (0.22 + nextR() * 0.34);
          drawBranch(x1, y1, splitA, len * (0.62 + nextR() * 0.16), width * 0.62, depth - 1);
          drawBranch(x1, y1, splitB, len * (0.58 + nextR() * 0.16), width * 0.58, depth - 1);
        };
        var roots = [
          [0, 0, 0.58, 52],
          [0, 56, 0.24, 42],
          [82, 0, 1.18, 44],
          [512, 0, 2.56, 52],
          [512, 56, 2.90, 42],
          [430, 0, 1.96, 44],
          [0, 288, -0.58, 54],
          [0, 224, -0.22, 42],
          [88, 288, -1.16, 44],
          [512, 288, -2.56, 54],
          [512, 224, -2.92, 42],
          [424, 288, -1.98, 44],
          [256, 0, 1.57, 36],
          [256, 288, -1.57, 36]
        ];
        for (var rIdx = 0; rIdx < roots.length; rIdx++) {
          var rt = roots[rIdx];
          drawBranch(rt[0], rt[1], rt[2], rt[3], 2.4, 3);
        }
      }
    }
    this._crimsonVeinSprite = veinCan;

    var grainCan = doc.createElement("canvas");
    grainCan.width = 128;
    grainCan.height = 128;
    var gctx = grainCan.getContext("2d");
    if (gctx) {
      var gs = 31337;
      for (var gi = 0; gi < 420; gi++) {
        gs = (gs * 1664525 + 1013904223) >>> 0;
        var gx = (gs & 127);
        gs = (gs * 1664525 + 1013904223) >>> 0;
        var gy = (gs & 127);
        var bright = (gi % 3 === 0);
        gctx.fillStyle = bright ? "rgba(210,164,168,0.45)" : "rgba(26,4,8,0.55)";
        gctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }
    this._grainTileCanvas = grainCan;

    var splatCan = doc.createElement("canvas");
    splatCan.width = 512;
    splatCan.height = 288;
    var sctx = splatCan.getContext("2d");
    if (sctx) {
      var sSeed = 77139;
      var sRand = function () {
        sSeed = (Math.imul(sSeed, 1664525) + 1013904223) >>> 0;
        return sSeed / 4294967296;
      };
      var smearZones = [
        [24, 34, 108, 72, 0.32],
        [488, 42, 118, 80, -0.35],
        [42, 248, 126, 78, -0.26],
        [472, 242, 122, 82, 0.28],
        [256, 12, 152, 42, 0.04],
        [18, 146, 62, 92, 0.12],
        [496, 154, 66, 88, -0.14]
      ];
      for (var sm = 0; sm < smearZones.length; sm++) {
        var sz = smearZones[sm];
        sctx.save();
        sctx.translate(sz[0], sz[1]);
        sctx.rotate(sz[4]);
        sctx.scale(1.0, sz[3] / Math.max(1, sz[2]));
        var smG = sctx.createRadialGradient(0, 0, 4, 0, 0, sz[2]);
        smG.addColorStop(0.0, "rgba(104,5,12,0.72)");
        smG.addColorStop(0.48, "rgba(68,4,8,0.44)");
        smG.addColorStop(0.82, "rgba(34,2,4,0.16)");
        smG.addColorStop(1.0, "rgba(18,1,3,0)");
        sctx.fillStyle = smG;
        sctx.beginPath();
        sctx.arc(0, 0, sz[2], 0, Math.PI * 2);
        sctx.fill();
        sctx.restore();
      }

      var bursts = [
        [44, 42, 0.85],
        [468, 38, 0.92],
        [38, 226, 0.78],
        [474, 232, 0.86],
        [108, 20, 0.62],
        [406, 268, 0.68]
      ];
      for (var bi = 0; bi < bursts.length; bi++) {
        var bx = bursts[bi][0];
        var by = bursts[bi][1];
        var bSc = bursts[bi][2];
        var coreR = (4.5 + sRand() * 3.8) * bSc;
        var coreG = sctx.createRadialGradient(bx, by, 1.0, bx, by, coreR * 1.6);
        coreG.addColorStop(0.0, "rgba(116,7,13,0.92)");
        coreG.addColorStop(0.58, "rgba(74,4,9,0.78)");
        coreG.addColorStop(1.0, "rgba(32,2,4,0)");
        sctx.fillStyle = coreG;
        sctx.beginPath();
        sctx.ellipse(bx, by, coreR * 1.4, coreR * 0.72, sRand() * Math.PI, 0, Math.PI * 2);
        sctx.fill();

        for (var spk = 0; spk < 10; spk++) {
          var sAng = sRand() * Math.PI * 2;
          var sLen = coreR * (1.8 + sRand() * 4.2);
          var sW = (0.8 + sRand() * 1.8) * bSc;
          sctx.strokeStyle = spk % 2 === 0 ? "rgba(128,8,15,0.88)" : "rgba(68,4,8,0.84)";
          sctx.lineWidth = sW;
          sctx.lineCap = "round";
          sctx.beginPath();
          sctx.moveTo(bx + Math.cos(sAng) * coreR * 0.5, by + Math.sin(sAng) * coreR * 0.5);
          sctx.lineTo(bx + Math.cos(sAng) * sLen, by + Math.sin(sAng) * sLen);
          sctx.stroke();
        }

        for (var sat = 0; sat < 18; sat++) {
          var ang = sRand() * Math.PI * 2;
          var dist = coreR * (1.1 + sRand() * 5.2);
          var dx = bx + Math.cos(ang) * dist;
          var dy = by + Math.sin(ang) * dist;
          var dr = (0.9 + sRand() * 2.4) * bSc;
          sctx.fillStyle = sat % 3 === 0 ? "rgba(136,10,17,0.86)" : "rgba(64,4,8,0.84)";
          sctx.beginPath();
          sctx.ellipse(dx, dy, dr * 1.9, dr * 0.65, ang, 0, Math.PI * 2);
          sctx.fill();
        }
      }

      for (var drp = 0; drp < 64; drp++) {
        var px = sRand() * 512;
        var py = sRand() * 288;
        var cxDist = Math.hypot((px - 256) / 256, (py - 144) / 144);
        if (cxDist < 0.62) {
          px = px < 256 ? px * 0.36 : 512 - (512 - px) * 0.36;
        }
        var rx = 0.8 + sRand() * 2.3;
        var ry = rx * (1.2 + sRand() * 1.4);
        sctx.fillStyle = drp % 4 === 0 ? "rgba(138,10,16,0.86)" : "rgba(72,4,9,0.82)";
        sctx.beginPath();
        sctx.ellipse(px, py, rx, ry, (sRand() - 0.5) * 1.1, 0, Math.PI * 2);
        sctx.fill();
      }
    }
    this._bloodSplatterSprite = splatCan;

    var dripCan = doc.createElement("canvas");
    dripCan.width = 512;
    dripCan.height = 288;
    var dctx = dripCan.getContext("2d");
    if (dctx) {
      var dSeed = 51923;
      var dRand = function () {
        dSeed = (Math.imul(dSeed, 1664525) + 1013904223) >>> 0;
        return dSeed / 4294967296;
      };
      for (var r = 0; r < 16; r++) {
        var isLeftEdge = r % 2 === 0;
        var rxD = isLeftEdge
          ? (8 + dRand() * 124)
          : (380 + dRand() * 124);
        var ry0 = dRand() * 68;
        var rLen = 38 + dRand() * 128;
        var rW = 1.0 + dRand() * 1.9;
        var wobble = (dRand() - 0.5) * 4.0;
        var rg = dctx.createLinearGradient(rxD, ry0, rxD, ry0 + rLen);
        rg.addColorStop(0.0, "rgba(62,3,7,0.14)");
        rg.addColorStop(0.22, "rgba(104,7,13,0.78)");
        rg.addColorStop(0.84, "rgba(128,10,16,0.90)");
        rg.addColorStop(1.0, "rgba(82,5,10,0.84)");
        dctx.fillStyle = rg;
        dctx.beginPath();
        dctx.moveTo(rxD - rW * 0.5, ry0);
        dctx.quadraticCurveTo(rxD + wobble, ry0 + rLen * 0.5, rxD - rW * 0.3, ry0 + rLen);
        dctx.lineTo(rxD + rW * 0.3, ry0 + rLen);
        dctx.quadraticCurveTo(rxD + wobble + rW * 0.6, ry0 + rLen * 0.5, rxD + rW * 0.5, ry0);
        dctx.closePath();
        dctx.fill();

        dctx.fillStyle = "rgba(126,9,16,0.92)";
        dctx.beginPath();
        dctx.ellipse(rxD, ry0 + rLen, rW * 0.72, rW * 1.08, 0, 0, Math.PI * 2);
        dctx.fill();
      }
    }
    this._bloodDripSprite = dripCan;

    this._handleResize();
    global.addEventListener("resize", this._boundResize);
  };

  DiegeticRig.prototype._handleResize = function () {
    if (!this.overlayCanvas) return;
    var w = Math.max(320, global.innerWidth || 1280);
    var h = Math.max(240, global.innerHeight || 800);
    var capScale = Math.min(1.0, 1280 / w, 720 / h);
    var cw = Math.max(320, Math.round(w * capScale));
    var ch = Math.max(200, Math.round(h * capScale));
    this.viewportWidth = w;
    this.viewportHeight = h;
    this.overlayCanvas.width = cw;
    this.overlayCanvas.height = ch;
    if (this.overlayCtx) {
      this.overlayCtx.setTransform(cw / w, 0, 0, ch / h, 0, 0);
    }
    this._overlayAccum = 1;
  };

  DiegeticRig.prototype.attach = function (scene, camera) {
    this.scene = scene;
    this.camera = camera;
    if (!this.spotLight && this.scene && this.THREE) {
      this._initThreeRig();
    }
    this._hasSyncedOnce = false;
    return this;
  };

  DiegeticRig.prototype.setCallbacks = function (cbs) {
    if (!cbs) return;
    if (typeof cbs.onModeChange === "function") this.callbacks.onModeChange = cbs.onModeChange;
    if (typeof cbs.onUvFlash === "function") this.callbacks.onUvFlash = cbs.onUvFlash;
    if (typeof cbs.onUvFlashDenied === "function") this.callbacks.onUvFlashDenied = cbs.onUvFlashDenied;
    if (typeof cbs.onToggleClick === "function") this.callbacks.onToggleClick = cbs.onToggleClick;
  };

  DiegeticRig.prototype.prepareForPrecompile = function () {
    if (!this.beamMesh) return;
    this._savedPrecompileVis = this.beamMesh.visible;
    this.beamMesh.visible = true;
    this.beamMesh.frustumCulled = false;
  };

  DiegeticRig.prototype.restoreAfterPrecompile = function () {
    if (!this.beamMesh) return;
    this.beamMesh.visible = this._savedPrecompileVis;
    this.beamMesh.frustumCulled = true;
  };

  DiegeticRig.prototype.getUvUniforms = function () {
    return this.uvUniforms;
  };

  DiegeticRig.prototype.unlockUV = function (initialCharge) {
    this.uvUnlocked = true;
    if (typeof initialCharge === "number") {
      this.uvCharge = clamp(initialCharge, 0, 100);
    }
  };

  DiegeticRig.prototype.unlockSpareCapacitor = function () {
    this.hasSpareCapacitor = true;
  };

  DiegeticRig.prototype.setHasSpareCapacitor = function (flag) {
    this.hasSpareCapacitor = Boolean(flag);
  };

  DiegeticRig.prototype.setUvCharge = function (val) {
    this.uvCharge = clamp(Number(val) || 0, 0, 100);
    if (this.mode === "UV" && this.uvCharge < 1 && this.flashTimer <= 0) {
      this.mode = "OFF";
    }
  };

  DiegeticRig.prototype.chargeFromDock = function (dt) {
    if (!this.uvUnlocked) return this.uvCharge;
    this.dockChargingActive = true;
    this.uvCharge = clamp(this.uvCharge + this.uvDockChargeRate * Math.max(0, dt), 0, 100);
    return this.uvCharge;
  };

  DiegeticRig.prototype.setMode = function (nextMode) {
    if (nextMode !== "OFF" && nextMode !== "HALOGEN" && nextMode !== "UV") return this.mode;
    if (nextMode === "UV" && (!this.uvUnlocked || this.uvCharge < 1)) {
      this.flashDeniedTimer = 0.4;
      this.clickRecoil = 0.45;
      if (this.callbacks.onUvFlashDenied) {
        this.callbacks.onUvFlashDenied({
          reason: !this.uvUnlocked ? "UV_LOCKED" : "UV_DEPLETED",
          uvCharge: this.uvCharge
        });
      }
      return this.mode;
    }
    var prev = this.mode;
    this.mode = nextMode;
    this.clickRecoil = 1.0;
    if (prev !== nextMode) {
      this.switchDip = 1.0;
      this.switchTilt = nextMode === "UV" ? -1.0 : (nextMode === "HALOGEN" ? 0.85 : 0.45);
      if (this.callbacks.onToggleClick) this.callbacks.onToggleClick(nextMode);
      if (this.callbacks.onModeChange) this.callbacks.onModeChange(nextMode, this.getLightState());
    }
    return this.mode;
  };

  DiegeticRig.prototype.setActiveTool = function (toolName) {
    var next = (toolName === "thermometer" || toolName === "stethoscope") ? toolName : "none";
    if (next !== this.activeTool) {
      this.activeTool = next;
      this.switchDip = Math.max(this.switchDip, 0.72);
      this.switchTilt = next === "none" ? 0.35 : -0.65;
    }
    return this.activeTool;
  };

  DiegeticRig.prototype.toggleHalogen = function () {
    if (this.mode === "HALOGEN") {
      return this.setMode("OFF");
    }
    return this.setMode("HALOGEN");
  };

  DiegeticRig.prototype.onHalogenKeyDown = function () {
    return this.toggleHalogen();
  };

  DiegeticRig.prototype.onUvKeyDown = function () {
    if (this.uvHoldActive) return;
    this.uvHoldActive = true;
    this.uvHoldElapsed = 0;
    this.uvHoldFiredFlash = false;
  };

  DiegeticRig.prototype.cancelUvHold = function () {
    this.uvHoldActive = false;
    this.uvHoldElapsed = 0;
    this.uvHoldFiredFlash = false;
  };

  DiegeticRig.prototype.onUvKeyUp = function () {
    if (!this.uvHoldActive) return null;
    this.uvHoldActive = false;
    if (this.uvHoldFiredFlash) {
      this.uvHoldFiredFlash = false;
      return { action: "HOLD_FLASH_DONE" };
    }
    return { action: "TAP_FLASH", flash: this.triggerUvFlash() };
  };

  DiegeticRig.prototype.onRightClickFlash = function () {
    return this.triggerUvFlash();
  };

  DiegeticRig.prototype.triggerUvFlash = function (opts) {
    opts = opts || EMPTY_OBJ;
    var bypassCost = Boolean(opts.bypassCost);
    if (!this.uvUnlocked) {
      this.flashDeniedTimer = 0.38;
      if (this.callbacks.onUvFlashDenied) {
        this.callbacks.onUvFlashDenied({ reason: "UV_LOCKED", uvCharge: this.uvCharge });
      }
      return { fired: false, reason: "UV_LOCKED", chargeRemaining: this.uvCharge };
    }
    if (this.flashTimer > 0) {
      return { fired: false, reason: "FLASH_ACTIVE", chargeRemaining: this.uvCharge };
    }
    if (!bypassCost && this.uvCharge < this.uvFlashCost) {
      this.flashDeniedTimer = 0.45;
      this.clickRecoil = 0.5;
      if (this.callbacks.onUvFlashDenied) {
        this.callbacks.onUvFlashDenied({ reason: "INSUFFICIENT_CHARGE", uvCharge: this.uvCharge });
      }
      return { fired: false, reason: "INSUFFICIENT_CHARGE", chargeRemaining: this.uvCharge };
    }

    if (!bypassCost) {
      this.uvCharge = clamp(this.uvCharge - this.uvFlashCost, 0, 100);
    }
    this.prevModeBeforeFlash = this.mode;
    this.flashTimer = this.uvFlashDuration;
    this.uvFlashActive = true;
    this.uvFlashTimer = this.flashTimer;
    this.flashAfterglow = 0.55;
    this.clickRecoil = 1.85;

    this._refreshCameraVectors();

    var payload = {
      fired: true,
      reason: "OK",
      chargeRemaining: this.uvCharge,
      range: 8.5,
      coneCos: Math.cos(0.58),
      origin: {
        x: this._tmpOrigin.x,
        y: this._tmpOrigin.y,
        z: this._tmpOrigin.z
      },
      direction: {
        x: this._tmpDir.x,
        y: this._tmpDir.y,
        z: this._tmpDir.z
      }
    };

    if (this.callbacks.onUvFlash) {
      this.callbacks.onUvFlash(payload);
    }
    if (this.callbacks.onModeChange) {
      this.callbacks.onModeChange(this.mode, "UV_FLASH");
    }
    return payload;
  };

  DiegeticRig.prototype.triggerBrownout = function (durationSec) {
    this.brownoutDuration = typeof durationSec === "number" && durationSec > 0.05 ? durationSec : 0.38;
    this.brownoutTimer = this.brownoutDuration;
  };

  DiegeticRig.prototype.triggerFlinch = function (intensity) {
    var amp = clamp(typeof intensity === "number" ? intensity : 0.85, 0.2, 1.4);
    this.flinchAmp = Math.max(this.flinchAmp, amp);
    this.flinchTimer = Math.max(this.flinchTimer, 0.52);
    this.clickRecoil = Math.max(this.clickRecoil, amp * 1.15);
  };

  DiegeticRig.prototype.triggerBloodSplatter = function (intensity, durationSec) {
    var amp = typeof intensity === "number" ? intensity : 0.75;
    var dur = typeof durationSec === "number" ? durationSec : 3.0;
    if (amp <= 0.001 || dur <= 0.001) {
      this.bloodSplatterTimer = 0;
      this.bloodSplatterIntensity = 0;
      this.bloodSplatterElapsed = 0;
      return;
    }
    this.bloodSplatterIntensity = clamp(amp, 0.08, 1.0);
    this.bloodSplatterDuration = clamp(dur, 0.25, 12.0);
    this.bloodSplatterTimer = this.bloodSplatterDuration;
    this.bloodSplatterElapsed = 0;
    this.bloodSplatterSeed = (this.bloodSplatterSeed + 1) & 3;
  };

  DiegeticRig.prototype.triggerGlitchTear = function (durationSec) {
    var dur = typeof durationSec === "number" ? durationSec : 0.30;
    if (dur <= 0.001) {
      this.glitchTearTimer = 0;
      return;
    }
    this.glitchTearDuration = clamp(dur, 0.05, 2.5);
    this.glitchTearTimer = Math.max(this.glitchTearTimer, this.glitchTearDuration);
    this.glitchTearSeed = (Math.imul(this.glitchTearSeed || 1, 1664525) + 1013904223) >>> 0;
  };

  DiegeticRig.prototype.resetTransientEffects = function () {
    this.bloodSplatterTimer = 0;
    this.bloodSplatterIntensity = 0;
    this.bloodSplatterElapsed = 0;
    this.glitchTearTimer = 0;
    this.flinchTimer = 0;
    this.flinchAmp = 0;
    this.brownoutTimer = 0;
    this.brownoutMult = 1.0;
    this.flashTimer = 0;
    this.flashAfterglow = 0;
    this.flashDeniedTimer = 0;
    this.uvFlashActive = false;
    this.uvFlashTimer = 0;
    this.uvHoldActive = false;
    this.uvHoldElapsed = 0;
    this.uvHoldFiredFlash = false;
    this.clickRecoil = 0;
    this.switchDip = 0;
    this.switchTilt = 0;
    this.swayX = 0;
    this.swayY = 0;
    this.swayVelX = 0;
    this.swayVelY = 0;
    this.swayRoll = 0;
    this.targetSwayX = 0;
    this.targetSwayY = 0;
    this.moveBlend = 0;
    this.sprintBlend = 0;
    this.leftHandRaise = 0;
    this.activeTool = "none";
    this.toolRaise = 0;
    this.uvBlend = (this.mode === "UV" && this.uvUnlocked && this.uvCharge >= 1) ? 1.0 : 0.0;
    this.halogenBlend = this.mode === "HALOGEN" ? 1.0 : 0.0;
    this.interactSwayX = 0;
    this.interactSwayY = 0;
    this.pushSwayPhase = 0;
    this.pushingGurney = false;
    this.breathCycleTimer = 0;
    this.parryUrgency = 0;
    this.crimsonHeartbeatPulse = 0;
    this.dockChargingActive = false;
    this._smoothFlashBoost = 0;
    this._hasSyncedOnce = false;
    for (var i = 0; i < this.vaporPool.length; i++) {
      this.vaporPool[i].active = false;
    }
    if (this.spotLight && this.beamMaterial && this.beamMesh) {
      this._applyOpticalProfile(1.0);
    }
  };

  DiegeticRig.prototype.setPulseBPM = function (bpm) {
    this.pulseBPM = clamp(Number(bpm) || 68, 60, 170);
  };

  DiegeticRig.prototype.setFrostLevel = function (level) {
    this.targetFrostLevel = clamp(Number(level) || 0, 0, 1);
  };

  DiegeticRig.prototype.setParryUrgency = function (active, ratio) {
    this.parryUrgency = active ? clamp(typeof ratio === "number" ? ratio : 1.0, 0, 1) : 0;
  };

  DiegeticRig.prototype.setDreadLevel = function (level) {
    this.dreadLevel = clamp(Number(level) || 0, 0, 1);
  };

  DiegeticRig.prototype.setCrimsonOverlay = function (cfg) {
    if (typeof cfg === "number") {
      this.crimsonIntensity = clamp(cfg, 0, 1);
      return;
    }
    if (!cfg) {
      this.crimsonIntensity = 0;
      this.crimsonHeartbeatPulse = 0;
      this.crimsonNightmare = false;
      this.bloodSplatterTimer = 0;
      this.bloodSplatterIntensity = 0;
      this.bloodSplatterElapsed = 0;
      this.glitchTearTimer = 0;
      return;
    }
    if (typeof cfg.intensity === "number") {
      this.crimsonIntensity = clamp(cfg.intensity, 0, 1);
    }
    if (typeof cfg.heartbeatPulse === "number") {
      this.crimsonHeartbeatPulse = clamp(cfg.heartbeatPulse, 0, 1);
    }
    if (typeof cfg.nightmare === "boolean") {
      this.crimsonNightmare = cfg.nightmare;
    }
  };

  DiegeticRig.prototype.triggerInteractImpulse = function (kind, strength) {
    var amp = clamp(typeof strength === "number" ? strength : 0.75, 0.15, 1.5);
    if (kind === "drawer" || kind === "pull") {
      this.interactSwayX = clamp(this.interactSwayX - 8.5 * amp, -18, 18);
      this.interactSwayY = clamp(this.interactSwayY + 11.0 * amp, -16, 18);
      this.clickRecoil = Math.max(this.clickRecoil, 0.72 * amp);
    } else if (kind === "door" || kind === "push") {
      this.interactSwayX = clamp(this.interactSwayX + 7.5 * amp, -18, 18);
      this.interactSwayY = clamp(this.interactSwayY - 7.0 * amp, -16, 18);
      this.clickRecoil = Math.max(this.clickRecoil, 0.60 * amp);
    } else {
      this.interactSwayY = clamp(this.interactSwayY + 6.5 * amp, -16, 18);
      this.clickRecoil = Math.max(this.clickRecoil, 0.45 * amp);
    }
  };

  DiegeticRig.prototype.addLookDelta = function (dx, dy) {
    var cdx = clamp(dx || 0, -45, 45);
    var cdy = clamp(dy || 0, -45, 45);
    this.targetSwayX = clamp(this.targetSwayX - cdx * 0.21, -18, 18);
    this.targetSwayY = clamp(this.targetSwayY - cdy * 0.17, -14, 14);
    this.swayVelX = clamp(this.swayVelX - cdx * 0.55, -75, 75);
    this.swayVelY = clamp(this.swayVelY - cdy * 0.45, -60, 60);
  };

  DiegeticRig.prototype.getLightState = function () {
    if (this.flashTimer > 0) return "UV_FLASH";
    if (this.mode === "HALOGEN") return "HALOGEN_ON";
    if (this.mode === "UV" && this.uvUnlocked && this.uvCharge >= 1) return "UV_BEAM";
    return "DARK_STEALTH";
  };

  DiegeticRig.prototype.isHalogenOn = function () {
    return this.flashTimer <= 0 && this.mode === "HALOGEN";
  };

  DiegeticRig.prototype.isUvActive = function () {
    return this.flashTimer > 0 || (this.mode === "UV" && this.uvUnlocked && this.uvCharge >= 1);
  };

  DiegeticRig.prototype.evaluateUvIllumination = function (worldPos, maxDist) {
    var activeVal = this.uvUniforms.uUvActive.value;
    if (activeVal <= 0.01 || !worldPos) return 0;
    var range = typeof maxDist === "number" ? maxDist : this.uvUniforms.uUvRange.value;
    var lp = this.uvUniforms.uUvLightPos.value;
    var ld = this.uvUniforms.uUvLightDir.value;
    var dx = worldPos.x - lp.x;
    var dy = worldPos.y - lp.y;
    var dz = worldPos.z - lp.z;
    var distSq = dx * dx + dy * dy + dz * dz;
    if (distSq > range * range || distSq < 0.0001) return 0;
    var dist = Math.sqrt(distSq);
    var dot = (dx * ld.x + dy * ld.y + dz * ld.z) / dist;
    var coneCos = this.flashTimer > 0 ? Math.cos(0.68) : this.uvUniforms.uUvConeCos.value;
    if (dot < coneCos) return 0;
    var angular = clamp((dot - coneCos) / Math.max(0.01, 1.0 - coneCos), 0, 1);
    var radial = clamp(1.0 - dist / range, 0, 1);
    return clamp(Math.pow(angular, 0.7) * Math.pow(radial, 0.85) * activeVal, 0, 1.5);
  };

  DiegeticRig.prototype.updateUvRevealTargets = function (targets, dt) {
    if (!targets || !targets.length) return;
    var smooth = clamp((dt || 0.016) * 10.0, 0.05, 1.0);
    for (var i = 0; i < targets.length; i++) {
      var item = targets[i];
      if (!item) continue;
      var mesh = item.mesh || item;
      var pos = item.worldPos || (mesh.getWorldPosition && this.THREE ? mesh.getWorldPosition(this._tmpDelta) : mesh.position);
      var maxDist = typeof item.maxDist === "number" ? item.maxDist : 6.5;
      var targetGlow = this.evaluateUvIllumination(pos, maxDist);
      var mat = mesh.material;
      if (!mat) continue;
      if (mat.uniforms && mat.uniforms.uUvActive) {
        mat.uniforms.uUvLightPos.value.copy(this.uvUniforms.uUvLightPos.value);
        mat.uniforms.uUvLightDir.value.copy(this.uvUniforms.uUvLightDir.value);
        mat.uniforms.uUvActive.value = this.uvUniforms.uUvActive.value;
      } else {
        var maxOp = typeof item.maxOpacity === "number" ? item.maxOpacity : 0.92;
        var baseOp = typeof item.baseOpacity === "number" ? item.baseOpacity : 0.0;
        var nextOp = lerp(mat.opacity || 0, baseOp + targetGlow * (maxOp - baseOp), smooth);
        if (mat.transparent) {
          mat.opacity = clamp(nextOp, 0, 1);
        }
        if (typeof mat.emissiveIntensity === "number") {
          var maxEm = typeof item.maxEmissive === "number" ? item.maxEmissive : 1.45;
          mat.emissiveIntensity = lerp(mat.emissiveIntensity, targetGlow * maxEm, smooth);
        }
        if (mesh.userData && mesh.userData.uvRevealOnly) {
          mesh.visible = nextOp > 0.012 || targetGlow > 0.02;
        }
      }
    }
  };

  DiegeticRig.prototype._refreshCameraVectors = function () {
    if (!this.camera || !this.THREE) return;
    this.camera.updateMatrixWorld();
    this.camera.getWorldPosition(this._tmpOrigin);
    this.camera.getWorldDirection(this._tmpDir).normalize();
    this._tmpRight.set(1, 0, 0).applyQuaternion(this.camera.quaternion).normalize();
    this._tmpUp.set(0, 1, 0).applyQuaternion(this.camera.quaternion).normalize();
  };

  DiegeticRig.prototype._applyOpticalProfile = function (dt) {
    if (!this.spotLight || !this.beamMaterial || !this.beamMesh) return;
    var snapImmediate = dt >= 0.99;
    var smooth = snapImmediate ? 1.0 : (1.0 - Math.exp(-15.0 * dt));
    var beamSmooth = snapImmediate ? 1.0 : (1.0 - Math.exp(-13.5 * dt));

    if (this.flashTimer > 0) {
      var fNorm = clamp(this.flashTimer / this.uvFlashDuration, 0, 1);
      var flashCurve = smoothstep01(Math.pow(fNorm, 0.62));
      if (this._uvFlashColor) {
        this.spotLight.color.lerp(this._uvFlashColor, snapImmediate ? 1.0 : (1.0 - Math.exp(-26.0 * dt)));
      }
      this.spotLight.intensity = lerp(this.spotLight.intensity, 2.2 + 6.4 * flashCurve, snapImmediate ? 1.0 : (1.0 - Math.exp(-24.0 * dt)));
      this.spotLight.distance = lerp(this.spotLight.distance, 13.5, smooth);
      this.spotLight.angle = lerp(this.spotLight.angle, 0.70, smooth);
      this.spotLight.penumbra = lerp(this.spotLight.penumbra, 0.46, smooth);

      this._smoothBeamIntensity = lerp(this._smoothBeamIntensity, 0.28 + 0.28 * flashCurve, beamSmooth);
      this._smoothBeamScaleX = lerp(this._smoothBeamScaleX, 1.40, beamSmooth);
      this._smoothBeamScaleZ = lerp(this._smoothBeamScaleZ, 1.22, beamSmooth);
      this._smoothFlashBoost = lerp(this._smoothFlashBoost, flashCurve, beamSmooth);
      this._smoothUvActive = lerp(this._smoothUvActive, 1.0 + 0.72 * flashCurve, snapImmediate ? 1.0 : (1.0 - Math.exp(-24.0 * dt)));

      this.beamMesh.visible = true;
      this._targetBeamColor.setRGB(0.62, 0.34, 1.0);
      this.beamMaterial.uniforms.uBeamColor.value.lerp(this._targetBeamColor, beamSmooth);
      this.beamMaterial.uniforms.uIntensity.value = this._smoothBeamIntensity;
      this.beamMaterial.uniforms.uFlashBoost.value = this._smoothFlashBoost;
      this.beamMesh.scale.set(this._smoothBeamScaleX, this._smoothBeamScaleX, this._smoothBeamScaleZ);

      this.uvUniforms.uUvActive.value = this._smoothUvActive;
      this.uvUniforms.uUvRange.value = 8.5;
      this.uvUniforms.uUvConeCos.value = Math.cos(0.65);
      return;
    }

    if (this.mode === "HALOGEN") {
      var filamentHum = 1.0 + 0.012 * Math.sin(this.time * 1.8) + 0.005 * Math.sin(this.time * 3.1);
      var targetInt = 2.6 * filamentHum * this.brownoutMult;
      this._targetSpotColor.copy(this._halogenColor);
      if (this._crimsonTintColor && this.crimsonIntensity > 0.15) {
        this._targetSpotColor.lerp(this._crimsonTintColor, clamp(this.crimsonIntensity * 0.16, 0, 0.20));
      }
      this.spotLight.color.lerp(this._targetSpotColor, smooth);
      this.spotLight.intensity = lerp(this.spotLight.intensity, targetInt, smooth);
      this.spotLight.distance = lerp(this.spotLight.distance, 16.5, smooth);
      this.spotLight.angle = lerp(this.spotLight.angle, 0.48, smooth);
      this.spotLight.penumbra = lerp(this.spotLight.penumbra, 0.58, smooth);

      var cTint = clamp(this.crimsonIntensity * 0.22, 0, 0.24);
      this._targetBeamColor.setRGB(1.0, 0.93 - cTint * 0.45, 0.78 - cTint * 0.52);
      this.beamMaterial.uniforms.uBeamColor.value.lerp(this._targetBeamColor, beamSmooth);
      this._smoothBeamIntensity = lerp(this._smoothBeamIntensity, 0.125 * this.brownoutMult, beamSmooth);
      this._smoothBeamScaleX = lerp(this._smoothBeamScaleX, 1.04, beamSmooth);
      this._smoothBeamScaleZ = lerp(this._smoothBeamScaleZ, 1.0, beamSmooth);
      this._smoothFlashBoost = lerp(this._smoothFlashBoost, 0.0, beamSmooth);
      this._smoothUvActive = lerp(this._smoothUvActive, 0.0, smooth);
      if (this._smoothUvActive < 0.004) this._smoothUvActive = 0.0;

      this.beamMesh.visible = this._smoothBeamIntensity > 0.004;
      this.beamMaterial.uniforms.uIntensity.value = this._smoothBeamIntensity;
      this.beamMaterial.uniforms.uFlashBoost.value = this._smoothFlashBoost;
      this.beamMesh.scale.set(this._smoothBeamScaleX, this._smoothBeamScaleX, this._smoothBeamScaleZ);

      this.uvUniforms.uUvActive.value = this._smoothUvActive;
      this.uvUniforms.uUvRange.value = 6.5;
      this.uvUniforms.uUvConeCos.value = Math.cos(0.42);
      return;
    }

    if (this.mode === "UV" && this.uvUnlocked && this.uvCharge >= 1) {
      var uvHum = 1.0 + 0.014 * Math.sin(this.time * 2.4);
      var uvInt = 1.85 * uvHum * (0.68 + 0.32 * this.brownoutMult);
      this.spotLight.color.lerp(this._uvColor, smooth);
      this.spotLight.intensity = lerp(this.spotLight.intensity, uvInt, smooth);
      this.spotLight.distance = lerp(this.spotLight.distance, 7.5, smooth);
      this.spotLight.angle = lerp(this.spotLight.angle, 0.42, smooth);
      this.spotLight.penumbra = lerp(this.spotLight.penumbra, 0.50, smooth);

      this._targetBeamColor.setRGB(0.44, 0.17, 1.0);
      this.beamMaterial.uniforms.uBeamColor.value.lerp(this._targetBeamColor, beamSmooth);
      this._smoothBeamIntensity = lerp(this._smoothBeamIntensity, 0.215, beamSmooth);
      this._smoothBeamScaleX = lerp(this._smoothBeamScaleX, 0.86, beamSmooth);
      this._smoothBeamScaleZ = lerp(this._smoothBeamScaleZ, 0.82, beamSmooth);
      this._smoothFlashBoost = lerp(this._smoothFlashBoost, 0.0, beamSmooth);
      this._smoothUvActive = lerp(this._smoothUvActive, 1.0, smooth);

      this.beamMesh.visible = this._smoothBeamIntensity > 0.004;
      this.beamMaterial.uniforms.uIntensity.value = this._smoothBeamIntensity;
      this.beamMaterial.uniforms.uFlashBoost.value = this._smoothFlashBoost;
      this.beamMesh.scale.set(this._smoothBeamScaleX, this._smoothBeamScaleX, this._smoothBeamScaleZ);

      this.uvUniforms.uUvActive.value = this._smoothUvActive;
      this.uvUniforms.uUvRange.value = 6.5;
      this.uvUniforms.uUvConeCos.value = Math.cos(0.42);
      return;
    }

    var offAlpha = snapImmediate ? 1.0 : (1.0 - Math.exp(-19.0 * dt));
    this.spotLight.intensity = lerp(this.spotLight.intensity, 0.0, offAlpha);
    if (this.spotLight.intensity < 0.01) {
      this.spotLight.intensity = 0;
    }
    this._smoothBeamIntensity = lerp(this._smoothBeamIntensity, 0.0, offAlpha);
    this._smoothFlashBoost = lerp(this._smoothFlashBoost, 0.0, offAlpha);
    this._smoothUvActive = lerp(this._smoothUvActive, 0.0, offAlpha);
    if (this._smoothBeamIntensity < 0.003) {
      this._smoothBeamIntensity = 0.0;
    }
    if (this._smoothUvActive < 0.004) {
      this._smoothUvActive = 0.0;
    }
    this.beamMaterial.uniforms.uIntensity.value = this._smoothBeamIntensity;
    this.beamMaterial.uniforms.uFlashBoost.value = this._smoothFlashBoost;
    this.beamMesh.visible = this._smoothBeamIntensity > 0.003;
    this.uvUniforms.uUvActive.value = this._smoothUvActive;
  };

  DiegeticRig.prototype._spawnVaporWisp = function (burst) {
    for (var i = 0; i < this.vaporPool.length; i++) {
      var p = this.vaporPool[i];
      if (!p.active) {
        var w = this.viewportWidth;
        var h = this.viewportHeight;
        p.active = true;
        p.x = w * (0.44 + Math.random() * 0.16);
        p.y = h * (0.94 + Math.random() * 0.06);
        p.vx = (Math.random() - 0.5) * (burst ? 95 : 42);
        p.vy = -(burst ? 110 + Math.random() * 75 : 42 + Math.random() * 32);
        p.radius = burst ? 36 + Math.random() * 24 : 26 + Math.random() * 18;
        p.grow = burst ? 86 : 44;
        p.age = 0;
        p.life = burst ? 1.55 + Math.random() * 0.45 : 2.1 + Math.random() * 0.65;
        p.alpha = burst ? 0.26 : 0.15;
        return;
      }
    }
  };

  DiegeticRig.prototype._updateVapor = function (dt, breathExhausted) {
    var coldActive = this.inColdRoom || this.roomTemperature <= 2.5 || this.frostLevel > 0.25;
    if (this.wasHoldingBreath && !this.isHoldingBreath && (coldActive || breathExhausted)) {
      var count = breathExhausted ? 7 : 4;
      for (var b = 0; b < count; b++) {
        this._spawnVaporWisp(true);
      }
    }
    this.wasHoldingBreath = this.isHoldingBreath;

    if (coldActive && !this.isHoldingBreath) {
      var period = clamp(2.8 - (this.pulseBPM - 65) * 0.014, 1.05, 2.8);
      this.breathCycleTimer += dt;
      if (this.breathCycleTimer >= period) {
        this.breathCycleTimer = 0;
        this._spawnVaporWisp(false);
        this._spawnVaporWisp(false);
      }
    }

    for (var i = 0; i < this.vaporPool.length; i++) {
      var p = this.vaporPool[i];
      if (!p.active) continue;
      var ageMult = this.isHoldingBreath ? 3.5 : 1.0;
      p.age += dt * ageMult;
      if (p.age >= p.life) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.45, dt);
      p.vy *= Math.pow(0.55, dt);
      p.radius += p.grow * dt;
    }
  };

  DiegeticRig.prototype.update = function (dt, frameState) {
    dt = clamp(Number(dt) || 0.016, 0.001, 0.1);
    frameState = frameState || EMPTY_OBJ;
    this.time += dt;

    if (typeof frameState.pulseBPM === "number") {
      this.pulseBPM = clamp(frameState.pulseBPM, 60, 170);
    }
    if (typeof frameState.isHoldingBreath === "boolean") {
      this.isHoldingBreath = frameState.isHoldingBreath;
    }
    if (typeof frameState.breathHoldRatio === "number") {
      this.breathHoldRatio = clamp(frameState.breathHoldRatio, 0, 1);
    }
    if (typeof frameState.room === "string") {
      this.currentRoom = frameState.room;
    }
    if (typeof frameState.inColdRoom === "boolean") {
      this.inColdRoom = frameState.inColdRoom;
    } else if (typeof frameState.room === "string") {
      this.inColdRoom = frameState.room === "cold_storage";
    }
    if (typeof frameState.roomTemperature === "number") {
      this.roomTemperature = frameState.roomTemperature;
    } else if (this.inColdRoom) {
      this.roomTemperature = -4.0;
    }
    if (typeof frameState.powerOutage === "boolean") {
      this.powerOutage = frameState.powerOutage;
    }
    if (typeof frameState.dreadLevel === "number") {
      this.dreadLevel = clamp(frameState.dreadLevel, 0, 1);
    }
    if (typeof frameState.stage === "number") {
      var stageFrost = frameState.stage >= 2 ? 0.58 : (frameState.stage === 1 ? 0.22 : 0.0);
      var roomFrost = this.inColdRoom ? 0.42 : 0.0;
      this.targetFrostLevel = Math.max(this.targetFrostLevel * Math.exp(-0.30 * dt), stageFrost, roomFrost);
      if (frameState.stage === 0 && !this.inColdRoom) {
        this.targetFrostLevel = 0;
      }
    }
    if (typeof frameState.lookDeltaX === "number" || typeof frameState.lookDeltaY === "number") {
      this.addLookDelta(frameState.lookDeltaX || 0, frameState.lookDeltaY || 0);
    }

    if (frameState.hideOverlay) {
      this.cancelUvHold();
    } else if (this.uvHoldActive) {
      this.uvHoldElapsed += dt;
      if (!this.uvHoldFiredFlash && this.uvHoldElapsed >= this.uvHoldThreshold) {
        this.uvHoldFiredFlash = true;
        this.triggerUvFlash();
      }
    }

    var wasFlashing = this.flashTimer > 0;
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      if (this.flashTimer === 0 && wasFlashing) {
        if (this.mode === "UV" && this.uvCharge < 1) {
          this.mode = "OFF";
        }
        if (this.callbacks.onModeChange) {
          this.callbacks.onModeChange(this.mode, this.getLightState());
        }
      }
    }
    this.uvFlashTimer = this.flashTimer;
    this.uvFlashActive = this.flashTimer > 0;
    if (this.flashAfterglow > 0) {
      this.flashAfterglow = Math.max(0, this.flashAfterglow - dt);
    }
    if (this.flashDeniedTimer > 0) {
      this.flashDeniedTimer = Math.max(0, this.flashDeniedTimer - dt);
    }

    if (this.brownoutTimer > 0) {
      this.brownoutTimer = Math.max(0, this.brownoutTimer - dt);
      var normT = 1.0 - (this.brownoutTimer / Math.max(0.01, this.brownoutDuration));
      this.brownoutMult = sampleBrownoutCurve(normT);
    } else {
      this.brownoutMult = 1.0;
    }

    if (this.uvUnlocked && this.hasSpareCapacitor && this.flashTimer <= 0 && !this.dockChargingActive) {
      if (this.uvCharge < this.uvTrickleFloor) {
        this.uvCharge = Math.min(this.uvTrickleFloor, this.uvCharge + this.uvTrickleRate * dt);
      }
    }
    this.dockChargingActive = false;

    var moveSpeed = typeof frameState.moveSpeed === "number" ? Math.max(0, frameState.moveSpeed) : 0;
    var isSprinting = Boolean(frameState.isSprinting);
    if (typeof frameState.pushingGurney === "boolean") {
      this.pushingGurney = frameState.pushingGurney;
    }
    if (typeof frameState.activeTool === "string") {
      this.setActiveTool(frameState.activeTool);
    }

    var targetMoveBlend = clamp((moveSpeed - 0.06) / 1.65, 0, 1);
    var targetSprintBlend = isSprinting && moveSpeed > 0.25 ? 1.0 : 0.0;
    var gaitAlpha = 1.0 - Math.exp(-9.5 * dt);
    this.moveBlend = lerp(this.moveBlend, targetMoveBlend, gaitAlpha);
    this.sprintBlend = lerp(this.sprintBlend, targetSprintBlend, gaitAlpha);

    var breathFreq = 1.35 + clamp((this.pulseBPM - 68) / 102, 0, 1) * 1.15;
    this.idleBreathPhase += dt * breathFreq;
    if (this.moveBlend > 0.02) {
      var bobFreq = lerp(4.1, 6.4, this.sprintBlend);
      this.bobPhase += dt * bobFreq * clamp(moveSpeed / 2.25, 0.45, 1.55);
      if (this.pushingGurney) {
        this.pushSwayPhase += dt * 6.2;
      }
    }

    var swayReturn = Math.exp(-8.2 * dt);
    this.targetSwayX *= swayReturn;
    this.targetSwayY *= swayReturn;
    var springK = 148.0;
    var springC = 22.0;
    var accX = (this.targetSwayX - this.swayX) * springK - this.swayVelX * springC;
    var accY = (this.targetSwayY - this.swayY) * springK - this.swayVelY * springC;
    this.swayVelX += accX * dt;
    this.swayVelY += accY * dt;
    this.swayX = clamp(this.swayX + this.swayVelX * dt, -22, 22);
    this.swayY = clamp(this.swayY + this.swayVelY * dt, -16, 16);
    var targetRoll = clamp(this.swayX * 0.0024 + this.swayVelX * 0.00055, -0.10, 0.10);
    this.swayRoll = lerp(this.swayRoll, targetRoll, 1.0 - Math.exp(-14.0 * dt));

    var interactReturn = Math.exp(-9.6 * dt);
    this.interactSwayX *= interactReturn;
    this.interactSwayY *= interactReturn;
    this.clickRecoil = Math.max(0, this.clickRecoil - dt * 5.8);
    this.switchDip = Math.max(0, this.switchDip - dt * 4.4);
    this.switchTilt *= Math.exp(-7.5 * dt);

    if (this.flinchTimer > 0) {
      this.flinchTimer = Math.max(0, this.flinchTimer - dt);
      if (this.flinchTimer <= 0) {
        this.flinchAmp = 0;
      }
    }

    if (this.bloodSplatterTimer > 0) {
      this.bloodSplatterTimer = Math.max(0, this.bloodSplatterTimer - dt);
      this.bloodSplatterElapsed += dt;
      if (this.bloodSplatterTimer <= 0) {
        this.bloodSplatterIntensity = 0;
        this.bloodSplatterElapsed = 0;
      }
    }

    if (this.glitchTearTimer > 0) {
      this.glitchTearTimer = Math.max(0, this.glitchTearTimer - dt);
    }

    var flinchRaise = this.flinchTimer > 0 ? clamp((this.flinchTimer / 0.52) * this.flinchAmp * 0.78, 0, 0.82) : 0;
    var targetLeftRaise = this.isHoldingBreath ? 1.0 : flinchRaise;
    var leftRate = targetLeftRaise > this.leftHandRaise ? 11.5 : 6.8;
    this.leftHandRaise = lerp(this.leftHandRaise, targetLeftRaise, 1.0 - Math.exp(-leftRate * dt));

    var targetUvBlend = (this.mode === "UV" && this.uvUnlocked && this.uvCharge >= 1) || this.flashTimer > 0 ? 1.0 : 0.0;
    var targetHalBlend = this.mode === "HALOGEN" && this.flashTimer <= 0 ? 1.0 : 0.0;
    var modeBlendAlpha = 1.0 - Math.exp(-13.0 * dt);
    this.uvBlend = lerp(this.uvBlend, targetUvBlend, modeBlendAlpha);
    this.halogenBlend = lerp(this.halogenBlend, targetHalBlend, modeBlendAlpha);
    this.toolRaise = lerp(this.toolRaise, this.activeTool !== "none" ? 1.0 : 0.0, 1.0 - Math.exp(-10.5 * dt));

    this.frostLevel = lerp(this.frostLevel, this.targetFrostLevel, 1.0 - Math.exp(-1.7 * dt));
    this.heartbeatPhase = (this.heartbeatPhase + dt * (this.pulseBPM / 60.0)) % 1.0;

    this._updateThreeTransforms(dt, moveSpeed, isSprinting);
    this._applyOpticalProfile(dt);
    if (this.beamMaterial) {
      this.beamMaterial.uniforms.uTime.value = this.time;
    }

    this._updateVapor(dt, Boolean(frameState.breathExhausted));

    if (this.overlayCtx && !frameState.hideOverlay) {
      this._overlayAccum = (this._overlayAccum || 0) + dt;
      var urgentOverlay = this.flashTimer > 0.001 || this.bloodSplatterTimer > 0.001 || this.switchDip > 0.01 || this.flinchTimer > 0.01 || !this._overlayDirty;
      if (urgentOverlay || this._overlayAccum >= 0.0155) {
        this._overlayAccum = 0;
        this._renderOverlay(moveSpeed, isSprinting);
        this._overlayDirty = true;
      }
    } else if (this.overlayCtx && frameState.hideOverlay && this._overlayDirty) {
      this.overlayCtx.clearRect(0, 0, this.viewportWidth, this.viewportHeight);
      this._overlayDirty = false;
      this._overlayAccum = 1;
    }
  };

  DiegeticRig.prototype._updateThreeTransforms = function (dt, moveSpeed, isSprinting) {
    if (!this.camera || !this.THREE) return;
    this._refreshCameraVectors();

    var figX = Math.sin(this.bobPhase);
    var figY = -Math.cos(this.bobPhase * 2.0 + 0.35);
    var idleX = Math.cos(this.idleBreathPhase * 0.5) * 0.0022;
    var idleY = Math.sin(this.idleBreathPhase) * 0.0028;
    var moveAmpX = lerp(0.011, 0.022, this.sprintBlend) * this.moveBlend;
    var moveAmpY = lerp(0.009, 0.019, this.sprintBlend) * this.moveBlend;
    var bobX = idleX * (1.0 - this.moveBlend) + figX * moveAmpX;
    var bobY = idleY * (1.0 - this.moveBlend) + figY * moveAmpY;

    var bpmNorm = clamp((this.pulseBPM - 74) / 86, 0, 1);
    var dreadTremor = clamp(bpmNorm * 0.72 + this.dreadLevel * 0.28, 0, 1);
    var microAmp = (dreadTremor * 0.0024 + this.parryUrgency * 0.0020);
    var tX = microAmp > 0.0001 ? (Math.sin(this.time * 11.3) * 0.55 + Math.sin(this.time * 18.7) * 0.45) * microAmp : 0;
    var tY = microAmp > 0.0001 ? (Math.cos(this.time * 13.1) * 0.55 + Math.cos(this.time * 21.4) * 0.45) * microAmp : 0;

    var dipCurve = Math.sin(smoothstep01(this.switchDip) * Math.PI);
    var dipDrop = dipCurve * 0.042;
    var recoilZ = this.clickRecoil * 0.018;
    var sprintTuckX = -this.sprintBlend * 0.018;
    var sprintTuckY = -this.sprintBlend * 0.014;

    var offR = 0.13 + bobX + sprintTuckX + tX;
    var offU = -0.10 + bobY + sprintTuckY - dipDrop + tY;
    var offF = -0.06 + recoilZ;

    var desiredPosX = this._tmpOrigin.x + this._tmpRight.x * offR + this._tmpUp.x * offU + this._tmpDir.x * offF;
    var desiredPosY = this._tmpOrigin.y + this._tmpRight.y * offR + this._tmpUp.y * offU + this._tmpDir.y * offF;
    var desiredPosZ = this._tmpOrigin.z + this._tmpRight.z * offR + this._tmpUp.z * offU + this._tmpDir.z * offF;

    var lagRight = this.swayX * 0.023 + figX * moveAmpX * 4.2 + tX * 14.0;
    var lagUp = this.swayY * 0.019 + figY * moveAmpY * 3.8 - dipDrop * 2.4 + tY * 14.0;
    var desiredTgtX = this._tmpOrigin.x + this._tmpDir.x * 10.0 + this._tmpRight.x * lagRight + this._tmpUp.x * lagUp;
    var desiredTgtY = this._tmpOrigin.y + this._tmpDir.y * 10.0 + this._tmpRight.y * lagRight + this._tmpUp.y * lagUp;
    var desiredTgtZ = this._tmpOrigin.z + this._tmpDir.z * 10.0 + this._tmpRight.z * lagRight + this._tmpUp.z * lagUp;

    if (!this._hasSyncedOnce) {
      this._smoothLightPos.set(desiredPosX, desiredPosY, desiredPosZ);
      this._smoothTargetPos.set(desiredTgtX, desiredTgtY, desiredTgtZ);
      this._hasSyncedOnce = true;
    } else {
      var posAlpha = 1.0 - Math.exp(-28.0 * dt);
      var tgtAlpha = 1.0 - Math.exp(-18.0 * dt);
      this._smoothLightPos.x = lerp(this._smoothLightPos.x, desiredPosX, posAlpha);
      this._smoothLightPos.y = lerp(this._smoothLightPos.y, desiredPosY, posAlpha);
      this._smoothLightPos.z = lerp(this._smoothLightPos.z, desiredPosZ, posAlpha);
      this._smoothTargetPos.x = lerp(this._smoothTargetPos.x, desiredTgtX, tgtAlpha);
      this._smoothTargetPos.y = lerp(this._smoothTargetPos.y, desiredTgtY, tgtAlpha);
      this._smoothTargetPos.z = lerp(this._smoothTargetPos.z, desiredTgtZ, tgtAlpha);
    }

    if (this.spotLight && this.spotTarget) {
      this.spotLight.position.copy(this._smoothLightPos);
      this.spotTarget.position.copy(this._smoothTargetPos);
      this.spotTarget.updateMatrixWorld();
    }

    if (this.beamGroup) {
      this.beamGroup.position.copy(this._smoothLightPos);
      if (this._tmpLookMatrix) {
        this._tmpLookMatrix.lookAt(this._smoothLightPos, this._smoothTargetPos, this._tmpUp);
        this.beamGroup.quaternion.setFromRotationMatrix(this._tmpLookMatrix);
      } else {
        this.beamGroup.quaternion.copy(this.camera.quaternion);
      }
      if (this.beamMesh) {
        this.beamMesh.position.set(0.01 - this.swayX * 0.0012, -0.01 - this.swayY * 0.0012, -0.10);
      }
    }

    this.uvUniforms.uUvLightPos.value.copy(this._smoothLightPos);
    this._tmpTargetPos.copy(this._smoothTargetPos).sub(this._smoothLightPos).normalize();
    this.uvUniforms.uUvLightDir.value.copy(this._tmpTargetPos);
    void moveSpeed;
    void isSprinting;
  };

  DiegeticRig.prototype._renderOverlay = function (moveSpeed, isSprinting) {
    var ctx = this.overlayCtx;
    var w = this.viewportWidth;
    var h = this.viewportHeight;
    ctx.clearRect(0, 0, w, h);

    this._drawVignetteAndPulse(ctx, w, h);
    this._drawCrimsonOverlay(ctx, w, h);
    this._drawFrostOverlay(ctx, w, h);
    this._drawVaporWisps(ctx);
    this._drawPovHands(ctx, w, h, moveSpeed, isSprinting);
    this._drawBloodSplatter(ctx, w, h);
    this._drawCompactTritiumMeter(ctx, w, h);
    this._drawFlashFlare(ctx, w, h);
    this._drawGlitchTear(ctx, w, h);
  };

  DiegeticRig.prototype._drawBloodSplatter = function (ctx, w, h) {
    if (this.bloodSplatterTimer <= 0.001 || this.bloodSplatterIntensity <= 0.01) return;
    var dur = Math.max(0.1, this.bloodSplatterDuration);
    var progress = clamp(this.bloodSplatterElapsed / dur, 0, 1);
    var fadeIn = clamp(this.bloodSplatterElapsed / 0.06, 0, 1);
    var fadeOut = progress > 0.55 ? clamp(1.0 - (progress - 0.55) / 0.45, 0, 1) : 1.0;
    var alpha = clamp(this.bloodSplatterIntensity * fadeIn * fadeOut, 0, 0.96);
    if (alpha <= 0.005) return;

    var impactPop = 1.0 + Math.max(0, 1.0 - this.bloodSplatterElapsed / 0.14) * 0.055;
    var flipX = (this.bloodSplatterSeed & 1) === 1;
    var smearY = h * 0.032 * progress;
    var dripSlide = h * 0.145 * Math.pow(progress, 0.84);

    ctx.save();
    if (flipX) {
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }

    if (this._bloodSplatterSprite) {
      var dw = w * impactPop;
      var dh = h * impactPop;
      var dx = (w - dw) * 0.5;
      var dy = (h - dh) * 0.5 + smearY;
      ctx.globalAlpha = alpha;
      ctx.drawImage(this._bloodSplatterSprite, dx, dy, dw, dh);
    }

    if (this._bloodDripSprite) {
      var dripAlpha = clamp(alpha * (0.62 + 0.38 * clamp(progress * 2.4, 0, 1)), 0, 0.96);
      ctx.globalAlpha = dripAlpha;
      ctx.drawImage(this._bloodDripSprite, 0, dripSlide * 0.28, w, h + dripSlide * 0.85);
    }
    ctx.restore();
  };

  DiegeticRig.prototype._drawGlitchTear = function (ctx, w, h) {
    if (this.glitchTearTimer <= 0.001) return;
    var dur = Math.max(0.05, this.glitchTearDuration);
    var norm = smoothstep01(this.glitchTearTimer / dur);
    var frameTick = Math.floor(this.time * 16.0);
    var s = (this.glitchTearSeed ^ Math.imul(frameTick + 1, 2654435761)) >>> 0;

    ctx.save();
    var edgeAlpha = clamp(norm * 0.16, 0, 0.18);
    var chromaShift = (4 + norm * 11) * (frameTick % 2 === 0 ? 1 : -1);
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = edgeAlpha;
    ctx.fillStyle = "rgb(198,22,40)";
    ctx.fillRect(0, 0, Math.max(10, Math.abs(chromaShift) * 2.0), h);
    ctx.fillRect(w - Math.max(10, Math.abs(chromaShift) * 1.5), 0, Math.max(10, Math.abs(chromaShift) * 1.5), h);
    ctx.globalAlpha = edgeAlpha * 0.78;
    ctx.fillStyle = "rgb(26,184,202)";
    ctx.fillRect(Math.max(0, chromaShift), 0, Math.max(8, Math.abs(chromaShift) * 1.4), h);
    ctx.fillRect(w - Math.max(8, Math.abs(chromaShift) * 2.0), 0, Math.max(8, Math.abs(chromaShift) * 2.0), h);

    var bandCount = 5 + (s % 4);
    var redBandA = clamp(0.11 + norm * 0.22, 0, 0.34);
    var cyanBandA = clamp(0.09 + norm * 0.18, 0, 0.28);
    var darkBandA = clamp(0.24 + norm * 0.34, 0, 0.58);
    for (var i = 0; i < bandCount; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      var rY = (s >>> 8) / 16777216;
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      var rH = (s >>> 8) / 16777216;
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      var rShift = ((s >>> 8) / 16777216) * 2.0 - 1.0;

      var bandY = Math.floor(rY * h);
      var bandH = Math.max(2, Math.floor((3 + rH * 16) * (0.45 + norm * 0.75)));
      var shiftPx = rShift * (12 + norm * 42);

      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = redBandA;
      ctx.fillStyle = "rgb(208,24,44)";
      ctx.fillRect(shiftPx, bandY, w, bandH);
      ctx.globalAlpha = cyanBandA;
      ctx.fillStyle = "rgb(30,192,210)";
      ctx.fillRect(-shiftPx * 0.85, bandY + 1, w, Math.max(1, bandH - 1));

      ctx.globalCompositeOperation = "source-over";
      if ((i & 1) === 0) {
        ctx.globalAlpha = darkBandA;
        ctx.fillStyle = "rgb(4,2,6)";
        ctx.fillRect(0, bandY + Math.floor(bandH * 0.35), w, Math.max(1, Math.floor(bandH * 0.32)));
      }
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = clamp(0.06 + norm * 0.12, 0, 0.18);
    ctx.fillStyle = "rgb(6,8,12)";
    var scanStep = Math.max(6, Math.floor(h / 28));
    for (var sy = (frameTick % 4) * 2; sy < h; sy += scanStep) {
      ctx.fillRect(0, sy, w, 2);
    }
    ctx.restore();
  };

  DiegeticRig.prototype._drawCrimsonOverlay = function (ctx, w, h) {
    var eff = clamp(Math.max(this.crimsonIntensity, this.crimsonNightmare ? 0.24 : 0), 0, 1);
    if (eff <= 0.015) return;

    var lub = Math.exp(-Math.pow((this.heartbeatPhase - 0.08) * 14.0, 2));
    var dub = Math.exp(-Math.pow((this.heartbeatPhase - 0.28) * 16.0, 2)) * 0.65;
    var beat = Math.max(this.crimsonHeartbeatPulse, clamp(lub + dub, 0, 1));
    var alpha = clamp(eff * (0.40 + beat * 0.42 + (this.crimsonNightmare ? 0.14 : 0)), 0, 0.84);

    if (this._crimsonVeinSprite) {
      var pulseScale = 1.0 + beat * 0.018;
      var dw = w * pulseScale;
      var dh = h * pulseScale;
      var dx = (w - dw) * 0.5;
      var dy = (h - dh) * 0.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(this._crimsonVeinSprite, dx, dy, dw, dh);
      ctx.restore();
    }
  };

  DiegeticRig.prototype._drawTintedSprite = function (destCtx, cacheSlot, img, dx, dy, dw, dh, rotRad, shadeAlpha, tintId, tintAlpha) {
    if (!img || !img._loaded) return;
    if (!cacheSlot || !cacheSlot.canvas || !cacheSlot.ctx) {
      destCtx.save();
      destCtx.translate(dx + dw * 0.5, dy + dh * 0.5);
      if (rotRad) destCtx.rotate(rotRad);
      destCtx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
      destCtx.restore();
      return;
    }

    var cw = Math.max(64, Math.min(720, (Math.round(dw) + 3) & ~3));
    var ch = Math.max(64, Math.min(540, (Math.round(dh) + 3) & ~3));
    var qShade = Math.round(clamp(shadeAlpha, 0, 0.88) * 50) * 2;
    var qTint = tintId > 0 ? Math.round(clamp(tintAlpha, 0, 0.75) * 50) * 2 : 0;

    if (cacheSlot.img !== img || cacheSlot.w !== cw || cacheSlot.h !== ch || cacheSlot.qShade !== qShade || cacheSlot.tintId !== tintId || cacheSlot.qTint !== qTint) {
      var sc = cacheSlot.canvas;
      var sctx = cacheSlot.ctx;
      if (sc.width !== cw || sc.height !== ch) {
        sc.width = cw;
        sc.height = ch;
      }
      sctx.clearRect(0, 0, cw, ch);
      sctx.globalCompositeOperation = "source-over";
      sctx.globalAlpha = 1.0;
      sctx.drawImage(img, 0, 0, cw, ch);

      if (qShade > 1) {
        sctx.globalCompositeOperation = "source-atop";
        sctx.globalAlpha = qShade * 0.01;
        sctx.fillStyle = "rgb(3,7,11)";
        sctx.fillRect(0, 0, cw, ch);
        sctx.globalAlpha = 1.0;
      }

      if (tintId > 0 && qTint > 1) {
        sctx.globalCompositeOperation = "source-atop";
        sctx.globalAlpha = qTint * 0.01;
        sctx.fillStyle = TINT_STYLES[tintId];
        sctx.fillRect(0, 0, cw, ch);
        sctx.globalAlpha = 1.0;
      }

      sctx.globalCompositeOperation = "source-over";
      cacheSlot.img = img;
      cacheSlot.w = cw;
      cacheSlot.h = ch;
      cacheSlot.qShade = qShade;
      cacheSlot.tintId = tintId;
      cacheSlot.qTint = qTint;
    }

    destCtx.save();
    destCtx.translate(dx + dw * 0.5, dy + dh * 0.5);
    if (rotRad) destCtx.rotate(rotRad);
    destCtx.drawImage(cacheSlot.canvas, -dw * 0.5, -dh * 0.5, dw, dh);
    destCtx.restore();
  };

  DiegeticRig.prototype._drawPovHands = function (ctx, w, h, moveSpeed, isSprinting) {
    var scale = clamp(Math.min(w / 1280, h / 800), 0.72, 1.35);
    var lightState = this.getLightState();
    var isMoving = moveSpeed > 0.08;

    var figX = Math.sin(this.bobPhase);
    var figY = -Math.cos(this.bobPhase * 2.0 + 0.35);
    var idleX = Math.cos(this.idleBreathPhase * 0.5) * 2.4 * scale;
    var idleY = Math.sin(this.idleBreathPhase) * 3.0 * scale;
    var moveAmpX = lerp(9.2, 16.5, this.sprintBlend) * this.moveBlend * scale;
    var moveAmpY = lerp(6.8, 13.0, this.sprintBlend) * this.moveBlend * scale;
    var bobX = idleX * (1.0 - this.moveBlend) + figX * moveAmpX;
    var bobY = idleY * (1.0 - this.moveBlend) + figY * moveAmpY;

    var bpmNorm = clamp((this.pulseBPM - 74) / 86, 0, 1);
    var hbLub = Math.exp(-Math.pow((this.heartbeatPhase - 0.08) * 14.0, 2));
    var hbDub = Math.exp(-Math.pow((this.heartbeatPhase - 0.28) * 16.0, 2)) * 0.65;
    var hbKick = bpmNorm > 0.22 ? (hbLub + hbDub) * (bpmNorm - 0.22) * 2.1 * scale : 0;

    var flinchNorm = this.flinchTimer > 0 ? clamp(this.flinchTimer / 0.52, 0, 1) * this.flinchAmp : 0;
    var tremorAmp = (bpmNorm * bpmNorm * 2.9 + this.dreadLevel * 0.95 + this.parryUrgency * 2.3 + flinchNorm * 6.5) * scale;
    var tremorX = tremorAmp > 0.04
      ? (Math.sin(this.time * 11.3) * 0.52 + Math.sin(this.time * 17.9) * 0.31 + Math.cos(this.time * 25.1) * 0.17) * tremorAmp
      : 0;
    var tremorY = tremorAmp > 0.04
      ? (Math.cos(this.time * 12.7) * 0.52 + Math.cos(this.time * 19.3) * 0.31 + Math.sin(this.time * 26.9) * 0.17) * tremorAmp * 0.85 + hbKick
      : hbKick;

    var baseShade = 0.24;
    var tintId = 0;
    var tintAlpha = 0.0;
    if (lightState === "DARK_STEALTH") {
      baseShade = this.powerOutage ? 0.74 : (this.currentRoom === "guard_booth" ? 0.46 : 0.66);
      tintId = 1;
      tintAlpha = 0.22;
    } else if (lightState === "HALOGEN_ON") {
      baseShade = lerp(0.62, 0.18, clamp(this.brownoutMult, 0, 1));
      if (this.powerOutage) baseShade += 0.08;
      if (this.crimsonIntensity > 0.25) {
        tintId = 5;
        tintAlpha = clamp(0.10 + this.crimsonIntensity * 0.12, 0.08, 0.24) * this.brownoutMult;
      } else {
        tintId = 2;
        tintAlpha = 0.11 * this.brownoutMult;
      }
    } else if (lightState === "UV_BEAM") {
      baseShade = 0.40;
      tintId = 3;
      tintAlpha = 0.26;
    } else if (lightState === "UV_FLASH") {
      baseShade = 0.12;
      tintId = 4;
      tintAlpha = 0.40;
    }
    if (this.inColdRoom && lightState !== "UV_FLASH") {
      baseShade = clamp(baseShade + 0.06, 0, 0.82);
    }

    var rightImg = (this.uvBlend > 0.48 && this.povSprites.uvLamp && this.povSprites.uvLamp._loaded)
      ? this.povSprites.uvLamp
      : this.povSprites.flashlight;

    if (rightImg && rightImg._loaded) {
      var rh = h * 0.56;
      var rw = rh * (1024 / 768);
      var dipOffset = Math.sin(smoothstep01(this.switchDip) * Math.PI) * 28 * scale + this.toolRaise * 16 * scale;
      var sprintShiftX = -this.sprintBlend * 18 * scale;
      var sprintShiftY = this.sprintBlend * 14 * scale;
      var kickX = (this.clickRecoil * 9 + this.interactSwayX) * scale;
      var kickY = (this.clickRecoil * 13 + this.interactSwayY) * scale;
      var pushX = this.pushingGurney && isMoving ? Math.sin(this.pushSwayPhase) * 6.5 * scale : 0;
      var pushY = this.pushingGurney && isMoving ? Math.abs(Math.cos(this.pushSwayPhase)) * 5.0 * scale : 0;
      var rx = w - rw + 42 * scale + this.swayX * 1.18 * scale + bobX + tremorX + kickX + pushX + sprintShiftX;
      var ry = h - rh + 40 * scale + this.swayY * 0.98 * scale + bobY + tremorY + dipOffset + kickY + pushY + sprintShiftY;
      var gaitRoll = figX * lerp(0.012, 0.028, this.sprintBlend) * this.moveBlend;
      var sprintCant = -this.sprintBlend * 0.055;
      var rRot = clamp(this.swayRoll + this.interactSwayX * 0.0032 + gaitRoll + sprintCant + this.switchTilt * 0.055 + this.clickRecoil * 0.024, -0.16, 0.16);

      this._drawTintedSprite(ctx, this._rightHandCache, rightImg, rx, ry, rw, rh, rRot, baseShade, tintId, tintAlpha);

      var rcx = rx + rw * 0.5;
      var rcy = ry + rh * 0.5;
      var cosR = Math.cos(rRot);
      var sinR = Math.sin(rRot);
      var ldx = rw * (RIGHT_HAND_LENS_U - 0.5);
      var ldy = rh * (RIGHT_HAND_LENS_V - 0.5);
      var lensX = rcx + ldx * cosR - ldy * sinR;
      var lensY = rcy + ldx * sinR + ldy * cosR;
      var edx = rw * (RIGHT_HAND_LED_U - 0.5);
      var edy = rh * (RIGHT_HAND_LED_V - 0.5);
      var ledX = rcx + edx * cosR - edy * sinR;
      var ledY = rcy + edx * sinR + edy * cosR;
      var wdx = rw * (RIGHT_HAND_WRIST_U - 0.5);
      var wdy = rh * (RIGHT_HAND_WRIST_V - 0.5);
      var wristX = rcx + wdx * cosR - wdy * sinR;
      var wristY = rcy + wdx * sinR + wdy * cosR;

      if (this.halogenBlend > 0.02 && this._halogenLensSprite) {
        var hPulse = (0.90 + 0.10 * Math.sin(this.time * 2.1)) * this.brownoutMult * this.halogenBlend;
        var hRad = 54 * scale;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = clamp(0.32 * hPulse, 0, 0.42);
        ctx.drawImage(this._halogenLensSprite, lensX - hRad, lensY - hRad, hRad * 2, hRad * 2);
        if (this._wristRimHalogenSprite) {
          var wrRad = 112 * scale;
          ctx.globalAlpha = clamp(0.28 * hPulse, 0, 0.34);
          ctx.drawImage(this._wristRimHalogenSprite, wristX - wrRad, wristY - wrRad, wrRad * 2, wrRad * 2);
        }
        ctx.restore();
      }

      var uvGlowStrength = Math.max(this.uvBlend, this.flashAfterglow > 0.01 ? clamp(this.flashAfterglow / 0.55, 0, 1) : 0);
      if (uvGlowStrength > 0.02 && this._uvLensSprite) {
        var isFlash = lightState === "UV_FLASH";
        var uPulse = isFlash ? (1.28 + 0.32 * clamp(this.flashTimer / this.uvFlashDuration, 0, 1)) : (0.88 + 0.12 * Math.sin(this.time * 3.4));
        var uRad = lerp(86, 136, isFlash ? 1.0 : clamp(this.flashAfterglow / 0.55, 0, 1)) * scale;
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = clamp(0.68 * uPulse * uvGlowStrength, 0, 0.92);
        ctx.drawImage(this._uvLensSprite, lensX - uRad, lensY - uRad, uRad * 2, uRad * 2);
        if (this._uvLedSprite && this.uvBlend > 0.15) {
          var ledRad = 19 * scale;
          ctx.globalAlpha = clamp(0.86 * this.uvBlend, 0, 0.92);
          ctx.drawImage(this._uvLedSprite, ledX - ledRad, ledY - ledRad, ledRad * 2, ledRad * 2);
        }
        if (this._wristRimUvSprite) {
          var uwRad = 122 * scale;
          ctx.globalAlpha = clamp((isFlash ? 0.52 : 0.32) * uvGlowStrength, 0, 0.56);
          ctx.drawImage(this._wristRimUvSprite, wristX - uwRad, wristY - uwRad, uwRad * 2, uwRad * 2);
        }
        ctx.restore();
      }
    }

    var leftImg = this.povSprites.breathLeft;
    if (leftImg && leftImg._loaded && this.leftHandRaise >= 0.01) {
      var lh = h * 0.56;
      var lw = lh;
      var breathTremor = this.isHoldingBreath ? (1.4 + this.breathHoldRatio * 4.2) * scale : 0;
      var lTremX = breathTremor > 0
        ? (Math.sin(this.time * 13.7) * 0.6 + Math.sin(this.time * 22.3) * 0.4) * breathTremor
        : tremorX * 0.8;
      var lTremY = breathTremor > 0
        ? (Math.cos(this.time * 15.1) * 0.6 + Math.cos(this.time * 24.7) * 0.4) * breathTremor
        : tremorY * 0.8;

      var easedRaise = smoothstep01(this.leftHandRaise);
      var restY = h - lh * 0.18 + 56 * scale;
      var raisedY = h - lh + 26 * scale;
      var restX = -lw * 0.24 - 28 * scale;
      var raisedX = -22 * scale + 36 * scale * easedRaise;

      var lx = lerp(restX, raisedX, easedRaise) + this.swayX * 0.9 * scale - bobX * 0.65 + lTremX;
      var ly = lerp(restY, raisedY, easedRaise) + this.swayY * 0.8 * scale + bobY * 0.75 + lTremY;
      var lRot = lerp(-0.14, 0.04, easedRaise) + clamp(this.swayRoll * 0.8, -0.08, 0.08);

      var leftShade = clamp(baseShade + 0.08, 0.14, 0.82);
      this._drawTintedSprite(ctx, this._leftHandCache, leftImg, lx, ly, lw, lh, lRot, leftShade, tintId, tintAlpha * 0.75);
    }
    void isSprinting;
  };

  DiegeticRig.prototype._drawCompactTritiumMeter = function (ctx, w, h) {
    var scale = clamp(Math.min(w / 1280, h / 800), 0.72, 1.25);
    var scaleQ = Math.round(scale * 40);
    if (this._meterLastScaleQ !== scaleQ) {
      this._meterLastScaleQ = scaleQ;
      this._meterFontMain = Math.round(10 * scale) + "px Consolas, monospace";
      this._meterFontSub = Math.round(9 * scale) + "px Consolas, monospace";
    }
    var cx = w - 73 * scale;
    var cy = Math.max(196 * scale, h - h * 0.56 * 0.54);
    var lightState = this.getLightState();

    ctx.save();
    ctx.translate(cx, cy);

    var pillW = 114 * scale;
    var pillH = (this.uvUnlocked ? 42 : 24) * scale;
    ctx.fillStyle = "rgba(8,12,16,0.72)";
    ctx.strokeStyle = lightState === "UV_BEAM" || lightState === "UV_FLASH"
      ? "rgba(164,116,255,0.52)"
      : (lightState === "HALOGEN_ON" ? "rgba(242,220,174,0.38)" : "rgba(110,128,140,0.28)");
    ctx.lineWidth = 1.2 * scale;
    ctx.beginPath();
    ctx.rect(-pillW * 0.5, -pillH * 0.5, pillW, pillH);
    ctx.fill();
    ctx.stroke();

    ctx.font = this._meterFontMain;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    var modeLabel = lightState === "HALOGEN_ON"
      ? "HAL 16.5M"
      : (lightState === "UV_BEAM"
        ? "UV 365NM"
        : (lightState === "UV_FLASH" ? "UV SURGE!" : "LIGHT OFF"));
    ctx.fillStyle = lightState === "UV_BEAM" || lightState === "UV_FLASH"
      ? "rgba(202,166,255,0.95)"
      : (lightState === "HALOGEN_ON" ? "rgba(250,236,204,0.92)" : "rgba(148,164,176,0.76)");
    ctx.fillText(modeLabel, -pillW * 0.5 + 8 * scale, this.uvUnlocked ? -9 * scale : 0);

    if (this.uvUnlocked) {
      var barX = -pillW * 0.5 + 8 * scale;
      var barY = 7 * scale;
      var barW = pillW - 16 * scale;
      var barH = 6 * scale;

      ctx.fillStyle = "rgba(32,40,48,0.92)";
      ctx.fillRect(barX, barY, barW, barH);

      var ratio = clamp(this.uvCharge / 100, 0, 1);
      var trickleActive = this.hasSpareCapacitor && this.uvCharge < this.uvTrickleFloor;
      var barAlpha = 0.92;
      var uvCol = "rgb(164,116,255)";
      if (this.flashDeniedTimer > 0) {
        uvCol = "rgb(255,84,74)";
        barAlpha = 0.95;
      } else if (this.parryUrgency > 0 && this.uvCharge >= this.uvFlashCost) {
        uvCol = "rgb(128,255,224)";
        barAlpha = 0.64 + 0.32 * Math.sin(this.time * 4.8);
      } else if (this.uvCharge >= 99.5) {
        uvCol = "rgb(104,255,224)";
        barAlpha = 0.94;
      } else if (this.uvCharge < this.uvFlashCost) {
        uvCol = "rgb(222,148,88)";
        barAlpha = trickleActive ? (0.48 + 0.30 * Math.sin(this.time * 4.2)) : 0.76;
      }

      if (ratio > 0.005) {
        ctx.globalAlpha = barAlpha;
        ctx.fillStyle = uvCol;
        ctx.fillRect(barX, barY, barW * ratio, barH);
        ctx.globalAlpha = 1.0;
      }

      ctx.fillStyle = "rgba(235,244,252,0.72)";
      ctx.fillRect(barX + barW * 0.5 - 0.75 * scale, barY - 2 * scale, 1.5 * scale, barH + 4 * scale);

      var pctIdx = clamp(Math.round(this.uvCharge), 0, 100);
      ctx.textAlign = "right";
      ctx.font = this._meterFontSub;
      ctx.fillStyle = this.uvCharge >= 50 ? "rgba(136,248,220,0.9)" : "rgba(232,162,96,0.88)";
      ctx.fillText(PERCENT_LABELS[pctIdx], pillW * 0.5 - 8 * scale, -9 * scale);
    }

    ctx.restore();
  };

  DiegeticRig.prototype._drawVignetteAndPulse = function (ctx, w, h) {
    var pulseNorm = clamp((this.pulseBPM - 86) / 79, 0, 1);
    var lub = Math.exp(-Math.pow((this.heartbeatPhase - 0.08) * 14.0, 2));
    var dub = Math.exp(-Math.pow((this.heartbeatPhase - 0.28) * 16.0, 2)) * 0.7;
    var beat = (lub + dub) * pulseNorm;

    var edgeDark = clamp(0.34 + this.dreadLevel * 0.28 + this.breathHoldRatio * 0.28 + beat * 0.16, 0.28, 0.88);
    var innerRatio = 0.44 - this.breathHoldRatio * 0.14;
    var rTint = pulseNorm > 0.16 ? Math.round(32 + beat * 56) : 1;

    if (this._vignetteCanvas && this._vignetteCtx) {
      var qDark = Math.round(edgeDark * 40);
      var qInner = Math.round(innerRatio * 40);
      var qRed = rTint > 1 ? Math.round(rTint / 4) * 4 : 1;
      if (this._vigQDark !== qDark || this._vigQInner !== qInner || this._vigQRed !== qRed) {
        var vw = this._vignetteCanvas.width;
        var vh = this._vignetteCanvas.height;
        var vctx = this._vignetteCtx;
        var vcx = vw * 0.5;
        var vcy = vh * 0.5;
        var vOuterR = Math.hypot(vcx, vcy);
        var dVal = qDark / 40;
        var iVal = qInner / 40;
        vctx.clearRect(0, 0, vw, vh);
        var vgrad = vctx.createRadialGradient(vcx, vcy, vOuterR * iVal, vcx, vcy, vOuterR);
        vgrad.addColorStop(0, "rgba(0,0,0,0)");
        vgrad.addColorStop(0.68, "rgba(2,5,8," + (dVal * 0.48).toFixed(3) + ")");
        if (qRed > 1) {
          vgrad.addColorStop(1, "rgba(" + qRed + ",5,9," + dVal.toFixed(3) + ")");
        } else {
          vgrad.addColorStop(1, "rgba(1,3,6," + dVal.toFixed(3) + ")");
        }
        vctx.fillStyle = vgrad;
        vctx.fillRect(0, 0, vw, vh);
        this._vigQDark = qDark;
        this._vigQInner = qInner;
        this._vigQRed = qRed;
      }
      ctx.drawImage(this._vignetteCanvas, 0, 0, w, h);
      return;
    }

    var cx = w * 0.5;
    var cy = h * 0.5;
    var outerR = Math.hypot(cx, cy);
    var grad = ctx.createRadialGradient(cx, cy, outerR * innerRatio, cx, cy, outerR);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.68, "rgba(2,5,8," + (edgeDark * 0.48).toFixed(3) + ")");
    if (rTint > 1) {
      grad.addColorStop(1, "rgba(" + rTint + ",5,9," + edgeDark.toFixed(3) + ")");
    } else {
      grad.addColorStop(1, "rgba(1,3,6," + edgeDark.toFixed(3) + ")");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  };

  DiegeticRig.prototype._drawFrostOverlay = function (ctx, w, h) {
    if (this.frostLevel <= 0.02) return;
    var a = this.frostLevel * 0.36;
    var cornerR = Math.min(w, h) * 0.38;
    var sprite = this._frostCornerSprite;
    if (sprite) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.drawImage(sprite, 0, 0, cornerR, cornerR);
      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(sprite, 0, 0, cornerR, cornerR);
      ctx.restore();
      ctx.save();
      ctx.translate(0, h);
      ctx.scale(1, -1);
      ctx.drawImage(sprite, 0, 0, cornerR, cornerR);
      ctx.restore();
      ctx.save();
      ctx.translate(w, h);
      ctx.scale(-1, -1);
      ctx.drawImage(sprite, 0, 0, cornerR, cornerR);
      ctx.restore();
      ctx.restore();
      return;
    }
    for (var i = 0; i < 4; i++) {
      var x = (i & 1) ? w : 0;
      var y = (i & 2) ? h : 0;
      var g = ctx.createRadialGradient(x, y, 4, x, y, cornerR);
      g.addColorStop(0, "rgba(182,216,232," + a.toFixed(3) + ")");
      g.addColorStop(0.5, "rgba(135,176,198," + (a * 0.35).toFixed(3) + ")");
      g.addColorStop(1, "rgba(135,176,198,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x ? w - cornerR : 0, y ? h - cornerR : 0, cornerR, cornerR);
    }
  };

  DiegeticRig.prototype._drawVaporWisps = function (ctx) {
    var sprite = this._vaporWispSprite;
    var anyDrawn = false;
    for (var i = 0; i < this.vaporPool.length; i++) {
      var p = this.vaporPool[i];
      if (!p.active) continue;
      var t = p.age / p.life;
      var fade = Math.sin(clamp(t, 0, 1) * Math.PI);
      var alpha = p.alpha * fade;
      if (alpha <= 0.004) continue;
      if (sprite) {
        if (!anyDrawn) {
          ctx.save();
          anyDrawn = true;
        }
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
      } else {
        var g = ctx.createRadialGradient(p.x, p.y, p.radius * 0.08, p.x, p.y, p.radius);
        g.addColorStop(0, "rgba(210,232,244," + alpha.toFixed(3) + ")");
        g.addColorStop(0.55, "rgba(176,204,222," + (alpha * 0.45).toFixed(3) + ")");
        g.addColorStop(1, "rgba(160,192,212,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (anyDrawn) {
      ctx.restore();
    }
  };

  DiegeticRig.prototype._drawFlashFlare = function (ctx, w, h) {
    if (this.flashAfterglow <= 0.005) return;
    var norm = smoothstep01(this.flashAfterglow / 0.55);
    var coreAlpha = this.flashTimer > 0 ? (0.34 * norm) : (0.16 * norm * norm);
    if (coreAlpha <= 0.004) return;
    var cx = w * 0.56;
    var cy = h * 0.56;
    var rad = Math.hypot(w, h) * 0.70;
    if (this._flashFlareSprite) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = clamp(coreAlpha, 0, 0.36);
      ctx.drawImage(this._flashFlareSprite, cx - rad, cy - rad, rad * 2, rad * 2);
      ctx.restore();
      return;
    }
    var grad = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    grad.addColorStop(0, "rgba(226,204,255," + coreAlpha.toFixed(3) + ")");
    grad.addColorStop(0.35, "rgba(132,64,255," + (coreAlpha * 0.72).toFixed(3) + ")");
    grad.addColorStop(1, "rgba(58,18,142,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  };

  DiegeticRig.prototype.getState = function () {
    return {
      mode: this.mode,
      lightState: this.getLightState(),
      uvUnlocked: this.uvUnlocked,
      hasSpareCapacitor: this.hasSpareCapacitor,
      uvCharge: Math.round(this.uvCharge * 10) / 10,
      canUvFlash: this.uvUnlocked && this.uvCharge >= this.uvFlashCost && this.flashTimer <= 0,
      trickleActive: this.uvUnlocked && this.hasSpareCapacitor && this.uvCharge < this.uvTrickleFloor,
      isFlashing: this.flashTimer > 0,
      brownoutActive: this.brownoutTimer > 0,
      frostLevel: Math.round(this.frostLevel * 100) / 100,
      uUvActive: this.uvUniforms.uUvActive.value,
      halogenDistance: 16.5,
      uvDistance: 7.5,
      uvRevealRange: 6.5,
      leftHandRaise: Math.round(this.leftHandRaise * 100) / 100
    };
  };

  DiegeticRig.prototype.getDebugSnapshot = function () {
    var activeVapors = 0;
    for (var i = 0; i < this.vaporPool.length; i++) {
      if (this.vaporPool[i].active) activeVapors++;
    }
    var st = this.getState();
    st.hasSpotLight = Boolean(this.spotLight);
    st.spotLightIntensity = this.spotLight ? Math.round(this.spotLight.intensity * 100) / 100 : 0;
    st.spotLightShadowMapSize = this.spotLight ? this.spotLight.shadow.mapSize.width : 0;
    st.hasVolumetricCone = Boolean(this.beamMesh);
    st.volumetricConeVisible = Boolean(this.beamMesh && this.beamMesh.visible);
    st.proceduralHandsCount = 0;
    st.povHandsVisible = Boolean(this.povHandsEnabled);
    st.povHandsLoaded = {
      flashlight: Boolean(this.povSprites.flashlight && this.povSprites.flashlight._loaded),
      uvLamp: Boolean(this.povSprites.uvLamp && this.povSprites.uvLamp._loaded),
      breathLeft: Boolean(this.povSprites.breathLeft && this.povSprites.breathLeft._loaded)
    };
    st.activeVaporWisps = activeVapors;
    st.crimsonIntensity = Math.round(this.crimsonIntensity * 100) / 100;
    st.crimsonNightmare = Boolean(this.crimsonNightmare);
    st.bloodSplatterActive = this.bloodSplatterTimer > 0;
    st.bloodSplatterIntensity = Math.round(this.bloodSplatterIntensity * 100) / 100;
    st.glitchTearActive = this.glitchTearTimer > 0;
    return st;
  };

  DiegeticRig.prototype.dispose = function () {
    if (typeof global.removeEventListener === "function") {
      global.removeEventListener("resize", this._boundResize);
    }
    if (this.overlayCanvas && this.overlayCanvas.parentNode) {
      this.overlayCanvas.parentNode.removeChild(this.overlayCanvas);
    }
    if (this.spotLight) {
      if (this.spotLight.shadow && this.spotLight.shadow.map) {
        this.spotLight.shadow.map.dispose();
        this.spotLight.shadow.map = null;
      }
      if (this.spotLight.parent) {
        this.spotLight.parent.remove(this.spotLight);
      }
    }
    if (this.spotTarget && this.spotTarget.parent) {
      this.spotTarget.parent.remove(this.spotTarget);
    }
    if (this.beamGroup && this.beamGroup.parent) {
      this.beamGroup.parent.remove(this.beamGroup);
    }
    if (this.beamMesh) {
      if (this.beamMesh.geometry) this.beamMesh.geometry.dispose();
      if (this.beamMaterial) this.beamMaterial.dispose();
    }
    if (this.povSprites) {
      var spKeys = ["flashlight", "uvLamp", "breathLeft"];
      for (var i = 0; i < spKeys.length; i++) {
        var sp = this.povSprites[spKeys[i]];
        if (sp) {
          sp.onload = null;
          sp.onerror = null;
          this.povSprites[spKeys[i]] = null;
        }
      }
    }
    this.spotLight = null;
    this.spotTarget = null;
    this.beamGroup = null;
    this.beamMesh = null;
    this.beamMaterial = null;
    this.overlayCanvas = null;
    this.overlayCtx = null;
    this._overlayDirty = false;
    this._rightHandCache = null;
    this._leftHandCache = null;
    this._vaporWispSprite = null;
    this._frostCornerSprite = null;
    this._crimsonVeinSprite = null;
    this._bloodSplatterSprite = null;
    this._bloodDripSprite = null;
    this._halogenLensSprite = null;
    this._uvLensSprite = null;
    this._uvLedSprite = null;
    this._wristRimHalogenSprite = null;
    this._wristRimUvSprite = null;
    this._flashFlareSprite = null;
    this._grainTileCanvas = null;
    this._vignetteCanvas = null;
    this._vignetteCtx = null;
    this._vigQDark = -1;
    this._vigQInner = -1;
    this._vigQRed = -1;
    this.bloodSplatterTimer = 0;
    this.bloodSplatterIntensity = 0;
    this.bloodSplatterElapsed = 0;
    this.glitchTearTimer = 0;
    if (DiegeticRig.instance === this) {
      DiegeticRig.instance = null;
    }
  };

  NS.Rig = DiegeticRig;
})(typeof window !== "undefined" ? window : globalThis);
