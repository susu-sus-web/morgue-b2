(function (global) {
  "use strict";

  var root = global.MorgueB2 = global.MorgueB2 || {};

  function safeNum(v, fallback) {
    var n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(v, min, max) {
    var n = Number(v);
    if (!Number.isFinite(n)) {
      return min;
    }
    return n < min ? min : (n > max ? max : n);
  }

  var DEFAULT_UP = { x: 0, y: 1, z: 0 };

  function toVec3(input, fallback) {
    var fx = fallback && Number.isFinite(fallback.x) ? fallback.x : 0;
    var fy = fallback && Number.isFinite(fallback.y) ? fallback.y : 0;
    var fz = fallback && Number.isFinite(fallback.z) ? fallback.z : 0;
    if (!input) {
      return { x: fx, y: fy, z: fz };
    }
    if (Array.isArray(input)) {
      return {
        x: safeNum(input[0], fx),
        y: safeNum(input[1], fy),
        z: safeNum(input[2], fz)
      };
    }
    return {
      x: safeNum(input.x, fx),
      y: safeNum(input.y, fy),
      z: safeNum(input.z, fz)
    };
  }

  function readVec3Into(input, out, fallback) {
    var fx = fallback && Number.isFinite(fallback.x) ? fallback.x : 0;
    var fy = fallback && Number.isFinite(fallback.y) ? fallback.y : 0;
    var fz = fallback && Number.isFinite(fallback.z) ? fallback.z : 0;
    if (!input) {
      out.x = fx;
      out.y = fy;
      out.z = fz;
      return;
    }
    if (Array.isArray(input)) {
      out.x = safeNum(input[0], fx);
      out.y = safeNum(input[1], fy);
      out.z = safeNum(input[2], fz);
      return;
    }
    out.x = safeNum(input.x, fx);
    out.y = safeNum(input.y, fy);
    out.z = safeNum(input.z, fz);
  }

  function normalizeInto(v, fx, fy, fz) {
    var len = Math.hypot(v.x, v.y, v.z);
    if (!Number.isFinite(len) || len < 1e-6) {
      v.x = fx;
      v.y = fy;
      v.z = fz;
      return;
    }
    v.x /= len;
    v.y /= len;
    v.z /= len;
  }

  function cancelAndHoldParam(param, now, fallbackVal, minPositive) {
    if (!param) {
      return fallbackVal;
    }
    var cur = param.value;
    if (!Number.isFinite(cur)) {
      cur = fallbackVal;
    }
    if (minPositive != null && cur < minPositive) {
      cur = minPositive;
    }
    try {
      if (typeof param.cancelAndHoldAtTime === "function") {
        param.cancelAndHoldAtTime(now);
        if (minPositive != null && (!Number.isFinite(param.value) || param.value < minPositive)) {
          param.setValueAtTime(cur, now);
        }
        return cur;
      }
    } catch (e) {}
    try {
      param.cancelScheduledValues(now);
      param.setValueAtTime(cur, now);
    } catch (e) {}
    return cur;
  }

  var EMPTY_OPTS = {};
  var SATURATION_CURVE_CACHE = {};
  var SOFT_CLIP_CURVE = null;

  var ACOUSTIC_PROFILES = {
    guard_booth: { tileWet: 0.19, cavernWet: 0.04, airFreq: 165, airGain: 0.12, pumpHum: 0.0, seepGain: 0.0, shelfDb: -1.5 },
    cold_storage: { tileWet: 0.40, cavernWet: 0.06, airFreq: 215, airGain: 0.16, pumpHum: 0.0, seepGain: 0.0, shelfDb: 2.2 },
    autopsy_wash: { tileWet: 0.42, cavernWet: 0.08, airFreq: 195, airGain: 0.14, pumpHum: 0.0, seepGain: 0.02, shelfDb: 2.0 },
    corridor_b2: { tileWet: 0.36, cavernWet: 0.10, airFreq: 155, airGain: 0.14, pumpHum: 0.0, seepGain: 0.015, shelfDb: 1.4 },
    farewell_hall: { tileWet: 0.26, cavernWet: 0.16, airFreq: 130, airGain: 0.12, pumpHum: 0.0, seepGain: 0.0, shelfDb: -1.8 },
    furnace_room: { tileWet: 0.24, cavernWet: 0.22, airFreq: 118, airGain: 0.17, pumpHum: 0.03, seepGain: 0.0, shelfDb: -0.8 },
    archive_room: { tileWet: 0.21, cavernWet: 0.06, airFreq: 148, airGain: 0.11, pumpHum: 0.0, seepGain: 0.0, shelfDb: -1.0 },
    b2_b3_stairwell: { tileWet: 0.24, cavernWet: 0.46, airFreq: 255, airGain: 0.15, pumpHum: 0.08, seepGain: 0.05, shelfDb: 1.2 },
    b2_b3_elevator: { tileWet: 0.36, cavernWet: 0.22, airFreq: 180, airGain: 0.14, pumpHum: 0.06, seepGain: 0.02, shelfDb: 1.6 },
    b3_corridor: { tileWet: 0.16, cavernWet: 0.50, airFreq: 112, airGain: 0.16, pumpHum: 0.16, seepGain: 0.11, shelfDb: 0.5 },
    b3_pump_room: { tileWet: 0.18, cavernWet: 0.46, airFreq: 105, airGain: 0.18, pumpHum: 0.36, seepGain: 0.16, shelfDb: 0.0 },
    b3_old_morgue: { tileWet: 0.30, cavernWet: 0.42, airFreq: 175, airGain: 0.15, pumpHum: 0.10, seepGain: 0.09, shelfDb: 1.5 },
    b3_ash_vault: { tileWet: 0.18, cavernWet: 0.48, airFreq: 135, airGain: 0.14, pumpHum: 0.08, seepGain: 0.07, shelfDb: -0.6 }
  };

  function anchorGainZero(param, now, startTime) {
    if (!param) return;
    param.setValueAtTime(0.0001, now);
    if (startTime != null && startTime > now + 0.0005) {
      param.setValueAtTime(0.0001, startTime);
    }
  }

  function getSaturationCurve(k) {
    var safeK = safeNum(k, 2.2);
    var key = String(safeK);
    if (SATURATION_CURVE_CACHE[key]) {
      return SATURATION_CURVE_CACHE[key];
    }
    var n = 1024;
    var curve = new Float32Array(n);
    var denom = Math.tanh(safeK) || 1;
    for (var i = 0; i < n; i++) {
      var x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(x * safeK) / denom;
    }
    SATURATION_CURVE_CACHE[key] = curve;
    return curve;
  }

  function getSoftClipCurve() {
    if (SOFT_CLIP_CURVE) {
      return SOFT_CLIP_CURVE;
    }
    var n = 2048;
    var curve = new Float32Array(n);
    var knee = 0.78;
    var headroom = 0.96 - knee;
    for (var i = 0; i < n; i++) {
      var x = (i * 2) / (n - 1) - 1;
      var ax = Math.abs(x);
      if (ax <= knee) {
        curve[i] = x;
      } else {
        var over = (ax - knee) / headroom;
        var shaped = knee + headroom * Math.tanh(over);
        curve[i] = x < 0 ? -shaped : shaped;
      }
    }
    SOFT_CLIP_CURVE = curve;
    return curve;
  }

  function AudioEngine() {
    this.ctx = null;
    this.unlocked = false;
    this.muted = false;
    this.masterVolume = 0.94;
    this.MAX_VOICES = 20;
    this._voices = new Set();
    this._voiceSeq = 0;

    this.dreadLevel = 0.14;
    this.pulseBPM = 68;
    this.breathHeld = false;
    this.powerOnline = true;
    this.compressorDetuneSemitones = 0;
    this.crimsonAlarmLevel = 0;
    this.nightmareMode = false;
    this.ambientAutoEvents = true;
    this._heartbeatTimer = 0;
    this._ambientEventTimer = 7.5;
    this._behindStepTimers = new Set();
    this._pendingTimers = new Set();
    this._autoUnlockBound = false;
    this._unlockHandler = null;
    this._visibilityBound = false;
    this._visibilityHandler = null;
    this._pageHideHandler = null;
    this._pageShowHandler = null;
    this._visibilitySuspendTimer = null;
    this._suspendedByVisibility = false;
    this._tabHidden = typeof document !== "undefined" && Boolean(document.hidden);
    this._resumePending = false;
    this._resumePendingUntil = 0;
    this._breathApplied = null;
    this._lastAppliedDread = null;
    this._lastAppliedCrimsonAlarm = null;
    this._lastAppliedNightmare = null;
    this.acousticZone = "guard_booth";
    this._lastAppliedAcousticZone = null;
    this._explicitRoomOverride = null;
    this._tmpSpatialPos = { x: 0, y: 1.62, z: 9.8 };
    this._tmpEvPos = { x: 0, y: 1.62, z: 9.8 };
    this._lastListenerApplied = {
      px: NaN, py: NaN, pz: NaN,
      fx: NaN, fy: NaN, fz: NaN,
      ux: NaN, uy: NaN, uz: NaN
    };
    this._activeTinnitusVoice = null;
    this._activeTinnitusEnd = 0;
    this._activeTinnitusStart = 0;
    this._lastTriggerTimes = { shriek: 0, peak: 0, uvFlash: 0, drawerBang: 0, scanPulse: 0, bloodSplatter: -1 };
    this._persistentSources = [];
    this._persistentNodes = [];

    this._listenerPos = { x: 0, y: 1.62, z: 9.8 };
    this._listenerForward = { x: 0, y: 0, z: -1 };
    this._listenerUp = { x: 0, y: 1, z: 0 };
    this._listenerRight = { x: 1, y: 0, z: 0 };
    this._compressorPos = { x: 0.0, y: 2.2, z: -4.85 };
    this._drawer04Pos = { x: -1.74, y: 0.58, z: -3.80 };
    this._breakerPos = { x: 3.0, y: 1.55, z: 9.8 };
    this._drawerCoords = {
      "#01": { x: -1.74, y: 1.32, z: -3.80 },
      "drawer_01": { x: -1.74, y: 1.32, z: -3.80 },
      "#02": { x: -1.74, y: 1.32, z: -2.50 },
      "drawer_02": { x: -1.74, y: 1.32, z: -2.50 },
      "#03": { x: -1.74, y: 1.32, z: -1.20 },
      "drawer_03": { x: -1.74, y: 1.32, z: -1.20 },
      "#04": { x: -1.74, y: 0.58, z: -3.80 },
      "drawer_04": { x: -1.74, y: 0.58, z: -3.80 },
      "#05": { x: -1.74, y: 0.58, z: -2.50 },
      "drawer_05": { x: -1.74, y: 0.58, z: -2.50 },
      "#06": { x: -1.74, y: 0.58, z: -1.20 },
      "drawer_06": { x: -1.74, y: 0.58, z: -1.20 }
    };

    this._buffers = {
      white: null,
      pink: null,
      brown: null,
      reverbIR: null,
      cavernIR: null
    };

    this._nodes = null;
    this._drawerSlideLoop = null;
    this._shroudPeelLoop = null;
    this._magLockHumLoop = null;

    this._bindGestureUnlock();
    this._bindVisibilityLifecycle();
  }

  Object.defineProperty(AudioEngine.prototype, "activeVoiceCount", {
    get: function () {
      return this._voices.size;
    }
  });

  AudioEngine.prototype._detachGestureUnlock = function () {
    if (!this._autoUnlockBound || !this._unlockHandler || typeof global.removeEventListener !== "function") {
      return;
    }
    global.removeEventListener("pointerdown", this._unlockHandler, true);
    global.removeEventListener("keydown", this._unlockHandler, true);
    global.removeEventListener("touchstart", this._unlockHandler, true);
    global.removeEventListener("click", this._unlockHandler, true);
    this._autoUnlockBound = false;
  };

  AudioEngine.prototype._bindGestureUnlock = function () {
    if (this._autoUnlockBound || typeof global.addEventListener !== "function") {
      return;
    }
    this._autoUnlockBound = true;
    var self = this;
    if (!this._unlockHandler) {
      this._unlockHandler = function () {
        self.unlock();
      };
    }
    global.addEventListener("pointerdown", this._unlockHandler, true);
    global.addEventListener("keydown", this._unlockHandler, true);
    global.addEventListener("touchstart", this._unlockHandler, true);
    global.addEventListener("click", this._unlockHandler, true);
  };

  AudioEngine.prototype._syncContextState = function () {
    if (!this.ctx || this.ctx.state === "closed") {
      this.unlocked = false;
      this._resumePending = false;
      return;
    }
    if (this.ctx.state === "running") {
      this.unlocked = true;
      this._resumePending = false;
      this._detachGestureUnlock();
    } else {
      this.unlocked = false;
      if (!this._suspendedByVisibility && !this._tabHidden) {
        this._bindGestureUnlock();
      }
    }
  };

  AudioEngine.prototype._handleVisibilityHidden = function () {
    this._tabHidden = true;
    this.stopDrawerSlide();
    this.stopShroudPeel();
    if (!this.ctx || this.ctx.state === "closed") {
      return;
    }
    if (this.ctx.state === "running") {
      this._suspendedByVisibility = true;
      var now = this.ctx.currentTime;
      if (this._nodes && this._nodes.masterGain) {
        cancelAndHoldParam(this._nodes.masterGain.gain, now, this.muted ? 0 : this.masterVolume);
        this._nodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.008);
      }
      if (this._visibilitySuspendTimer) {
        global.clearTimeout(this._visibilitySuspendTimer);
      }
      var self = this;
      this._visibilitySuspendTimer = global.setTimeout(function () {
        self._visibilitySuspendTimer = null;
        if (self._tabHidden && self.ctx && self.ctx.state === "running") {
          try {
            var p = self.ctx.suspend();
            if (p && typeof p.catch === "function") {
              p.catch(function () {});
            }
          } catch (e) {}
        }
      }, 35);
    }
  };

  AudioEngine.prototype._handleVisibilityVisible = function () {
    this._tabHidden = false;
    if (this._visibilitySuspendTimer) {
      global.clearTimeout(this._visibilitySuspendTimer);
      this._visibilitySuspendTimer = null;
    }
    if (!this.ctx || this.ctx.state === "closed") {
      return;
    }
    var self = this;
    if (this._suspendedByVisibility && (this.ctx.state === "suspended" || this.ctx.state === "interrupted")) {
      try {
        var p = this.ctx.resume();
        if (p && typeof p.then === "function") {
          p.then(function () {
            self._suspendedByVisibility = false;
            self._syncContextState();
            self._applyMasterGain(0.03);
          }, function () {
            self._suspendedByVisibility = false;
            self._syncContextState();
          });
        } else {
          this._suspendedByVisibility = false;
          this._syncContextState();
          this._applyMasterGain(0.03);
        }
      } catch (e) {
        this._suspendedByVisibility = false;
      }
    } else if (this.ctx.state === "running") {
      this._suspendedByVisibility = false;
      this._applyMasterGain(0.03);
    }
  };

  AudioEngine.prototype._bindVisibilityLifecycle = function () {
    if (this._visibilityBound) {
      return;
    }
    this._visibilityBound = true;
    var self = this;
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      this._visibilityHandler = function () {
        if (document.hidden) {
          self._handleVisibilityHidden();
        } else {
          self._handleVisibilityVisible();
        }
      };
      document.addEventListener("visibilitychange", this._visibilityHandler);
    }
    if (typeof global.addEventListener === "function") {
      this._pageHideHandler = function () {
        self._handleVisibilityHidden();
      };
      this._pageShowHandler = function () {
        if (typeof document === "undefined" || !document.hidden) {
          self._handleVisibilityVisible();
        }
      };
      global.addEventListener("pagehide", this._pageHideHandler);
      global.addEventListener("pageshow", this._pageShowHandler);
    }
  };

  AudioEngine.prototype._resetClosedContext = function () {
    this._persistentSources.length = 0;
    this._persistentNodes.length = 0;
    this._nodes = null;
    this.ctx = null;
    this.unlocked = false;
    this._resumePending = false;
    this._breathApplied = null;
    this._lastAppliedDread = null;
    this._lastAppliedCrimsonAlarm = null;
    this._lastAppliedNightmare = null;
    this._lastAppliedAcousticZone = null;
    this._lastListenerApplied.px = NaN;
  };

  AudioEngine.prototype.unlock = function (silentAttempt) {
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) {
      return false;
    }
    if (this.ctx && this.ctx.state === "closed") {
      this._resetClosedContext();
    }
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch (e) {
        return false;
      }
      var self = this;
      try {
        this.ctx.onstatechange = function () {
          self._syncContextState();
        };
      } catch (e) {}
      this._buildBuffers();
      this._buildGraph();
      this._lastListenerApplied.px = NaN;
      this._applyListenerToContext(true);
    }
    if (this._tabHidden) {
      this._syncContextState();
      return false;
    }
    if (this.ctx.state === "suspended" || this.ctx.state === "interrupted") {
      if (!silentAttempt) {
        this._resumePending = true;
        this._resumePendingUntil = Date.now() + 200;
      }
      try {
        var selfRef = this;
        var p = this.ctx.resume();
        if (p && typeof p.then === "function") {
          p.then(function () {
            selfRef._suspendedByVisibility = false;
            selfRef._syncContextState();
            if (selfRef.ctx && selfRef.ctx.state === "running") {
              selfRef._applyMasterGain(0.02);
            }
          }, function () {
            selfRef._resumePending = false;
            selfRef._syncContextState();
          });
        }
      } catch (e) {
        this._resumePending = false;
      }
    }
    this._syncContextState();
    return this.unlocked;
  };

  AudioEngine.prototype.init = function () {
    return this.unlock();
  };

  AudioEngine.prototype._buildBuffers = function () {
    var ctx = this.ctx;
    var sr = ctx.sampleRate || 44100;
    var len = Math.floor(sr * 2.0);
    var fadeLen = Math.min(Math.floor(sr * 0.04), Math.floor(len * 0.1));
    var totalGen = len + fadeLen;

    var white = ctx.createBuffer(2, len, sr);
    var pink = ctx.createBuffer(2, len, sr);
    var brown = ctx.createBuffer(2, len, sr);

    var wTail = new Float32Array(fadeLen);
    var pTail = new Float32Array(fadeLen);
    var bTail = new Float32Array(fadeLen);

    for (var ch = 0; ch < 2; ch++) {
      var wd = white.getChannelData(ch);
      var pd = pink.getChannelData(ch);
      var bd = brown.getChannelData(ch);
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      var lastOut = 0;
      for (var i = 0; i < totalGen; i++) {
        var w = Math.random() * 2 - 1;

        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        var pVal = clamp((b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11, -1, 1);
        b6 = w * 0.115926;

        lastOut = (lastOut + 0.024 * w) / 1.024;
        var bVal = clamp(lastOut * 3.4, -1, 1);

        if (i < len) {
          wd[i] = w;
          pd[i] = pVal;
          bd[i] = bVal;
        } else {
          var ti = i - len;
          wTail[ti] = w;
          pTail[ti] = pVal;
          bTail[ti] = bVal;
        }
      }
      for (var f = 0; f < fadeLen; f++) {
        var ratio = f / fadeLen;
        var fadeIn = Math.sin(ratio * Math.PI * 0.5);
        var fadeOut = Math.cos(ratio * Math.PI * 0.5);
        wd[f] = clamp(wd[f] * fadeIn + wTail[f] * fadeOut, -1, 1);
        pd[f] = clamp(pd[f] * fadeIn + pTail[f] * fadeOut, -1, 1);
        bd[f] = clamp(bd[f] * fadeIn + bTail[f] * fadeOut, -1, 1);
      }
    }

    var irDuration = 1.65;
    var irLen = Math.floor(sr * irDuration);
    var ir = ctx.createBuffer(2, irLen, sr);
    var earlyTaps = [
      { t: 0.007, g: 0.44 },
      { t: 0.014, g: 0.36 },
      { t: 0.023, g: 0.29 },
      { t: 0.034, g: 0.22 },
      { t: 0.047, g: 0.16 },
      { t: 0.062, g: 0.12 }
    ];
    for (var c = 0; c < 2; c++) {
      var data = ir.getChannelData(c);
      var lp = 0;
      for (var k = 0; k < irLen; k++) {
        var t = k / sr;
        var decay = Math.exp(-3.6 * t);
        var damp = 0.28 + 0.58 * Math.exp(-2.0 * t);
        var raw = (Math.random() * 2 - 1) * decay;
        lp = lp + damp * (raw - lp);
        data[k] = lp * 0.46;
      }
      for (var m = 0; m < earlyTaps.length; m++) {
        var tap = earlyTaps[m];
        var idx = Math.floor((tap.t + c * 0.0021) * sr);
        if (idx < irLen) {
          data[idx] += tap.g * (m % 2 === 0 ? 1 : -0.86);
        }
      }
    }

    var cavDuration = 2.65;
    var cavLen = Math.floor(sr * cavDuration);
    var cavIR = ctx.createBuffer(2, cavLen, sr);
    var cavTaps = [
      { t: 0.016, g: 0.38 },
      { t: 0.031, g: 0.33 },
      { t: 0.052, g: 0.27 },
      { t: 0.076, g: 0.21 },
      { t: 0.104, g: 0.16 },
      { t: 0.138, g: 0.11 }
    ];
    for (var cc = 0; cc < 2; cc++) {
      var cData = cavIR.getChannelData(cc);
      var cLp = 0;
      var cLp2 = 0;
      for (var ck = 0; ck < cavLen; ck++) {
        var ct = ck / sr;
        var cDecay = Math.exp(-2.05 * ct);
        var cDamp = 0.12 + 0.36 * Math.exp(-2.8 * ct);
        var cRaw = (Math.random() * 2 - 1) * cDecay;
        cLp = cLp + cDamp * (cRaw - cLp);
        cLp2 = cLp2 + 0.32 * (cLp - cLp2);
        cData[ck] = cLp2 * 0.54;
      }
      for (var cm = 0; cm < cavTaps.length; cm++) {
        var cTap = cavTaps[cm];
        var cIdx = Math.floor((cTap.t + cc * 0.0037) * sr);
        if (cIdx < cavLen) {
          cData[cIdx] += cTap.g * (cm % 2 === 0 ? 0.92 : -0.82);
        }
      }
    }

    this._buffers.white = white;
    this._buffers.pink = pink;
    this._buffers.brown = brown;
    this._buffers.reverbIR = ir;
    this._buffers.cavernIR = cavIR;
  };

  AudioEngine.prototype._trackPersistentNode = function (node) {
    if (node) {
      this._persistentNodes.push(node);
    }
    return node;
  };

  AudioEngine.prototype._trackPersistentSource = function (src) {
    if (src) {
      this._persistentSources.push(src);
      this._persistentNodes.push(src);
    }
    return src;
  };

  AudioEngine.prototype._buildGraph = function () {
    var ctx = this.ctx;
    var now = ctx.currentTime;
    this._persistentSources.length = 0;
    this._persistentNodes.length = 0;

    var masterGain = this._trackPersistentNode(ctx.createGain());
    masterGain.gain.setValueAtTime((this.muted || this._tabHidden) ? 0 : this.masterVolume, now);

    var dcBlocker = this._trackPersistentNode(ctx.createBiquadFilter());
    dcBlocker.type = "highpass";
    dcBlocker.frequency.setValueAtTime(16.0, now);
    dcBlocker.Q.setValueAtTime(0.707, now);

    var compressor = this._trackPersistentNode(ctx.createDynamicsCompressor());
    compressor.threshold.setValueAtTime(-14, now);
    compressor.knee.setValueAtTime(14, now);
    compressor.ratio.setValueAtTime(4.0, now);
    compressor.attack.setValueAtTime(0.005, now);
    compressor.release.setValueAtTime(0.16, now);

    var softClipper = this._trackPersistentNode(ctx.createWaveShaper());
    softClipper.curve = getSoftClipCurve();
    softClipper.oversample = "none";

    var limiter = this._trackPersistentNode(ctx.createDynamicsCompressor());
    limiter.threshold.setValueAtTime(-1.5, now);
    limiter.knee.setValueAtTime(2.0, now);
    limiter.ratio.setValueAtTime(20, now);
    limiter.attack.setValueAtTime(0.001, now);
    limiter.release.setValueAtTime(0.06, now);

    dcBlocker.connect(compressor);
    compressor.connect(softClipper);
    softClipper.connect(limiter);
    limiter.connect(masterGain);
    masterGain.connect(ctx.destination);

    var breathMuffleFilter = this._trackPersistentNode(ctx.createBiquadFilter());
    breathMuffleFilter.type = "lowpass";
    breathMuffleFilter.frequency.setValueAtTime(this.breathHeld ? 380 : 18500, now);
    breathMuffleFilter.Q.setValueAtTime(this.breathHeld ? 1.4 : 0.707, now);
    breathMuffleFilter.connect(dcBlocker);

    var duckGain = this._trackPersistentNode(ctx.createGain());
    duckGain.gain.setValueAtTime(1.0, now);
    duckGain.connect(breathMuffleFilter);

    var subDroneBus = this._trackPersistentNode(ctx.createGain());
    subDroneBus.gain.setValueAtTime(1.0, now);
    subDroneBus.connect(dcBlocker);

    var internalBodyBus = this._trackPersistentNode(ctx.createGain());
    internalBodyBus.gain.setValueAtTime(1.0, now);
    internalBodyBus.connect(dcBlocker);

    var heartbeatBus = this._trackPersistentNode(ctx.createGain());
    heartbeatBus.gain.setValueAtTime(this.breathHeld ? 2.0 : 1.0, now);
    heartbeatBus.connect(internalBodyBus);

    var ambBus = this._trackPersistentNode(ctx.createGain());
    ambBus.gain.setValueAtTime(1.0, now);
    ambBus.connect(duckGain);

    var initProfile = ACOUSTIC_PROFILES[this.acousticZone] || ACOUSTIC_PROFILES.guard_booth;

    var spatialSfxBus = this._trackPersistentNode(ctx.createGain());
    spatialSfxBus.gain.setValueAtTime(1.0, now);
    var roomToneFilter = this._trackPersistentNode(ctx.createBiquadFilter());
    roomToneFilter.type = "highshelf";
    roomToneFilter.frequency.setValueAtTime(2800, now);
    roomToneFilter.gain.setValueAtTime(initProfile.shelfDb, now);
    spatialSfxBus.connect(roomToneFilter);
    roomToneFilter.connect(duckGain);

    var reverbSendBus = this._trackPersistentNode(ctx.createGain());
    reverbSendBus.gain.setValueAtTime(1.0, now);

    var reverbDuckGain = this._trackPersistentNode(ctx.createGain());
    reverbDuckGain.gain.setValueAtTime(1.0, now);
    reverbDuckGain.connect(duckGain);

    var reverbNode = this._trackPersistentNode(ctx.createConvolver());
    reverbNode.buffer = this._buffers.reverbIR;
    var reverbReturn = this._trackPersistentNode(ctx.createGain());
    reverbReturn.gain.setValueAtTime(initProfile.tileWet, now);
    reverbSendBus.connect(reverbNode);
    reverbNode.connect(reverbReturn);
    reverbReturn.connect(reverbDuckGain);

    var cavernReverbNode = this._trackPersistentNode(ctx.createConvolver());
    cavernReverbNode.buffer = this._buffers.cavernIR;
    var cavernReverbReturn = this._trackPersistentNode(ctx.createGain());
    cavernReverbReturn.gain.setValueAtTime(initProfile.cavernWet, now);
    reverbSendBus.connect(cavernReverbNode);
    cavernReverbNode.connect(cavernReverbReturn);
    cavernReverbReturn.connect(reverbDuckGain);

    var nm = this.nightmareMode;
    var infraOsc1 = this._trackPersistentSource(ctx.createOscillator());
    infraOsc1.type = "sine";
    infraOsc1.frequency.setValueAtTime(nm ? 17.2 : 19.0, now);

    var infraOsc2 = this._trackPersistentSource(ctx.createOscillator());
    infraOsc2.type = "sine";
    infraOsc2.frequency.setValueAtTime(nm ? 17.72 : 19.45, now);

    var infraHarm38 = this._trackPersistentSource(ctx.createOscillator());
    infraHarm38.type = "sine";
    infraHarm38.frequency.setValueAtTime(nm ? 34.4 : 38.0, now);
    var infraHarm38Gain = this._trackPersistentNode(ctx.createGain());
    infraHarm38Gain.gain.setValueAtTime(0.46, now);

    var infraHarm57 = this._trackPersistentSource(ctx.createOscillator());
    infraHarm57.type = "triangle";
    infraHarm57.frequency.setValueAtTime(nm ? 51.6 : 57.0, now);
    var infraHarm57Gain = this._trackPersistentNode(ctx.createGain());
    infraHarm57Gain.gain.setValueAtTime(0.28, now);

    var infraMix = this._trackPersistentNode(ctx.createGain());
    infraMix.gain.setValueAtTime(0.68, now);

    var infraShaper = this._trackPersistentNode(ctx.createWaveShaper());
    infraShaper.curve = getSaturationCurve(2.2);
    infraShaper.oversample = "none";

    var infraLP = this._trackPersistentNode(ctx.createBiquadFilter());
    infraLP.type = "lowpass";
    infraLP.frequency.setValueAtTime(118, now);
    infraLP.Q.setValueAtTime(2.0, now);

    var infraGain = this._trackPersistentNode(ctx.createGain());
    infraGain.gain.setValueAtTime(0.08 + this.dreadLevel * 0.28 + (nm ? 0.05 : 0), now);

    infraOsc1.connect(infraMix);
    infraOsc2.connect(infraMix);
    infraHarm38.connect(infraHarm38Gain);
    infraHarm38Gain.connect(infraMix);
    infraHarm57.connect(infraHarm57Gain);
    infraHarm57Gain.connect(infraMix);
    infraMix.connect(infraShaper);
    infraShaper.connect(infraLP);
    infraLP.connect(infraGain);
    infraGain.connect(subDroneBus);
    infraOsc1.start(now);
    infraOsc2.start(now);
    infraHarm38.start(now);
    infraHarm57.start(now);

    var tensionOscA = this._trackPersistentSource(ctx.createOscillator());
    tensionOscA.type = "sawtooth";
    tensionOscA.frequency.setValueAtTime(nm ? 103.83 : 110.0, now);

    var tensionOscB = this._trackPersistentSource(ctx.createOscillator());
    tensionOscB.type = "sawtooth";
    tensionOscB.frequency.setValueAtTime(nm ? 110.0 : 116.54, now);

    var tensionMix = this._trackPersistentNode(ctx.createGain());
    tensionMix.gain.setValueAtTime(0.32, now);

    var tensionLP = this._trackPersistentNode(ctx.createBiquadFilter());
    tensionLP.type = "lowpass";
    tensionLP.frequency.setValueAtTime(280 + this.dreadLevel * 280 + (nm ? 45 : 0), now);
    tensionLP.Q.setValueAtTime(2.6, now);

    var tensionLfo = this._trackPersistentSource(ctx.createOscillator());
    tensionLfo.type = "sine";
    tensionLfo.frequency.setValueAtTime(0.13, now);
    var tensionLfoDepth = this._trackPersistentNode(ctx.createGain());
    tensionLfoDepth.gain.setValueAtTime(55, now);

    var tensionGain = this._trackPersistentNode(ctx.createGain());
    tensionGain.gain.setValueAtTime(0.08 + this.dreadLevel * 0.28, now);

    tensionOscA.connect(tensionMix);
    tensionOscB.connect(tensionMix);
    tensionMix.connect(tensionLP);
    tensionLfo.connect(tensionLfoDepth);
    tensionLfoDepth.connect(tensionLP.frequency);
    tensionLP.connect(tensionGain);
    tensionGain.connect(subDroneBus);
    tensionOscA.start(now);
    tensionOscB.start(now);
    tensionLfo.start(now);

    var compRatio = Math.pow(2, this.compressorDetuneSemitones / 12);
    var compOscA = this._trackPersistentSource(ctx.createOscillator());
    compOscA.type = "sawtooth";
    compOscA.frequency.setValueAtTime(50.0 * compRatio, now);
    var compGainA = this._trackPersistentNode(ctx.createGain());
    compGainA.gain.setValueAtTime(0.08, now);

    var compOscB = this._trackPersistentSource(ctx.createOscillator());
    compOscB.type = "triangle";
    compOscB.frequency.setValueAtTime(100.0 * compRatio, now);
    var compGainB = this._trackPersistentNode(ctx.createGain());
    compGainB.gain.setValueAtTime(0.05, now);

    var compOscC = this._trackPersistentSource(ctx.createOscillator());
    compOscC.type = "sine";
    compOscC.frequency.setValueAtTime(150.2 * compRatio, now);
    var compGainC = this._trackPersistentNode(ctx.createGain());
    compGainC.gain.setValueAtTime(0.025, now);

    var compLP = this._trackPersistentNode(ctx.createBiquadFilter());
    compLP.type = "lowpass";
    compLP.frequency.setValueAtTime(240, now);
    compLP.Q.setValueAtTime(3.4, now);

    var compLfo = this._trackPersistentSource(ctx.createOscillator());
    compLfo.type = "sine";
    compLfo.frequency.setValueAtTime(0.24, now);
    var compLfoDepth = this._trackPersistentNode(ctx.createGain());
    compLfoDepth.gain.setValueAtTime(0.14, now);

    var compAmGain = this._trackPersistentNode(ctx.createGain());
    compAmGain.gain.setValueAtTime(0.86, now);

    var compMasterGain = this._trackPersistentNode(ctx.createGain());
    compMasterGain.gain.setValueAtTime(this.powerOnline ? 0.65 : 0.0001, now);

    var compPanner = this._trackPersistentNode(this._createRawPanner(this._compressorPos, {
      refDistance: 2.2,
      maxDistance: 24.0,
      rolloffFactor: 1.15
    }));

    compOscA.connect(compGainA);
    compOscB.connect(compGainB);
    compOscC.connect(compGainC);
    compGainA.connect(compLP);
    compGainB.connect(compLP);
    compGainC.connect(compLP);
    compLP.connect(compAmGain);
    compLfo.connect(compLfoDepth);
    compLfoDepth.connect(compAmGain.gain);
    compAmGain.connect(compMasterGain);
    compMasterGain.connect(compPanner);
    compPanner.connect(ambBus);

    compOscA.start(now);
    compOscB.start(now);
    compOscC.start(now);
    compLfo.start(now);

    var roomAirSrc = this._trackPersistentSource(ctx.createBufferSource());
    roomAirSrc.buffer = this._buffers.brown;
    roomAirSrc.loop = true;
    var roomAirBP = this._trackPersistentNode(ctx.createBiquadFilter());
    roomAirBP.type = "bandpass";
    roomAirBP.frequency.setValueAtTime(145, now);
    roomAirBP.Q.setValueAtTime(0.85, now);
    var roomAirGain = this._trackPersistentNode(ctx.createGain());
    roomAirGain.gain.setValueAtTime(0.14, now);
    roomAirSrc.connect(roomAirBP);
    roomAirBP.connect(roomAirGain);
    roomAirGain.connect(ambBus);
    roomAirSrc.start(now);

    var stormSrc = this._trackPersistentSource(ctx.createBufferSource());
    stormSrc.buffer = this._buffers.brown;
    stormSrc.loop = true;
    var stormLP = this._trackPersistentNode(ctx.createBiquadFilter());
    stormLP.type = "lowpass";
    stormLP.frequency.setValueAtTime(96, now);
    stormLP.Q.setValueAtTime(1.8, now);
    var stormLfo = this._trackPersistentSource(ctx.createOscillator());
    stormLfo.type = "sine";
    stormLfo.frequency.setValueAtTime(0.085, now);
    var stormLfoDepth = this._trackPersistentNode(ctx.createGain());
    stormLfoDepth.gain.setValueAtTime(0.06, now);
    var stormGain = this._trackPersistentNode(ctx.createGain());
    stormGain.gain.setValueAtTime(0.16, now);
    stormSrc.connect(stormLP);
    stormLP.connect(stormGain);
    stormLfo.connect(stormLfoDepth);
    stormLfoDepth.connect(stormGain.gain);
    stormGain.connect(ambBus);
    stormSrc.start(now);
    stormLfo.start(now);

    var alarmInit = this.crimsonAlarmLevel;
    var crimsonSubOsc = this._trackPersistentSource(ctx.createOscillator());
    crimsonSubOsc.type = "sine";
    crimsonSubOsc.frequency.setValueAtTime(32.5, now);
    var crimsonThrobLfo = this._trackPersistentSource(ctx.createOscillator());
    crimsonThrobLfo.type = "sine";
    crimsonThrobLfo.frequency.setValueAtTime(0.58 + alarmInit * 0.38, now);
    var crimsonThrobDepth = this._trackPersistentNode(ctx.createGain());
    crimsonThrobDepth.gain.setValueAtTime(0.28, now);
    var crimsonSubAm = this._trackPersistentNode(ctx.createGain());
    crimsonSubAm.gain.setValueAtTime(0.72, now);
    var crimsonSubGain = this._trackPersistentNode(ctx.createGain());
    crimsonSubGain.gain.setValueAtTime(alarmInit > 0.001 ? 0.04 + alarmInit * 0.20 : 0, now);
    crimsonSubOsc.connect(crimsonSubAm);
    crimsonThrobLfo.connect(crimsonThrobDepth);
    crimsonThrobDepth.connect(crimsonSubAm.gain);
    crimsonSubAm.connect(crimsonSubGain);
    crimsonSubGain.connect(subDroneBus);
    crimsonSubOsc.start(now);
    crimsonThrobLfo.start(now);

    var crimsonBulkOscA = this._trackPersistentSource(ctx.createOscillator());
    crimsonBulkOscA.type = "triangle";
    crimsonBulkOscA.frequency.setValueAtTime(132.0, now);
    var crimsonBulkOscB = this._trackPersistentSource(ctx.createOscillator());
    crimsonBulkOscB.type = "sawtooth";
    crimsonBulkOscB.frequency.setValueAtTime(198.5, now);
    var crimsonBulkMix = this._trackPersistentNode(ctx.createGain());
    crimsonBulkMix.gain.setValueAtTime(0.38, now);
    var crimsonBulkLP = this._trackPersistentNode(ctx.createBiquadFilter());
    crimsonBulkLP.type = "lowpass";
    crimsonBulkLP.frequency.setValueAtTime(260 + alarmInit * 280, now);
    crimsonBulkLP.Q.setValueAtTime(2.4, now);
    var crimsonBulkLfo = this._trackPersistentSource(ctx.createOscillator());
    crimsonBulkLfo.type = "sine";
    crimsonBulkLfo.frequency.setValueAtTime(0.42 + alarmInit * 0.26, now);
    var crimsonBulkLfoDepth = this._trackPersistentNode(ctx.createGain());
    crimsonBulkLfoDepth.gain.setValueAtTime(0.32, now);
    var crimsonBulkAm = this._trackPersistentNode(ctx.createGain());
    crimsonBulkAm.gain.setValueAtTime(0.68, now);
    var crimsonBulkGain = this._trackPersistentNode(ctx.createGain());
    crimsonBulkGain.gain.setValueAtTime(alarmInit > 0.001 ? 0.025 + alarmInit * 0.13 : 0, now);
    crimsonBulkOscA.connect(crimsonBulkMix);
    crimsonBulkOscB.connect(crimsonBulkMix);
    crimsonBulkMix.connect(crimsonBulkLP);
    crimsonBulkLP.connect(crimsonBulkAm);
    crimsonBulkLfo.connect(crimsonBulkLfoDepth);
    crimsonBulkLfoDepth.connect(crimsonBulkAm.gain);
    crimsonBulkAm.connect(crimsonBulkGain);
    crimsonBulkGain.connect(ambBus);
    crimsonBulkOscA.start(now);
    crimsonBulkOscB.start(now);
    crimsonBulkLfo.start(now);

    var nwSrc = this._trackPersistentSource(ctx.createBufferSource());
    nwSrc.buffer = this._buffers.pink;
    nwSrc.loop = true;
    var nwF1 = this._trackPersistentNode(ctx.createBiquadFilter());
    nwF1.type = "bandpass";
    nwF1.frequency.setValueAtTime(640, now);
    nwF1.Q.setValueAtTime(4.5, now);
    var nwF2 = this._trackPersistentNode(ctx.createBiquadFilter());
    nwF2.type = "bandpass";
    nwF2.frequency.setValueAtTime(1480, now);
    nwF2.Q.setValueAtTime(5.2, now);
    var nwSweepLfo = this._trackPersistentSource(ctx.createOscillator());
    nwSweepLfo.type = "sine";
    nwSweepLfo.frequency.setValueAtTime(0.11, now);
    var nwSweepD1 = this._trackPersistentNode(ctx.createGain());
    nwSweepD1.gain.setValueAtTime(120, now);
    var nwSweepD2 = this._trackPersistentNode(ctx.createGain());
    nwSweepD2.gain.setValueAtTime(240, now);
    var nwPulseLfo = this._trackPersistentSource(ctx.createOscillator());
    nwPulseLfo.type = "sine";
    nwPulseLfo.frequency.setValueAtTime(0.075, now);
    var nwPulseDepth = this._trackPersistentNode(ctx.createGain());
    nwPulseDepth.gain.setValueAtTime(0.45, now);
    var nwAmGain = this._trackPersistentNode(ctx.createGain());
    nwAmGain.gain.setValueAtTime(0.55, now);
    var nwPanner = this._trackPersistentNode(this._createStereoPanner(0));
    if (nwPanner && nwPanner.pan) {
      var nwPanLfo = this._trackPersistentSource(ctx.createOscillator());
      nwPanLfo.type = "sine";
      nwPanLfo.frequency.setValueAtTime(0.055, now);
      var nwPanDepth = this._trackPersistentNode(ctx.createGain());
      nwPanDepth.gain.setValueAtTime(0.78, now);
      nwPanLfo.connect(nwPanDepth);
      nwPanDepth.connect(nwPanner.pan);
      nwPanLfo.start(now);
    }
    var nightmareWindGain = this._trackPersistentNode(ctx.createGain());
    nightmareWindGain.gain.setValueAtTime(nm ? 0.085 : 0, now);
    var nwWetSend = this._trackPersistentNode(ctx.createGain());
    nwWetSend.gain.setValueAtTime(0.42, now);

    nwSrc.connect(nwF1);
    nwSrc.connect(nwF2);
    nwSweepLfo.connect(nwSweepD1);
    nwSweepD1.connect(nwF1.frequency);
    nwSweepLfo.connect(nwSweepD2);
    nwSweepD2.connect(nwF2.frequency);
    nwF1.connect(nwAmGain);
    nwF2.connect(nwAmGain);
    nwPulseLfo.connect(nwPulseDepth);
    nwPulseDepth.connect(nwAmGain.gain);
    nwAmGain.connect(nwPanner);
    nwPanner.connect(nightmareWindGain);
    nightmareWindGain.connect(ambBus);
    nightmareWindGain.connect(nwWetSend);
    nwWetSend.connect(reverbSendBus);
    nwSrc.start(now);
    nwSweepLfo.start(now);
    nwPulseLfo.start(now);

    var b3PumpOsc1 = this._trackPersistentSource(ctx.createOscillator());
    b3PumpOsc1.type = "sawtooth";
    b3PumpOsc1.frequency.setValueAtTime(42.0, now);
    var b3PumpOsc2 = this._trackPersistentSource(ctx.createOscillator());
    b3PumpOsc2.type = "triangle";
    b3PumpOsc2.frequency.setValueAtTime(84.3, now);
    var b3PumpMix = this._trackPersistentNode(ctx.createGain());
    b3PumpMix.gain.setValueAtTime(0.34, now);
    var b3PumpLP = this._trackPersistentNode(ctx.createBiquadFilter());
    b3PumpLP.type = "lowpass";
    b3PumpLP.frequency.setValueAtTime(145, now);
    b3PumpLP.Q.setValueAtTime(2.4, now);
    var b3PumpLfo = this._trackPersistentSource(ctx.createOscillator());
    b3PumpLfo.type = "sine";
    b3PumpLfo.frequency.setValueAtTime(0.19, now);
    var b3PumpLfoDepth = this._trackPersistentNode(ctx.createGain());
    b3PumpLfoDepth.gain.setValueAtTime(0.18, now);
    var b3PumpAm = this._trackPersistentNode(ctx.createGain());
    b3PumpAm.gain.setValueAtTime(0.82, now);
    var b3PumpGain = this._trackPersistentNode(ctx.createGain());
    b3PumpGain.gain.setValueAtTime(initProfile.pumpHum > 0.001 ? initProfile.pumpHum : 0.0001, now);

    b3PumpOsc1.connect(b3PumpMix);
    b3PumpOsc2.connect(b3PumpMix);
    b3PumpMix.connect(b3PumpLP);
    b3PumpLP.connect(b3PumpAm);
    b3PumpLfo.connect(b3PumpLfoDepth);
    b3PumpLfoDepth.connect(b3PumpAm.gain);
    b3PumpAm.connect(b3PumpGain);
    b3PumpGain.connect(ambBus);
    b3PumpOsc1.start(now);
    b3PumpOsc2.start(now);
    b3PumpLfo.start(now);

    var b3SeepSrc = this._trackPersistentSource(ctx.createBufferSource());
    b3SeepSrc.buffer = this._buffers.pink;
    b3SeepSrc.loop = true;
    var b3SeepBP = this._trackPersistentNode(ctx.createBiquadFilter());
    b3SeepBP.type = "bandpass";
    b3SeepBP.frequency.setValueAtTime(460, now);
    b3SeepBP.Q.setValueAtTime(1.8, now);
    var b3SeepLfo = this._trackPersistentSource(ctx.createOscillator());
    b3SeepLfo.type = "sine";
    b3SeepLfo.frequency.setValueAtTime(0.11, now);
    var b3SeepLfoDepth = this._trackPersistentNode(ctx.createGain());
    b3SeepLfoDepth.gain.setValueAtTime(110, now);
    var b3SeepGain = this._trackPersistentNode(ctx.createGain());
    b3SeepGain.gain.setValueAtTime(initProfile.seepGain > 0.001 ? initProfile.seepGain : 0.0001, now);
    b3SeepSrc.connect(b3SeepBP);
    b3SeepLfo.connect(b3SeepLfoDepth);
    b3SeepLfoDepth.connect(b3SeepBP.frequency);
    b3SeepBP.connect(b3SeepGain);
    b3SeepGain.connect(ambBus);
    b3SeepSrc.start(now);
    b3SeepLfo.start(now);

    this._breathApplied = this.breathHeld;
    this._lastAppliedDread = this.dreadLevel;
    this._lastAppliedCrimsonAlarm = this.crimsonAlarmLevel;
    this._lastAppliedNightmare = this.nightmareMode;
    this._lastAppliedAcousticZone = this.acousticZone;

    this._nodes = {
      masterGain: masterGain,
      dcBlocker: dcBlocker,
      compressor: compressor,
      softClipper: softClipper,
      limiter: limiter,
      breathMuffleFilter: breathMuffleFilter,
      duckGain: duckGain,
      subDroneBus: subDroneBus,
      internalBodyBus: internalBodyBus,
      heartbeatBus: heartbeatBus,
      ambBus: ambBus,
      spatialSfxBus: spatialSfxBus,
      roomToneFilter: roomToneFilter,
      reverbSendBus: reverbSendBus,
      reverbDuckGain: reverbDuckGain,
      reverbNode: reverbNode,
      reverbReturn: reverbReturn,
      cavernReverbNode: cavernReverbNode,
      cavernReverbReturn: cavernReverbReturn,
      infraOsc1: infraOsc1,
      infraOsc2: infraOsc2,
      infraHarm38: infraHarm38,
      infraHarm57: infraHarm57,
      infraGain: infraGain,
      tensionOscA: tensionOscA,
      tensionOscB: tensionOscB,
      tensionLP: tensionLP,
      tensionGain: tensionGain,
      compOscA: compOscA,
      compOscB: compOscB,
      compOscC: compOscC,
      compLP: compLP,
      compMasterGain: compMasterGain,
      compPanner: compPanner,
      roomAirBP: roomAirBP,
      roomAirGain: roomAirGain,
      stormGain: stormGain,
      b3PumpGain: b3PumpGain,
      b3SeepGain: b3SeepGain,
      crimsonThrobLfo: crimsonThrobLfo,
      crimsonSubGain: crimsonSubGain,
      crimsonBulkLP: crimsonBulkLP,
      crimsonBulkLfo: crimsonBulkLfo,
      crimsonBulkGain: crimsonBulkGain,
      nightmareWindGain: nightmareWindGain
    };
  };

  AudioEngine.prototype._createRawPanner = function (worldPos, options) {
    var ctx = this.ctx;
    var opts = options || EMPTY_OPTS;
    var panner = ctx.createPanner();
    try {
      panner.panningModel = "HRTF";
    } catch (e) {
      panner.panningModel = "equalpower";
    }
    panner.distanceModel = opts.distanceModel || "inverse";
    panner.refDistance = clamp(safeNum(opts.refDistance, 1.25), 0.05, 100.0);
    panner.maxDistance = clamp(safeNum(opts.maxDistance, 24.0), panner.refDistance + 0.1, 1000.0);
    panner.rolloffFactor = clamp(safeNum(opts.rolloffFactor, 1.35), 0.0, 20.0);
    var p = this._tmpSpatialPos;
    readVec3Into(worldPos, p, this._listenerPos);
    var now = ctx.currentTime;
    if (panner.positionX) {
      panner.positionX.setValueAtTime(p.x, now);
      panner.positionY.setValueAtTime(p.y, now);
      panner.positionZ.setValueAtTime(p.z, now);
    } else if (typeof panner.setPosition === "function") {
      panner.setPosition(p.x, p.y, p.z);
    }
    return panner;
  };

  AudioEngine.prototype._createStereoPanner = function (panValue) {
    var ctx = this.ctx;
    var safePan = clamp(safeNum(panValue, 0), -1, 1);
    if (typeof ctx.createStereoPanner === "function") {
      var sp = ctx.createStereoPanner();
      sp.pan.setValueAtTime(safePan, ctx.currentTime);
      return sp;
    }
    var panner = ctx.createPanner();
    panner.panningModel = "equalpower";
    var x = safePan;
    var z = -Math.sqrt(Math.max(0.001, 1 - x * x));
    if (panner.positionX) {
      panner.positionX.setValueAtTime(x, ctx.currentTime);
      panner.positionY.setValueAtTime(0, ctx.currentTime);
      panner.positionZ.setValueAtTime(z, ctx.currentTime);
    } else if (typeof panner.setPosition === "function") {
      panner.setPosition(x, 0, z);
    }
    return panner;
  };

  AudioEngine.prototype._acquireVoice = function (priority, maxDurationSec, options) {
    var self = this;
    var opts = options || {};
    var prio = safeNum(priority, 5);
    var persist = Boolean(opts.persist);
    if (this._voices.size >= this.MAX_VOICES) {
      var victim = null;
      this._voices.forEach(function (v) {
        if (v.persist && victim && !victim.persist) {
          return;
        }
        if (!victim || (victim.persist && !v.persist) || v.priority < victim.priority || (v.priority === victim.priority && v.seq < victim.seq)) {
          victim = v;
        }
      });
      if (victim) {
        victim.dispose();
      }
    }

    var voice = {
      seq: ++this._voiceSeq,
      priority: prio,
      persist: persist,
      nodes: [],
      sources: [],
      disposed: false,
      timer: null,
      onDispose: typeof opts.onDispose === "function" ? opts.onDispose : null,
      trackNode: function (node) {
        if (node) {
          this.nodes.push(node);
        }
        return node;
      },
      trackSource: function (src) {
        if (src) {
          this.sources.push(src);
          this.nodes.push(src);
        }
        return src;
      },
      refreshTimeout: function (durSec) {
        if (this.disposed) {
          return;
        }
        if (this.timer) {
          global.clearTimeout(this.timer);
          this.timer = null;
        }
        var ms = Math.max(120, Math.ceil((clamp(safeNum(durSec, 1.0), 0.05, 60.0) + 0.35) * 1000));
        var vRef = this;
        this.timer = global.setTimeout(function () {
          vRef.dispose();
        }, ms);
      },
      dispose: function () {
        if (this.disposed) {
          return;
        }
        this.disposed = true;
        if (this.timer) {
          global.clearTimeout(this.timer);
          this.timer = null;
        }
        for (var i = 0; i < this.sources.length; i++) {
          try {
            this.sources[i].onended = null;
            this.sources[i].stop();
          } catch (e) {}
        }
        for (var j = 0; j < this.nodes.length; j++) {
          try {
            this.nodes[j].disconnect();
          } catch (e) {}
        }
        this.sources.length = 0;
        this.nodes.length = 0;
        self._voices.delete(this);
        if (this.onDispose) {
          var cb = this.onDispose;
          this.onDispose = null;
          try {
            cb(this);
          } catch (e) {}
        }
      }
    };

    this._voices.add(voice);
    if (!persist || maxDurationSec != null) {
      voice.refreshTimeout(safeNum(maxDurationSec, 1.0));
    }
    return voice;
  };

  AudioEngine.prototype._createSpatialRoute = function (voice, worldPos, options) {
    var ctx = this.ctx;
    var opts = options || EMPTY_OPTS;
    var now = ctx.currentTime;

    var p = this._tmpSpatialPos;
    readVec3Into(worldPos, p, this._listenerPos);
    var lp = this._listenerPos;
    var dx = p.x - lp.x;
    var dy = p.y - lp.y;
    var dz = p.z - lp.z;
    var dist = Math.hypot(dx, dy, dz);
    var crossFloor = Math.abs(dy) > 2.35;

    var airCutoff = clamp(16800 - dist * 460, 2200, 16800);
    var cutoff = opts.occluded ? Math.min(airCutoff, 860) : airCutoff;
    if (crossFloor) {
      cutoff = Math.min(cutoff, 680);
    }

    var occFilter = voice.trackNode(ctx.createBiquadFilter());
    occFilter.type = "lowpass";
    occFilter.frequency.setValueAtTime(cutoff, now);
    occFilter.Q.setValueAtTime(crossFloor ? 0.85 : 0.707, now);

    var baseGain = clamp(safeNum(opts.gain, 1.0), 0.0, 2.0);
    if (crossFloor) {
      baseGain *= 0.62;
    }
    var outGain = voice.trackNode(ctx.createGain());
    outGain.gain.setValueAtTime(baseGain, now);

    var panner = voice.trackNode(this._createRawPanner(p, opts));

    occFilter.connect(outGain);
    outGain.connect(panner);
    panner.connect(this._nodes.spatialSfxBus);

    var wetAmount = clamp(safeNum(opts.wet, 0.28), 0.0, 1.5);
    if (wetAmount > 0.001) {
      var distWetScale = clamp(0.78 + dist * 0.075, 0.78, 1.52);
      var wetGain = voice.trackNode(ctx.createGain());
      wetGain.gain.setValueAtTime(clamp(wetAmount * distWetScale, 0.0, 1.65), now);
      outGain.connect(wetGain);
      wetGain.connect(this._nodes.reverbSendBus || this._nodes.reverbNode);
    }

    return {
      input: occFilter,
      gainNode: outGain,
      panner: panner
    };
  };

  AudioEngine.prototype._ensureReady = function () {
    if (this._tabHidden || this._suspendedByVisibility) {
      return false;
    }
    if (!this.ctx || this.ctx.state === "closed") {
      this.unlock(true);
    }
    if (!this.ctx || !this._nodes || this.ctx.state === "closed") {
      return false;
    }
    if (this.ctx.state === "running") {
      return true;
    }
    if (this._resumePending && Date.now() <= this._resumePendingUntil) {
      return true;
    }
    return false;
  };

  AudioEngine.prototype._applyMasterGain = function (timeConstant) {
    if (!this._nodes || !this.ctx || this.ctx.state === "closed") {
      return;
    }
    if (this._tabHidden || this._suspendedByVisibility) {
      return;
    }
    var now = this.ctx.currentTime;
    var target = this.muted ? 0 : this.masterVolume;
    cancelAndHoldParam(this._nodes.masterGain.gain, now, target);
    this._nodes.masterGain.gain.setTargetAtTime(target, now, safeNum(timeConstant, 0.025));
  };

  AudioEngine.prototype.setVolume = function (value) {
    this.masterVolume = clamp(safeNum(value, this.masterVolume), 0, 1);
    this._applyMasterGain(0.025);
  };

  AudioEngine.prototype.setMuted = function (muted) {
    this.muted = Boolean(muted);
    this._applyMasterGain(0.02);
  };

  AudioEngine.prototype.toggleMute = function () {
    this.setMuted(!this.muted);
    return this.muted;
  };

  AudioEngine.prototype._resolveAcousticZoneFromPos = function (x, y, z) {
    if (x >= 6.80 && x <= 10.60 && z >= -7.80 && z <= -2.00) {
      return "b2_b3_stairwell";
    }
    if (x >= 6.80 && x <= 9.60 && z >= 5.00 && z <= 7.80) {
      return "b2_b3_elevator";
    }
    if (y < -0.8) {
      if (x >= -4.00 && x <= 4.00 && z >= 0.40 && z <= 5.00) {
        return "b3_pump_room";
      }
      if (x >= -4.00 && x <= 4.00 && z >= -5.00 && z < 0.40) {
        return "b3_old_morgue";
      }
      if (x >= -11.80 && x <= -6.80 && z >= -4.80 && z <= 3.60) {
        return "b3_ash_vault";
      }
      return "b3_corridor";
    }
    if (x >= -3.20 && x <= 3.20 && z >= 7.80 && z <= 11.80) {
      return "guard_booth";
    }
    if (x >= -4.00 && x <= 4.00 && z >= -5.00 && z <= 0.50) {
      return "cold_storage";
    }
    if (x >= -4.00 && x <= 4.00 && z > 0.50 && z <= 5.00) {
      return "autopsy_wash";
    }
    if (x >= -12.80 && x <= -6.80 && z >= -4.50 && z <= 4.50) {
      return "farewell_hall";
    }
    if (x >= -9.60 && x <= 0.80 && z >= -14.95 && z <= -7.80) {
      return "furnace_room";
    }
    if (x >= 6.80 && x <= 12.60 && z >= -1.60 && z <= 4.60) {
      return "archive_room";
    }
    return "corridor_b2";
  };

  AudioEngine.prototype._applyAcousticZone = function (zoneId, force) {
    var zone = ACOUSTIC_PROFILES[zoneId] ? zoneId : "corridor_b2";
    this.acousticZone = zone;
    if (!this._nodes || !this.ctx || this.ctx.state === "closed") {
      return;
    }
    if (!force && this._lastAppliedAcousticZone === zone) {
      return;
    }
    this._lastAppliedAcousticZone = zone;
    var prof = ACOUSTIC_PROFILES[zone];
    var now = this.ctx.currentTime;
    var n = this._nodes;
    var tc = force ? 0.06 : 0.38;
    if (n.reverbReturn) {
      n.reverbReturn.gain.setTargetAtTime(prof.tileWet, now, tc);
    }
    if (n.cavernReverbReturn) {
      n.cavernReverbReturn.gain.setTargetAtTime(prof.cavernWet, now, tc);
    }
    if (n.roomToneFilter) {
      n.roomToneFilter.gain.setTargetAtTime(prof.shelfDb, now, tc);
    }
    if (n.roomAirBP) {
      n.roomAirBP.frequency.setTargetAtTime(prof.airFreq, now, tc);
    }
    if (n.roomAirGain) {
      n.roomAirGain.gain.setTargetAtTime(prof.airGain, now, tc);
    }
    if (n.b3PumpGain) {
      n.b3PumpGain.gain.setTargetAtTime(prof.pumpHum > 0.001 ? prof.pumpHum : 0.0001, now, tc * 1.15);
    }
    if (n.b3SeepGain) {
      n.b3SeepGain.gain.setTargetAtTime(prof.seepGain > 0.001 ? prof.seepGain : 0.0001, now, tc * 1.15);
    }
  };

  AudioEngine.prototype.setRoomContext = function (roomId, floor) {
    if (typeof roomId === "string" && ACOUSTIC_PROFILES[roomId]) {
      this._explicitRoomOverride = roomId;
      this._applyAcousticZone(roomId, false);
      return;
    }
    this._explicitRoomOverride = null;
    if (floor === 1) {
      this._applyAcousticZone("b3_corridor", false);
    } else {
      var p = this._listenerPos;
      this._applyAcousticZone(this._resolveAcousticZoneFromPos(p.x, p.y, p.z), false);
    }
  };

  AudioEngine.prototype.setListener = function (pos, forward, up) {
    readVec3Into(pos, this._listenerPos, this._listenerPos);
    readVec3Into(forward, this._listenerForward, this._listenerForward);
    normalizeInto(this._listenerForward, 0, 0, -1);
    readVec3Into(up, this._listenerUp, DEFAULT_UP);
    normalizeInto(this._listenerUp, 0, 1, 0);
    var f = this._listenerForward;
    var u = this._listenerUp;
    var r = this._listenerRight;
    r.x = f.y * u.z - f.z * u.y;
    r.y = f.z * u.x - f.x * u.z;
    r.z = f.x * u.y - f.y * u.x;
    normalizeInto(r, 1, 0, 0);
    this._applyListenerToContext(false);
    if (!this._explicitRoomOverride) {
      var p = this._listenerPos;
      var zone = this._resolveAcousticZoneFromPos(p.x, p.y, p.z);
      if (zone !== this._lastAppliedAcousticZone) {
        this._applyAcousticZone(zone, false);
      }
    }
  };

  AudioEngine.prototype._applyListenerToContext = function (force) {
    if (!this.ctx || !this.ctx.listener || this.ctx.state === "closed") {
      return;
    }
    var p = this._listenerPos;
    var f = this._listenerForward;
    var u = this._listenerUp;
    var last = this._lastListenerApplied;
    if (
      !force &&
      Math.abs(p.x - last.px) < 1e-4 &&
      Math.abs(p.y - last.py) < 1e-4 &&
      Math.abs(p.z - last.pz) < 1e-4 &&
      Math.abs(f.x - last.fx) < 1e-4 &&
      Math.abs(f.y - last.fy) < 1e-4 &&
      Math.abs(f.z - last.fz) < 1e-4 &&
      Math.abs(u.x - last.ux) < 1e-4 &&
      Math.abs(u.y - last.uy) < 1e-4 &&
      Math.abs(u.z - last.uz) < 1e-4
    ) {
      return;
    }
    last.px = p.x; last.py = p.y; last.pz = p.z;
    last.fx = f.x; last.fy = f.y; last.fz = f.z;
    last.ux = u.x; last.uy = u.y; last.uz = u.z;

    var l = this.ctx.listener;
    var now = this.ctx.currentTime;
    try {
      if (l.positionX && l.forwardX && l.upX) {
        if (force) {
          l.positionX.setValueAtTime(p.x, now);
          l.positionY.setValueAtTime(p.y, now);
          l.positionZ.setValueAtTime(p.z, now);
          l.forwardX.setValueAtTime(f.x, now);
          l.forwardY.setValueAtTime(f.y, now);
          l.forwardZ.setValueAtTime(f.z, now);
          l.upX.setValueAtTime(u.x, now);
          l.upY.setValueAtTime(u.y, now);
          l.upZ.setValueAtTime(u.z, now);
        } else {
          l.positionX.setTargetAtTime(p.x, now, 0.015);
          l.positionY.setTargetAtTime(p.y, now, 0.015);
          l.positionZ.setTargetAtTime(p.z, now, 0.015);
          l.forwardX.setTargetAtTime(f.x, now, 0.015);
          l.forwardY.setTargetAtTime(f.y, now, 0.015);
          l.forwardZ.setTargetAtTime(f.z, now, 0.015);
          l.upX.setTargetAtTime(u.x, now, 0.015);
          l.upY.setTargetAtTime(u.y, now, 0.015);
          l.upZ.setTargetAtTime(u.z, now, 0.015);
        }
      } else {
        if (typeof l.setPosition === "function") {
          l.setPosition(p.x, p.y, p.z);
        }
        if (typeof l.setOrientation === "function") {
          l.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z);
        }
      }
    } catch (e) {}
  };

  AudioEngine.prototype.setCompressorPosition = function (worldPos) {
    this._compressorPos = toVec3(worldPos, this._compressorPos);
    if (this._nodes && this._nodes.compPanner && this.ctx && this.ctx.state !== "closed") {
      var p = this._compressorPos;
      var now = this.ctx.currentTime;
      if (this._nodes.compPanner.positionX) {
        this._nodes.compPanner.positionX.setValueAtTime(p.x, now);
        this._nodes.compPanner.positionY.setValueAtTime(p.y, now);
        this._nodes.compPanner.positionZ.setValueAtTime(p.z, now);
      } else if (typeof this._nodes.compPanner.setPosition === "function") {
        this._nodes.compPanner.setPosition(p.x, p.y, p.z);
      }
    }
  };

  AudioEngine.prototype._resolvePanValue = function (sideOrPan, fallbackPan) {
    if (typeof sideOrPan === "number" && Number.isFinite(sideOrPan)) {
      return clamp(sideOrPan, -1, 1);
    }
    if (sideOrPan === "left") {
      return -0.82;
    }
    if (sideOrPan === "right") {
      return 0.82;
    }
    return fallbackPan != null ? clamp(safeNum(fallbackPan, 0), -1, 1) : 0;
  };

  AudioEngine.prototype.setDreadLevel = function (level01) {
    var next = clamp(safeNum(level01, this.dreadLevel), 0, 1);
    this.dreadLevel = next;
    if (this._nodes && this.ctx && this.ctx.state !== "closed") {
      if (this._lastAppliedDread !== null && Math.abs(next - this._lastAppliedDread) < 1e-4) {
        return;
      }
      this._lastAppliedDread = next;
      var now = this.ctx.currentTime;
      var nmBoost = this.nightmareMode ? 0.05 : 0;
      var lpBoost = this.nightmareMode ? 45 : 0;
      var subTarget = 0.08 + next * 0.28 + nmBoost;
      this._nodes.infraGain.gain.setTargetAtTime(subTarget, now, 0.22);
      if (this._nodes.tensionGain) {
        this._nodes.tensionGain.gain.setTargetAtTime(0.08 + next * 0.28, now, 0.25);
      }
      if (this._nodes.tensionLP) {
        this._nodes.tensionLP.frequency.setTargetAtTime(280 + next * 280 + lpBoost, now, 0.25);
      }
    }
  };

  AudioEngine.prototype.setCrimsonAlarm = function (intensity) {
    var raw = (intensity && typeof intensity === "object")
      ? (intensity.intensity != null ? intensity.intensity : (intensity.alarmActive ? 0.8 : 0))
      : intensity;
    var next = clamp(safeNum(raw, 0), 0, 1);
    this.crimsonAlarmLevel = next;
    if (!this._nodes || !this.ctx || this.ctx.state === "closed") {
      return;
    }
    if (this._lastAppliedCrimsonAlarm !== null && Math.abs(next - this._lastAppliedCrimsonAlarm) < 1e-3) {
      return;
    }
    this._lastAppliedCrimsonAlarm = next;
    var now = this.ctx.currentTime;
    var n = this._nodes;
    var active = next > 0.001;
    if (n.crimsonSubGain) {
      cancelAndHoldParam(n.crimsonSubGain.gain, now, 0, 0);
      n.crimsonSubGain.gain.setTargetAtTime(active ? 0.04 + next * 0.20 : 0, now, active ? 0.18 : 0.12);
    }
    if (n.crimsonThrobLfo) {
      n.crimsonThrobLfo.frequency.setTargetAtTime(0.58 + next * 0.38, now, 0.25);
    }
    if (n.crimsonBulkGain) {
      cancelAndHoldParam(n.crimsonBulkGain.gain, now, 0, 0);
      n.crimsonBulkGain.gain.setTargetAtTime(active ? 0.025 + next * 0.13 : 0, now, active ? 0.20 : 0.12);
    }
    if (n.crimsonBulkLP) {
      n.crimsonBulkLP.frequency.setTargetAtTime(260 + next * 280, now, 0.24);
    }
    if (n.crimsonBulkLfo) {
      n.crimsonBulkLfo.frequency.setTargetAtTime(0.42 + next * 0.26, now, 0.25);
    }
  };

  AudioEngine.prototype.setNightmareAudioMode = function (enabled) {
    var next = Boolean(enabled);
    this.nightmareMode = next;
    if (!this._nodes || !this.ctx || this.ctx.state === "closed") {
      return;
    }
    if (this._lastAppliedNightmare === next) {
      return;
    }
    this._lastAppliedNightmare = next;
    var now = this.ctx.currentTime;
    var n = this._nodes;
    if (n.infraOsc1) {
      n.infraOsc1.frequency.setTargetAtTime(next ? 17.2 : 19.0, now, 0.45);
    }
    if (n.infraOsc2) {
      n.infraOsc2.frequency.setTargetAtTime(next ? 17.72 : 19.45, now, 0.45);
    }
    if (n.infraHarm38) {
      n.infraHarm38.frequency.setTargetAtTime(next ? 34.4 : 38.0, now, 0.45);
    }
    if (n.infraHarm57) {
      n.infraHarm57.frequency.setTargetAtTime(next ? 51.6 : 57.0, now, 0.45);
    }
    if (n.tensionOscA) {
      n.tensionOscA.frequency.setTargetAtTime(next ? 103.83 : 110.0, now, 0.45);
    }
    if (n.tensionOscB) {
      n.tensionOscB.frequency.setTargetAtTime(next ? 110.0 : 116.54, now, 0.45);
    }
    if (n.nightmareWindGain) {
      cancelAndHoldParam(n.nightmareWindGain.gain, now, 0, 0);
      n.nightmareWindGain.gain.setTargetAtTime(next ? 0.085 : 0, now, next ? 0.55 : 0.22);
    }
    this._lastAppliedDread = null;
    this.setDreadLevel(this.dreadLevel);
  };

  AudioEngine.prototype.setPulseBPM = function (bpm) {
    this.pulseBPM = clamp(safeNum(bpm, this.pulseBPM), 62, 165);
  };

  AudioEngine.prototype.setCompressorDetune = function (semitones) {
    this.compressorDetuneSemitones = clamp(safeNum(semitones, 0), -12, 4);
    if (!this._nodes || !this.ctx || !this.powerOnline || this.ctx.state === "closed") {
      return;
    }
    var ratio = Math.pow(2, this.compressorDetuneSemitones / 12);
    var now = this.ctx.currentTime;
    this._nodes.compOscA.frequency.setTargetAtTime(50.0 * ratio, now, 0.35);
    this._nodes.compOscB.frequency.setTargetAtTime(100.0 * ratio, now, 0.35);
    this._nodes.compOscC.frequency.setTargetAtTime(150.2 * ratio, now, 0.35);
  };

  AudioEngine.prototype.setBreathHold = function (active, exhausted) {
    var next = Boolean(active);
    var changed = next !== this.breathHeld;
    this.breathHeld = next;
    if (!changed && this._breathApplied === next) {
      return;
    }
    if (!this._ensureReady()) {
      return;
    }
    this._breathApplied = next;
    var now = this.ctx.currentTime;
    var filter = this._nodes.breathMuffleFilter;
    var hb = this._nodes.heartbeatBus;

    if (next) {
      cancelAndHoldParam(filter.frequency, now, 18500, 60);
      cancelAndHoldParam(filter.Q, now, 0.707, 0.1);
      cancelAndHoldParam(hb.gain, now, 1.0, 0.001);
      filter.frequency.exponentialRampToValueAtTime(380, now + 0.12);
      filter.Q.setTargetAtTime(1.4, now, 0.04);
      hb.gain.setTargetAtTime(2.0, now, 0.08);
      if (changed) {
        this._playBreathInhale(false);
      }
    } else {
      cancelAndHoldParam(filter.frequency, now, 380, 60);
      cancelAndHoldParam(filter.Q, now, 1.4, 0.1);
      cancelAndHoldParam(hb.gain, now, 2.0, 0.001);
      filter.frequency.exponentialRampToValueAtTime(18500, now + 0.18);
      filter.Q.setTargetAtTime(0.707, now, 0.06);
      hb.gain.setTargetAtTime(1.0, now, 0.12);
      if (changed && exhausted) {
        this._playBreathInhale(true);
      }
    }
  };

  AudioEngine.prototype._playBreathInhale = function (exhausted) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = exhausted ? 0.65 : 0.28;
    var voice = this._acquireVoice(7, dur + 0.1);

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.pink;
    src.loop = true;

    var f1 = voice.trackNode(ctx.createBiquadFilter());
    f1.type = "bandpass";
    f1.frequency.setValueAtTime(exhausted ? 560 : 510, now);
    f1.Q.setValueAtTime(4.0, now);

    var f2 = voice.trackNode(ctx.createBiquadFilter());
    f2.type = "bandpass";
    f2.frequency.setValueAtTime(exhausted ? 1650 : 1480, now);
    f2.Q.setValueAtTime(5.0, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    if (exhausted) {
      env.gain.linearRampToValueAtTime(0.36, now + 0.05);
      env.gain.exponentialRampToValueAtTime(0.14, now + 0.28);
      env.gain.linearRampToValueAtTime(0.32, now + 0.36);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    } else {
      env.gain.linearRampToValueAtTime(0.14, now + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    }

    src.connect(f1);
    src.connect(f2);
    f1.connect(env);
    f2.connect(env);
    env.connect(this._nodes.internalBodyBus);

    src.onended = function () {
      voice.dispose();
    };
    src.start(now);
    src.stop(now + dur + 0.015);
  };

  AudioEngine.prototype.update = function (dt) {
    var safeDt = clamp(safeNum(dt, 0), 0, 0.25);
    if (this._tabHidden || this._suspendedByVisibility || !this.ctx || !this._nodes || this.ctx.state !== "running") {
      return;
    }
    var interval = 60 / clamp(this.pulseBPM, 62, 165);
    this._heartbeatTimer += safeDt;
    if (this._heartbeatTimer >= interval) {
      this._heartbeatTimer = this._heartbeatTimer % interval;
      var intensity = clamp((this.pulseBPM - 62) / 103, 0, 1);
      if (this.breathHeld || this.pulseBPM >= 68 || this.dreadLevel >= 0.12) {
        this.playHeartbeat(Math.max(intensity, this.breathHeld ? 0.35 : 0.14));
      }
    }

    if (this.ambientAutoEvents && !this.breathHeld && this._voices.size < this.MAX_VOICES - 5) {
      this._ambientEventTimer -= safeDt;
      if (this._ambientEventTimer <= 0) {
        var nextDelay = 11.0 + Math.random() * 10.0 - this.dreadLevel * 4.5;
        this._ambientEventTimer = clamp(nextDelay, 5.5, 22.0);
        var roll = Math.random();
        var angle = Math.random() * Math.PI * 2;
        var dist = 3.2 + Math.random() * 4.5;
        var evPos = this._tmpEvPos;
        evPos.x = this._listenerPos.x + Math.cos(angle) * dist;
        evPos.y = (this._listenerPos.y - 1.2) + Math.random() * 2.1;
        evPos.z = this._listenerPos.z + Math.sin(angle) * dist;
        var inB3 = this._listenerPos.y < -0.8;
        if (roll < (inB3 ? 0.30 : 0.45)) {
          this.playAmbientCreak(evPos);
        } else if (roll < (inB3 ? 0.80 : 0.78)) {
          this.playWaterDrip(evPos);
        } else if (this.dreadLevel > (this.nightmareMode ? 0.15 : 0.25)) {
          this.playDistantWhisper(Math.random() < 0.5 ? -0.78 : 0.78);
        }
      }
    }
  };

  AudioEngine.prototype.playHeartbeat = function (intensity01) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var inten = intensity01 != null ? clamp(safeNum(intensity01, 0.2), 0, 1) : clamp((this.pulseBPM - 62) / 103, 0, 1);
    var baseGain = 0.085 + inten * 0.27;
    var beatInterval = 60 / clamp(this.pulseBPM, 62, 165);
    var dubDelay = Math.min(0.185, beatInterval * 0.30);
    var totalDur = dubDelay + 0.15;

    var voice = this._acquireVoice(3, totalDur + 0.06);

    var lp = voice.trackNode(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(215 + inten * 75, now);
    lp.connect(this._nodes.heartbeatBus);

    var lubOsc = voice.trackSource(ctx.createOscillator());
    lubOsc.type = "sine";
    lubOsc.frequency.setValueAtTime(64, now);
    lubOsc.frequency.exponentialRampToValueAtTime(33, now + 0.095);
    var lubEnv = voice.trackNode(ctx.createGain());
    lubEnv.gain.setValueAtTime(0.0001, now);
    lubEnv.gain.linearRampToValueAtTime(baseGain, now + 0.012);
    lubEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    lubOsc.connect(lubEnv);
    lubEnv.connect(lp);

    var thumpOsc = voice.trackSource(ctx.createOscillator());
    thumpOsc.type = "triangle";
    thumpOsc.frequency.setValueAtTime(95, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(48, now + 0.082);
    var thumpEnv = voice.trackNode(ctx.createGain());
    thumpEnv.gain.setValueAtTime(0.0001, now);
    thumpEnv.gain.linearRampToValueAtTime(baseGain * 0.56, now + 0.008);
    thumpEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    thumpOsc.connect(thumpEnv);
    thumpEnv.connect(lp);

    var dubTime = now + dubDelay;
    var dubOsc = voice.trackSource(ctx.createOscillator());
    dubOsc.type = "sine";
    dubOsc.frequency.setValueAtTime(84, dubTime);
    dubOsc.frequency.exponentialRampToValueAtTime(42, dubTime + 0.078);
    var dubEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(dubEnv.gain, now, dubTime);
    dubEnv.gain.linearRampToValueAtTime(baseGain * 0.82, dubTime + 0.01);
    dubEnv.gain.exponentialRampToValueAtTime(0.0001, dubTime + 0.095);
    dubOsc.connect(dubEnv);
    dubEnv.connect(lp);

    var arterialFactor = this.dreadLevel > 0.65 ? clamp((this.dreadLevel - 0.65) / 0.35, 0, 1) : 0;
    if (arterialFactor > 0.01) {
      var rushStart = now + 0.015;
      var rushDur = clamp(dubDelay + 0.065, 0.12, 0.23);
      var rushSrc = voice.trackSource(ctx.createBufferSource());
      rushSrc.buffer = this._buffers.brown;
      var rushBP = voice.trackNode(ctx.createBiquadFilter());
      rushBP.type = "bandpass";
      rushBP.Q.setValueAtTime(2.1, rushStart);
      rushBP.frequency.setValueAtTime(165, rushStart);
      rushBP.frequency.exponentialRampToValueAtTime(320, rushStart + rushDur * 0.38);
      rushBP.frequency.exponentialRampToValueAtTime(125, rushStart + rushDur);
      var rushEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(rushEnv.gain, now, rushStart);
      rushEnv.gain.linearRampToValueAtTime(0.075 + 0.095 * arterialFactor, rushStart + rushDur * 0.30);
      rushEnv.gain.exponentialRampToValueAtTime(0.0001, rushStart + rushDur);
      rushSrc.connect(rushBP);
      rushBP.connect(rushEnv);
      rushEnv.connect(lp);
      rushSrc.start(rushStart, Math.random() * 1.1, rushDur + 0.01);

      var artSub = voice.trackSource(ctx.createOscillator());
      artSub.type = "sine";
      artSub.frequency.setValueAtTime(44, now);
      artSub.frequency.exponentialRampToValueAtTime(27, now + 0.13);
      var artSubEnv = voice.trackNode(ctx.createGain());
      artSubEnv.gain.setValueAtTime(0.0001, now);
      artSubEnv.gain.linearRampToValueAtTime(baseGain * 0.28 * arterialFactor, now + 0.02);
      artSubEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      artSub.connect(artSubEnv);
      artSubEnv.connect(lp);
      artSub.start(now);
      artSub.stop(now + 0.15);
    }

    dubOsc.onended = function () {
      voice.dispose();
    };
    lubOsc.start(now);
    lubOsc.stop(now + 0.115);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.095);
    dubOsc.start(dubTime);
    dubOsc.stop(dubTime + 0.105);
  };

  AudioEngine.prototype.triggerPowerBlackout = function (breakerPos, spinDownSec) {
    this.powerOnline = false;
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = clamp(safeNum(spinDownSec, 1.8), 0.8, 3.2);
    var bPos = toVec3(breakerPos, this._breakerPos);

    var arcVoice = this._acquireVoice(9, 0.45);
    var arcRoute = this._createSpatialRoute(arcVoice, bPos, { gain: 0.9, wet: 0.35, refDistance: 2.0 });

    var arcSrc = arcVoice.trackSource(ctx.createBufferSource());
    arcSrc.buffer = this._buffers.white;
    var arcBP = arcVoice.trackNode(ctx.createBiquadFilter());
    arcBP.type = "bandpass";
    arcBP.frequency.setValueAtTime(1850, now);
    arcBP.Q.setValueAtTime(4.5, now);
    var arcEnv = arcVoice.trackNode(ctx.createGain());
    arcEnv.gain.setValueAtTime(0.0001, now);
    arcEnv.gain.linearRampToValueAtTime(0.75, now + 0.003);
    arcEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    arcSrc.connect(arcBP);
    arcBP.connect(arcEnv);
    arcEnv.connect(arcRoute.input);

    var boxOsc = arcVoice.trackSource(ctx.createOscillator());
    boxOsc.type = "triangle";
    boxOsc.frequency.setValueAtTime(85, now);
    boxOsc.frequency.exponentialRampToValueAtTime(34, now + 0.19);
    var boxEnv = arcVoice.trackNode(ctx.createGain());
    boxEnv.gain.setValueAtTime(0.0001, now);
    boxEnv.gain.linearRampToValueAtTime(0.55, now + 0.006);
    boxEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    boxOsc.connect(boxEnv);
    boxEnv.connect(arcRoute.input);

    boxOsc.onended = function () {
      arcVoice.dispose();
    };
    arcSrc.start(now);
    arcSrc.stop(now + 0.045);
    boxOsc.start(now);
    boxOsc.stop(now + 0.26);

    var n = this._nodes;
    cancelAndHoldParam(n.compOscA.frequency, now, 50.0, 12.0);
    cancelAndHoldParam(n.compOscB.frequency, now, 100.0, 24.0);
    cancelAndHoldParam(n.compOscC.frequency, now, 150.2, 36.0);
    cancelAndHoldParam(n.compLP.frequency, now, 240.0, 50.0);
    cancelAndHoldParam(n.compMasterGain.gain, now, 0.65, 0.0005);

    n.compOscA.frequency.exponentialRampToValueAtTime(11.0, now + dur);
    n.compOscB.frequency.exponentialRampToValueAtTime(22.0, now + dur);
    n.compOscC.frequency.exponentialRampToValueAtTime(33.0, now + dur);
    n.compLP.frequency.exponentialRampToValueAtTime(45.0, now + dur);
    n.compMasterGain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.08);
  };

  AudioEngine.prototype.triggerPowerRestore = function (breakerPos, spinUpSec) {
    this.powerOnline = true;
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = clamp(safeNum(spinUpSec, 1.5), 0.5, 2.8);
    var ratio = Math.pow(2, this.compressorDetuneSemitones / 12);
    var bPos = toVec3(breakerPos, this._breakerPos);

    var relayVoice = this._acquireVoice(8, 0.34);
    var relayRoute = this._createSpatialRoute(relayVoice, bPos, { gain: 0.85, wet: 0.32, refDistance: 2.0 });
    var relayOsc = relayVoice.trackSource(ctx.createOscillator());
    relayOsc.type = "triangle";
    relayOsc.frequency.setValueAtTime(118, now);
    relayOsc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    var relayEnv = relayVoice.trackNode(ctx.createGain());
    relayEnv.gain.setValueAtTime(0.0001, now);
    relayEnv.gain.linearRampToValueAtTime(0.68, now + 0.005);
    relayEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    relayOsc.connect(relayEnv);
    relayEnv.connect(relayRoute.input);
    relayOsc.onended = function () {
      relayVoice.dispose();
    };
    relayOsc.start(now);
    relayOsc.stop(now + 0.20);

    var n = this._nodes;
    cancelAndHoldParam(n.compOscA.frequency, now, 14.0, 11.0);
    cancelAndHoldParam(n.compOscB.frequency, now, 28.0, 22.0);
    cancelAndHoldParam(n.compOscC.frequency, now, 42.0, 33.0);
    cancelAndHoldParam(n.compLP.frequency, now, 55.0, 45.0);
    cancelAndHoldParam(n.compMasterGain.gain, now, 0.0005, 0.0005);

    n.compOscA.frequency.exponentialRampToValueAtTime(50.0 * ratio, now + dur);
    n.compOscB.frequency.exponentialRampToValueAtTime(100.0 * ratio, now + dur);
    n.compOscC.frequency.exponentialRampToValueAtTime(150.2 * ratio, now + dur);
    n.compLP.frequency.exponentialRampToValueAtTime(240.0, now + dur);
    n.compMasterGain.gain.linearRampToValueAtTime(0.65, now + dur);
  };

  AudioEngine.prototype.triggerVacuumDrop = function (durationSec) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = clamp(safeNum(durationSec, 2.5), 0.6, 6.0);
    var amb = this._nodes.ambBus.gain;
    var rev = (this._nodes.reverbDuckGain || this._nodes.reverbReturn).gain;

    cancelAndHoldParam(amb, now, 1.0, 0.004);
    cancelAndHoldParam(rev, now, 1.0, 0.008);

    amb.exponentialRampToValueAtTime(0.004, now + 0.035);
    rev.exponentialRampToValueAtTime(0.012, now + 0.035);

    amb.setValueAtTime(0.004, now + dur);
    rev.setValueAtTime(0.012, now + dur);

    amb.exponentialRampToValueAtTime(1.0, now + dur + 0.85);
    rev.exponentialRampToValueAtTime(1.0, now + dur + 0.85);
  };

  AudioEngine.prototype._computeBehindEarPos = function (side, distance, yHeight) {
    var dist = clamp(safeNum(distance, 1.65), 0.1, 30.0);
    var angleDeg = side === "left" ? -14 : (side === "right" ? 14 : 0);
    var rad = (angleDeg * Math.PI) / 180;
    var backX = -this._listenerForward.x;
    var backZ = -this._listenerForward.z;
    var backLen = Math.hypot(backX, backZ);
    if (!Number.isFinite(backLen) || backLen < 1e-4) {
      backX = 0;
      backZ = 1;
    } else {
      backX /= backLen;
      backZ /= backLen;
    }
    var rx = backZ;
    var rz = -backX;
    var cosA = Math.cos(rad);
    var sinA = Math.sin(rad);
    var dx = backX * cosA + rx * sinA;
    var dz = backZ * cosA + rz * sinA;
    return {
      x: this._listenerPos.x + dx * dist,
      y: safeNum(yHeight, 0.05),
      z: this._listenerPos.z + dz * dist
    };
  };

  AudioEngine.prototype.playWetBarefootStep = function (worldPos, options) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var opts = options || {};
    var pos;
    if (!worldPos || opts.behindEar) {
      pos = this._computeBehindEarPos(opts.behindEar || "right", safeNum(opts.distance, 1.65), 0.05);
    } else {
      pos = toVec3(worldPos, this._listenerPos);
    }

    var gainScale = clamp(safeNum(opts.gain, 1.12), 0.05, 1.8);
    var voice = this._acquireVoice(8, 0.24);
    var route = this._createSpatialRoute(voice, pos, {
      occluded: Boolean(opts.occluded),
      gain: gainScale,
      wet: 0.48,
      refDistance: 1.45,
      maxDistance: 24.0,
      rolloffFactor: 1.22
    });

    var heelOsc = voice.trackSource(ctx.createOscillator());
    heelOsc.type = "sine";
    heelOsc.frequency.setValueAtTime(96 + (Math.random() - 0.5) * 10, now);
    heelOsc.frequency.exponentialRampToValueAtTime(41, now + 0.052);
    var heelEnv = voice.trackNode(ctx.createGain());
    heelEnv.gain.setValueAtTime(0.0001, now);
    heelEnv.gain.linearRampToValueAtTime(0.62, now + 0.004);
    heelEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.056);
    heelOsc.connect(heelEnv);
    heelEnv.connect(route.input);

    var slapTime = now + 0.014;
    var slapSrc = voice.trackSource(ctx.createBufferSource());
    slapSrc.buffer = this._buffers.pink;
    var slapBP = voice.trackNode(ctx.createBiquadFilter());
    slapBP.type = "bandpass";
    slapBP.frequency.setValueAtTime(1380 + (Math.random() - 0.5) * 160, slapTime);
    slapBP.Q.setValueAtTime(3.4, slapTime);
    var slapPeak = voice.trackNode(ctx.createBiquadFilter());
    slapPeak.type = "peaking";
    slapPeak.frequency.setValueAtTime(3900, slapTime);
    slapPeak.gain.setValueAtTime(7.0, slapTime);
    slapPeak.Q.setValueAtTime(2.0, slapTime);
    var slapEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(slapEnv.gain, now, slapTime);
    slapEnv.gain.linearRampToValueAtTime(0.76, slapTime + 0.005);
    slapEnv.gain.exponentialRampToValueAtTime(0.0001, slapTime + 0.036);
    slapSrc.connect(slapBP);
    slapBP.connect(slapPeak);
    slapPeak.connect(slapEnv);
    slapEnv.connect(route.input);

    var drop1Time = now + 0.045;
    var drop1 = voice.trackSource(ctx.createOscillator());
    drop1.type = "sine";
    drop1.frequency.setValueAtTime(2750, drop1Time);
    drop1.frequency.exponentialRampToValueAtTime(3100, drop1Time + 0.01);
    var drop1Env = voice.trackNode(ctx.createGain());
    anchorGainZero(drop1Env.gain, now, drop1Time);
    drop1Env.gain.linearRampToValueAtTime(0.11, drop1Time + 0.002);
    drop1Env.gain.exponentialRampToValueAtTime(0.0001, drop1Time + 0.012);
    drop1.connect(drop1Env);
    drop1Env.connect(route.input);

    var drop2Time = now + 0.082;
    var drop2 = voice.trackSource(ctx.createOscillator());
    drop2.type = "sine";
    drop2.frequency.setValueAtTime(3420, drop2Time);
    drop2.frequency.exponentialRampToValueAtTime(3850, drop2Time + 0.01);
    var drop2Env = voice.trackNode(ctx.createGain());
    anchorGainZero(drop2Env.gain, now, drop2Time);
    drop2Env.gain.linearRampToValueAtTime(0.085, drop2Time + 0.002);
    drop2Env.gain.exponentialRampToValueAtTime(0.0001, drop2Time + 0.013);
    drop2.connect(drop2Env);
    drop2Env.connect(route.input);

    drop2.onended = function () {
      voice.dispose();
    };

    heelOsc.start(now);
    heelOsc.stop(now + 0.06);
    slapSrc.start(slapTime, Math.random() * 1.4, 0.045);
    drop1.start(drop1Time);
    drop1.stop(drop1Time + 0.014);
    drop2.start(drop2Time);
    drop2.stop(drop2Time + 0.015);
  };

  AudioEngine.prototype.cancelBehindSteps = function () {
    this._behindStepTimers.forEach(function (tid) {
      global.clearTimeout(tid);
    });
    this._behindStepTimers.clear();
  };

  AudioEngine.prototype.playBehindBarefootSequence = function (options) {
    var self = this;
    var opts = options || {};
    var count = Math.round(clamp(safeNum(opts.steps, 2), 1, 6));
    var startDist = clamp(safeNum(opts.startDistance, 1.55), 0.2, 20.0);
    var endDist = clamp(safeNum(opts.endDistance, 0.35), 0.2, 20.0);
    var intervalMs = clamp(safeNum(opts.intervalMs, 390), 80, 3000);
    var initialDelayMs = clamp(safeNum(opts.initialDelayMs, 55), 0, 3000);
    var startSide = opts.startSide || "left";
    var localTimers = [];

    for (var i = 0; i < count; i++) {
      (function (idx) {
        var frac = count > 1 ? idx / (count - 1) : 1;
        var dist = startDist + (endDist - startDist) * frac;
        var side = (idx % 2 === 0) ? startSide : (startSide === "left" ? "right" : "left");
        var tid = global.setTimeout(function () {
          self._behindStepTimers.delete(tid);
          self.playWetBarefootStep(null, {
            behindEar: side,
            distance: dist,
            gain: 0.72 + frac * 0.34
          });
        }, initialDelayMs + idx * intervalMs);
        localTimers.push(tid);
        self._behindStepTimers.add(tid);
      })(i);
    }

    return {
      cancel: function () {
        for (var j = 0; j < localTimers.length; j++) {
          global.clearTimeout(localTimers[j]);
          self._behindStepTimers.delete(localTimers[j]);
        }
        localTimers.length = 0;
      }
    };
  };

  AudioEngine.prototype._resolveFootstepSurface = function (mode, surfaceHint) {
    var hint = typeof surfaceHint === "string" ? surfaceHint : "";
    if (hint === "concrete_stairs" || hint === "stairs" || mode === "stairs") {
      return "concrete_stairs";
    }
    if (hint === "metal_grate" || hint === "grate" || hint === "metal" || mode === "grate" || mode === "metal") {
      return "metal_grate";
    }
    if (hint === "flooded_water" || hint === "flooded" || hint === "water" || mode === "flooded" || mode === "water") {
      return "flooded_water";
    }
    if (hint === "wet_tile" || mode === "wet_tile") {
      return "wet_tile";
    }
    var p = this._listenerPos;
    var zone = this.acousticZone || this._resolveAcousticZoneFromPos(p.x, p.y, p.z);
    if (zone === "b2_b3_stairwell") {
      return "concrete_stairs";
    }
    if (zone === "b2_b3_elevator") {
      return "metal_grate";
    }
    if (zone === "furnace_room" && p.x >= -6.4 && p.x <= -3.8 && p.z <= -9.0) {
      return "metal_grate";
    }
    if (zone === "b3_pump_room" && (p.x >= 1.35 || p.z >= 3.55)) {
      return "metal_grate";
    }
    if (mode === "puddle" || p.y < -0.8) {
      return p.y < -0.8 ? "flooded_water" : "wet_tile";
    }
    return "cold_tile";
  };

  AudioEngine.prototype.playPlayerFootstep = function (mode, stepIndex, surfaceHint) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var type = mode || "normal";
    var isSprint = type === "sprint" || surfaceHint === "sprint";
    var surface = this._resolveFootstepSurface(type, surfaceHint);
    var isFlooded = surface === "flooded_water";
    var isWetTile = surface === "wet_tile";
    var isGrate = surface === "metal_grate";
    var isStairs = surface === "concrete_stairs";
    var panOffset = ((stepIndex || 0) % 2 === 0 ? -0.15 : 0.15);
    var sprintGain = isSprint ? 1.32 : 1.0;
    var pitchJitter = 0.94 + Math.random() * 0.12;

    var dur = isFlooded ? 0.30 : (isWetTile ? 0.23 : (isGrate ? 0.20 : 0.16));
    var voice = this._acquireVoice(4, dur + 0.06);
    var panner = voice.trackNode(this._createStereoPanner(panOffset));
    panner.connect(this._nodes.spatialSfxBus);

    var wetLevel = isStairs ? 0.48 : (isFlooded ? 0.42 : (isGrate ? 0.36 : (isSprint ? 0.36 : 0.24)));
    var wetSend = voice.trackNode(ctx.createGain());
    wetSend.gain.setValueAtTime(wetLevel, now);
    panner.connect(wetSend);
    wetSend.connect(this._nodes.reverbSendBus || this._nodes.reverbNode);

    var soleOsc = voice.trackSource(ctx.createOscillator());
    soleOsc.type = isGrate ? "triangle" : "sine";
    var soleStartF = isFlooded ? 92 : (isStairs ? 156 : (isGrate ? 132 : (isSprint ? 136 : 114)));
    var soleEndF = isFlooded ? 36 : (isStairs ? 54 : 46);
    soleOsc.frequency.setValueAtTime(soleStartF * pitchJitter, now);
    soleOsc.frequency.exponentialRampToValueAtTime(soleEndF, now + 0.054);
    var soleEnv = voice.trackNode(ctx.createGain());
    soleEnv.gain.setValueAtTime(0.0001, now);
    soleEnv.gain.linearRampToValueAtTime((isStairs ? 0.28 : (isFlooded ? 0.20 : 0.22)) * sprintGain, now + 0.004);
    soleEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);
    soleOsc.connect(soleEnv);
    soleEnv.connect(panner);

    if (isFlooded) {
      var wadeSrc = voice.trackSource(ctx.createBufferSource());
      wadeSrc.buffer = this._buffers.pink;
      var wadeBP = voice.trackNode(ctx.createBiquadFilter());
      wadeBP.type = "bandpass";
      wadeBP.frequency.setValueAtTime(1480 * pitchJitter, now);
      wadeBP.frequency.exponentialRampToValueAtTime(520, now + 0.21);
      wadeBP.Q.setValueAtTime(1.35, now);
      var wadeEnv = voice.trackNode(ctx.createGain());
      wadeEnv.gain.setValueAtTime(0.0001, now);
      wadeEnv.gain.linearRampToValueAtTime(0.32 * sprintGain, now + 0.012);
      wadeEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      wadeSrc.connect(wadeBP);
      wadeBP.connect(wadeEnv);
      wadeEnv.connect(panner);

      var sprayStart = now + 0.018;
      var spraySrc = voice.trackSource(ctx.createBufferSource());
      spraySrc.buffer = this._buffers.white;
      var sprayBP = voice.trackNode(ctx.createBiquadFilter());
      sprayBP.type = "bandpass";
      sprayBP.frequency.setValueAtTime(2750 * pitchJitter, sprayStart);
      sprayBP.Q.setValueAtTime(1.15, sprayStart);
      var sprayEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(sprayEnv.gain, now, sprayStart);
      sprayEnv.gain.linearRampToValueAtTime(0.24 * sprintGain, sprayStart + 0.022);
      sprayEnv.gain.exponentialRampToValueAtTime(0.0001, sprayStart + 0.23);
      spraySrc.connect(sprayBP);
      sprayBP.connect(sprayEnv);
      sprayEnv.connect(panner);

      var dropT = now + 0.095;
      var dropOsc = voice.trackSource(ctx.createOscillator());
      dropOsc.type = "sine";
      var df = 2450 + Math.random() * 520;
      dropOsc.frequency.setValueAtTime(df, dropT);
      dropOsc.frequency.exponentialRampToValueAtTime(df * 1.38, dropT + 0.018);
      var dropEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(dropEnv.gain, now, dropT);
      dropEnv.gain.linearRampToValueAtTime(0.075 * sprintGain, dropT + 0.003);
      dropEnv.gain.exponentialRampToValueAtTime(0.0001, dropT + 0.028);
      dropOsc.connect(dropEnv);
      dropEnv.connect(panner);

      spraySrc.onended = function () {
        voice.dispose();
      };
      soleOsc.start(now);
      soleOsc.stop(now + 0.068);
      wadeSrc.start(now, Math.random() * 1.2, 0.23);
      spraySrc.start(sprayStart, Math.random() * 1.2, 0.24);
      dropOsc.start(dropT);
      dropOsc.stop(dropT + 0.032);
      return;
    }

    if (isGrate) {
      var ring1 = voice.trackSource(ctx.createOscillator());
      ring1.type = "triangle";
      ring1.frequency.setValueAtTime(415 * pitchJitter, now);
      ring1.frequency.exponentialRampToValueAtTime(360 * pitchJitter, now + 0.14);
      var ring2 = voice.trackSource(ctx.createOscillator());
      ring2.type = "sine";
      ring2.frequency.setValueAtTime(1185 * pitchJitter, now);
      ring2.frequency.exponentialRampToValueAtTime(1060 * pitchJitter, now + 0.12);
      var ringEnv = voice.trackNode(ctx.createGain());
      ringEnv.gain.setValueAtTime(0.0001, now);
      ringEnv.gain.linearRampToValueAtTime(0.19 * sprintGain, now + 0.003);
      ringEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      ring1.connect(ringEnv);
      ring2.connect(ringEnv);
      ringEnv.connect(panner);

      var scuffSrc = voice.trackSource(ctx.createBufferSource());
      scuffSrc.buffer = this._buffers.white;
      var scuffBP = voice.trackNode(ctx.createBiquadFilter());
      scuffBP.type = "bandpass";
      scuffBP.frequency.setValueAtTime(2880 * pitchJitter, now);
      scuffBP.Q.setValueAtTime(3.6, now);
      var scuffEnv = voice.trackNode(ctx.createGain());
      scuffEnv.gain.setValueAtTime(0.0001, now);
      scuffEnv.gain.linearRampToValueAtTime(0.18 * sprintGain, now + 0.004);
      scuffEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);
      scuffSrc.connect(scuffBP);
      scuffBP.connect(scuffEnv);
      scuffEnv.connect(panner);

      ring1.onended = function () {
        voice.dispose();
      };
      soleOsc.start(now);
      soleOsc.stop(now + 0.068);
      ring1.start(now);
      ring1.stop(now + 0.17);
      ring2.start(now);
      ring2.stop(now + 0.13);
      scuffSrc.start(now, Math.random() * 1.2, 0.08);
      return;
    }

    var clickSrc = voice.trackSource(ctx.createBufferSource());
    clickSrc.buffer = this._buffers.pink;
    var clickBP = voice.trackNode(ctx.createBiquadFilter());
    clickBP.type = "bandpass";
    var clickFreq = isWetTile ? 1320 : (isStairs ? 1180 : 2120);
    clickBP.frequency.setValueAtTime(clickFreq * pitchJitter, now);
    clickBP.Q.setValueAtTime(isWetTile ? 1.5 : (isStairs ? 1.9 : 3.0), now);
    var clickEnv = voice.trackNode(ctx.createGain());
    clickEnv.gain.setValueAtTime(0.0001, now);
    clickEnv.gain.linearRampToValueAtTime((isWetTile ? 0.30 : (isStairs ? 0.24 : 0.16)) * sprintGain, now + 0.005);
    clickEnv.gain.exponentialRampToValueAtTime(0.0001, now + (isWetTile ? 0.15 : 0.062));
    clickSrc.connect(clickBP);
    clickBP.connect(clickEnv);
    clickEnv.connect(panner);

    if (isWetTile) {
      var wetStart = now + 0.014;
      var splashSrc = voice.trackSource(ctx.createBufferSource());
      splashSrc.buffer = this._buffers.white;
      var splashHP = voice.trackNode(ctx.createBiquadFilter());
      splashHP.type = "bandpass";
      splashHP.frequency.setValueAtTime(3050 * pitchJitter, wetStart);
      splashHP.Q.setValueAtTime(1.3, wetStart);
      var splashEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(splashEnv.gain, now, wetStart);
      splashEnv.gain.linearRampToValueAtTime(0.22 * sprintGain, wetStart + 0.016);
      splashEnv.gain.exponentialRampToValueAtTime(0.0001, wetStart + 0.18);
      splashSrc.connect(splashHP);
      splashHP.connect(splashEnv);
      splashEnv.connect(panner);
      splashSrc.onended = function () {
        voice.dispose();
      };
      splashSrc.start(wetStart, Math.random() * 1.2, 0.19);
    } else {
      var toeTime = now + (isSprint ? 0.016 : 0.022);
      var toeSrc = voice.trackSource(ctx.createBufferSource());
      toeSrc.buffer = this._buffers.pink;
      var toeBP = voice.trackNode(ctx.createBiquadFilter());
      toeBP.type = "bandpass";
      toeBP.frequency.setValueAtTime((isStairs ? 2380 : 1580) * pitchJitter, toeTime);
      toeBP.Q.setValueAtTime(2.4, toeTime);
      var toeEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(toeEnv.gain, now, toeTime);
      toeEnv.gain.linearRampToValueAtTime((isStairs ? 0.16 : 0.11) * sprintGain, toeTime + 0.006);
      toeEnv.gain.exponentialRampToValueAtTime(0.0001, toeTime + 0.048);
      toeSrc.connect(toeBP);
      toeBP.connect(toeEnv);
      toeEnv.connect(panner);
      toeSrc.onended = function () {
        voice.dispose();
      };
      toeSrc.start(toeTime, Math.random() * 1.3, 0.056);
    }

    soleOsc.start(now);
    soleOsc.stop(now + 0.068);
    clickSrc.start(now, Math.random() * 1.4, isWetTile ? 0.17 : 0.072);
  };

  AudioEngine.prototype.playDrawerGasketPop = function (worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(7, 0.25);
    var route = this._createSpatialRoute(voice, worldPos, { gain: 0.85, wet: 0.30 });

    var sealOsc = voice.trackSource(ctx.createOscillator());
    sealOsc.type = "sine";
    sealOsc.frequency.setValueAtTime(135, now);
    sealOsc.frequency.exponentialRampToValueAtTime(52, now + 0.085);
    var sealEnv = voice.trackNode(ctx.createGain());
    sealEnv.gain.setValueAtTime(0.0001, now);
    sealEnv.gain.linearRampToValueAtTime(0.58, now + 0.006);
    sealEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    sealOsc.connect(sealEnv);
    sealEnv.connect(route.input);

    var frostSrc = voice.trackSource(ctx.createBufferSource());
    frostSrc.buffer = this._buffers.white;
    var frostHP = voice.trackNode(ctx.createBiquadFilter());
    frostHP.type = "bandpass";
    frostHP.frequency.setValueAtTime(4800, now);
    frostHP.Q.setValueAtTime(2.6, now);
    var frostEnv = voice.trackNode(ctx.createGain());
    frostEnv.gain.setValueAtTime(0.0001, now);
    frostEnv.gain.linearRampToValueAtTime(0.32, now + 0.015);
    frostEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    frostSrc.connect(frostHP);
    frostHP.connect(frostEnv);
    frostEnv.connect(route.input);

    frostSrc.onended = function () {
      voice.dispose();
    };
    sealOsc.start(now);
    sealOsc.stop(now + 0.12);
    frostSrc.start(now, Math.random() * 1.3, 0.15);
  };

  AudioEngine.prototype.playDrawerLatch = function (worldPos, isJam) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(7, 0.36);
    var route = this._createSpatialRoute(voice, worldPos, { gain: isJam ? 0.96 : 0.78, wet: 0.35 });

    var mod = voice.trackSource(ctx.createOscillator());
    mod.type = "sine";
    mod.frequency.setValueAtTime(isJam ? 1940 : 2410, now);
    var modGain = voice.trackNode(ctx.createGain());
    modGain.gain.setValueAtTime(520, now);
    modGain.gain.exponentialRampToValueAtTime(15, now + 0.26);

    var car = voice.trackSource(ctx.createOscillator());
    car.type = "sine";
    car.frequency.setValueAtTime(isJam ? 710 : 884, now);
    var carEnv = voice.trackNode(ctx.createGain());
    carEnv.gain.setValueAtTime(0.0001, now);
    carEnv.gain.linearRampToValueAtTime(0.48, now + 0.003);
    carEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);

    mod.connect(modGain);
    modGain.connect(car.frequency);
    car.connect(carEnv);
    carEnv.connect(route.input);

    var thud = voice.trackSource(ctx.createOscillator());
    thud.type = "triangle";
    thud.frequency.setValueAtTime(84, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.12);
    var thudEnv = voice.trackNode(ctx.createGain());
    thudEnv.gain.setValueAtTime(0.0001, now);
    thudEnv.gain.linearRampToValueAtTime(0.62, now + 0.004);
    thudEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    thud.connect(thudEnv);
    thudEnv.connect(route.input);

    car.onended = function () {
      voice.dispose();
    };
    mod.start(now);
    mod.stop(now + 0.28);
    car.start(now);
    car.stop(now + 0.28);
    thud.start(now);
    thud.stop(now + 0.16);
  };

  AudioEngine.prototype.playDrawerSlide = function (action, worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var act = action || "open";
    var pos = toVec3(worldPos, this._drawer04Pos);
    if (act === "open") {
      this.playDrawerGasketPop(pos);
    }

    var dur = act === "jam" ? 0.34 : 0.72;
    var voice = this._acquireVoice(7, dur + 0.32);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.78, wet: 0.34 });

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.pink;
    src.loop = true;

    var p1 = voice.trackNode(ctx.createBiquadFilter());
    p1.type = "peaking";
    p1.frequency.setValueAtTime(580, now);
    p1.frequency.linearRampToValueAtTime(840, now + dur * 0.5);
    p1.frequency.linearRampToValueAtTime(620, now + dur);
    p1.Q.setValueAtTime(9.5, now);
    p1.gain.setValueAtTime(12, now);

    var p2 = voice.trackNode(ctx.createBiquadFilter());
    p2.type = "peaking";
    p2.frequency.setValueAtTime(2120, now);
    p2.frequency.linearRampToValueAtTime(2780, now + dur * 0.45);
    p2.frequency.linearRampToValueAtTime(2180, now + dur);
    p2.Q.setValueAtTime(13.0, now);
    p2.gain.setValueAtTime(10, now);

    var hp = voice.trackNode(ctx.createBiquadFilter());
    hp.type = "highpass";
    hp.frequency.setValueAtTime(340, now);

    var rattleLfo = voice.trackSource(ctx.createOscillator());
    rattleLfo.type = "sine";
    rattleLfo.frequency.setValueAtTime(34, now);
    var rattleDepth = voice.trackNode(ctx.createGain());
    rattleDepth.gain.setValueAtTime(0.45, now);
    var amGain = voice.trackNode(ctx.createGain());
    amGain.gain.setValueAtTime(1.0, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.32, now + 0.08);
    env.gain.linearRampToValueAtTime(0.28, now + dur - 0.1);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(hp);
    hp.connect(p1);
    p1.connect(p2);
    p2.connect(amGain);
    rattleLfo.connect(rattleDepth);
    rattleDepth.connect(amGain.gain);
    amGain.connect(env);
    env.connect(route.input);

    src.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 0.8);
    src.stop(now + dur + 0.015);
    rattleLfo.start(now);
    rattleLfo.stop(now + dur + 0.015);

    var self = this;
    var latchTid = global.setTimeout(function () {
      self._pendingTimers.delete(latchTid);
      self.playDrawerLatch(pos, act === "jam");
    }, Math.floor(dur * 920));
    this._pendingTimers.add(latchTid);
  };

  AudioEngine.prototype.updateDrawerSlide = function (velocity, zPull, worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var speed = Math.abs(safeNum(velocity, 0));
    if (speed < 0.04) {
      this.stopDrawerSlide();
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var pos = toVec3(worldPos, this._drawer04Pos);

    if (!this._drawerSlideLoop || this._drawerSlideLoop.voice.disposed) {
      var self = this;
      var voice = this._acquireVoice(6, 4.0, {
        onDispose: function (v) {
          if (self._drawerSlideLoop && self._drawerSlideLoop.voice === v) {
            self._drawerSlideLoop = null;
          }
        }
      });
      var route = this._createSpatialRoute(voice, pos, { gain: 0.72, wet: 0.32 });
      var src = voice.trackSource(ctx.createBufferSource());
      src.buffer = this._buffers.pink;
      src.loop = true;

      var hp = voice.trackNode(ctx.createBiquadFilter());
      hp.type = "highpass";
      hp.frequency.setValueAtTime(360, now);

      var p1 = voice.trackNode(ctx.createBiquadFilter());
      p1.type = "peaking";
      p1.Q.setValueAtTime(9.5, now);
      p1.gain.setValueAtTime(12, now);

      var p2 = voice.trackNode(ctx.createBiquadFilter());
      p2.type = "peaking";
      p2.Q.setValueAtTime(13.0, now);
      p2.gain.setValueAtTime(10, now);

      var env = voice.trackNode(ctx.createGain());
      env.gain.setValueAtTime(0.001, now);

      src.connect(hp);
      hp.connect(p1);
      p1.connect(p2);
      p2.connect(env);
      env.connect(route.input);
      src.start(now);

      this._drawerSlideLoop = { voice: voice, route: route, p1: p1, p2: p2, env: env, lastTouch: now };
    }

    var lp = this._drawerSlideLoop;
    if (now - lp.lastTouch >= 1.0) {
      lp.lastTouch = now;
      lp.voice.refreshTimeout(3.5);
    }
    var vClamped = clamp(speed, 0, 2.5);
    lp.p1.frequency.setTargetAtTime(580 + vClamped * 260, now, 0.03);
    lp.p2.frequency.setTargetAtTime(2120 + vClamped * 640, now, 0.03);
    lp.env.gain.setTargetAtTime(clamp(0.08 + vClamped * 0.24, 0.02, 0.42), now, 0.04);
    if (lp.route.panner.positionX) {
      lp.route.panner.positionX.setTargetAtTime(pos.x, now, 0.03);
      lp.route.panner.positionY.setTargetAtTime(pos.y, now, 0.03);
      lp.route.panner.positionZ.setTargetAtTime(pos.z, now, 0.03);
    }
  };

  AudioEngine.prototype.stopDrawerSlide = function (immediate) {
    if (!this._drawerSlideLoop) {
      return;
    }
    var lp = this._drawerSlideLoop;
    this._drawerSlideLoop = null;
    if (immediate || !this.ctx || this.ctx.state !== "running") {
      lp.voice.dispose();
      return;
    }
    try {
      var now = this.ctx.currentTime;
      cancelAndHoldParam(lp.env.gain, now, 0.1, 0.0001);
      lp.env.gain.setTargetAtTime(0.0001, now, 0.025);
    } catch (e) {}
    var self = this;
    var tid = global.setTimeout(function () {
      self._pendingTimers.delete(tid);
      lp.voice.dispose();
    }, 110);
    this._pendingTimers.add(tid);
  };

  AudioEngine.prototype.playShroudPeel = function (intensity, isYank) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var inten = clamp(safeNum(intensity, 0.7), 0.15, 1.0);
    var dur = isYank ? 0.24 : 0.56;
    var voice = this._acquireVoice(7, dur + 0.1);

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.pink;
    src.loop = true;

    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.Q.setValueAtTime(isYank ? 1.4 : 1.9, now);
    if (isYank) {
      bp.frequency.setValueAtTime(900, now);
      bp.frequency.exponentialRampToValueAtTime(3200, now + dur);
    } else {
      bp.frequency.setValueAtTime(2700 + inten * 900, now);
      bp.frequency.linearRampToValueAtTime(2700 + inten * 1900, now + dur);
    }

    var stickLfo = voice.trackSource(ctx.createOscillator());
    stickLfo.type = "sawtooth";
    stickLfo.frequency.setValueAtTime(24 + Math.random() * 6, now);
    var stickGain = voice.trackNode(ctx.createGain());
    stickGain.gain.setValueAtTime(0.32, now);
    var amGain = voice.trackNode(ctx.createGain());
    amGain.gain.setValueAtTime(1.0, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime((isYank ? 0.42 : 0.24) * inten, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    var wetSrc = voice.trackSource(ctx.createBufferSource());
    wetSrc.buffer = this._buffers.white;
    var wetBP = voice.trackNode(ctx.createBiquadFilter());
    wetBP.type = "bandpass";
    wetBP.frequency.setValueAtTime(1420, now);
    wetBP.Q.setValueAtTime(5.2, now);
    var wetEnv = voice.trackNode(ctx.createGain());
    wetEnv.gain.setValueAtTime(0.0001, now);
    wetEnv.gain.linearRampToValueAtTime(0.14 * inten, now + 0.04);
    wetEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.7);

    src.connect(bp);
    bp.connect(amGain);
    stickLfo.connect(stickGain);
    stickGain.connect(amGain.gain);
    amGain.connect(env);
    env.connect(this._nodes.spatialSfxBus);

    wetSrc.connect(wetBP);
    wetBP.connect(wetEnv);
    wetEnv.connect(this._nodes.spatialSfxBus);

    src.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 1.2);
    src.stop(now + dur + 0.015);
    stickLfo.start(now);
    stickLfo.stop(now + dur + 0.015);
    wetSrc.start(now, Math.random() * 1.2, dur * 0.72 + 0.015);
  };

  AudioEngine.prototype.updateShroudPeel = function (dragSpeed) {
    if (!this._ensureReady()) {
      return;
    }
    var spd = clamp(Math.abs(safeNum(dragSpeed, 0)), 0, 1.5);
    if (spd < 0.03) {
      this.stopShroudPeel();
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    if (!this._shroudPeelLoop || this._shroudPeelLoop.voice.disposed) {
      var self = this;
      var voice = this._acquireVoice(6, 4.0, {
        onDispose: function (v) {
          if (self._shroudPeelLoop && self._shroudPeelLoop.voice === v) {
            self._shroudPeelLoop = null;
          }
        }
      });
      var src = voice.trackSource(ctx.createBufferSource());
      src.buffer = this._buffers.pink;
      src.loop = true;

      var bp = voice.trackNode(ctx.createBiquadFilter());
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2700, now);
      bp.Q.setValueAtTime(1.9, now);

      var lfo = voice.trackSource(ctx.createOscillator());
      lfo.type = "triangle";
      lfo.frequency.setValueAtTime(24, now);
      var lfoGain = voice.trackNode(ctx.createGain());
      lfoGain.gain.setValueAtTime(0.28, now);
      var amGain = voice.trackNode(ctx.createGain());
      amGain.gain.setValueAtTime(1.0, now);

      var env = voice.trackNode(ctx.createGain());
      env.gain.setValueAtTime(0.001, now);

      src.connect(bp);
      bp.connect(amGain);
      lfo.connect(lfoGain);
      lfoGain.connect(amGain.gain);
      amGain.connect(env);
      env.connect(this._nodes.spatialSfxBus);

      src.start(now);
      lfo.start(now);
      this._shroudPeelLoop = { voice: voice, bp: bp, env: env, lastTouch: now };
    }
    var lp = this._shroudPeelLoop;
    if (now - lp.lastTouch >= 1.0) {
      lp.lastTouch = now;
      lp.voice.refreshTimeout(3.5);
    }
    lp.bp.frequency.setTargetAtTime(2700 + spd * 1900, now, 0.03);
    lp.env.gain.setTargetAtTime(clamp(0.06 + spd * 0.22, 0.02, 0.30), now, 0.04);
  };

  AudioEngine.prototype.stopShroudPeel = function (immediate) {
    if (!this._shroudPeelLoop) {
      return;
    }
    var lp = this._shroudPeelLoop;
    this._shroudPeelLoop = null;
    if (immediate || !this.ctx || this.ctx.state !== "running") {
      lp.voice.dispose();
      return;
    }
    try {
      var now = this.ctx.currentTime;
      cancelAndHoldParam(lp.env.gain, now, 0.08, 0.0001);
      lp.env.gain.setTargetAtTime(0.0001, now, 0.025);
    } catch (e) {}
    var self = this;
    var tid = global.setTimeout(function () {
      self._pendingTimers.delete(tid);
      lp.voice.dispose();
    }, 100);
    this._pendingTimers.add(tid);
  };

  AudioEngine.prototype.playEyeOpenWetClick = function (side) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(8, 0.14);
    var panVal = this._resolvePanValue(side, -0.65);
    var panner = voice.trackNode(this._createStereoPanner(panVal));
    panner.connect(this._nodes.internalBodyBus);

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.white;
    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1620, now);
    bp.frequency.exponentialRampToValueAtTime(2950, now + 0.025);
    bp.Q.setValueAtTime(6.0, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.38, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    src.connect(bp);
    bp.connect(env);
    env.connect(panner);
    src.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 1.4, 0.055);
  };

  AudioEngine.prototype.playCervicalSnap = function (worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(8, 0.25);
    var route = this._createSpatialRoute(voice, toVec3(worldPos, this._listenerPos), { gain: 0.78, wet: 0.35 });

    var times = [0, 0.048];
    for (var i = 0; i < times.length; i++) {
      var t = now + times[i];
      var src = voice.trackSource(ctx.createBufferSource());
      src.buffer = this._buffers.white;
      var bp = voice.trackNode(ctx.createBiquadFilter());
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(i === 0 ? 780 : 1240, t);
      bp.Q.setValueAtTime(3.2, t);
      var env = voice.trackNode(ctx.createGain());
      anchorGainZero(env.gain, now, t);
      env.gain.linearRampToValueAtTime(i === 0 ? 0.55 : 0.42, t + 0.004);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
      src.connect(bp);
      bp.connect(env);
      env.connect(route.input);
      if (i === times.length - 1) {
        src.onended = function () {
          voice.dispose();
        };
      }
      src.start(t, Math.random() * 1.3, 0.05);
    }
  };

  AudioEngine.prototype._playSingleInternalBang = function (worldPos, occluded, gainScale) {
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(9, 0.58);
    var route = this._createSpatialRoute(voice, worldPos, {
      occluded: Boolean(occluded),
      gain: gainScale != null ? gainScale : 1.0,
      wet: 0.48,
      refDistance: 1.8,
      maxDistance: 28.0,
      rolloffFactor: 1.12
    });

    var subOsc = voice.trackSource(ctx.createOscillator());
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(56, now);
    subOsc.frequency.exponentialRampToValueAtTime(34, now + 0.21);
    var subEnv = voice.trackNode(ctx.createGain());
    subEnv.gain.setValueAtTime(0.0001, now);
    subEnv.gain.linearRampToValueAtTime(0.88, now + 0.002);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
    subOsc.connect(subEnv);
    subEnv.connect(route.input);

    var mod = voice.trackSource(ctx.createOscillator());
    mod.type = "sine";
    mod.frequency.setValueAtTime(773, now);
    var modGain = voice.trackNode(ctx.createGain());
    modGain.gain.setValueAtTime(773 * 7.2, now);
    modGain.gain.exponentialRampToValueAtTime(773 * 0.15, now + 0.44);

    var car = voice.trackSource(ctx.createOscillator());
    car.type = "sine";
    car.frequency.setValueAtTime(318, now);
    var carEnv = voice.trackNode(ctx.createGain());
    carEnv.gain.setValueAtTime(0.0001, now);
    carEnv.gain.linearRampToValueAtTime(0.54, now + 0.003);
    carEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

    mod.connect(modGain);
    modGain.connect(car.frequency);
    car.connect(carEnv);
    carEnv.connect(route.input);

    var steel = voice.trackSource(ctx.createOscillator());
    steel.type = "triangle";
    steel.frequency.setValueAtTime(1940, now);
    var steelEnv = voice.trackNode(ctx.createGain());
    steelEnv.gain.setValueAtTime(0.0001, now);
    steelEnv.gain.linearRampToValueAtTime(0.24, now + 0.003);
    steelEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    steel.connect(steelEnv);
    steelEnv.connect(route.input);

    car.onended = function () {
      voice.dispose();
    };
    subOsc.start(now);
    subOsc.stop(now + 0.25);
    mod.start(now);
    mod.stop(now + 0.48);
    car.start(now);
    car.stop(now + 0.48);
    steel.start(now);
    steel.stop(now + 0.26);
  };

  AudioEngine.prototype.playDrawerNailScrape = function (worldPos, options) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var opts = options || {};
    var pos = toVec3(worldPos, this._drawer04Pos);
    var strokes = Math.round(clamp(safeNum(opts.strokes, 3), 1, 5));
    var totalDur = strokes * 0.135 + 0.16;

    var voice = this._acquireVoice(9, totalDur + 0.1);
    var route = this._createSpatialRoute(voice, pos, {
      occluded: Boolean(opts.occluded),
      gain: clamp(safeNum(opts.gain, 0.84), 0.05, 1.8),
      wet: 0.42,
      refDistance: 1.4
    });

    for (var i = 0; i < strokes; i++) {
      var t0 = now + i * 0.125;
      var sDur = 0.095 + i * 0.014;

      var src = voice.trackSource(ctx.createBufferSource());
      src.buffer = this._buffers.white;

      var bp1 = voice.trackNode(ctx.createBiquadFilter());
      bp1.type = "bandpass";
      bp1.Q.setValueAtTime(14.0, t0);
      bp1.frequency.setValueAtTime(3800 + i * 160, t0);
      bp1.frequency.exponentialRampToValueAtTime(2650, t0 + sDur);

      var bp2 = voice.trackNode(ctx.createBiquadFilter());
      bp2.type = "bandpass";
      bp2.Q.setValueAtTime(16.0, t0);
      bp2.frequency.setValueAtTime(5400, t0);
      bp2.frequency.exponentialRampToValueAtTime(3900, t0 + sDur);

      var env = voice.trackNode(ctx.createGain());
      anchorGainZero(env.gain, now, t0);
      env.gain.linearRampToValueAtTime(0.36, t0 + 0.016);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + sDur);

      src.connect(bp1);
      src.connect(bp2);
      bp1.connect(env);
      bp2.connect(env);
      env.connect(route.input);

      if (i === strokes - 1) {
        src.onended = function () {
          voice.dispose();
        };
      }
      src.start(t0, Math.random() * 1.1, sDur + 0.01);
    }
  };

  AudioEngine.prototype.resolveDrawerPos = function (drawerIdOrPos) {
    if (typeof drawerIdOrPos === "string") {
      if (this._drawerCoords[drawerIdOrPos]) {
        return this._drawerCoords[drawerIdOrPos];
      }
      if (root.StorySpec && Array.isArray(root.StorySpec.DRAWERS)) {
        for (var i = 0; i < root.StorySpec.DRAWERS.length; i++) {
          var d = root.StorySpec.DRAWERS[i];
          if (d.id === drawerIdOrPos || d.meshId === drawerIdOrPos) {
            return toVec3(d.pos, this._drawer04Pos);
          }
        }
      }
      return this._drawer04Pos;
    }
    return toVec3(drawerIdOrPos, this._drawer04Pos);
  };

  AudioEngine.prototype.playDrawerInternalBang = function (worldPos, options) {
    if (!this._ensureReady()) {
      return;
    }
    var self = this;
    var opts = options || {};
    var pos = this.resolveDrawerPos(worldPos);
    var hits = Math.round(clamp(safeNum(opts.hits, 3), 1, 4));
    var withScrape = opts.withScrape !== false;
    var occluded = Boolean(opts.occluded);
    var spacing = clamp(safeNum(opts.spacingMs, 310), 60, 2000);

    for (var i = 0; i < hits; i++) {
      (function (idx) {
        var bTid = global.setTimeout(function () {
          self._pendingTimers.delete(bTid);
          if (self._ensureReady()) {
            self._playSingleInternalBang(pos, occluded, 0.85 + idx * 0.08);
          }
        }, idx * spacing);
        self._pendingTimers.add(bTid);
      })(i);
    }

    if (withScrape) {
      var sTid = global.setTimeout(function () {
        self._pendingTimers.delete(sTid);
        self.playDrawerNailScrape(pos, { occluded: occluded, strokes: 3, gain: 0.86 });
      }, (hits - 1) * spacing + 260);
      self._pendingTimers.add(sTid);
    }
  };

  AudioEngine.prototype.playAuscultationPulse = function (type) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var kind = type || "ambient_chest";

    if (kind === "host_inhale") {
      var dur = 1.48;
      var voice = this._acquireVoice(10, dur + 0.15);

      var src = voice.trackSource(ctx.createBufferSource());
      src.buffer = this._buffers.pink;
      src.loop = true;

      var f1 = voice.trackNode(ctx.createBiquadFilter());
      f1.type = "bandpass";
      f1.Q.setValueAtTime(5.2, now);
      f1.frequency.setValueAtTime(590, now);
      f1.frequency.exponentialRampToValueAtTime(980, now + dur * 0.82);

      var f2 = voice.trackNode(ctx.createBiquadFilter());
      f2.type = "bandpass";
      f2.Q.setValueAtTime(6.5, now);
      f2.frequency.setValueAtTime(1750, now);
      f2.frequency.exponentialRampToValueAtTime(2420, now + dur * 0.85);

      var mucusLfo = voice.trackSource(ctx.createOscillator());
      mucusLfo.type = "sine";
      mucusLfo.frequency.setValueAtTime(17.5, now);
      var mucusGain = voice.trackNode(ctx.createGain());
      mucusGain.gain.setValueAtTime(0.18, now);
      var amGain = voice.trackNode(ctx.createGain());
      amGain.gain.setValueAtTime(1.0, now);

      var env = voice.trackNode(ctx.createGain());
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.42, now + 0.35);
      env.gain.linearRampToValueAtTime(0.54, now + dur - 0.12);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(f1);
      src.connect(f2);
      f1.connect(amGain);
      f2.connect(amGain);
      mucusLfo.connect(mucusGain);
      mucusGain.connect(amGain.gain);
      amGain.connect(env);
      env.connect(this._nodes.internalBodyBus);

      src.onended = function () {
        voice.dispose();
      };
      src.start(now, Math.random() * 0.4);
      src.stop(now + dur + 0.015);
      mucusLfo.start(now);
      mucusLfo.stop(now + dur + 0.015);
      return;
    }

    if (kind === "water_bubble") {
      var bVoice = this._acquireVoice(6, 0.65);
      var bOffsets = [0.0, 0.14, 0.31];
      for (var i = 0; i < bOffsets.length; i++) {
        var t0 = now + bOffsets[i];
        var osc = bVoice.trackSource(ctx.createOscillator());
        osc.type = "sine";
        var baseF = 290 + i * 75 + Math.random() * 40;
        osc.frequency.setValueAtTime(baseF, t0);
        osc.frequency.exponentialRampToValueAtTime(baseF * 2.1, t0 + 0.085);
        var bEnv = bVoice.trackNode(ctx.createGain());
        anchorGainZero(bEnv.gain, now, t0);
        bEnv.gain.linearRampToValueAtTime(0.18, t0 + 0.015);
        bEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.095);
        osc.connect(bEnv);
        bEnv.connect(this._nodes.internalBodyBus);
        if (i === bOffsets.length - 1) {
          osc.onended = function () {
            bVoice.dispose();
          };
        }
        osc.start(t0);
        osc.stop(t0 + 0.10);
      }
      return;
    }

    var aVoice = this._acquireVoice(4, 0.55);
    var aSrc = aVoice.trackSource(ctx.createBufferSource());
    aSrc.buffer = this._buffers.brown;
    var aLP = aVoice.trackNode(ctx.createBiquadFilter());
    aLP.type = "lowpass";
    aLP.frequency.setValueAtTime(220, now);
    var aEnv = aVoice.trackNode(ctx.createGain());
    aEnv.gain.setValueAtTime(0.0001, now);
    aEnv.gain.linearRampToValueAtTime(0.14, now + 0.08);
    aEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    aSrc.connect(aLP);
    aLP.connect(aEnv);
    aEnv.connect(this._nodes.internalBodyBus);
    aSrc.onended = function () {
      aVoice.dispose();
    };
    aSrc.start(now, Math.random() * 1.1, 0.48);
  };

  AudioEngine.prototype.playIntercomRing = function (worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var pos = toVec3(worldPos, { x: -7.0, y: 1.45, z: 0.4 });
    var dur = 1.15;
    var voice = this._acquireVoice(8, dur + 0.15);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.82, wet: 0.45, refDistance: 2.0, maxDistance: 26.0 });

    var bell1 = voice.trackSource(ctx.createOscillator());
    bell1.type = "sine";
    bell1.frequency.setValueAtTime(1180, now);
    var bell2 = voice.trackSource(ctx.createOscillator());
    bell2.type = "triangle";
    bell2.frequency.setValueAtTime(2640, now);
    var bell3 = voice.trackSource(ctx.createOscillator());
    bell3.type = "sine";
    bell3.frequency.setValueAtTime(3890, now);

    var clapper = voice.trackSource(ctx.createOscillator());
    clapper.type = "square";
    clapper.frequency.setValueAtTime(16.5, now);
    var clapperDepth = voice.trackNode(ctx.createGain());
    clapperDepth.gain.setValueAtTime(0.55, now);
    var amGain = voice.trackNode(ctx.createGain());
    amGain.gain.setValueAtTime(0.65, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.32, now + 0.02);
    env.gain.linearRampToValueAtTime(0.30, now + dur - 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    bell1.connect(amGain);
    bell2.connect(amGain);
    bell3.connect(amGain);
    clapper.connect(clapperDepth);
    clapperDepth.connect(amGain.gain);
    amGain.connect(env);
    env.connect(route.input);

    bell1.onended = function () {
      voice.dispose();
    };
    bell1.start(now);
    bell1.stop(now + dur + 0.015);
    bell2.start(now);
    bell2.stop(now + dur + 0.015);
    bell3.start(now);
    bell3.stop(now + dur + 0.015);
    clapper.start(now);
    clapper.stop(now + dur + 0.015);
  };

  AudioEngine.prototype.playIntercomStatic = function (worldPos, durationSec, withEerieBreath) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = clamp(safeNum(durationSec, 2.6), 0.5, 6.0);
    var voice = this._acquireVoice(9, dur + 0.2);

    var leftPan = voice.trackNode(this._createStereoPanner(-0.78));
    leftPan.connect(this._nodes.internalBodyBus);

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.white;
    src.loop = true;

    var hp = voice.trackNode(ctx.createBiquadFilter());
    hp.type = "highpass";
    hp.frequency.setValueAtTime(340, now);
    var lp = voice.trackNode(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2900, now);

    var hum = voice.trackSource(ctx.createOscillator());
    hum.type = "sawtooth";
    hum.frequency.setValueAtTime(100, now);
    var humGain = voice.trackNode(ctx.createGain());
    humGain.gain.setValueAtTime(0.045, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.18, now + Math.min(0.05, dur * 0.1));
    env.gain.linearRampToValueAtTime(0.16, now + Math.max(0.08, dur - 0.12));
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(hp);
    hp.connect(lp);
    lp.connect(env);
    hum.connect(humGain);
    humGain.connect(env);
    env.connect(leftPan);

    if (withEerieBreath) {
      var bSrc = voice.trackSource(ctx.createBufferSource());
      bSrc.buffer = this._buffers.pink;
      bSrc.loop = true;

      var bf1 = voice.trackNode(ctx.createBiquadFilter());
      bf1.type = "bandpass";
      bf1.frequency.setValueAtTime(680, now);
      bf1.Q.setValueAtTime(4.8, now);

      var bf2 = voice.trackNode(ctx.createBiquadFilter());
      bf2.type = "bandpass";
      bf2.frequency.setValueAtTime(1620, now);
      bf2.Q.setValueAtTime(5.5, now);

      var tStart = dur * 0.12;
      var tHold = dur * 0.14;
      var tPeak1 = dur * 0.28;
      var tDip = dur * 0.45;
      var tPeak2 = dur * 0.62;
      var tEnd = dur * 0.96;

      var bEnv = voice.trackNode(ctx.createGain());
      bEnv.gain.setValueAtTime(0.0001, now);
      bEnv.gain.setValueAtTime(0.0001, now + tHold);
      bEnv.gain.linearRampToValueAtTime(0.32, now + tPeak1);
      bEnv.gain.exponentialRampToValueAtTime(0.03, now + tDip);
      bEnv.gain.linearRampToValueAtTime(0.38, now + tPeak2);
      bEnv.gain.exponentialRampToValueAtTime(0.0001, now + tEnd);

      bSrc.connect(bf1);
      bSrc.connect(bf2);
      bf1.connect(bEnv);
      bf2.connect(bEnv);
      bEnv.connect(leftPan);

      var rearPos = worldPos ? toVec3(worldPos, null) : this._computeBehindEarPos("right", 2.8, 1.55);
      var rearRoute = this._createSpatialRoute(voice, rearPos, { gain: 0.75, wet: 0.55 });
      bEnv.connect(rearRoute.input);

      bSrc.start(now + tStart, Math.random() * 0.5);
      bSrc.stop(now + dur + 0.015);
    }

    src.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 0.5);
    src.stop(now + dur + 0.015);
    hum.start(now);
    hum.stop(now + dur + 0.015);
  };

  AudioEngine.prototype.playSharedBreathNearEar = function (side) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = 1.65;
    var voice = this._acquireVoice(10, dur + 0.1);
    var panVal = this._resolvePanValue(side, 0.88);
    var panner = voice.trackNode(this._createStereoPanner(panVal));
    panner.connect(this._nodes.internalBodyBus);

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.pink;
    src.loop = true;

    var f1 = voice.trackNode(ctx.createBiquadFilter());
    f1.type = "bandpass";
    f1.frequency.setValueAtTime(740, now);
    f1.frequency.linearRampToValueAtTime(520, now + dur);
    f1.Q.setValueAtTime(4.2, now);

    var f2 = voice.trackNode(ctx.createBiquadFilter());
    f2.type = "bandpass";
    f2.frequency.setValueAtTime(2200, now);
    f2.frequency.linearRampToValueAtTime(1450, now + dur);
    f2.Q.setValueAtTime(5.0, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.32, now + 0.45);
    env.gain.exponentialRampToValueAtTime(0.04, now + 0.88);
    env.gain.linearRampToValueAtTime(0.28, now + 1.15);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(f1);
    src.connect(f2);
    f1.connect(env);
    f2.connect(env);
    env.connect(panner);

    src.onended = function () {
      voice.dispose();
    };
    src.start(now);
    src.stop(now + dur + 0.015);
  };

  AudioEngine.prototype.playBallastDip = function (worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = 0.38;
    var voice = this._acquireVoice(7, dur + 0.1);
    var pos = worldPos ? toVec3(worldPos, null) : {
      x: this._listenerPos.x,
      y: 2.95,
      z: this._listenerPos.z
    };
    var route = this._createSpatialRoute(voice, pos, { gain: 0.72, wet: 0.36 });

    var hum = voice.trackSource(ctx.createOscillator());
    hum.type = "sawtooth";
    hum.frequency.setValueAtTime(100, now);
    var humBP = voice.trackNode(ctx.createBiquadFilter());
    humBP.type = "bandpass";
    humBP.frequency.setValueAtTime(220, now);
    humBP.Q.setValueAtTime(2.5, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.22, now + 0.005);
    env.gain.linearRampToValueAtTime(0.04, now + 0.085);
    env.gain.linearRampToValueAtTime(0.26, now + 0.17);
    env.gain.linearRampToValueAtTime(0.02, now + 0.255);
    env.gain.linearRampToValueAtTime(0.20, now + 0.33);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    var arcSrc = voice.trackSource(ctx.createBufferSource());
    arcSrc.buffer = this._buffers.white;
    var arcBP = voice.trackNode(ctx.createBiquadFilter());
    arcBP.type = "bandpass";
    arcBP.frequency.setValueAtTime(2450, now);
    arcBP.Q.setValueAtTime(4.8, now);
    var arcEnv = voice.trackNode(ctx.createGain());
    arcEnv.gain.setValueAtTime(0.0001, now);
    arcEnv.gain.linearRampToValueAtTime(0.22, now + 0.085);
    arcEnv.gain.exponentialRampToValueAtTime(0.005, now + 0.13);
    arcEnv.gain.linearRampToValueAtTime(0.28, now + 0.255);
    arcEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    hum.connect(humBP);
    humBP.connect(env);
    env.connect(route.input);

    arcSrc.connect(arcBP);
    arcBP.connect(arcEnv);
    arcEnv.connect(route.input);

    hum.onended = function () {
      voice.dispose();
    };
    hum.start(now);
    hum.stop(now + dur + 0.015);
    arcSrc.start(now, Math.random() * 1.1, dur + 0.015);
  };

  AudioEngine.prototype._stopMagLockHum = function (immediate) {
    if (!this._magLockHumLoop) {
      return;
    }
    var oldLoop = this._magLockHumLoop;
    this._magLockHumLoop = null;
    if (immediate || !this.ctx || this.ctx.state !== "running" || !oldLoop.gainNode) {
      oldLoop.voice.dispose();
      return;
    }
    try {
      var now = this.ctx.currentTime;
      cancelAndHoldParam(oldLoop.gainNode.gain, now, 0.14, 0.0001);
      oldLoop.gainNode.gain.setTargetAtTime(0.0001, now, 0.015);
    } catch (e) {}
    var self = this;
    var tid = global.setTimeout(function () {
      self._pendingTimers.delete(tid);
      oldLoop.voice.dispose();
    }, 65);
    this._pendingTimers.add(tid);
  };

  AudioEngine.prototype.playMagLock = function (action, worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var act = action || "engage";
    var pos = toVec3(worldPos, { x: 0.0, y: 1.45, z: 7.8 });

    if (act === "release" || act === "overheat") {
      this._stopMagLockHum(false);
    }

    var voice = this._acquireVoice(8, 0.36);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.85, wet: 0.32 });

    var osc = voice.trackSource(ctx.createOscillator());
    osc.type = "triangle";
    osc.frequency.setValueAtTime(act === "engage" ? 115 : (act === "overheat" ? 260 : 160), now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.68, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(env);
    env.connect(route.input);

    if (act === "overheat") {
      var spark = voice.trackSource(ctx.createBufferSource());
      spark.buffer = this._buffers.white;
      var sBP = voice.trackNode(ctx.createBiquadFilter());
      sBP.type = "bandpass";
      sBP.frequency.setValueAtTime(3100, now);
      sBP.Q.setValueAtTime(2.2, now);
      var sEnv = voice.trackNode(ctx.createGain());
      sEnv.gain.setValueAtTime(0.0001, now);
      sEnv.gain.linearRampToValueAtTime(0.45, now + 0.01);
      sEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      spark.connect(sBP);
      sBP.connect(sEnv);
      sEnv.connect(route.input);
      spark.onended = function () {
        voice.dispose();
      };
      spark.start(now, Math.random() * 1.1, 0.3);
    } else {
      osc.onended = function () {
        voice.dispose();
      };
    }

    osc.start(now);
    osc.stop(now + 0.2);

    if (act === "engage" && (!this._magLockHumLoop || this._magLockHumLoop.voice.disposed)) {
      var self = this;
      var humVoice = this._acquireVoice(7, 24.0, {
        onDispose: function (v) {
          if (self._magLockHumLoop && self._magLockHumLoop.voice === v) {
            self._magLockHumLoop = null;
          }
        }
      });
      var humRoute = this._createSpatialRoute(humVoice, pos, { gain: 0.32, wet: 0.15, refDistance: 1.5 });
      var hOsc = humVoice.trackSource(ctx.createOscillator());
      hOsc.type = "sawtooth";
      hOsc.frequency.setValueAtTime(100, now);
      var hLP = humVoice.trackNode(ctx.createBiquadFilter());
      hLP.type = "lowpass";
      hLP.frequency.setValueAtTime(240, now);
      var hGain = humVoice.trackNode(ctx.createGain());
      hGain.gain.setValueAtTime(0.0001, now);
      hGain.gain.linearRampToValueAtTime(0.14, now + 0.035);
      hOsc.connect(hLP);
      hLP.connect(hGain);
      hGain.connect(humRoute.input);
      hOsc.start(now);
      this._magLockHumLoop = { voice: humVoice, gainNode: hGain };
    }
  };

  AudioEngine.prototype.playUvCapacitor = function (action) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var act = action || "toggle";

    if (act === "flash") {
      if (now - this._lastTriggerTimes.uvFlash < 0.075) {
        return;
      }
      this._lastTriggerTimes.uvFlash = now;
      var fVoice = this._acquireVoice(10, 0.55);
      var crackSrc = fVoice.trackSource(ctx.createBufferSource());
      crackSrc.buffer = this._buffers.white;
      var crackHP = fVoice.trackNode(ctx.createBiquadFilter());
      crackHP.type = "highpass";
      crackHP.frequency.setValueAtTime(1200, now);
      var crackEnv = fVoice.trackNode(ctx.createGain());
      crackEnv.gain.setValueAtTime(0.0001, now);
      crackEnv.gain.linearRampToValueAtTime(0.88, now + 0.002);
      crackEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      crackSrc.connect(crackHP);
      crackHP.connect(crackEnv);
      crackEnv.connect(this._nodes.internalBodyBus);

      var thump = fVoice.trackSource(ctx.createOscillator());
      thump.type = "sine";
      thump.frequency.setValueAtTime(180, now);
      thump.frequency.exponentialRampToValueAtTime(42, now + 0.22);
      var tEnv = fVoice.trackNode(ctx.createGain());
      tEnv.gain.setValueAtTime(0.0001, now);
      tEnv.gain.linearRampToValueAtTime(0.75, now + 0.003);
      tEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      thump.connect(tEnv);
      tEnv.connect(this._nodes.internalBodyBus);

      var ring = fVoice.trackSource(ctx.createOscillator());
      ring.type = "sine";
      ring.frequency.setValueAtTime(4650, now);
      ring.frequency.exponentialRampToValueAtTime(2200, now + 0.42);
      var rEnv = fVoice.trackNode(ctx.createGain());
      rEnv.gain.setValueAtTime(0.0001, now);
      rEnv.gain.linearRampToValueAtTime(0.14, now + 0.008);
      rEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      ring.connect(rEnv);
      rEnv.connect(this._nodes.internalBodyBus);

      ring.onended = function () {
        fVoice.dispose();
      };
      crackSrc.start(now, Math.random() * 1.1, 0.18);
      thump.start(now);
      thump.stop(now + 0.30);
      ring.start(now);
      ring.stop(now + 0.46);
      return;
    }

    if (act === "whine" || act === "charge_tick") {
      var wDur = act === "whine" ? 0.95 : 0.28;
      var wVoice = this._acquireVoice(6, wDur + 0.08);
      var wOsc = wVoice.trackSource(ctx.createOscillator());
      wOsc.type = "sine";
      wOsc.frequency.setValueAtTime(act === "whine" ? 1400 : 2800, now);
      wOsc.frequency.exponentialRampToValueAtTime(act === "whine" ? 5800 : 4200, now + wDur);
      var wEnv = wVoice.trackNode(ctx.createGain());
      wEnv.gain.setValueAtTime(0.0001, now);
      wEnv.gain.linearRampToValueAtTime(0.075, now + 0.04);
      wEnv.gain.exponentialRampToValueAtTime(0.0001, now + wDur);
      wOsc.connect(wEnv);
      wEnv.connect(this._nodes.internalBodyBus);
      wOsc.onended = function () {
        wVoice.dispose();
      };
      wOsc.start(now);
      wOsc.stop(now + wDur);
      return;
    }

    if (act === "parry_warn") {
      var pVoice = this._acquireVoice(10, 0.72);
      var pOsc = pVoice.trackSource(ctx.createOscillator());
      pOsc.type = "sine";
      pOsc.frequency.setValueAtTime(3400, now);
      pOsc.frequency.exponentialRampToValueAtTime(5200, now + 0.62);
      var pEnv = pVoice.trackNode(ctx.createGain());
      pEnv.gain.setValueAtTime(0.0001, now);
      pEnv.gain.linearRampToValueAtTime(0.14, now + 0.03);
      pEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      pOsc.connect(pEnv);
      pEnv.connect(this._nodes.internalBodyBus);
      pOsc.onended = function () {
        pVoice.dispose();
      };
      pOsc.start(now);
      pOsc.stop(now + 0.66);
      return;
    }

    this.playFlashlightClick(true);
  };

  AudioEngine.prototype.playFurnace = function (action, worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var act = action || "gas_hiss";
    var pos = toVec3(worldPos, { x: -5.2, y: 1.45, z: -11.5 });

    if (act === "valve_turn") {
      var vVoice = this._acquireVoice(7, 0.48);
      var vRoute = this._createSpatialRoute(vVoice, pos, { gain: 0.78, wet: 0.36 });
      var vOsc = vVoice.trackSource(ctx.createOscillator());
      vOsc.type = "sawtooth";
      vOsc.frequency.setValueAtTime(420, now);
      vOsc.frequency.linearRampToValueAtTime(590, now + 0.22);
      vOsc.frequency.linearRampToValueAtTime(360, now + 0.42);
      var vBP = vVoice.trackNode(ctx.createBiquadFilter());
      vBP.type = "bandpass";
      vBP.frequency.setValueAtTime(1120, now);
      vBP.Q.setValueAtTime(7.5, now);
      var vEnv = vVoice.trackNode(ctx.createGain());
      vEnv.gain.setValueAtTime(0.0001, now);
      vEnv.gain.linearRampToValueAtTime(0.32, now + 0.05);
      vEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      vOsc.connect(vBP);
      vBP.connect(vEnv);
      vEnv.connect(vRoute.input);
      vOsc.onended = function () {
        vVoice.dispose();
      };
      vOsc.start(now);
      vOsc.stop(now + 0.45);
      return;
    }

    if (act === "gas_hiss") {
      var gDur = 1.65;
      var gVoice = this._acquireVoice(7, gDur + 0.1);
      var gRoute = this._createSpatialRoute(gVoice, pos, { gain: 0.72, wet: 0.35 });
      var gSrc = gVoice.trackSource(ctx.createBufferSource());
      gSrc.buffer = this._buffers.white;
      gSrc.loop = true;
      var gHP = gVoice.trackNode(ctx.createBiquadFilter());
      gHP.type = "highpass";
      gHP.frequency.setValueAtTime(1850, now);
      var gBP = gVoice.trackNode(ctx.createBiquadFilter());
      gBP.type = "bandpass";
      gBP.frequency.setValueAtTime(4200, now);
      gBP.Q.setValueAtTime(1.5, now);
      var gEnv = gVoice.trackNode(ctx.createGain());
      gEnv.gain.setValueAtTime(0.0001, now);
      gEnv.gain.linearRampToValueAtTime(0.32, now + 0.12);
      gEnv.gain.linearRampToValueAtTime(0.28, now + gDur - 0.35);
      gEnv.gain.exponentialRampToValueAtTime(0.0001, now + gDur);
      gSrc.connect(gHP);
      gHP.connect(gBP);
      gBP.connect(gEnv);
      gEnv.connect(gRoute.input);
      gSrc.onended = function () {
        gVoice.dispose();
      };
      gSrc.start(now);
      gSrc.stop(now + gDur + 0.015);
      return;
    }

    if (act === "chain_snap") {
      var cVoice = this._acquireVoice(10, 0.65);
      var cRoute = this._createSpatialRoute(cVoice, pos, { gain: 0.96, wet: 0.48 });
      var cMod = cVoice.trackSource(ctx.createOscillator());
      cMod.type = "sawtooth";
      cMod.frequency.setValueAtTime(1680, now);
      var cModG = cVoice.trackNode(ctx.createGain());
      cModG.gain.setValueAtTime(1200, now);
      cModG.gain.exponentialRampToValueAtTime(20, now + 0.38);
      var cCar = cVoice.trackSource(ctx.createOscillator());
      cCar.type = "sine";
      cCar.frequency.setValueAtTime(640, now);
      var cEnv = cVoice.trackNode(ctx.createGain());
      cEnv.gain.setValueAtTime(0.0001, now);
      cEnv.gain.linearRampToValueAtTime(0.74, now + 0.002);
      cEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      cMod.connect(cModG);
      cModG.connect(cCar.frequency);
      cCar.connect(cEnv);
      cEnv.connect(cRoute.input);
      cCar.onended = function () {
        cVoice.dispose();
      };
      cMod.start(now);
      cMod.stop(now + 0.5);
      cCar.start(now);
      cCar.stop(now + 0.5);
      return;
    }

    if (act === "door_slam") {
      var dVoice = this._acquireVoice(10, 0.72);
      var dRoute = this._createSpatialRoute(dVoice, pos, { gain: 1.0, wet: 0.50 });
      var dSub = dVoice.trackSource(ctx.createOscillator());
      dSub.type = "sine";
      dSub.frequency.setValueAtTime(62, now);
      dSub.frequency.exponentialRampToValueAtTime(26, now + 0.32);
      var dSubE = dVoice.trackNode(ctx.createGain());
      dSubE.gain.setValueAtTime(0.0001, now);
      dSubE.gain.linearRampToValueAtTime(0.95, now + 0.003);
      dSubE.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
      dSub.connect(dSubE);
      dSubE.connect(dRoute.input);

      var iron = dVoice.trackSource(ctx.createOscillator());
      iron.type = "triangle";
      iron.frequency.setValueAtTime(340, now);
      iron.frequency.exponentialRampToValueAtTime(295, now + 0.55);
      var ironE = dVoice.trackNode(ctx.createGain());
      ironE.gain.setValueAtTime(0.0001, now);
      ironE.gain.linearRampToValueAtTime(0.42, now + 0.004);
      ironE.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
      iron.connect(ironE);
      ironE.connect(dRoute.input);
      iron.onended = function () {
        dVoice.dispose();
      };
      dSub.start(now);
      dSub.stop(now + 0.4);
      iron.start(now);
      iron.stop(now + 0.64);
      return;
    }

    if (act === "ignite") {
      var iDur = 3.8;
      var iVoice = this._acquireVoice(10, iDur + 0.2);
      var iRoute = this._createSpatialRoute(iVoice, pos, { gain: 0.96, wet: 0.45, refDistance: 2.5 });

      var boom = iVoice.trackSource(ctx.createOscillator());
      boom.type = "sine";
      boom.frequency.setValueAtTime(84, now);
      boom.frequency.exponentialRampToValueAtTime(28, now + 0.48);
      var boomE = iVoice.trackNode(ctx.createGain());
      boomE.gain.setValueAtTime(0.0001, now);
      boomE.gain.linearRampToValueAtTime(0.92, now + 0.025);
      boomE.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      boom.connect(boomE);
      boomE.connect(iRoute.input);

      var roarSrc = iVoice.trackSource(ctx.createBufferSource());
      roarSrc.buffer = this._buffers.brown;
      roarSrc.loop = true;
      var roarLP = iVoice.trackNode(ctx.createBiquadFilter());
      roarLP.type = "lowpass";
      roarLP.frequency.setValueAtTime(720, now);
      roarLP.frequency.exponentialRampToValueAtTime(340, now + 1.1);

      var flutter = iVoice.trackSource(ctx.createOscillator());
      flutter.type = "sine";
      flutter.frequency.setValueAtTime(11.5, now);
      var flutterG = iVoice.trackNode(ctx.createGain());
      flutterG.gain.setValueAtTime(0.22, now);
      var amGain = iVoice.trackNode(ctx.createGain());
      amGain.gain.setValueAtTime(1.0, now);

      var roarE = iVoice.trackNode(ctx.createGain());
      roarE.gain.setValueAtTime(0.0001, now);
      roarE.gain.linearRampToValueAtTime(0.76, now + 0.14);
      roarE.gain.linearRampToValueAtTime(0.62, now + iDur - 0.8);
      roarE.gain.exponentialRampToValueAtTime(0.0001, now + iDur);

      roarSrc.connect(roarLP);
      roarLP.connect(amGain);
      flutter.connect(flutterG);
      flutterG.connect(amGain.gain);
      amGain.connect(roarE);
      roarE.connect(iRoute.input);

      roarSrc.onended = function () {
        iVoice.dispose();
      };
      boom.start(now);
      boom.stop(now + 0.68);
      roarSrc.start(now);
      roarSrc.stop(now + iDur + 0.015);
      flutter.start(now);
      flutter.stop(now + iDur + 0.015);
    }
  };

  AudioEngine.prototype.triggerTinnitus = function (durationSec, intensity) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = clamp(safeNum(durationSec, 4.8), 1.0, 9.0);
    var inten = clamp(safeNum(intensity, 1.0), 0.15, 1.0);

    if (this._activeTinnitusVoice && !this._activeTinnitusVoice.disposed) {
      if (now + dur <= this._activeTinnitusEnd + 0.05 && now - this._activeTinnitusStart < 0.12) {
        return;
      }
      var prev = this._activeTinnitusVoice;
      var prevAge = now - this._activeTinnitusStart;
      this._activeTinnitusVoice = null;
      if (prevAge < 0.04 || !prev.masterGain) {
        prev.dispose();
      } else {
        try {
          cancelAndHoldParam(prev.masterGain.gain, now, 1.0, 0.0001);
          prev.masterGain.gain.setTargetAtTime(0.0001, now, 0.008);
        } catch (e) {}
        var selfPrev = this;
        var prevTid = global.setTimeout(function () {
          selfPrev._pendingTimers.delete(prevTid);
          prev.dispose();
        }, 55);
        this._pendingTimers.add(prevTid);
      }
    }

    var duck = this._nodes.duckGain.gain;
    cancelAndHoldParam(duck, now, 1.0, 0.01);
    duck.exponentialRampToValueAtTime(0.079, now + 0.015);
    duck.exponentialRampToValueAtTime(1.0, now + dur);

    var self = this;
    var voice = this._acquireVoice(10, dur + 0.15, {
      onDispose: function (v) {
        if (self._activeTinnitusVoice === v) {
          self._activeTinnitusVoice = null;
          self._activeTinnitusEnd = 0;
          self._activeTinnitusStart = 0;
        }
      }
    });

    var tinMaster = voice.trackNode(ctx.createGain());
    tinMaster.gain.setValueAtTime(1.0, now);
    tinMaster.connect(this._nodes.internalBodyBus);
    voice.masterGain = tinMaster;

    var leftPan = voice.trackNode(this._createStereoPanner(-0.92));
    var rightPan = voice.trackNode(this._createStereoPanner(0.92));
    leftPan.connect(tinMaster);
    rightPan.connect(tinMaster);

    var oscL = voice.trackSource(ctx.createOscillator());
    oscL.type = "sine";
    oscL.frequency.setValueAtTime(7840, now);
    var envL = voice.trackNode(ctx.createGain());
    envL.gain.setValueAtTime(0.0001, now);
    envL.gain.linearRampToValueAtTime(0.095 * inten, now + 0.02);
    envL.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    oscL.connect(envL);
    envL.connect(leftPan);

    var oscR = voice.trackSource(ctx.createOscillator());
    oscR.type = "sine";
    oscR.frequency.setValueAtTime(7846, now);
    var envR = voice.trackNode(ctx.createGain());
    envR.gain.setValueAtTime(0.0001, now);
    envR.gain.linearRampToValueAtTime(0.095 * inten, now + 0.02);
    envR.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    oscR.connect(envR);
    envR.connect(rightPan);

    var oscMid = voice.trackSource(ctx.createOscillator());
    oscMid.type = "sine";
    oscMid.frequency.setValueAtTime(3800, now);
    var envMid = voice.trackNode(ctx.createGain());
    envMid.gain.setValueAtTime(0.0001, now);
    envMid.gain.linearRampToValueAtTime(0.022 * inten, now + 0.025);
    envMid.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.85);
    oscMid.connect(envMid);
    envMid.connect(tinMaster);

    this._activeTinnitusVoice = voice;
    this._activeTinnitusStart = now;
    this._activeTinnitusEnd = now + dur;

    oscL.onended = function () {
      voice.dispose();
    };
    oscL.start(now);
    oscL.stop(now + dur + 0.015);
    oscR.start(now);
    oscR.stop(now + dur + 0.015);
    oscMid.start(now);
    oscMid.stop(now + dur * 0.88 + 0.015);
  };

  AudioEngine.prototype.triggerPeakScare = function (options) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var opts = options || {};
    var inten = clamp(safeNum(opts.intensity, 1.0), 0.3, 1.0);
    var withTinnitus = opts.tinnitus !== false;

    if (now - this._lastTriggerTimes.peak < 0.075) {
      if (withTinnitus) {
        this.triggerTinnitus(safeNum(opts.tinnitusDuration, 4.8), inten);
      }
      return;
    }
    this._lastTriggerTimes.peak = now;

    var voice = this._acquireVoice(10, 1.12);

    var sub = voice.trackSource(ctx.createOscillator());
    sub.type = "sine";
    sub.frequency.setValueAtTime(86, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.48);
    var subE = voice.trackNode(ctx.createGain());
    subE.gain.setValueAtTime(0.0001, now);
    subE.gain.linearRampToValueAtTime(1.0 * inten, now + 0.005);
    subE.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);
    sub.connect(subE);
    subE.connect(this._nodes.subDroneBus);

    var ripSrc = voice.trackSource(ctx.createBufferSource());
    ripSrc.buffer = this._buffers.white;
    var ripHP = voice.trackNode(ctx.createBiquadFilter());
    ripHP.type = "highpass";
    ripHP.frequency.setValueAtTime(850, now);
    var ripPeak = voice.trackNode(ctx.createBiquadFilter());
    ripPeak.type = "peaking";
    ripPeak.frequency.setValueAtTime(3200, now);
    ripPeak.gain.setValueAtTime(10.0, now);
    ripPeak.Q.setValueAtTime(2.0, now);
    var ripE = voice.trackNode(ctx.createGain());
    ripE.gain.setValueAtTime(0.0001, now);
    ripE.gain.linearRampToValueAtTime(0.84 * inten, now + 0.006);
    ripE.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);
    ripSrc.connect(ripHP);
    ripHP.connect(ripPeak);
    ripPeak.connect(ripE);
    ripE.connect(this._nodes.internalBodyBus);

    var shriekMix = voice.trackNode(ctx.createGain());
    shriekMix.gain.setValueAtTime(0.55, now);

    var s1 = voice.trackSource(ctx.createOscillator());
    s1.type = "sawtooth";
    s1.frequency.setValueAtTime(1180, now);
    s1.frequency.exponentialRampToValueAtTime(980, now + 0.68);

    var s2 = voice.trackSource(ctx.createOscillator());
    s2.type = "sawtooth";
    s2.frequency.setValueAtTime(1245, now);
    s2.frequency.exponentialRampToValueAtTime(1340, now + 0.68);

    var s3 = voice.trackSource(ctx.createOscillator());
    s3.type = "square";
    s3.frequency.setValueAtTime(2490, now);
    s3.frequency.exponentialRampToValueAtTime(2180, now + 0.58);

    var shaper = voice.trackNode(ctx.createWaveShaper());
    shaper.curve = getSaturationCurve(4.5);

    var sBP = voice.trackNode(ctx.createBiquadFilter());
    sBP.type = "bandpass";
    sBP.frequency.setValueAtTime(1950, now);
    sBP.frequency.exponentialRampToValueAtTime(1150, now + 0.72);
    sBP.Q.setValueAtTime(1.35, now);

    var sE = voice.trackNode(ctx.createGain());
    sE.gain.setValueAtTime(0.0001, now);
    sE.gain.linearRampToValueAtTime(0.76 * inten, now + 0.005);
    sE.gain.exponentialRampToValueAtTime(0.18 * inten, now + 0.34);
    sE.gain.exponentialRampToValueAtTime(0.0001, now + 0.86);

    s1.connect(shriekMix);
    s2.connect(shriekMix);
    s3.connect(shriekMix);
    shriekMix.connect(shaper);
    shaper.connect(sBP);
    sBP.connect(sE);
    sE.connect(this._nodes.internalBodyBus);
    sE.connect(this._nodes.reverbSendBus || this._nodes.reverbNode);

    s1.onended = function () {
      voice.dispose();
    };
    sub.start(now);
    sub.stop(now + 0.64);
    ripSrc.start(now, Math.random() * 0.9, 0.58);
    s1.start(now);
    s1.stop(now + 0.88);
    s2.start(now);
    s2.stop(now + 0.88);
    s3.start(now);
    s3.stop(now + 0.72);

    if (withTinnitus) {
      this.triggerTinnitus(safeNum(opts.tinnitusDuration, 4.8), inten);
    }
  };

  AudioEngine.prototype.playAnticipationSilenceDrop = function (durationSec) {
    if (!this._ensureReady()) {
      return;
    }
    var dur = clamp(safeNum(durationSec, 0.48), 0.28, 1.5);
    this.triggerVacuumDrop(Math.max(0.62, dur + 0.22));
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(8, dur + 0.12);
    var pos = this._computeBehindEarPos("right", 0.55, 1.58);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.42, wet: 0.16 });
    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.pink;
    src.loop = true;
    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(1680, now + dur);
    bp.Q.setValueAtTime(3.2, now);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.36, now + dur * 0.85);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.04);
    src.connect(bp);
    bp.connect(env);
    env.connect(route.input);
    src.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 0.6, dur + 0.06);
  };

  AudioEngine.prototype.playJumpscareShriek = function (options) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var opts = options || {};
    var inten = clamp(safeNum(opts.intensity, 1.0), 0.35, 1.0);
    var dur = clamp(safeNum(opts.duration, 1.95), 0.6, 2.8);

    if (now - this._lastTriggerTimes.shriek < 0.075) {
      if (opts.tinnitus !== false) {
        this.triggerTinnitus(safeNum(opts.tinnitusDuration, 3.6), inten * 0.85);
      }
      return;
    }
    this._lastTriggerTimes.shriek = now;

    var voice = this._acquireVoice(10, dur + 0.3);

    var sub = voice.trackSource(ctx.createOscillator());
    sub.type = "sine";
    sub.frequency.setValueAtTime(112, now);
    sub.frequency.exponentialRampToValueAtTime(22, now + 0.82);
    var subE = voice.trackNode(ctx.createGain());
    subE.gain.setValueAtTime(0.0001, now);
    subE.gain.linearRampToValueAtTime(0.96 * inten, now + 0.005);
    subE.gain.exponentialRampToValueAtTime(0.38 * inten, now + 0.42);
    subE.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);
    sub.connect(subE);
    subE.connect(this._nodes.subDroneBus);

    var sub2 = voice.trackSource(ctx.createOscillator());
    sub2.type = "sine";
    sub2.frequency.setValueAtTime(86, now + 0.36);
    sub2.frequency.exponentialRampToValueAtTime(24, now + 1.08);
    var sub2E = voice.trackNode(ctx.createGain());
    sub2E.gain.setValueAtTime(0.0001, now);
    sub2E.gain.setValueAtTime(0.0001, now + 0.355);
    sub2E.gain.linearRampToValueAtTime(0.76 * inten, now + 0.368);
    sub2E.gain.exponentialRampToValueAtTime(0.0001, now + 1.12);
    sub2.connect(sub2E);
    sub2E.connect(this._nodes.subDroneBus);

    var fmLfo = voice.trackSource(ctx.createOscillator());
    fmLfo.type = "sawtooth";
    fmLfo.frequency.setValueAtTime(34, now);
    fmLfo.frequency.linearRampToValueAtTime(22, now + dur);
    var fmDepth = voice.trackNode(ctx.createGain());
    fmDepth.gain.setValueAtTime(165, now);

    var b1 = voice.trackSource(ctx.createOscillator());
    b1.type = "sawtooth";
    b1.frequency.setValueAtTime(587, now);
    b1.frequency.exponentialRampToValueAtTime(460, now + dur);

    var b2 = voice.trackSource(ctx.createOscillator());
    b2.type = "sawtooth";
    b2.frequency.setValueAtTime(622, now);
    b2.frequency.exponentialRampToValueAtTime(740, now + dur * 0.72);

    var b3 = voice.trackSource(ctx.createOscillator());
    b3.type = "sawtooth";
    b3.frequency.setValueAtTime(1175, now);
    b3.frequency.exponentialRampToValueAtTime(920, now + dur * 0.9);

    var b4 = voice.trackSource(ctx.createOscillator());
    b4.type = "square";
    b4.frequency.setValueAtTime(1860, now);
    b4.frequency.exponentialRampToValueAtTime(2380, now + dur * 0.65);

    fmLfo.connect(fmDepth);
    fmDepth.connect(b1.frequency);
    fmDepth.connect(b2.frequency);
    fmDepth.connect(b3.frequency);

    var shriekMix = voice.trackNode(ctx.createGain());
    shriekMix.gain.setValueAtTime(0.46, now);

    var shaper = voice.trackNode(ctx.createWaveShaper());
    shaper.curve = getSaturationCurve(6.4);

    var vForm1 = voice.trackNode(ctx.createBiquadFilter());
    vForm1.type = "bandpass";
    vForm1.frequency.setValueAtTime(1120, now);
    vForm1.frequency.exponentialRampToValueAtTime(2280, now + dur * 0.55);
    vForm1.frequency.exponentialRampToValueAtTime(1480, now + dur);
    vForm1.Q.setValueAtTime(2.1, now);

    var vForm2 = voice.trackNode(ctx.createBiquadFilter());
    vForm2.type = "peaking";
    vForm2.frequency.setValueAtTime(720, now);
    vForm2.frequency.exponentialRampToValueAtTime(1420, now + dur * 0.6);
    vForm2.gain.setValueAtTime(7.5, now);
    vForm2.Q.setValueAtTime(1.8, now);

    var shriekEnv = voice.trackNode(ctx.createGain());
    shriekEnv.gain.setValueAtTime(0.0001, now);
    shriekEnv.gain.linearRampToValueAtTime(0.84 * inten, now + 0.008);
    shriekEnv.gain.linearRampToValueAtTime(0.68 * inten, now + dur * 0.42);
    shriekEnv.gain.linearRampToValueAtTime(0.54 * inten, now + dur * 0.74);
    shriekEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    b1.connect(shriekMix);
    b2.connect(shriekMix);
    b3.connect(shriekMix);
    b4.connect(shriekMix);
    shriekMix.connect(shaper);
    shaper.connect(vForm1);
    vForm1.connect(vForm2);
    vForm2.connect(shriekEnv);
    shriekEnv.connect(this._nodes.internalBodyBus);
    shriekEnv.connect(this._nodes.reverbSendBus || this._nodes.reverbNode);

    var nSrc = voice.trackSource(ctx.createBufferSource());
    nSrc.buffer = this._buffers.white;
    nSrc.loop = true;
    var nBP = voice.trackNode(ctx.createBiquadFilter());
    nBP.type = "bandpass";
    nBP.frequency.setValueAtTime(3100, now);
    nBP.frequency.exponentialRampToValueAtTime(1450, now + dur * 0.85);
    nBP.Q.setValueAtTime(1.9, now);
    var nEnv = voice.trackNode(ctx.createGain());
    nEnv.gain.setValueAtTime(0.0001, now);
    nEnv.gain.linearRampToValueAtTime(0.74 * inten, now + 0.006);
    nEnv.gain.exponentialRampToValueAtTime(0.32 * inten, now + dur * 0.55);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.92);
    nSrc.connect(nBP);
    nBP.connect(nEnv);
    nEnv.connect(this._nodes.internalBodyBus);

    b1.onended = function () {
      voice.dispose();
    };
    sub.start(now);
    sub.stop(now + 0.95);
    sub2.start(now + 0.35);
    sub2.stop(now + 1.15);
    fmLfo.start(now);
    fmLfo.stop(now + dur + 0.02);
    b1.start(now);
    b1.stop(now + dur + 0.02);
    b2.start(now);
    b2.stop(now + dur + 0.02);
    b3.start(now);
    b3.stop(now + dur * 0.94 + 0.02);
    b4.start(now);
    b4.stop(now + dur * 0.78 + 0.02);
    nSrc.start(now, Math.random() * 0.5, dur * 0.94 + 0.02);

    if (opts.tinnitus !== false) {
      this.triggerTinnitus(safeNum(opts.tinnitusDuration, 3.8), inten * 0.88);
    }
  };

  AudioEngine.prototype.playGlassSlam = function (worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var pos = toVec3(worldPos, { x: -0.6, y: 1.55, z: 0.5 });
    var voice = this._acquireVoice(10, 0.72);
    var route = this._createSpatialRoute(voice, pos, {
      gain: 1.05,
      wet: 0.52,
      refDistance: 2.0,
      maxDistance: 22.0,
      rolloffFactor: 1.15
    });

    var thud = voice.trackSource(ctx.createOscillator());
    thud.type = "sine";
    thud.frequency.setValueAtTime(118, now);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    var thudE = voice.trackNode(ctx.createGain());
    thudE.gain.setValueAtTime(0.0001, now);
    thudE.gain.linearRampToValueAtTime(0.95, now + 0.003);
    thudE.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
    thud.connect(thudE);
    thudE.connect(route.input);

    var slap = voice.trackSource(ctx.createBufferSource());
    slap.buffer = this._buffers.pink;
    var slapBP = voice.trackNode(ctx.createBiquadFilter());
    slapBP.type = "bandpass";
    slapBP.frequency.setValueAtTime(1650, now);
    slapBP.Q.setValueAtTime(2.2, now);
    var slapE = voice.trackNode(ctx.createGain());
    slapE.gain.setValueAtTime(0.0001, now);
    slapE.gain.linearRampToValueAtTime(0.88, now + 0.003);
    slapE.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
    slap.connect(slapBP);
    slapBP.connect(slapE);
    slapE.connect(route.input);

    var gMod = voice.trackSource(ctx.createOscillator());
    gMod.type = "sine";
    gMod.frequency.setValueAtTime(1390, now);
    var gModG = voice.trackNode(ctx.createGain());
    gModG.gain.setValueAtTime(980, now);
    gModG.gain.exponentialRampToValueAtTime(24, now + 0.48);

    var gCar = voice.trackSource(ctx.createOscillator());
    gCar.type = "sine";
    gCar.frequency.setValueAtTime(620, now);
    var gCarE = voice.trackNode(ctx.createGain());
    gCarE.gain.setValueAtTime(0.0001, now);
    gCarE.gain.linearRampToValueAtTime(0.62, now + 0.003);
    gCarE.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);

    gMod.connect(gModG);
    gModG.connect(gCar.frequency);
    gCar.connect(gCarE);
    gCarE.connect(route.input);

    var ring = voice.trackSource(ctx.createOscillator());
    ring.type = "triangle";
    ring.frequency.setValueAtTime(2850, now);
    ring.frequency.exponentialRampToValueAtTime(2680, now + 0.45);
    var ringE = voice.trackNode(ctx.createGain());
    ringE.gain.setValueAtTime(0.0001, now);
    ringE.gain.linearRampToValueAtTime(0.30, now + 0.003);
    ringE.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
    ring.connect(ringE);
    ringE.connect(route.input);

    gCar.onended = function () {
      voice.dispose();
    };
    thud.start(now);
    thud.stop(now + 0.22);
    slap.start(now, Math.random() * 1.1, 0.08);
    gMod.start(now);
    gMod.stop(now + 0.58);
    gCar.start(now);
    gCar.stop(now + 0.58);
    ring.start(now);
    ring.stop(now + 0.5);
  };

  AudioEngine.prototype.playAmbientCreak = function (worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = 0.75 + Math.random() * 0.45;
    var pos = toVec3(worldPos, this._computeBehindEarPos(Math.random() < 0.5 ? "left" : "right", 4.5, 2.2));
    var voice = this._acquireVoice(2, dur + 0.12);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.42, wet: 0.62, refDistance: 2.0 });

    var osc = voice.trackSource(ctx.createOscillator());
    osc.type = "sawtooth";
    var f0 = 210 + Math.random() * 90;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.72, now + dur);

    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(780 + Math.random() * 320, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + dur);
    bp.Q.setValueAtTime(9.0, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.22, now + dur * 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(bp);
    bp.connect(env);
    env.connect(route.input);
    osc.onended = function () {
      voice.dispose();
    };
    osc.start(now);
    osc.stop(now + dur + 0.02);
  };

  AudioEngine.prototype.playDistantWhisper = function (side) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = 1.55;
    var voice = this._acquireVoice(4, dur + 0.18);
    var outTarget = null;
    if (side && typeof side === "object") {
      var wRoute = this._createSpatialRoute(voice, side, {
        gain: 0.85,
        wet: 0.72,
        refDistance: 1.5,
        maxDistance: 22.0,
        rolloffFactor: 1.15
      });
      outTarget = wRoute.input;
    } else {
      var panVal = this._resolvePanValue(side, Math.random() < 0.5 ? -0.78 : 0.78);
      var panner = voice.trackNode(this._createStereoPanner(panVal));
      if (panner && panner.pan) {
        var driftTarget = clamp(panVal * 0.42 + (panVal >= 0 ? -0.18 : 0.18), -0.95, 0.95);
        panner.pan.linearRampToValueAtTime(driftTarget, now + dur);
      }
      panner.connect(this._nodes.spatialSfxBus);
      var wetSend = voice.trackNode(ctx.createGain());
      wetSend.gain.setValueAtTime(0.72, now);
      panner.connect(wetSend);
      wetSend.connect(this._nodes.reverbSendBus || this._nodes.reverbNode);
      outTarget = panner;
    }

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.pink;
    src.loop = true;

    var f1 = voice.trackNode(ctx.createBiquadFilter());
    f1.type = "bandpass";
    f1.frequency.setValueAtTime(760, now);
    f1.frequency.linearRampToValueAtTime(590, now + dur);
    f1.Q.setValueAtTime(5.6, now);

    var f2 = voice.trackNode(ctx.createBiquadFilter());
    f2.type = "bandpass";
    f2.frequency.setValueAtTime(1640, now);
    f2.frequency.linearRampToValueAtTime(2180, now + dur * 0.58);
    f2.frequency.linearRampToValueAtTime(1480, now + dur);
    f2.Q.setValueAtTime(6.5, now);

    var f3 = voice.trackNode(ctx.createBiquadFilter());
    f3.type = "bandpass";
    f3.frequency.setValueAtTime(2820, now);
    f3.frequency.linearRampToValueAtTime(2360, now + dur);
    f3.Q.setValueAtTime(7.5, now);
    var f3Gain = voice.trackNode(ctx.createGain());
    f3Gain.gain.setValueAtTime(0.45, now);

    var sylLfo = voice.trackSource(ctx.createOscillator());
    sylLfo.type = "sine";
    sylLfo.frequency.setValueAtTime(6.4, now);
    sylLfo.frequency.linearRampToValueAtTime(4.8, now + dur);
    var sylDepth = voice.trackNode(ctx.createGain());
    sylDepth.gain.setValueAtTime(0.36, now);
    var amGain = voice.trackNode(ctx.createGain());
    amGain.gain.setValueAtTime(0.86, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.24);
    env.gain.exponentialRampToValueAtTime(0.11, now + 0.90);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(f1);
    src.connect(f2);
    src.connect(f3);
    f1.connect(amGain);
    f2.connect(amGain);
    f3.connect(f3Gain);
    f3Gain.connect(amGain);
    sylLfo.connect(sylDepth);
    sylDepth.connect(amGain.gain);
    amGain.connect(env);
    env.connect(outTarget);

    src.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 0.7);
    src.stop(now + dur + 0.015);
    sylLfo.start(now);
    sylLfo.stop(now + dur + 0.015);
  };

  AudioEngine.prototype.playFlashlightClick = function (on) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(6, 0.09);

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.white;
    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(on ? 2600 : 1950, now);
    bp.Q.setValueAtTime(4.2, now);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.32, now + 0.002);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);

    src.connect(bp);
    bp.connect(env);
    env.connect(this._nodes.internalBodyBus);
    src.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 1.4, 0.032);
  };

  AudioEngine.prototype.playDoorSound = function (type, worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var kind = type || "open";
    var pos = toVec3(worldPos, this._listenerPos);

    if (kind === "peepslam") {
      this._playSingleInternalBang(pos, false, 1.0);
      return;
    }

    var dur = kind === "shutter" ? 1.1 : (kind === "open" || kind === "close" ? 0.42 : 0.18);
    var voice = this._acquireVoice(7, dur + 0.1);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.76, wet: 0.36 });

    if (kind === "shutter") {
      var shSrc = voice.trackSource(ctx.createBufferSource());
      shSrc.buffer = this._buffers.pink;
      shSrc.loop = true;
      var shBP = voice.trackNode(ctx.createBiquadFilter());
      shBP.type = "bandpass";
      shBP.frequency.setValueAtTime(480, now);
      shBP.Q.setValueAtTime(3.2, now);
      var shLfo = voice.trackSource(ctx.createOscillator());
      shLfo.type = "square";
      shLfo.frequency.setValueAtTime(19, now);
      var shLfoG = voice.trackNode(ctx.createGain());
      shLfoG.gain.setValueAtTime(0.35, now);
      var shAm = voice.trackNode(ctx.createGain());
      shAm.gain.setValueAtTime(0.85, now);
      var shE = voice.trackNode(ctx.createGain());
      shE.gain.setValueAtTime(0.0001, now);
      shE.gain.linearRampToValueAtTime(0.40, now + 0.08);
      shE.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      shSrc.connect(shBP);
      shBP.connect(shAm);
      shLfo.connect(shLfoG);
      shLfoG.connect(shAm.gain);
      shAm.connect(shE);
      shE.connect(route.input);
      shSrc.onended = function () {
        voice.dispose();
      };
      shSrc.start(now);
      shSrc.stop(now + dur + 0.015);
      shLfo.start(now);
      shLfo.stop(now + dur + 0.015);
      return;
    }

    var osc = voice.trackSource(ctx.createOscillator());
    osc.type = kind === "locked" ? "square" : "triangle";
    var fStart = kind === "unlock" ? 860 : (kind === "peepslot" ? 1150 : (kind === "locked" ? 180 : 120));
    var fEnd = kind === "unlock" ? 1320 : (kind === "peepslot" ? 680 : 48);
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur * 0.85);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(kind === "close" ? 0.62 : 0.34, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(env);
    env.connect(route.input);
    osc.onended = function () {
      voice.dispose();
    };
    osc.start(now);
    osc.stop(now + dur + 0.01);
  };

  AudioEngine.prototype.playCctvStaticPop = function (hardCut) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = hardCut ? 0.34 : 0.09;
    var voice = this._acquireVoice(8, dur + 0.08);

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.white;
    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(hardCut ? 2200 : 3400, now);
    bp.Q.setValueAtTime(1.5, now);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(hardCut ? 0.56 : 0.16, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp);
    bp.connect(env);
    env.connect(this._nodes.internalBodyBus);

    if (hardCut) {
      var hv = voice.trackSource(ctx.createOscillator());
      hv.type = "sawtooth";
      hv.frequency.setValueAtTime(60, now);
      var hvE = voice.trackNode(ctx.createGain());
      hvE.gain.setValueAtTime(0.0001, now);
      hvE.gain.linearRampToValueAtTime(0.42, now + 0.005);
      hvE.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      hv.connect(hvE);
      hvE.connect(this._nodes.internalBodyBus);
      hv.start(now);
      hv.stop(now + 0.26);
    }

    src.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 1.2, dur);
  };

  AudioEngine.prototype.playUiSound = function (type) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var kind = type || "keypad";

    if (kind === "title_hover") {
      var lastHov = this._lastTitleHoverAt || 0;
      if (now - lastHov < 0.095) return;
      this._lastTitleHoverAt = now;
      var hVoice = this._acquireVoice(3, 0.22);
      var hOsc = hVoice.trackSource(ctx.createOscillator());
      hOsc.type = "triangle";
      hOsc.frequency.setValueAtTime(128, now);
      hOsc.frequency.exponentialRampToValueAtTime(84, now + 0.14);
      var hLP = hVoice.trackNode(ctx.createBiquadFilter());
      hLP.type = "lowpass";
      hLP.frequency.setValueAtTime(420, now);
      var hE = hVoice.trackNode(ctx.createGain());
      hE.gain.setValueAtTime(0.0001, now);
      hE.gain.linearRampToValueAtTime(0.085, now + 0.014);
      hE.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      hOsc.connect(hLP);
      hLP.connect(hE);
      hE.connect(this._nodes.internalBodyBus);
      hOsc.onended = function () { hVoice.dispose(); };
      hOsc.start(now);
      hOsc.stop(now + 0.18);
      return;
    }

    if (kind === "title_drawer") {
      var dVoice = this._acquireVoice(5, 0.34);
      var dSrc = dVoice.trackSource(ctx.createBufferSource());
      dSrc.buffer = this._buffers.pink;
      var dBP = dVoice.trackNode(ctx.createBiquadFilter());
      dBP.type = "bandpass";
      dBP.frequency.setValueAtTime(680, now);
      dBP.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
      dBP.Q.setValueAtTime(2.6, now);
      var dE = dVoice.trackNode(ctx.createGain());
      dE.gain.setValueAtTime(0.0001, now);
      dE.gain.linearRampToValueAtTime(0.14, now + 0.02);
      dE.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      dSrc.connect(dBP);
      dBP.connect(dE);
      dE.connect(this._nodes.internalBodyBus);
      dSrc.onended = function () { dVoice.dispose(); };
      dSrc.start(now, Math.random() * 1.1, 0.28);
      return;
    }

    if (kind === "title_haunt_drawer") {
      var hdVoice = this._acquireVoice(6, 1.85);
      var hdSrc = hdVoice.trackSource(ctx.createBufferSource());
      hdSrc.buffer = this._buffers.pink;
      var hdBP = hdVoice.trackNode(ctx.createBiquadFilter());
      hdBP.type = "bandpass";
      hdBP.frequency.setValueAtTime(310, now);
      hdBP.frequency.linearRampToValueAtTime(520, now + 0.72);
      hdBP.frequency.exponentialRampToValueAtTime(240, now + 1.55);
      hdBP.Q.setValueAtTime(4.8, now);
      var hdE = hdVoice.trackNode(ctx.createGain());
      hdE.gain.setValueAtTime(0.0001, now);
      hdE.gain.linearRampToValueAtTime(0.11, now + 0.22);
      hdE.gain.linearRampToValueAtTime(0.08, now + 1.15);
      hdE.gain.exponentialRampToValueAtTime(0.0001, now + 1.68);
      hdSrc.connect(hdBP);
      hdBP.connect(hdE);
      hdE.connect(this._nodes.internalBodyBus);
      hdSrc.onended = function () { hdVoice.dispose(); };
      hdSrc.start(now, Math.random() * 0.8, 1.72);
      return;
    }

    if (kind === "title_haunt_whisper") {
      var hwVoice = this._acquireVoice(6, 2.1);
      var hwSrc = hwVoice.trackSource(ctx.createBufferSource());
      hwSrc.buffer = this._buffers.pink;
      var hwBP = hwVoice.trackNode(ctx.createBiquadFilter());
      hwBP.type = "bandpass";
      hwBP.frequency.setValueAtTime(860, now);
      hwBP.frequency.exponentialRampToValueAtTime(340, now + 1.65);
      hwBP.Q.setValueAtTime(3.2, now);
      var hwE = hwVoice.trackNode(ctx.createGain());
      hwE.gain.setValueAtTime(0.0001, now);
      hwE.gain.linearRampToValueAtTime(0.095, now + 0.36);
      hwE.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
      hwSrc.connect(hwBP);
      hwBP.connect(hwE);
      hwE.connect(this._nodes.internalBodyBus);
      hwSrc.onended = function () { hwVoice.dispose(); };
      hwSrc.start(now, Math.random() * 0.9, 1.9);
      return;
    }

    if (kind === "title_enter") {
      var teVoice = this._acquireVoice(10, 1.5);
      var teOsc = teVoice.trackSource(ctx.createOscillator());
      teOsc.type = "sine";
      teOsc.frequency.setValueAtTime(76, now);
      teOsc.frequency.exponentialRampToValueAtTime(34, now + 1.15);
      var teE = teVoice.trackNode(ctx.createGain());
      teE.gain.setValueAtTime(0.0001, now);
      teE.gain.linearRampToValueAtTime(0.32, now + 0.05);
      teE.gain.exponentialRampToValueAtTime(0.0001, now + 1.32);
      teOsc.connect(teE);
      teE.connect(this._nodes.internalBodyBus);
      teOsc.onended = function () { teVoice.dispose(); };
      teOsc.start(now);
      teOsc.stop(now + 1.38);
      return;
    }

    if (kind === "paper") {
      var pVoice = this._acquireVoice(5, 0.22);
      var pSrc = pVoice.trackSource(ctx.createBufferSource());
      pSrc.buffer = this._buffers.pink;
      var pBP = pVoice.trackNode(ctx.createBiquadFilter());
      pBP.type = "bandpass";
      pBP.frequency.setValueAtTime(2400, now);
      pBP.Q.setValueAtTime(1.3, now);
      var pE = pVoice.trackNode(ctx.createGain());
      pE.gain.setValueAtTime(0.0001, now);
      pE.gain.linearRampToValueAtTime(0.16, now + 0.03);
      pE.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      pSrc.connect(pBP);
      pBP.connect(pE);
      pE.connect(this._nodes.internalBodyBus);
      pSrc.onended = function () {
        pVoice.dispose();
      };
      pSrc.start(now, Math.random() * 1.2, 0.19);
      return;
    }

    if (kind === "clock_chime") {
      var chVoice = this._acquireVoice(9, 2.2);
      var cOsc1 = chVoice.trackSource(ctx.createOscillator());
      cOsc1.type = "sine";
      cOsc1.frequency.setValueAtTime(220, now);
      var cOsc2 = chVoice.trackSource(ctx.createOscillator());
      cOsc2.type = "triangle";
      cOsc2.frequency.setValueAtTime(441.5, now);
      var cE = chVoice.trackNode(ctx.createGain());
      cE.gain.setValueAtTime(0.0001, now);
      cE.gain.linearRampToValueAtTime(0.32, now + 0.015);
      cE.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);
      cOsc1.connect(cE);
      cOsc2.connect(cE);
      cE.connect(this._nodes.spatialSfxBus);
      cE.connect(this._nodes.reverbSendBus || this._nodes.reverbNode);
      cOsc1.onended = function () {
        chVoice.dispose();
      };
      cOsc1.start(now);
      cOsc1.stop(now + 2.05);
      cOsc2.start(now);
      cOsc2.stop(now + 2.05);
      return;
    }

    if (kind === "brazier_light") {
      var bVoice = this._acquireVoice(7, 0.65);
      var bSrc = bVoice.trackSource(ctx.createBufferSource());
      bSrc.buffer = this._buffers.brown;
      var bBP = bVoice.trackNode(ctx.createBiquadFilter());
      bBP.type = "bandpass";
      bBP.frequency.setValueAtTime(620, now);
      bBP.frequency.exponentialRampToValueAtTime(280, now + 0.55);
      var bE = bVoice.trackNode(ctx.createGain());
      bE.gain.setValueAtTime(0.0001, now);
      bE.gain.linearRampToValueAtTime(0.45, now + 0.04);
      bE.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);
      bSrc.connect(bBP);
      bBP.connect(bE);
      bE.connect(this._nodes.spatialSfxBus);
      bSrc.onended = function () {
        bVoice.dispose();
      };
      bSrc.start(now, Math.random() * 0.8, 0.60);
      return;
    }

    if (kind === "switch") {
      var swVoice = this._acquireVoice(6, 0.22);
      var swOsc = swVoice.trackSource(ctx.createOscillator());
      swOsc.type = "triangle";
      swOsc.frequency.setValueAtTime(195, now);
      swOsc.frequency.exponentialRampToValueAtTime(52, now + 0.075);
      var swE = swVoice.trackNode(ctx.createGain());
      swE.gain.setValueAtTime(0.0001, now);
      swE.gain.linearRampToValueAtTime(0.54, now + 0.004);
      swE.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      swOsc.connect(swE);
      swE.connect(this._nodes.internalBodyBus);

      var swSnap = swVoice.trackSource(ctx.createBufferSource());
      swSnap.buffer = this._buffers.white;
      var swBP = swVoice.trackNode(ctx.createBiquadFilter());
      swBP.type = "bandpass";
      swBP.frequency.setValueAtTime(2800, now);
      swBP.Q.setValueAtTime(3.6, now);
      var swSnapE = swVoice.trackNode(ctx.createGain());
      swSnapE.gain.setValueAtTime(0.0001, now);
      swSnapE.gain.linearRampToValueAtTime(0.34, now + 0.002);
      swSnapE.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      swSnap.connect(swBP);
      swBP.connect(swSnapE);
      swSnapE.connect(this._nodes.internalBodyBus);

      swOsc.onended = function () {
        swVoice.dispose();
      };
      swOsc.start(now);
      swOsc.stop(now + 0.12);
      swSnap.start(now, Math.random() * 1.2, 0.04);
      return;
    }

    if (kind === "beep") {
      var bpVoice = this._acquireVoice(5, 0.16);
      var bpOsc = bpVoice.trackSource(ctx.createOscillator());
      bpOsc.type = "sine";
      bpOsc.frequency.setValueAtTime(2480, now);
      var bpE = bpVoice.trackNode(ctx.createGain());
      bpE.gain.setValueAtTime(0.0001, now);
      bpE.gain.linearRampToValueAtTime(0.18, now + 0.004);
      bpE.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
      bpE.gain.setValueAtTime(0.0001, now + 0.068);
      bpE.gain.linearRampToValueAtTime(0.15, now + 0.072);
      bpE.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      bpOsc.connect(bpE);
      bpE.connect(this._nodes.internalBodyBus);
      bpOsc.onended = function () {
        bpVoice.dispose();
      };
      bpOsc.start(now);
      bpOsc.stop(now + 0.13);
      return;
    }

    if (kind === "click") {
      var ckVoice = this._acquireVoice(5, 0.08);
      var ckSrc = ckVoice.trackSource(ctx.createBufferSource());
      ckSrc.buffer = this._buffers.pink;
      var ckBP = ckVoice.trackNode(ctx.createBiquadFilter());
      ckBP.type = "bandpass";
      ckBP.frequency.setValueAtTime(2200, now);
      ckBP.Q.setValueAtTime(3.2, now);
      var ckE = ckVoice.trackNode(ctx.createGain());
      ckE.gain.setValueAtTime(0.0001, now);
      ckE.gain.linearRampToValueAtTime(0.14, now + 0.002);
      ckE.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
      ckSrc.connect(ckBP);
      ckBP.connect(ckE);
      ckE.connect(this._nodes.internalBodyBus);
      ckSrc.onended = function () {
        ckVoice.dispose();
      };
      ckSrc.start(now, Math.random() * 1.2, 0.04);
      return;
    }

    if (kind === "confirm") {
      var cfVoice = this._acquireVoice(5, 0.24);
      var cfOsc = cfVoice.trackSource(ctx.createOscillator());
      cfOsc.type = "sine";
      cfOsc.frequency.setValueAtTime(780, now);
      cfOsc.frequency.setValueAtTime(1040, now + 0.065);
      var cfE = cfVoice.trackNode(ctx.createGain());
      cfE.gain.setValueAtTime(0.0001, now);
      cfE.gain.linearRampToValueAtTime(0.14, now + 0.006);
      cfE.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
      cfOsc.connect(cfE);
      cfE.connect(this._nodes.internalBodyBus);
      cfOsc.onended = function () {
        cfVoice.dispose();
      };
      cfOsc.start(now);
      cfOsc.stop(now + 0.185);
      return;
    }

    var dur = kind === "keypad_ok" ? 0.24 : (kind === "keypad_err" ? 0.30 : 0.09);
    var uVoice = this._acquireVoice(5, dur + 0.05);
    var uOsc = uVoice.trackSource(ctx.createOscillator());
    uOsc.type = kind === "keypad_err" ? "sawtooth" : "sine";
    var f = kind === "stamp" ? 135 : (kind === "keypad_ok" ? 1180 : (kind === "keypad_err" ? 210 : (kind === "key_pickup" ? 2450 : 880)));
    uOsc.frequency.setValueAtTime(f, now);
    if (kind === "keypad_ok") {
      uOsc.frequency.setValueAtTime(1560, now + 0.09);
    } else if (kind === "stamp") {
      uOsc.frequency.exponentialRampToValueAtTime(54, now + 0.08);
    }
    var uE = uVoice.trackNode(ctx.createGain());
    uE.gain.setValueAtTime(0.0001, now);
    uE.gain.linearRampToValueAtTime(kind === "stamp" ? 0.52 : 0.16, now + 0.005);
    uE.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    uOsc.connect(uE);
    uE.connect(this._nodes.internalBodyBus);
    uOsc.onended = function () {
      uVoice.dispose();
    };
    uOsc.start(now);
    uOsc.stop(now + dur + 0.01);
  };

  AudioEngine.prototype.playWaterDrip = function (worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    if (this._voices.size >= this.MAX_VOICES - 4) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(1, 0.14);
    var route = this._createSpatialRoute(voice, worldPos, { gain: 0.34, wet: 0.58, refDistance: 1.5 });
    var osc = voice.trackSource(ctx.createOscillator());
    osc.type = "sine";
    var f0 = 1480 + Math.random() * 900;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.72, now + 0.032);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(env);
    env.connect(route.input);
    osc.onended = function () {
      voice.dispose();
    };
    osc.start(now);
    osc.stop(now + 0.06);
  };

  AudioEngine.prototype.playGurneyRoll = function (velocity, worldPos) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var spd = clamp(Math.abs(safeNum(velocity, 0.7)), 0.15, 1.8);
    var pos = toVec3(worldPos, this._listenerPos);
    var dur = 0.28;
    var voice = this._acquireVoice(6, dur + 0.08);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.52 + spd * 0.2, wet: 0.36 });

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.brown;
    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(190 + spd * 140, now);
    bp.Q.setValueAtTime(2.6, now);

    var squeak = voice.trackSource(ctx.createOscillator());
    squeak.type = "sine";
    squeak.frequency.setValueAtTime(1640 + spd * 420, now);
    squeak.frequency.linearRampToValueAtTime(1480 + spd * 260, now + dur);
    var sEnv = voice.trackNode(ctx.createGain());
    sEnv.gain.setValueAtTime(0.0001, now);
    sEnv.gain.linearRampToValueAtTime(0.085, now + 0.04);
    sEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    var rEnv = voice.trackNode(ctx.createGain());
    rEnv.gain.setValueAtTime(0.0001, now);
    rEnv.gain.linearRampToValueAtTime(0.46, now + 0.03);
    rEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(rEnv);
    rEnv.connect(route.input);
    squeak.connect(sEnv);
    sEnv.connect(route.input);
    squeak.onended = function () {
      voice.dispose();
    };
    src.start(now, Math.random() * 1.1, dur + 0.015);
    squeak.start(now);
    squeak.stop(now + dur + 0.015);
  };

  AudioEngine.prototype.playWatchReverseTick = function (worldPos, ticks) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var count = Math.round(clamp(safeNum(ticks, 4), 1, 8));
    var pos = toVec3(worldPos, this._listenerPos);
    var voice = this._acquireVoice(6, count * 0.28 + 0.15);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.65, wet: 0.22 });

    for (var i = 0; i < count; i++) {
      var t = now + i * 0.26;
      var osc = voice.trackSource(ctx.createOscillator());
      osc.type = "square";
      osc.frequency.setValueAtTime(i % 2 === 0 ? 3100 : 2550, t);
      var hp = voice.trackNode(ctx.createBiquadFilter());
      hp.type = "highpass";
      hp.frequency.setValueAtTime(1800, t);
      var env = voice.trackNode(ctx.createGain());
      anchorGainZero(env.gain, now, t);
      env.gain.linearRampToValueAtTime(0.24, t + 0.002);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
      osc.connect(hp);
      hp.connect(env);
      env.connect(route.input);
      if (i === count - 1) {
        osc.onended = function () {
          voice.dispose();
        };
      }
      osc.start(t);
      osc.stop(t + 0.025);
    }
  };

  AudioEngine.prototype.setBreathMuffle = function (active, exhausted) {
    this.setBreathHold(active, exhausted);
  };

  AudioEngine.prototype.playBreathGasp = function () {
    this._playBreathInhale(true);
  };

  AudioEngine.prototype.playWetClick = function (side) {
    this.playEyeOpenWetClick(side);
  };

  AudioEngine.prototype.playDoorSlam = function (worldPos) {
    this.playDoorSound("peepslam", worldPos);
  };

  AudioEngine.prototype.playTinnitus = function (durationSec, intensity) {
    this.triggerTinnitus(durationSec, intensity);
  };

  AudioEngine.prototype.playIntercomBreathPlayback = function (worldPos) {
    this.playIntercomStatic(worldPos, 2.8, true);
  };

  AudioEngine.prototype.playBarefootStepsBehind = function (steps, distance, lateralOffset) {
    var dist = clamp(safeNum(distance, 1.65), 0.25, 12.0);
    var side = safeNum(lateralOffset, 0.25) < 0 ? "left" : "right";
    return this.playBehindBarefootSequence({
      steps: Math.round(clamp(safeNum(steps, 2), 1, 6)),
      startDistance: dist + 0.35,
      endDistance: dist,
      startSide: side,
      intervalMs: 360,
      initialDelayMs: 45
    });
  };

  AudioEngine.prototype.playUvParryBoom = function () {
    this.playUvCapacitor("flash");
    this.triggerPeakScare({ intensity: 0.72, tinnitus: false });
  };

  AudioEngine.prototype.playPeakStinger = function (tag) {
    if (tag === "glass_slam") {
      this.triggerPeakScare({ intensity: 0.92, tinnitus: true, tinnitusDuration: 2.2 });
      return;
    }
    if (tag === "lethal_drawer" || tag === "furnace_revolt" || tag === "timeout_0400") {
      this.playJumpscareShriek({ intensity: 1.0, duration: 1.05, tinnitus: true, tinnitusDuration: 4.8 });
      return;
    }
    var isWarning = tag === "breach_warning";
    this.triggerPeakScare({
      intensity: isWarning ? 0.82 : 1.0,
      tinnitus: !isWarning,
      tinnitusDuration: 4.8
    });
  };

  AudioEngine.prototype.playEntityRetreatSigh = function () {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var dur = 1.45;
    var pos = this._computeBehindEarPos("right", 1.9, 1.5);
    var voice = this._acquireVoice(7, dur + 0.15);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.68, wet: 0.52 });

    var src = voice.trackSource(ctx.createBufferSource());
    src.buffer = this._buffers.pink;
    src.loop = true;
    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(340, now + dur);
    bp.Q.setValueAtTime(3.8, now);

    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.28, now + 0.24);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(bp);
    bp.connect(env);
    env.connect(route.input);
    src.onended = function () {
      voice.dispose();
    };
    src.start(now);
    src.stop(now + dur + 0.015);
  };

  AudioEngine.prototype.playBloodDrip = function (pos, intensity) {
    if (!this._ensureReady()) {
      return;
    }
    var inten = clamp(safeNum(intensity, 0.75), 0.1, 1.0);
    if (this._voices.size >= this.MAX_VOICES - 2 && inten < 0.6) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var targetPos;
    if (typeof pos === "string") {
      targetPos = this.resolveDrawerPos(pos);
    } else if (pos) {
      targetPos = toVec3(pos, this._listenerPos);
    } else {
      targetPos = {
        x: this._listenerPos.x + (Math.random() - 0.5) * 2.4,
        y: 2.25,
        z: this._listenerPos.z + (Math.random() - 0.5) * 2.4
      };
    }

    var voice = this._acquireVoice(inten >= 0.6 ? 6 : 4, 0.24);
    var route = this._createSpatialRoute(voice, targetPos, {
      gain: clamp(0.36 + inten * 0.34, 0.2, 0.85),
      wet: 0.62,
      refDistance: 1.6,
      maxDistance: 22.0,
      rolloffFactor: 1.35
    });

    var f0 = 610 + Math.random() * 260;
    var dropOsc = voice.trackSource(ctx.createOscillator());
    dropOsc.type = "sine";
    dropOsc.frequency.setValueAtTime(f0, now);
    dropOsc.frequency.exponentialRampToValueAtTime(f0 * 1.58, now + 0.042);
    var dropEnv = voice.trackNode(ctx.createGain());
    dropEnv.gain.setValueAtTime(0.0001, now);
    dropEnv.gain.linearRampToValueAtTime(0.30 * inten, now + 0.005);
    dropEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
    dropOsc.connect(dropEnv);
    dropEnv.connect(route.input);

    var wetSrc = voice.trackSource(ctx.createBufferSource());
    wetSrc.buffer = this._buffers.pink;
    var wetBP = voice.trackNode(ctx.createBiquadFilter());
    wetBP.type = "bandpass";
    wetBP.frequency.setValueAtTime(1920 + Math.random() * 480, now);
    wetBP.Q.setValueAtTime(3.0, now);
    var wetEnv = voice.trackNode(ctx.createGain());
    wetEnv.gain.setValueAtTime(0.0001, now);
    wetEnv.gain.linearRampToValueAtTime(0.22 * inten, now + 0.004);
    wetEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
    wetSrc.connect(wetBP);
    wetBP.connect(wetEnv);
    wetEnv.connect(route.input);

    var rebTime = now + 0.058;
    var f1 = 960 + Math.random() * 320;
    var rebOsc = voice.trackSource(ctx.createOscillator());
    rebOsc.type = "sine";
    rebOsc.frequency.setValueAtTime(f1, rebTime);
    rebOsc.frequency.exponentialRampToValueAtTime(f1 * 1.44, rebTime + 0.028);
    var rebEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(rebEnv.gain, now, rebTime);
    rebEnv.gain.linearRampToValueAtTime(0.12 * inten, rebTime + 0.004);
    rebEnv.gain.exponentialRampToValueAtTime(0.0001, rebTime + 0.044);
    rebOsc.connect(rebEnv);
    rebEnv.connect(route.input);

    rebOsc.onended = function () {
      voice.dispose();
    };
    dropOsc.start(now);
    dropOsc.stop(now + 0.082);
    wetSrc.start(now, Math.random() * 1.3, 0.04);
    rebOsc.start(rebTime);
    rebOsc.stop(rebTime + 0.058);
  };

  AudioEngine.prototype.playDrawerBang = function (pos, intensity) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    if (now - this._lastTriggerTimes.drawerBang < 0.045) {
      return;
    }
    this._lastTriggerTimes.drawerBang = now;

    var inten = clamp(safeNum(intensity, 0.85), 0.15, 1.0);
    var targetPos = this.resolveDrawerPos(pos);
    var voice = this._acquireVoice(9, 0.62);
    var route = this._createSpatialRoute(voice, targetPos, {
      gain: clamp(0.62 + inten * 0.48, 0.3, 1.25),
      wet: 0.50,
      refDistance: 1.85,
      maxDistance: 28.0,
      rolloffFactor: 1.12
    });

    var subOsc = voice.trackSource(ctx.createOscillator());
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(66, now);
    subOsc.frequency.exponentialRampToValueAtTime(28, now + 0.24);
    var subEnv = voice.trackNode(ctx.createGain());
    subEnv.gain.setValueAtTime(0.0001, now);
    subEnv.gain.linearRampToValueAtTime(0.92 * inten, now + 0.003);
    subEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);
    subOsc.connect(subEnv);
    subEnv.connect(route.input);

    var modFreq = 760 + Math.random() * 60;
    var mod = voice.trackSource(ctx.createOscillator());
    mod.type = "sine";
    mod.frequency.setValueAtTime(modFreq, now);
    var modGain = voice.trackNode(ctx.createGain());
    modGain.gain.setValueAtTime(4800 * inten, now);
    modGain.gain.exponentialRampToValueAtTime(85, now + 0.42);

    var car = voice.trackSource(ctx.createOscillator());
    car.type = "sine";
    car.frequency.setValueAtTime(295 + Math.random() * 40, now);
    var carEnv = voice.trackNode(ctx.createGain());
    carEnv.gain.setValueAtTime(0.0001, now);
    carEnv.gain.linearRampToValueAtTime(0.56 * inten, now + 0.003);
    carEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    mod.connect(modGain);
    modGain.connect(car.frequency);
    car.connect(carEnv);
    carEnv.connect(route.input);

    var ratStart = now + 0.025;
    var ratDur = 0.32;
    var ratSrc = voice.trackSource(ctx.createBufferSource());
    ratSrc.buffer = this._buffers.white;
    ratSrc.loop = true;
    var ratBP = voice.trackNode(ctx.createBiquadFilter());
    ratBP.type = "bandpass";
    ratBP.frequency.setValueAtTime(2350, ratStart);
    ratBP.Q.setValueAtTime(6.5, ratStart);
    var ratLfo = voice.trackSource(ctx.createOscillator());
    ratLfo.type = "sine";
    ratLfo.frequency.setValueAtTime(26, ratStart);
    var ratLfoDepth = voice.trackNode(ctx.createGain());
    ratLfoDepth.gain.setValueAtTime(0.38, ratStart);
    var ratAm = voice.trackNode(ctx.createGain());
    ratAm.gain.setValueAtTime(0.62, ratStart);
    var ratEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(ratEnv.gain, now, ratStart);
    ratEnv.gain.linearRampToValueAtTime(0.34 * inten, ratStart + 0.012);
    ratEnv.gain.exponentialRampToValueAtTime(0.0001, ratStart + ratDur);
    ratSrc.connect(ratBP);
    ratBP.connect(ratAm);
    ratLfo.connect(ratLfoDepth);
    ratLfoDepth.connect(ratAm.gain);
    ratAm.connect(ratEnv);
    ratEnv.connect(route.input);

    car.onended = function () {
      voice.dispose();
    };
    subOsc.start(now);
    subOsc.stop(now + 0.285);
    mod.start(now);
    mod.stop(now + 0.48);
    car.start(now);
    car.stop(now + 0.48);
    ratSrc.start(ratStart, Math.random() * 1.1);
    ratSrc.stop(ratStart + ratDur + 0.015);
    ratLfo.start(ratStart);
    ratLfo.stop(ratStart + ratDur + 0.015);
  };

  AudioEngine.prototype.playNailScrape = function (pos, intensity) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var inten = clamp(safeNum(intensity, 0.78), 0.15, 1.0);
    var targetPos;
    if (typeof pos === "string") {
      targetPos = this.resolveDrawerPos(pos);
    } else if (pos) {
      targetPos = toVec3(pos, this._listenerPos);
    } else {
      targetPos = this._computeBehindEarPos(Math.random() < 0.5 ? "left" : "right", 2.4, 1.45);
    }

    var strokes = inten >= 0.55 ? 3 : 2;
    var totalDur = strokes * 0.175 + 0.18;
    var voice = this._acquireVoice(8, totalDur + 0.12);
    var route = this._createSpatialRoute(voice, targetPos, {
      gain: clamp(0.42 + inten * 0.34, 0.22, 0.82),
      wet: 0.46,
      refDistance: 1.6,
      maxDistance: 22.0,
      rolloffFactor: 1.25
    });

    var lpCap = voice.trackNode(ctx.createBiquadFilter());
    lpCap.type = "lowpass";
    lpCap.frequency.setValueAtTime(4600, now);
    lpCap.Q.setValueAtTime(0.7, now);
    lpCap.connect(route.input);

    for (var i = 0; i < strokes; i++) {
      var t0 = now + i * 0.165;
      var sDur = 0.13 + i * 0.018;

      var src = voice.trackSource(ctx.createBufferSource());
      src.buffer = this._buffers.white;
      var bp1 = voice.trackNode(ctx.createBiquadFilter());
      bp1.type = "bandpass";
      bp1.Q.setValueAtTime(11.0, t0);
      bp1.frequency.setValueAtTime(3100 + i * 140, t0);
      bp1.frequency.exponentialRampToValueAtTime(2150, t0 + sDur);

      var bp2 = voice.trackNode(ctx.createBiquadFilter());
      bp2.type = "bandpass";
      bp2.Q.setValueAtTime(13.0, t0);
      bp2.frequency.setValueAtTime(4300, t0);
      bp2.frequency.exponentialRampToValueAtTime(3050, t0 + sDur);

      var env = voice.trackNode(ctx.createGain());
      anchorGainZero(env.gain, now, t0);
      env.gain.linearRampToValueAtTime(0.30 * inten, t0 + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + sDur);

      src.connect(bp1);
      src.connect(bp2);
      bp1.connect(env);
      bp2.connect(env);
      env.connect(lpCap);

      var screech = voice.trackSource(ctx.createOscillator());
      screech.type = "triangle";
      screech.frequency.setValueAtTime(2380 + i * 95, t0);
      screech.frequency.exponentialRampToValueAtTime(1760, t0 + sDur);
      var scEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(scEnv.gain, now, t0);
      scEnv.gain.linearRampToValueAtTime(0.055 * inten, t0 + 0.015);
      scEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + sDur * 0.92);
      screech.connect(scEnv);
      scEnv.connect(lpCap);

      if (i === strokes - 1) {
        src.onended = function () {
          voice.dispose();
        };
      }
      src.start(t0, Math.random() * 1.1, sDur + 0.015);
      screech.start(t0);
      screech.stop(t0 + sDur + 0.012);
    }
  };

  AudioEngine.prototype.playScanPulse = function () {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    if (now - this._lastTriggerTimes.scanPulse < 0.12) {
      return;
    }
    this._lastTriggerTimes.scanPulse = now;

    var dur = 0.28;
    var voice = this._acquireVoice(6, dur + 0.12);

    var clickSrc = voice.trackSource(ctx.createBufferSource());
    clickSrc.buffer = this._buffers.white;
    var clickBP = voice.trackNode(ctx.createBiquadFilter());
    clickBP.type = "bandpass";
    clickBP.frequency.setValueAtTime(3200, now);
    clickBP.Q.setValueAtTime(3.5, now);
    var clickEnv = voice.trackNode(ctx.createGain());
    clickEnv.gain.setValueAtTime(0.0001, now);
    clickEnv.gain.linearRampToValueAtTime(0.08, now + 0.002);
    clickEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.020);
    clickSrc.connect(clickBP);
    clickBP.connect(clickEnv);
    clickEnv.connect(this._nodes.internalBodyBus);

    var pingLP = voice.trackNode(ctx.createBiquadFilter());
    pingLP.type = "lowpass";
    pingLP.frequency.setValueAtTime(2600, now);
    pingLP.Q.setValueAtTime(0.8, now);
    pingLP.connect(this._nodes.internalBodyBus);

    var wetSend = voice.trackNode(ctx.createGain());
    wetSend.gain.setValueAtTime(0.35, now);
    pingLP.connect(wetSend);
    wetSend.connect(this._nodes.reverbSendBus || this._nodes.reverbNode);

    var pingOsc = voice.trackSource(ctx.createOscillator());
    pingOsc.type = "sine";
    pingOsc.frequency.setValueAtTime(680, now);
    pingOsc.frequency.exponentialRampToValueAtTime(1320, now + 0.085);
    pingOsc.frequency.exponentialRampToValueAtTime(940, now + dur);
    var pingEnv = voice.trackNode(ctx.createGain());
    pingEnv.gain.setValueAtTime(0.0001, now);
    pingEnv.gain.linearRampToValueAtTime(0.14, now + 0.012);
    pingEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    pingOsc.connect(pingEnv);
    pingEnv.connect(pingLP);

    var harmOsc = voice.trackSource(ctx.createOscillator());
    harmOsc.type = "sine";
    harmOsc.frequency.setValueAtTime(2040, now);
    harmOsc.frequency.exponentialRampToValueAtTime(1860, now + 0.22);
    var harmEnv = voice.trackNode(ctx.createGain());
    harmEnv.gain.setValueAtTime(0.0001, now);
    harmEnv.gain.linearRampToValueAtTime(0.045, now + 0.014);
    harmEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    harmOsc.connect(harmEnv);
    harmEnv.connect(pingLP);

    pingOsc.onended = function () {
      voice.dispose();
    };
    clickSrc.start(now, Math.random() * 1.2, 0.028);
    pingOsc.start(now);
    pingOsc.stop(now + dur + 0.015);
    harmOsc.start(now);
    harmOsc.stop(now + 0.235);
  };

  AudioEngine.prototype.playBoneCrack = function (pos, intensity) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = safeNum(ctx.currentTime, 0);
    var inten = clamp(safeNum(intensity, 0.88), 0.15, 1.0);
    var earY = safeNum(this._listenerPos.y, 1.62) - 0.08;
    var targetPos;
    if (pos === "left" || pos === "right") {
      targetPos = this._computeBehindEarPos(pos, 1.35, earY);
    } else if (typeof pos === "string") {
      targetPos = this.resolveDrawerPos(pos);
    } else if (pos) {
      targetPos = toVec3(pos, this._listenerPos);
    } else {
      targetPos = this._computeBehindEarPos(Math.random() < 0.5 ? "left" : "right", 1.45, earY);
    }

    var gap1 = 0.035 + Math.random() * 0.025;
    var gap2 = 0.038 + Math.random() * 0.027;
    var snapOffsets = [0, gap1, gap1 + gap2];
    var snapFreqs = [1580, 2260, 2940];
    var snapAmps = [0.74, 0.62, 0.88];
    var lastSnapTime = now + snapOffsets[2];
    var crunchStart = now + gap1 * 0.45;
    var crunchDur = (snapOffsets[2] - gap1 * 0.45) + 0.145;
    var totalDur = snapOffsets[2] + 0.18;

    var voice = this._acquireVoice(9, totalDur + 0.12);
    var route = this._createSpatialRoute(voice, targetPos, {
      gain: clamp(0.66 + inten * 0.36, 0.28, 1.08),
      wet: 0.34,
      refDistance: 1.5,
      maxDistance: 22.0,
      rolloffFactor: 1.25
    });

    var snapShaper = voice.trackNode(ctx.createWaveShaper());
    snapShaper.curve = getSaturationCurve(2.8);
    snapShaper.oversample = "none";
    snapShaper.connect(route.input);

    for (var i = 0; i < 3; i++) {
      var t = now + snapOffsets[i];
      var centerFreq = clamp(snapFreqs[i] + (Math.random() - 0.5) * 220, 1400, 3200);
      var endFreq = clamp(centerFreq * 0.82, 1150, 2900);

      var snapSrc = voice.trackSource(ctx.createBufferSource());
      snapSrc.buffer = this._buffers.white;
      var snapBP = voice.trackNode(ctx.createBiquadFilter());
      snapBP.type = "bandpass";
      snapBP.frequency.setValueAtTime(centerFreq, t);
      snapBP.frequency.exponentialRampToValueAtTime(endFreq, t + 0.026);
      snapBP.Q.setValueAtTime(5.6 + i * 0.85, t);

      var snapPeak = voice.trackNode(ctx.createBiquadFilter());
      snapPeak.type = "peaking";
      snapPeak.frequency.setValueAtTime(clamp(centerFreq * 1.08, 1450, 3200), t);
      snapPeak.Q.setValueAtTime(4.0, t);
      snapPeak.gain.setValueAtTime(6.5, t);

      var snapEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(snapEnv.gain, now, t);
      snapEnv.gain.linearRampToValueAtTime(snapAmps[i] * inten, t + 0.0018);
      snapEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);

      snapSrc.connect(snapBP);
      snapBP.connect(snapPeak);
      snapPeak.connect(snapEnv);
      snapEnv.connect(snapShaper);

      var popOsc = voice.trackSource(ctx.createOscillator());
      popOsc.type = "triangle";
      popOsc.frequency.setValueAtTime(295 + i * 68, t);
      popOsc.frequency.exponentialRampToValueAtTime(112, t + 0.024);
      var popEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(popEnv.gain, now, t);
      popEnv.gain.linearRampToValueAtTime(0.32 * inten, t + 0.002);
      popEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);

      popOsc.connect(popEnv);
      popEnv.connect(snapShaper);

      snapSrc.start(t, Math.random() * 1.4, 0.044);
      popOsc.start(t);
      popOsc.stop(t + 0.032);
    }

    var crunchSrc = voice.trackSource(ctx.createBufferSource());
    crunchSrc.buffer = this._buffers.pink;
    crunchSrc.loop = true;

    var crunchBP = voice.trackNode(ctx.createBiquadFilter());
    crunchBP.type = "bandpass";
    crunchBP.frequency.setValueAtTime(980, crunchStart);
    crunchBP.frequency.exponentialRampToValueAtTime(540, crunchStart + crunchDur);
    crunchBP.Q.setValueAtTime(2.6, crunchStart);

    var wetBP = voice.trackNode(ctx.createBiquadFilter());
    wetBP.type = "bandpass";
    wetBP.frequency.setValueAtTime(2150, crunchStart);
    wetBP.frequency.exponentialRampToValueAtTime(3050, crunchStart + crunchDur * 0.65);
    wetBP.Q.setValueAtTime(4.2, crunchStart);

    var gritLfo = voice.trackSource(ctx.createOscillator());
    gritLfo.type = "sawtooth";
    gritLfo.frequency.setValueAtTime(46, crunchStart);
    var gritDepth = voice.trackNode(ctx.createGain());
    gritDepth.gain.setValueAtTime(0.40, crunchStart);
    var crunchAm = voice.trackNode(ctx.createGain());
    crunchAm.gain.setValueAtTime(0.60, crunchStart);

    var crunchEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(crunchEnv.gain, now, crunchStart);
    crunchEnv.gain.linearRampToValueAtTime(0.40 * inten, crunchStart + 0.024);
    crunchEnv.gain.exponentialRampToValueAtTime(0.18 * inten, lastSnapTime + 0.032);
    crunchEnv.gain.exponentialRampToValueAtTime(0.0001, crunchStart + crunchDur);

    crunchSrc.connect(crunchBP);
    crunchSrc.connect(wetBP);
    crunchBP.connect(crunchAm);
    wetBP.connect(crunchAm);
    gritLfo.connect(gritDepth);
    gritDepth.connect(crunchAm.gain);
    crunchAm.connect(crunchEnv);
    crunchEnv.connect(route.input);

    crunchSrc.onended = function () {
      voice.dispose();
    };
    crunchSrc.start(crunchStart, Math.random() * 0.8);
    crunchSrc.stop(crunchStart + crunchDur + 0.015);
    gritLfo.start(crunchStart);
    gritLfo.stop(crunchStart + crunchDur + 0.015);
  };

  AudioEngine.prototype.playGlassSlide = function (pos, intensity) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = safeNum(ctx.currentTime, 0);
    var inten = clamp(safeNum(intensity, 0.84), 0.15, 1.0);
    var earY = safeNum(this._listenerPos.y, 1.62) - 0.05;
    var defaultGlassPos = { x: -0.6, y: 1.55, z: 0.5 };
    var targetPos;
    if (pos === "left" || pos === "right") {
      targetPos = this._computeBehindEarPos(pos, 1.6, earY);
    } else if (typeof pos === "string") {
      targetPos = this.resolveDrawerPos(pos);
    } else if (pos) {
      targetPos = toVec3(pos, defaultGlassPos);
    } else {
      targetPos = defaultGlassPos;
    }

    var dur = 1.36 + Math.random() * 0.12;
    var voice = this._acquireVoice(8, dur + 0.18);
    var route = this._createSpatialRoute(voice, targetPos, {
      gain: clamp(0.46 + inten * 0.34, 0.22, 0.86),
      wet: 0.48,
      refDistance: 1.8,
      maxDistance: 24.0,
      rolloffFactor: 1.2
    });

    var lpCap = voice.trackNode(ctx.createBiquadFilter());
    lpCap.type = "lowpass";
    lpCap.frequency.setValueAtTime(5200, now);
    lpCap.Q.setValueAtTime(0.707, now);
    lpCap.connect(route.input);

    var noiseSrc = voice.trackSource(ctx.createBufferSource());
    noiseSrc.buffer = this._buffers.white;
    noiseSrc.loop = true;

    var bpNail = voice.trackNode(ctx.createBiquadFilter());
    bpNail.type = "bandpass";
    bpNail.Q.setValueAtTime(13.5, now);
    bpNail.frequency.setValueAtTime(3450, now);
    bpNail.frequency.exponentialRampToValueAtTime(2480, now + dur * 0.46);
    bpNail.frequency.exponentialRampToValueAtTime(1720, now + dur);

    var bpWet = voice.trackNode(ctx.createBiquadFilter());
    bpWet.type = "bandpass";
    bpWet.Q.setValueAtTime(10.5, now);
    bpWet.frequency.setValueAtTime(1420, now);
    bpWet.frequency.exponentialRampToValueAtTime(880, now + dur * 0.56);
    bpWet.frequency.exponentialRampToValueAtTime(610, now + dur);

    var slipLfo = voice.trackSource(ctx.createOscillator());
    slipLfo.type = "triangle";
    slipLfo.frequency.setValueAtTime(26.0, now);
    slipLfo.frequency.exponentialRampToValueAtTime(13.0, now + dur);
    var slipDepth = voice.trackNode(ctx.createGain());
    slipDepth.gain.setValueAtTime(0.34, now);
    var slipAm = voice.trackNode(ctx.createGain());
    slipAm.gain.setValueAtTime(0.66, now);

    var noiseEnv = voice.trackNode(ctx.createGain());
    noiseEnv.gain.setValueAtTime(0.0001, now);
    noiseEnv.gain.linearRampToValueAtTime(0.26 * inten, now + 0.08);
    noiseEnv.gain.linearRampToValueAtTime(0.30 * inten, now + dur * 0.52);
    noiseEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noiseSrc.connect(bpNail);
    noiseSrc.connect(bpWet);
    bpNail.connect(slipAm);
    bpWet.connect(slipAm);
    slipLfo.connect(slipDepth);
    slipDepth.connect(slipAm.gain);
    slipAm.connect(noiseEnv);
    noiseEnv.connect(lpCap);

    var squealOsc = voice.trackSource(ctx.createOscillator());
    squealOsc.type = "sine";
    squealOsc.frequency.setValueAtTime(1800, now);
    squealOsc.frequency.exponentialRampToValueAtTime(1420, now + dur * 0.36);
    squealOsc.frequency.exponentialRampToValueAtTime(1120, now + dur * 0.72);
    squealOsc.frequency.exponentialRampToValueAtTime(920, now + dur);

    var vibLfo = voice.trackSource(ctx.createOscillator());
    vibLfo.type = "sine";
    vibLfo.frequency.setValueAtTime(16.5, now);
    vibLfo.frequency.exponentialRampToValueAtTime(9.5, now + dur);
    var vibDepth = voice.trackNode(ctx.createGain());
    vibDepth.gain.setValueAtTime(26.0, now);
    vibLfo.connect(vibDepth);
    vibDepth.connect(squealOsc.frequency);

    var glassHarm = voice.trackSource(ctx.createOscillator());
    glassHarm.type = "triangle";
    glassHarm.frequency.setValueAtTime(2700, now);
    glassHarm.frequency.exponentialRampToValueAtTime(1380, now + dur);
    var harmGain = voice.trackNode(ctx.createGain());
    harmGain.gain.setValueAtTime(0.24, now);

    var squealBP = voice.trackNode(ctx.createBiquadFilter());
    squealBP.type = "bandpass";
    squealBP.Q.setValueAtTime(3.2, now);
    squealBP.frequency.setValueAtTime(1800, now);
    squealBP.frequency.exponentialRampToValueAtTime(920, now + dur);

    var squealEnv = voice.trackNode(ctx.createGain());
    squealEnv.gain.setValueAtTime(0.0001, now);
    squealEnv.gain.linearRampToValueAtTime(0.15 * inten, now + 0.12);
    squealEnv.gain.linearRampToValueAtTime(0.20 * inten, now + dur * 0.46);
    squealEnv.gain.linearRampToValueAtTime(0.12 * inten, now + dur * 0.80);
    squealEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    squealOsc.connect(squealBP);
    glassHarm.connect(harmGain);
    harmGain.connect(squealBP);
    squealBP.connect(squealEnv);
    squealEnv.connect(lpCap);

    var paneSrc = voice.trackSource(ctx.createBufferSource());
    paneSrc.buffer = this._buffers.brown;
    paneSrc.loop = true;
    var paneLP = voice.trackNode(ctx.createBiquadFilter());
    paneLP.type = "lowpass";
    paneLP.frequency.setValueAtTime(240, now);
    paneLP.Q.setValueAtTime(1.4, now);
    var paneEnv = voice.trackNode(ctx.createGain());
    paneEnv.gain.setValueAtTime(0.0001, now);
    paneEnv.gain.linearRampToValueAtTime(0.12 * inten, now + 0.14);
    paneEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    paneSrc.connect(paneLP);
    paneLP.connect(paneEnv);
    paneEnv.connect(lpCap);

    squealOsc.onended = function () {
      voice.dispose();
    };
    noiseSrc.start(now, Math.random() * 0.8);
    noiseSrc.stop(now + dur + 0.02);
    slipLfo.start(now);
    slipLfo.stop(now + dur + 0.02);
    squealOsc.start(now);
    squealOsc.stop(now + dur + 0.02);
    vibLfo.start(now);
    vibLfo.stop(now + dur + 0.02);
    glassHarm.start(now);
    glassHarm.stop(now + dur + 0.02);
    paneSrc.start(now, Math.random() * 0.8);
    paneSrc.stop(now + dur + 0.02);
  };

  AudioEngine.prototype.playWetRattle = function (pos, intensity) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = safeNum(ctx.currentTime, 0);
    var inten = clamp(safeNum(intensity, 0.85), 0.15, 1.0);
    var earY = safeNum(this._listenerPos.y, 1.62) - 0.04;
    var targetPos;
    if (pos === "left" || pos === "right") {
      targetPos = this._computeBehindEarPos(pos, 0.52, earY);
    } else if (typeof pos === "string") {
      targetPos = this.resolveDrawerPos(pos);
    } else if (pos) {
      targetPos = toVec3(pos, this._computeBehindEarPos("right", 0.52, earY));
    } else {
      targetPos = this._computeBehindEarPos(Math.random() < 0.5 ? "left" : "right", 0.52, earY);
    }

    var dur = 1.25 + Math.random() * 0.25;
    var voice = this._acquireVoice(9, dur + 0.2);
    var route = this._createSpatialRoute(voice, targetPos, {
      gain: clamp(0.42 + inten * 0.28, 0.20, 0.70),
      wet: 0.26,
      refDistance: 0.65,
      maxDistance: 16.0,
      rolloffFactor: 1.45
    });

    var capShaper = voice.trackNode(ctx.createWaveShaper());
    capShaper.curve = getSaturationCurve(1.6);
    capShaper.oversample = "none";
    var capGain = voice.trackNode(ctx.createGain());
    capGain.gain.setValueAtTime(0.74, now);
    capShaper.connect(capGain);
    capGain.connect(route.input);

    var throatFreq = 68 + Math.random() * 12;
    var throatOsc = voice.trackSource(ctx.createOscillator());
    throatOsc.type = "sawtooth";
    throatOsc.frequency.setValueAtTime(throatFreq, now);
    throatOsc.frequency.exponentialRampToValueAtTime(52, now + dur);

    var subGroanOsc = voice.trackSource(ctx.createOscillator());
    subGroanOsc.type = "sawtooth";
    subGroanOsc.frequency.setValueAtTime(throatFreq * 0.503, now);
    subGroanOsc.frequency.exponentialRampToValueAtTime(28, now + dur);
    var subGroanGain = voice.trackNode(ctx.createGain());
    subGroanGain.gain.setValueAtTime(0.34, now);

    var throatMix = voice.trackNode(ctx.createGain());
    throatMix.gain.setValueAtTime(0.72, now);
    throatOsc.connect(throatMix);
    subGroanOsc.connect(subGroanGain);
    subGroanGain.connect(throatMix);

    var formant1 = voice.trackNode(ctx.createBiquadFilter());
    formant1.type = "bandpass";
    formant1.frequency.setValueAtTime(460, now);
    formant1.frequency.exponentialRampToValueAtTime(340, now + dur);
    formant1.Q.setValueAtTime(5.2, now);

    var formant2 = voice.trackNode(ctx.createBiquadFilter());
    formant2.type = "bandpass";
    formant2.frequency.setValueAtTime(1080, now);
    formant2.frequency.exponentialRampToValueAtTime(820, now + dur);
    formant2.Q.setValueAtTime(6.4, now);

    var formant3 = voice.trackNode(ctx.createBiquadFilter());
    formant3.type = "bandpass";
    formant3.frequency.setValueAtTime(2250, now);
    formant3.frequency.exponentialRampToValueAtTime(1850, now + dur);
    formant3.Q.setValueAtTime(7.0, now);
    var formant3Gain = voice.trackNode(ctx.createGain());
    formant3Gain.gain.setValueAtTime(0.42, now);

    var rattleHzStart = clamp(21.0 + Math.random() * 7.0, 18.0, 28.0);
    var rattleHzMid = clamp(rattleHzStart + 4.0, 18.0, 32.0);
    var rattleHzEnd = clamp(rattleHzStart - 2.5, 18.0, 30.0);
    var pulseLfo = voice.trackSource(ctx.createOscillator());
    pulseLfo.type = "sawtooth";
    pulseLfo.frequency.setValueAtTime(rattleHzStart, now);
    pulseLfo.frequency.linearRampToValueAtTime(rattleHzMid, now + dur * 0.44);
    pulseLfo.frequency.linearRampToValueAtTime(rattleHzEnd, now + dur);

    var pulseDepth = voice.trackNode(ctx.createGain());
    pulseDepth.gain.setValueAtTime(0.44, now);
    var pulseAm = voice.trackNode(ctx.createGain());
    pulseAm.gain.setValueAtTime(0.56, now);

    var groanEnv = voice.trackNode(ctx.createGain());
    groanEnv.gain.setValueAtTime(0.0001, now);
    groanEnv.gain.linearRampToValueAtTime(0.38 * inten, now + 0.14);
    groanEnv.gain.linearRampToValueAtTime(0.44 * inten, now + dur * 0.50);
    groanEnv.gain.linearRampToValueAtTime(0.24 * inten, now + dur * 0.80);
    groanEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    throatMix.connect(formant1);
    throatMix.connect(formant2);
    throatMix.connect(formant3);
    formant1.connect(pulseAm);
    formant2.connect(pulseAm);
    formant3.connect(formant3Gain);
    formant3Gain.connect(pulseAm);
    pulseLfo.connect(pulseDepth);
    pulseDepth.connect(pulseAm.gain);
    pulseAm.connect(groanEnv);
    groanEnv.connect(capShaper);

    var mucusSrc = voice.trackSource(ctx.createBufferSource());
    mucusSrc.buffer = this._buffers.pink;
    mucusSrc.loop = true;
    var mucusBP = voice.trackNode(ctx.createBiquadFilter());
    mucusBP.type = "bandpass";
    mucusBP.frequency.setValueAtTime(1380, now);
    mucusBP.frequency.exponentialRampToValueAtTime(940, now + dur);
    mucusBP.Q.setValueAtTime(4.6, now);
    var mucusPulseDepth = voice.trackNode(ctx.createGain());
    mucusPulseDepth.gain.setValueAtTime(0.42, now);
    var mucusAm = voice.trackNode(ctx.createGain());
    mucusAm.gain.setValueAtTime(0.58, now);
    var mucusEnv = voice.trackNode(ctx.createGain());
    mucusEnv.gain.setValueAtTime(0.0001, now);
    mucusEnv.gain.linearRampToValueAtTime(0.22 * inten, now + 0.16);
    mucusEnv.gain.linearRampToValueAtTime(0.26 * inten, now + dur * 0.54);
    mucusEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    mucusSrc.connect(mucusBP);
    mucusBP.connect(mucusAm);
    pulseLfo.connect(mucusPulseDepth);
    mucusPulseDepth.connect(mucusAm.gain);
    mucusAm.connect(mucusEnv);
    mucusEnv.connect(capShaper);

    var burstFracs = [0.11, 0.34, 0.58, 0.79];
    for (var i = 0; i < burstFracs.length; i++) {
      var bt = now + dur * burstFracs[i];
      var bDur = 0.055 + (i % 2) * 0.024;
      var bSrc = voice.trackSource(ctx.createBufferSource());
      bSrc.buffer = this._buffers.white;
      var bBP = voice.trackNode(ctx.createBiquadFilter());
      bBP.type = "bandpass";
      var bFreq = 1650 + i * 240 + Math.random() * 180;
      bBP.frequency.setValueAtTime(bFreq, bt);
      bBP.frequency.exponentialRampToValueAtTime(bFreq * 1.24, bt + bDur);
      bBP.Q.setValueAtTime(6.8, bt);
      var bEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(bEnv.gain, now, bt);
      bEnv.gain.linearRampToValueAtTime(0.24 * inten, bt + 0.008);
      bEnv.gain.exponentialRampToValueAtTime(0.0001, bt + bDur);
      bSrc.connect(bBP);
      bBP.connect(bEnv);
      bEnv.connect(capShaper);
      bSrc.start(bt, Math.random() * 1.3, bDur + 0.012);
    }

    throatOsc.onended = function () {
      voice.dispose();
    };
    throatOsc.start(now);
    throatOsc.stop(now + dur + 0.02);
    subGroanOsc.start(now);
    subGroanOsc.stop(now + dur + 0.02);
    pulseLfo.start(now);
    pulseLfo.stop(now + dur + 0.02);
    mucusSrc.start(now, Math.random() * 0.8);
    mucusSrc.stop(now + dur + 0.02);
  };

  AudioEngine.prototype.playBloodSplatter = function (intensity) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = safeNum(ctx.currentTime, 0);
    var lastSplatter = this._lastTriggerTimes.bloodSplatter;
    if (now >= lastSplatter && now - lastSplatter < 0.08) {
      return;
    }
    this._lastTriggerTimes.bloodSplatter = now;

    var inten = clamp(safeNum(intensity, 0.85), 0.15, 1.0);
    var dripOffsets = [
      0.165 + Math.random() * 0.035,
      0.305 + Math.random() * 0.055,
      0.475 + Math.random() * 0.075
    ];
    var totalDur = dripOffsets[2] + 0.08;
    var voice = this._acquireVoice(8, totalDur + 0.12);

    var mainBus = voice.trackNode(ctx.createGain());
    mainBus.gain.setValueAtTime(clamp(0.76 + inten * 0.18, 0.35, 0.94), now);
    mainBus.connect(this._nodes.internalBodyBus);

    var wetSend = voice.trackNode(ctx.createGain());
    wetSend.gain.setValueAtTime(0.36, now);
    mainBus.connect(wetSend);
    wetSend.connect(this._nodes.reverbSendBus || this._nodes.reverbNode);

    var slapPan = voice.trackNode(this._createStereoPanner((Math.random() - 0.5) * 0.22));
    slapPan.connect(mainBus);

    var slapOsc = voice.trackSource(ctx.createOscillator());
    slapOsc.type = "sine";
    slapOsc.frequency.setValueAtTime(155, now);
    slapOsc.frequency.exponentialRampToValueAtTime(38, now + 0.075);
    var slapEnv = voice.trackNode(ctx.createGain());
    slapEnv.gain.setValueAtTime(0.0001, now);
    slapEnv.gain.linearRampToValueAtTime(0.74 * inten, now + 0.003);
    slapEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    slapOsc.connect(slapEnv);
    slapEnv.connect(slapPan);

    var slapMid = voice.trackSource(ctx.createOscillator());
    slapMid.type = "triangle";
    slapMid.frequency.setValueAtTime(310, now);
    slapMid.frequency.exponentialRampToValueAtTime(92, now + 0.048);
    var slapMidLP = voice.trackNode(ctx.createBiquadFilter());
    slapMidLP.type = "lowpass";
    slapMidLP.frequency.setValueAtTime(680, now);
    var slapMidShaper = voice.trackNode(ctx.createWaveShaper());
    slapMidShaper.curve = getSaturationCurve(2.4);
    slapMidShaper.oversample = "none";
    var slapMidEnv = voice.trackNode(ctx.createGain());
    slapMidEnv.gain.setValueAtTime(0.0001, now);
    slapMidEnv.gain.linearRampToValueAtTime(0.46 * inten, now + 0.0025);
    slapMidEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.064);
    slapMid.connect(slapMidLP);
    slapMidLP.connect(slapMidShaper);
    slapMidShaper.connect(slapMidEnv);
    slapMidEnv.connect(slapPan);

    var smackSrc = voice.trackSource(ctx.createBufferSource());
    smackSrc.buffer = this._buffers.white;
    var smackBP = voice.trackNode(ctx.createBiquadFilter());
    smackBP.type = "bandpass";
    smackBP.frequency.setValueAtTime(1650, now);
    smackBP.frequency.exponentialRampToValueAtTime(920, now + 0.036);
    smackBP.Q.setValueAtTime(2.4, now);
    var smackEnv = voice.trackNode(ctx.createGain());
    smackEnv.gain.setValueAtTime(0.0001, now);
    smackEnv.gain.linearRampToValueAtTime(0.52 * inten, now + 0.003);
    smackEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    smackSrc.connect(smackBP);
    smackBP.connect(smackEnv);
    smackEnv.connect(slapPan);

    var splashTime = now + 0.008;
    var splashSrc = voice.trackSource(ctx.createBufferSource());
    splashSrc.buffer = this._buffers.pink;
    var splashBP = voice.trackNode(ctx.createBiquadFilter());
    splashBP.type = "bandpass";
    splashBP.frequency.setValueAtTime(2600, splashTime);
    splashBP.frequency.exponentialRampToValueAtTime(860, splashTime + 0.21);
    splashBP.Q.setValueAtTime(1.6, splashTime);
    var splashPeak = voice.trackNode(ctx.createBiquadFilter());
    splashPeak.type = "peaking";
    splashPeak.frequency.setValueAtTime(3400, splashTime);
    splashPeak.gain.setValueAtTime(6.5, splashTime);
    splashPeak.Q.setValueAtTime(1.8, splashTime);
    var splashEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(splashEnv.gain, now, splashTime);
    splashEnv.gain.linearRampToValueAtTime(0.58 * inten, splashTime + 0.012);
    splashEnv.gain.exponentialRampToValueAtTime(0.18 * inten, splashTime + 0.085);
    splashEnv.gain.exponentialRampToValueAtTime(0.0001, splashTime + 0.22);
    splashSrc.connect(splashBP);
    splashBP.connect(splashPeak);
    splashPeak.connect(splashEnv);
    splashEnv.connect(slapPan);

    var sprayTime = now + 0.024;
    var sprayPan = voice.trackNode(this._createStereoPanner(Math.random() < 0.5 ? -0.32 : 0.32));
    sprayPan.connect(mainBus);
    var spraySrc = voice.trackSource(ctx.createBufferSource());
    spraySrc.buffer = this._buffers.pink;
    var sprayHP = voice.trackNode(ctx.createBiquadFilter());
    sprayHP.type = "highpass";
    sprayHP.frequency.setValueAtTime(1800, sprayTime);
    var sprayEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(sprayEnv.gain, now, sprayTime);
    sprayEnv.gain.linearRampToValueAtTime(0.22 * inten, sprayTime + 0.016);
    sprayEnv.gain.exponentialRampToValueAtTime(0.0001, sprayTime + 0.165);
    spraySrc.connect(sprayHP);
    sprayHP.connect(sprayEnv);
    sprayEnv.connect(sprayPan);

    var dripPans = [-0.28, 0.24, -0.16];
    for (var i = 0; i < 3; i++) {
      var dt = now + dripOffsets[i];
      var dPan = voice.trackNode(this._createStereoPanner(dripPans[i]));
      dPan.connect(mainBus);

      var df0 = 1050 + i * 240 + Math.random() * 240;
      var dripOsc = voice.trackSource(ctx.createOscillator());
      dripOsc.type = "sine";
      dripOsc.frequency.setValueAtTime(df0, dt);
      dripOsc.frequency.exponentialRampToValueAtTime(df0 * 1.56, dt + 0.024);
      var dripEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(dripEnv.gain, now, dt);
      dripEnv.gain.linearRampToValueAtTime((0.17 - i * 0.028) * inten, dt + 0.0025);
      dripEnv.gain.exponentialRampToValueAtTime(0.0001, dt + 0.038);
      dripOsc.connect(dripEnv);
      dripEnv.connect(dPan);

      var tickSrc = voice.trackSource(ctx.createBufferSource());
      tickSrc.buffer = this._buffers.white;
      var tickBP = voice.trackNode(ctx.createBiquadFilter());
      tickBP.type = "bandpass";
      tickBP.frequency.setValueAtTime(3100 + i * 340, dt);
      tickBP.Q.setValueAtTime(4.2, dt);
      var tickEnv = voice.trackNode(ctx.createGain());
      anchorGainZero(tickEnv.gain, now, dt);
      tickEnv.gain.linearRampToValueAtTime((0.11 - i * 0.02) * inten, dt + 0.002);
      tickEnv.gain.exponentialRampToValueAtTime(0.0001, dt + 0.016);
      tickSrc.connect(tickBP);
      tickBP.connect(tickEnv);
      tickEnv.connect(dPan);

      if (i === 2) {
        dripOsc.onended = function () {
          voice.dispose();
        };
      }
      dripOsc.start(dt);
      dripOsc.stop(dt + 0.048);
      tickSrc.start(dt, Math.random() * 1.4, 0.022);
    }

    slapOsc.start(now);
    slapOsc.stop(now + 0.105);
    slapMid.start(now);
    slapMid.stop(now + 0.072);
    smackSrc.start(now, Math.random() * 1.4, 0.050);
    splashSrc.start(splashTime, Math.random() * 1.2, 0.235);
    spraySrc.start(sprayTime, Math.random() * 1.2, 0.180);
  };

  AudioEngine.prototype.stopAllTransient = function () {
    this.cancelBehindSteps();
    this._pendingTimers.forEach(function (tid) {
      global.clearTimeout(tid);
    });
    this._pendingTimers.clear();
    this.stopDrawerSlide(true);
    this.stopShroudPeel(true);
    this._stopMagLockHum(true);
    if (this._activeTinnitusVoice) {
      this._activeTinnitusVoice.dispose();
      this._activeTinnitusVoice = null;
    }
    this._activeTinnitusEnd = 0;
    this._activeTinnitusStart = 0;
    this._lastTriggerTimes.shriek = 0;
    this._lastTriggerTimes.peak = 0;
    this._lastTriggerTimes.uvFlash = 0;
    this._lastTriggerTimes.drawerBang = 0;
    this._lastTriggerTimes.scanPulse = 0;
    this._lastTriggerTimes.bloodSplatter = -1;

    var snapshot = Array.from(this._voices);
    for (var i = 0; i < snapshot.length; i++) {
      snapshot[i].dispose();
    }

    this.breathHeld = false;
    this._breathApplied = false;
    this.dreadLevel = 0.14;
    this._lastAppliedDread = 0.14;
    this.pulseBPM = 68;
    this.powerOnline = true;
    this.compressorDetuneSemitones = 0;
    this.crimsonAlarmLevel = 0;
    this._lastAppliedCrimsonAlarm = 0;
    this.nightmareMode = false;
    this._lastAppliedNightmare = false;
    this._explicitRoomOverride = null;
    this._heartbeatTimer = 0;
    this._ambientEventTimer = 7.5;

    if (this.ctx && this._nodes && this.ctx.state !== "closed") {
      var now = this.ctx.currentTime;
      var n = this._nodes;
      cancelAndHoldParam(n.duckGain.gain, now, 1.0, 0.001);
      n.duckGain.gain.setValueAtTime(0.001, now);
      n.duckGain.gain.setTargetAtTime(1.0, now + 0.008, 0.028);

      cancelAndHoldParam(n.ambBus.gain, now, 1.0, 0.001);
      n.ambBus.gain.setTargetAtTime(1.0, now, 0.05);

      if (n.reverbDuckGain) {
        cancelAndHoldParam(n.reverbDuckGain.gain, now, 1.0, 0.001);
        n.reverbDuckGain.gain.setTargetAtTime(1.0, now, 0.05);
      }

      var curZone = this._resolveAcousticZoneFromPos(this._listenerPos.x, this._listenerPos.y, this._listenerPos.z);
      this._lastAppliedAcousticZone = null;
      this._applyAcousticZone(curZone, true);

      cancelAndHoldParam(n.breathMuffleFilter.frequency, now, 18500, 60);
      n.breathMuffleFilter.frequency.setTargetAtTime(18500, now, 0.04);
      cancelAndHoldParam(n.breathMuffleFilter.Q, now, 0.707, 0.1);
      n.breathMuffleFilter.Q.setTargetAtTime(0.707, now, 0.04);

      cancelAndHoldParam(n.heartbeatBus.gain, now, 1.0, 0.001);
      n.heartbeatBus.gain.setTargetAtTime(1.0, now, 0.05);

      var baseDrone = 0.08 + this.dreadLevel * 0.28;
      cancelAndHoldParam(n.infraGain.gain, now, baseDrone, 0.001);
      n.infraGain.gain.setTargetAtTime(baseDrone, now, 0.08);
      if (n.infraOsc1) n.infraOsc1.frequency.setTargetAtTime(19.0, now, 0.12);
      if (n.infraOsc2) n.infraOsc2.frequency.setTargetAtTime(19.45, now, 0.12);
      if (n.infraHarm38) n.infraHarm38.frequency.setTargetAtTime(38.0, now, 0.12);
      if (n.infraHarm57) n.infraHarm57.frequency.setTargetAtTime(57.0, now, 0.12);
      if (n.tensionOscA) n.tensionOscA.frequency.setTargetAtTime(110.0, now, 0.12);
      if (n.tensionOscB) n.tensionOscB.frequency.setTargetAtTime(116.54, now, 0.12);
      if (n.tensionGain) {
        cancelAndHoldParam(n.tensionGain.gain, now, baseDrone, 0.001);
        n.tensionGain.gain.setTargetAtTime(baseDrone, now, 0.08);
      }
      if (n.tensionLP) {
        cancelAndHoldParam(n.tensionLP.frequency, now, 280 + this.dreadLevel * 280, 40);
        n.tensionLP.frequency.setTargetAtTime(280 + this.dreadLevel * 280, now, 0.08);
      }

      if (n.crimsonSubGain) {
        cancelAndHoldParam(n.crimsonSubGain.gain, now, 0, 0);
        n.crimsonSubGain.gain.setTargetAtTime(0, now, 0.06);
      }
      if (n.crimsonThrobLfo) {
        n.crimsonThrobLfo.frequency.setTargetAtTime(0.58, now, 0.12);
      }
      if (n.crimsonBulkGain) {
        cancelAndHoldParam(n.crimsonBulkGain.gain, now, 0, 0);
        n.crimsonBulkGain.gain.setTargetAtTime(0, now, 0.06);
      }
      if (n.crimsonBulkLP) {
        n.crimsonBulkLP.frequency.setTargetAtTime(260, now, 0.12);
      }
      if (n.crimsonBulkLfo) {
        n.crimsonBulkLfo.frequency.setTargetAtTime(0.42, now, 0.12);
      }
      if (n.nightmareWindGain) {
        cancelAndHoldParam(n.nightmareWindGain.gain, now, 0, 0);
        n.nightmareWindGain.gain.setTargetAtTime(0, now, 0.08);
      }

      cancelAndHoldParam(n.compOscA.frequency, now, 50.0, 11.0);
      cancelAndHoldParam(n.compOscB.frequency, now, 100.0, 22.0);
      cancelAndHoldParam(n.compOscC.frequency, now, 150.2, 33.0);
      cancelAndHoldParam(n.compLP.frequency, now, 240.0, 45.0);
      cancelAndHoldParam(n.compMasterGain.gain, now, 0.65, 0.0005);
      n.compOscA.frequency.setTargetAtTime(50.0, now, 0.08);
      n.compOscB.frequency.setTargetAtTime(100.0, now, 0.08);
      n.compOscC.frequency.setTargetAtTime(150.2, now, 0.08);
      n.compLP.frequency.setTargetAtTime(240.0, now, 0.08);
      n.compMasterGain.gain.setTargetAtTime(0.65, now, 0.08);
    }
    this.setTitleAmbience(false);
  };

  AudioEngine.prototype.setTitleAmbience = function (active) {
    var want = Boolean(active);
    if (!want) {
      this._titleAmbienceActive = false;
      if (this._titleDripTimer) {
        global.clearTimeout(this._titleDripTimer);
        this._titleDripTimer = null;
      }
      if (this._titleDroneNodes) {
        var tn = this._titleDroneNodes;
        this._titleDroneNodes = null;
        try {
          if (this.ctx && tn.gain) {
            var tNow = this.ctx.currentTime;
            tn.gain.gain.cancelScheduledValues(tNow);
            tn.gain.gain.setTargetAtTime(0.0001, tNow, 0.14);
          }
          global.setTimeout(function () {
            try { if (tn.oscA) tn.oscA.stop(); } catch (e) { void e; }
            try { if (tn.oscB) tn.oscB.stop(); } catch (e) { void e; }
            try { if (tn.oscA) tn.oscA.disconnect(); } catch (e) { void e; }
            try { if (tn.oscB) tn.oscB.disconnect(); } catch (e) { void e; }
            try { if (tn.lp) tn.lp.disconnect(); } catch (e) { void e; }
            try { if (tn.gain) tn.gain.disconnect(); } catch (e) { void e; }
          }, 420);
        } catch (err) {
          void err;
        }
      }
      return;
    }
    if (this._titleAmbienceActive) return;
    if (!this._ensureReady()) return;
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var oscA = ctx.createOscillator();
    var oscB = ctx.createOscillator();
    oscA.type = "sine";
    oscB.type = "triangle";
    oscA.frequency.setValueAtTime(44.0, now);
    oscB.frequency.setValueAtTime(66.4, now);
    var lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(145, now);
    lp.Q.setValueAtTime(1.4, now);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 1.4);
    oscA.connect(lp);
    oscB.connect(lp);
    lp.connect(g);
    g.connect(this._nodes.internalBodyBus);
    oscA.start(now);
    oscB.start(now);
    this._titleDroneNodes = { oscA: oscA, oscB: oscB, lp: lp, gain: g };
    this._titleAmbienceActive = true;
    var self = this;
    function scheduleDrip() {
      if (!self._titleAmbienceActive) return;
      var delay = 4600 + Math.floor(Math.random() * 4800);
      self._titleDripTimer = global.setTimeout(function () {
        self._titleDripTimer = null;
        if (!self._titleAmbienceActive) return;
        if (typeof self.playWaterDrip === "function") {
          self.playWaterDrip({ x: -1.6 + Math.random() * 2.4, y: 1.4, z: -2.2 });
        }
        scheduleDrip();
      }, delay);
    }
    scheduleDrip();
  };

  AudioEngine.prototype.destroy = function () {
    this.stopAllTransient();
    this._detachGestureUnlock();
    if (this._visibilitySuspendTimer) {
      global.clearTimeout(this._visibilitySuspendTimer);
      this._visibilitySuspendTimer = null;
    }
    if (this._visibilityBound) {
      if (typeof document !== "undefined" && this._visibilityHandler && typeof document.removeEventListener === "function") {
        document.removeEventListener("visibilitychange", this._visibilityHandler);
      }
      if (typeof global.removeEventListener === "function") {
        if (this._pageHideHandler) {
          global.removeEventListener("pagehide", this._pageHideHandler);
        }
        if (this._pageShowHandler) {
          global.removeEventListener("pageshow", this._pageShowHandler);
        }
      }
      this._visibilityBound = false;
    }
    for (var i = 0; i < this._persistentSources.length; i++) {
      try {
        this._persistentSources[i].stop();
      } catch (e) {}
    }
    for (var j = 0; j < this._persistentNodes.length; j++) {
      try {
        this._persistentNodes[j].disconnect();
      } catch (e) {}
    }
    this._persistentSources.length = 0;
    this._persistentNodes.length = 0;
    if (this.ctx) {
      try {
        this.ctx.onstatechange = null;
        if (this.ctx.state !== "closed" && typeof this.ctx.close === "function") {
          var cp = this.ctx.close();
          if (cp && typeof cp.catch === "function") {
            cp.catch(function () {});
          }
        }
      } catch (e) {}
    }
    this._resetClosedContext();
  };

  AudioEngine.prototype.playChainDragStep = function (worldPos, intensity) {
    if (!this._ensureReady() || !this._buffers.white) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var pos = toVec3(worldPos, this._listenerPos);
    var inten = clamp(safeNum(intensity, 0.85), 0.15, 1.2);
    var voice = this._acquireVoice(7, 0.48);
    var route = this._createSpatialRoute(voice, pos, {
      gain: clamp(0.86 * inten, 0.15, 1.05),
      wet: 0.58,
      refDistance: 2.0,
      maxDistance: 28.0,
      rolloffFactor: 1.12
    });

    var thud = voice.trackSource(ctx.createOscillator());
    thud.type = "triangle";
    thud.frequency.setValueAtTime(76 + (Math.random() - 0.5) * 8, now);
    thud.frequency.exponentialRampToValueAtTime(30, now + 0.16);
    var thudEnv = voice.trackNode(ctx.createGain());
    thudEnv.gain.setValueAtTime(0.0001, now);
    thudEnv.gain.linearRampToValueAtTime(0.56 * inten, now + 0.010);
    thudEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
    thud.connect(thudEnv);
    thudEnv.connect(route.input);

    var clinkStart = now + 0.022;
    var clinkMod = voice.trackSource(ctx.createOscillator());
    clinkMod.type = "sine";
    clinkMod.frequency.setValueAtTime(1860 + Math.random() * 240, clinkStart);
    var clinkModG = voice.trackNode(ctx.createGain());
    clinkModG.gain.setValueAtTime(640, clinkStart);
    clinkModG.gain.exponentialRampToValueAtTime(24, clinkStart + 0.16);
    var clinkCar = voice.trackSource(ctx.createOscillator());
    clinkCar.type = "sine";
    clinkCar.frequency.setValueAtTime(690 + Math.random() * 110, clinkStart);
    var clinkEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(clinkEnv.gain, now, clinkStart);
    clinkEnv.gain.linearRampToValueAtTime(0.24 * inten, clinkStart + 0.005);
    clinkEnv.gain.exponentialRampToValueAtTime(0.0001, clinkStart + 0.18);
    clinkMod.connect(clinkModG);
    clinkModG.connect(clinkCar.frequency);
    clinkCar.connect(clinkEnv);
    clinkEnv.connect(route.input);

    var dragStart = now + 0.032;
    var chainSrc = voice.trackSource(ctx.createBufferSource());
    chainSrc.buffer = this._buffers.white;
    var bp1 = voice.trackNode(ctx.createBiquadFilter());
    bp1.type = "bandpass";
    bp1.frequency.setValueAtTime(2150 + Math.random() * 480, dragStart);
    bp1.Q.setValueAtTime(6.0, dragStart);
    var bp2 = voice.trackNode(ctx.createBiquadFilter());
    bp2.type = "bandpass";
    bp2.frequency.setValueAtTime(3750 + Math.random() * 650, dragStart);
    bp2.Q.setValueAtTime(7.5, dragStart);
    var ratLfo = voice.trackSource(ctx.createOscillator());
    ratLfo.type = "sawtooth";
    ratLfo.frequency.setValueAtTime(28, dragStart);
    var ratDepth = voice.trackNode(ctx.createGain());
    ratDepth.gain.setValueAtTime(0.36, dragStart);
    var ratAm = voice.trackNode(ctx.createGain());
    ratAm.gain.setValueAtTime(0.64, dragStart);
    var chainEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(chainEnv.gain, now, dragStart);
    chainEnv.gain.linearRampToValueAtTime(0.32 * inten, dragStart + 0.055);
    chainEnv.gain.exponentialRampToValueAtTime(0.0001, dragStart + 0.34);
    chainSrc.connect(bp1);
    chainSrc.connect(bp2);
    bp1.connect(ratAm);
    bp2.connect(ratAm);
    ratLfo.connect(ratDepth);
    ratDepth.connect(ratAm.gain);
    ratAm.connect(chainEnv);
    chainEnv.connect(route.input);

    chainSrc.onended = function () {
      voice.dispose();
    };
    thud.start(now);
    thud.stop(now + 0.20);
    clinkMod.start(clinkStart);
    clinkMod.stop(clinkStart + 0.19);
    clinkCar.start(clinkStart);
    clinkCar.stop(clinkStart + 0.19);
    ratLfo.start(dragStart);
    ratLfo.stop(dragStart + 0.36);
    chainSrc.start(dragStart, Math.random() * 1.2, 0.36);
  };

  AudioEngine.prototype.playDoorBash = function (worldPos, intensity) {
    if (!this._ensureReady() || !this._buffers.brown) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var pos = toVec3(worldPos, this._listenerPos);
    var inten = clamp(safeNum(intensity, 1.0), 0.2, 1.2);
    var voice = this._acquireVoice(9, 0.58);
    var route = this._createSpatialRoute(voice, pos, {
      gain: clamp(0.90 * inten, 0.2, 1.08),
      wet: 0.48,
      refDistance: 2.4,
      maxDistance: 30.0,
      rolloffFactor: 1.05
    });

    var boom = voice.trackSource(ctx.createOscillator());
    boom.type = "sine";
    boom.frequency.setValueAtTime(108, now);
    boom.frequency.exponentialRampToValueAtTime(26, now + 0.28);
    var boomEnv = voice.trackNode(ctx.createGain());
    boomEnv.gain.setValueAtTime(0.0001, now);
    boomEnv.gain.linearRampToValueAtTime(0.84 * inten, now + 0.007);
    boomEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
    boom.connect(boomEnv);
    boomEnv.connect(route.input);

    var rattle = voice.trackSource(ctx.createBufferSource());
    rattle.buffer = this._buffers.brown;
    var hp = voice.trackNode(ctx.createBiquadFilter());
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(390, now);
    hp.Q.setValueAtTime(1.8, now);
    var ratEnv = voice.trackNode(ctx.createGain());
    ratEnv.gain.setValueAtTime(0.0001, now);
    ratEnv.gain.linearRampToValueAtTime(0.52 * inten, now + 0.014);
    ratEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    rattle.connect(hp);
    hp.connect(ratEnv);
    ratEnv.connect(route.input);

    var latchT = now + 0.018;
    var latchOsc = voice.trackSource(ctx.createOscillator());
    latchOsc.type = "triangle";
    latchOsc.frequency.setValueAtTime(1920 + Math.random() * 220, latchT);
    latchOsc.frequency.exponentialRampToValueAtTime(1240, latchT + 0.14);
    var latchEnv = voice.trackNode(ctx.createGain());
    anchorGainZero(latchEnv.gain, now, latchT);
    latchEnv.gain.linearRampToValueAtTime(0.18 * inten, latchT + 0.004);
    latchEnv.gain.exponentialRampToValueAtTime(0.0001, latchT + 0.16);
    latchOsc.connect(latchEnv);
    latchEnv.connect(route.input);

    rattle.onended = function () {
      voice.dispose();
    };
    boom.start(now);
    boom.stop(now + 0.36);
    latchOsc.start(latchT);
    latchOsc.stop(latchT + 0.18);
    rattle.start(now, Math.random() * 0.8, 0.46);
  };

  AudioEngine.prototype.playDieselStart = function (worldPos) {
    if (!this._ensureReady() || !this._buffers.brown) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var pos = toVec3(worldPos, this._listenerPos);
    var voice = this._acquireVoice(9, 2.5);
    var route = this._createSpatialRoute(voice, pos, { gain: 0.92, wet: 0.42, refDistance: 3.0 });

    var eng = voice.trackSource(ctx.createOscillator());
    eng.type = "sawtooth";
    eng.frequency.setValueAtTime(22, now);
    eng.frequency.exponentialRampToValueAtTime(64, now + 1.15);
    eng.frequency.exponentialRampToValueAtTime(52, now + 2.20);
    var lp = voice.trackNode(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(185, now);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.44, now + 0.35);
    env.gain.linearRampToValueAtTime(0.36, now + 1.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.30);
    eng.connect(lp);
    lp.connect(env);
    env.connect(route.input);

    var chug = voice.trackSource(ctx.createBufferSource());
    chug.buffer = this._buffers.brown;
    chug.loop = true;
    var chugLp = voice.trackNode(ctx.createBiquadFilter());
    chugLp.type = "lowpass";
    chugLp.frequency.setValueAtTime(240, now);
    var chugEnv = voice.trackNode(ctx.createGain());
    chugEnv.gain.setValueAtTime(0.0001, now);
    chugEnv.gain.linearRampToValueAtTime(0.28, now + 0.40);
    chugEnv.gain.linearRampToValueAtTime(0.22, now + 1.75);
    chugEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.30);
    chug.connect(chugLp);
    chugLp.connect(chugEnv);
    chugEnv.connect(route.input);

    eng.onended = function () {
      voice.dispose();
    };
    eng.start(now);
    eng.stop(now + 2.35);
    chug.start(now, Math.random() * 0.6);
    chug.stop(now + 2.34);
  };

  AudioEngine.prototype.playElevatorRide = function (posOrDuration, maybeDuration) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var worldPos = null;
    var rawDur = 2.8;
    if (typeof posOrDuration === "number") {
      rawDur = posOrDuration;
    } else if (posOrDuration && typeof posOrDuration === "object") {
      worldPos = toVec3(posOrDuration, this._listenerPos);
      if (typeof maybeDuration === "number") {
        rawDur = maybeDuration;
      }
    }
    var dur = clamp(safeNum(rawDur, 2.8), 1.0, 5.0);
    var voice = this._acquireVoice(9, dur + 0.25);

    var hum = voice.trackSource(ctx.createOscillator());
    hum.type = "sawtooth";
    hum.frequency.setValueAtTime(48, now);
    hum.frequency.linearRampToValueAtTime(62, now + dur * 0.65);
    hum.frequency.linearRampToValueAtTime(44, now + dur);
    var lp = voice.trackNode(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(160, now);
    var env = voice.trackNode(ctx.createGain());
    var sustainEnd = Math.max(now + 0.30, now + dur - 0.35);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.28, now + 0.25);
    env.gain.linearRampToValueAtTime(0.24, sustainEnd);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    hum.connect(lp);
    lp.connect(env);

    var useSpatial = false;
    if (worldPos) {
      var dx = worldPos.x - this._listenerPos.x;
      var dy = worldPos.y - this._listenerPos.y;
      var dz = worldPos.z - this._listenerPos.z;
      useSpatial = Math.hypot(dx, dy, dz) > 2.2;
    }
    if (useSpatial) {
      var route = this._createSpatialRoute(voice, worldPos, { gain: 0.78, wet: 0.42, refDistance: 2.5 });
      env.connect(route.input);
    } else {
      env.connect(this._nodes.internalBodyBus);
    }

    hum.onended = function () {
      voice.dispose();
    };
    hum.start(now);
    hum.stop(now + dur + 0.05);
  };

  AudioEngine.prototype.playRadioChirp = function (urgent) {
    if (!this._ensureReady() || !this._buffers.white) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(8, 0.38);

    var noise = voice.trackSource(ctx.createBufferSource());
    noise.buffer = this._buffers.white;
    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(urgent ? 1850 : 1420, now);
    bp.Q.setValueAtTime(3.2, now);
    var nEnv = voice.trackNode(ctx.createGain());
    nEnv.gain.setValueAtTime(0.0001, now);
    nEnv.gain.linearRampToValueAtTime(0.22, now + 0.018);
    nEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    noise.connect(bp);
    bp.connect(nEnv);
    nEnv.connect(this._nodes.internalBodyBus);

    var beep = voice.trackSource(ctx.createOscillator());
    beep.type = "sine";
    beep.frequency.setValueAtTime(urgent ? 1180 : 940, now + 0.03);
    var bEnv = voice.trackNode(ctx.createGain());
    bEnv.gain.setValueAtTime(0.0001, now);
    bEnv.gain.setValueAtTime(0.0001, now + 0.03);
    bEnv.gain.linearRampToValueAtTime(0.14, now + 0.045);
    bEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    beep.connect(bEnv);
    bEnv.connect(this._nodes.internalBodyBus);

    noise.onended = function () {
      voice.dispose();
    };
    noise.start(now, Math.random() * 0.5, 0.28);
    beep.start(now + 0.03);
    beep.stop(now + 0.16);
  };

  AudioEngine.prototype.playTapeClick = function (worldPos) {
    if (!this._ensureReady() || !this._buffers.white) {
      return;
    }
    void worldPos;
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var voice = this._acquireVoice(7, 0.42);
    var osc = voice.trackSource(ctx.createOscillator());
    osc.type = "square";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.18, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(env);
    env.connect(this._nodes.internalBodyBus);

    var hiss = voice.trackSource(ctx.createBufferSource());
    hiss.buffer = this._buffers.white;
    var bp = voice.trackNode(ctx.createBiquadFilter());
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(3200, now);
    bp.Q.setValueAtTime(1.5, now);
    var hEnv = voice.trackNode(ctx.createGain());
    hEnv.gain.setValueAtTime(0.0001, now);
    hEnv.gain.setValueAtTime(0.0001, now + 0.05);
    hEnv.gain.linearRampToValueAtTime(0.06, now + 0.10);
    hEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    hiss.connect(bp);
    bp.connect(hEnv);
    hEnv.connect(this._nodes.internalBodyBus);

    hiss.onended = function () {
      voice.dispose();
    };
    osc.start(now);
    osc.stop(now + 0.07);
    hiss.start(now + 0.05, Math.random() * 0.4, 0.28);
  };

  AudioEngine.prototype.playChasePulse = function (intensity01) {
    if (!this._ensureReady()) {
      return;
    }
    var ctx = this.ctx;
    var now = ctx.currentTime;
    var inten = clamp(safeNum(intensity01, 0.7), 0.1, 1.0);
    var voice = this._acquireVoice(6, 0.36);
    var osc = voice.trackSource(ctx.createOscillator());
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(58 + inten * 18, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.22);
    var lp = voice.trackNode(ctx.createBiquadFilter());
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(190 + inten * 140, now);
    var env = voice.trackNode(ctx.createGain());
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24 * inten, now + 0.014);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    osc.connect(lp);
    lp.connect(env);
    env.connect(this._nodes.heartbeatBus);
    osc.onended = function () {
      voice.dispose();
    };
    osc.start(now);
    osc.stop(now + 0.27);
  };

  AudioEngine.prototype.getDebugStats = function () {
    return {
      unlocked: this.unlocked,
      state: this.ctx ? this.ctx.state : "uninitialized",
      activeVoiceCount: this._voices.size,
      maxVoices: this.MAX_VOICES,
      muted: this.muted,
      masterVolume: this.masterVolume,
      dreadLevel: this.dreadLevel,
      pulseBPM: this.pulseBPM,
      breathHeld: this.breathHeld,
      powerOnline: this.powerOnline,
      crimsonAlarmLevel: this.crimsonAlarmLevel,
      nightmareMode: this.nightmareMode,
      acousticZone: this.acousticZone
    };
  };

  var defaultEngine = new AudioEngine();
  defaultEngine.AudioEngine = AudioEngine;
  defaultEngine.create = function () {
    return new AudioEngine();
  };
  defaultEngine.getInstance = function () {
    return defaultEngine;
  };

  root.Audio = defaultEngine;
})(typeof window !== "undefined" ? window : globalThis);
