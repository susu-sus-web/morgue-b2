(function (global) {
  "use strict";

  var EYE_HEIGHT = 1.62;
  var SAVE_KEY = "morgue_b2_save_v1";
  var NS = global.MorgueB2 = global.MorgueB2 || {};

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function deepClone(obj) {
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (err) {
      return null;
    }
  }

  function readQuerySeed() {
    try {
      var params = new URLSearchParams(global.location.search || "");
      var raw = params.get("seed");
      if (raw !== null && raw !== "") {
        var parsed = parseInt(raw, 10);
        if (Number.isFinite(parsed) && parsed > 0) {
          return parsed;
        }
      }
    } catch (err) {
      void err;
    }
    return null;
  }

  function createGameApp() {
    var THREE = global.THREE;
    var StorySpec = NS.StorySpec;
    var Materials = NS.Materials;
    var World = NS.World;
    var Audio = NS.Audio;
    var CCTV = NS.CCTV;
    var Rig = NS.Rig;
    var FearDirector = NS.FearDirector;
    var Modals = NS.Modals;

    if (!THREE || !StorySpec || !Materials || !World || !Audio || !CCTV || !Rig || !FearDirector || !Modals) {
      throw new Error("MorgueB2 core modules missing during bootstrap");
    }

    var canvasHost = document.getElementById("canvas-host");
    var width = Math.max(320, global.innerWidth || 1280);
    var height = Math.max(240, global.innerHeight || 800);
    var viewportWidth = width;
    var viewportHeight = height;

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020406);
    scene.fog = new THREE.FogExp2(0x020406, 0.145);

    var camera = new THREE.PerspectiveCamera(68, width / height, 0.12, 36.0);
    camera.rotation.order = "YXZ";

    var renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
      stencil: false,
      depth: true
    });
    var drsScale = 1.0;
    var drsCooldown = 0;
    var drsHighAccum = 0;
    var drsLowAccum = 0;
    function applyRendererResolution(w, h) {
      var baseDpr = Math.min(global.devicePixelRatio || 1, 1.25);
      var pixelCap = Math.sqrt(2073600 / Math.max(1, w * h));
      var effDpr = clamp(Math.min(baseDpr, pixelCap) * drsScale, 0.72, 1.30);
      renderer.setPixelRatio(effDpr);
      renderer.setSize(w, h);
    }
    applyRendererResolution(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    Materials.applySRGB(renderer);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    if (canvasHost) {
      canvasHost.innerHTML = "";
      canvasHost.appendChild(renderer.domElement);
    }

    var maxAniso = renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === "function"
      ? renderer.capabilities.getMaxAnisotropy()
      : 4;
    var matLib = Materials.createMaterialLibrary({
      maxAnisotropy: maxAniso,
      assetBase: "assets/"
    });
    var world = World.buildWorld(scene, matLib, { autoUpgradeAssets: true });

    var querySeed = readQuerySeed();
    var state = StorySpec.createRunState(
      querySeed || StorySpec.META.defaultSeed,
      { seededRandom: Boolean(querySeed && querySeed !== StorySpec.META.defaultSeed) }
    );
    var checkpointSnapshot = null;
    var chaseCheckpointSnapshot = null;
    var lastDiedDuringChase = false;
    var pendingChaseAfterNote = null;
    var staminaExhausted = false;
    var staminaPantCooldown = 0;

    var settings = {
      volume: 0.8,
      muted: false,
      sensitivity: 1.0
    };

    var player = {
      x: 0.0,
      y: EYE_HEIGHT,
      feetY: 0.0,
      z: 10.35,
      yaw: 0.0,
      pitch: -0.04,
      vx: 0.0,
      vz: 0.0,
      speed: 0.0,
      isSprinting: false,
      bobTime: 0.0,
      bobAmp: 0.0,
      stepDist: 0.0,
      stepIndex: 0
    };

    var keys = {};
    var pointerDragging = false;
    var lastPointerX = 0;
    var lastPointerY = 0;
    var pointerLockPending = false;
    var pointerLockTimerId = null;
    var pointerLockSpikeSkip = 0;
    var wasPointerLocked = false;
    var hadPointerLockBeforeModal = false;
    var pendingLookX = 0;
    var pendingLookY = 0;
    var shadowUpdateAccum = 0;
    var lastShadowX = 999;
    var lastShadowY = 999;
    var lastShadowZ = 999;
    var lastShadowYaw = 999;
    var lastShadowPitch = 999;
    var lastShadowLightOn = false;
    var deferredSaveTimer = null;
    var suppressRigModeAudio = false;
    var modalBreathButtonHeld = false;
    var lightModeBeforeCctv = null;
    var lightModeBeforeAutopsy = null;
    var drawerRimTimers = {};

    var camShakeAmp = 0;
    var camShakeDur = 0;
    var camShakeRem = 0;
    var camShakePhase = 0;
    var BASE_CAMERA_FOV = 68;
    var camDynamicFov = 0;
    var camFovShockActive = false;
    var camFovShockTarget = 61;
    var camFovShockDur = 0;
    var camFovShockElapsed = 0;
    var codexToastTimerId = null;

    var pushingGurney = false;
    var gurneyColliderPendingEnable = false;
    var gurneySoundCooldown = 0;
    var uvDockCharging = false;
    var uvDockElapsed = 0;
    var intercomRingCooldown = 0;
    var waterDripTimer = 4.0;
    var scanPulseCooldown = 0;
    var drawerBangFeedbackCooldown = 0;
    var autosaveTimer = 0;
    var saveDirty = false;
    var corpseHorror = {
      drawer02Tilt: 0,
      drawer02LookedAway: false,
      drawer05SitUp: 0,
      drawer05SitTriggered: false,
      drawer05WatchTimer: 3.5
    };
    var corpse01State = { twitch: 0, breathPhase: 0 };
    var corpseHostState = { breathPhase: 0, twitch: 0 };

    var activeTarget = null;
    var activeTargetDist = 0;
    var lastHoveredInteractId = null;
    var liveHeartbeatPulse = 0;
    var raycaster = new THREE.Raycaster();
    var raycastHits = [];
    var centerNdc = new THREE.Vector2(0, 0);
    var tmpForward = new THREE.Vector3(0, 0, -1);
    var tmpUp = new THREE.Vector3(0, 1, 0);
    var tmpSoundPos = { x: 0, y: 0, z: 0 };
    var raycastAccum = 0;
    var lastRayX = NaN;
    var lastRayY = NaN;
    var lastRayZ = NaN;
    var lastRayYaw = NaN;
    var lastRayPitch = NaN;

    var objectiveDirty = true;
    var navObjectiveDirty = true;
    var objectiveCheckAccum = 0;
    var cachedObjectiveText = "查阅值班台账并核验四路 CRT 监控警报";

    var guideEnabled = true;
    var blueprintOpen = false;
    var blueprintViewFloor = 0;
    var navGuideAccum = 0;
    var navMapAccum = 0;
    var navAnimTime = 0;
    var navLastPlayerX = NaN;
    var navLastPlayerY = NaN;
    var navLastPlayerZ = NaN;
    var navLastObjectiveId = "";
    var navLastChaseActive = false;
    var navLastPushingGurney = false;
    var navLastFloor = -1;
    var navLastRoom = "";
    var navResolveOpts = { pushingGurney: false, gurneyRoomId: "cold_storage" };
    var navCachedObjective = null;
    var navCachedCoords = null;
    var navCachedPath = [];
    var navCachedDist = 0;
    var navPlayerPos = { x: 0, y: 1.62, feetY: 0, z: 10.35, floor: 0 };
    var navProjectVec = new THREE.Vector3();
    var navCamDirVec = new THREE.Vector3();
    var navToTargetVec = new THREE.Vector3();
    var navPinCache = { hidden: true, urgent: false, transform: "", arrow: "", label: "", dist: "" };
    var navUiCache = { minimapHidden: true, dist: "", target: "", bpTitle: "", bpRoom: "", bpDist: "", bpRoute: "" };
    var navMapPayload = {
      state: null,
      world: null,
      currentRoom: "guard_booth",
      playerFloor: 0,
      viewFloor: 0,
      playerPos: null,
      playerForward: null,
      pursuerPos: null,
      objective: null,
      targetCoords: null,
      path: null,
      time: 0
    };
    var navDom = {
      waypointPin: document.getElementById("hud-waypoint-pin"),
      waypointArrow: document.getElementById("hud-waypoint-arrow"),
      waypointLabel: document.getElementById("hud-waypoint-label"),
      waypointDist: document.getElementById("hud-waypoint-dist"),
      minimapWrap: document.getElementById("hud-minimap-wrap"),
      minimapCanvas: document.getElementById("hud-minimap-canvas"),
      minimapDist: document.getElementById("hud-minimap-dist"),
      minimapTarget: document.getElementById("hud-minimap-target"),
      hudGuideBtn: document.getElementById("hud-btn-guide"),
      hudMapBtn: document.getElementById("hud-btn-map"),
      minimapGuideBtn: document.getElementById("btn-minimap-guide"),
      minimapExpandBtn: document.getElementById("btn-minimap-expand"),
      blueprintModal: document.getElementById("modal-blueprint"),
      blueprintCanvas: document.getElementById("blueprint-canvas"),
      blueprintObjTitle: document.getElementById("blueprint-obj-title"),
      blueprintObjRoom: document.getElementById("blueprint-obj-room"),
      blueprintObjDist: document.getElementById("blueprint-obj-dist"),
      blueprintRouteText: document.getElementById("blueprint-route-text"),
      blueprintCloseBtn: document.getElementById("btn-blueprint-close"),
      blueprintResumeBtn: document.getElementById("btn-blueprint-resume"),
      blueprintToggleBtn: document.getElementById("btn-blueprint-toggle-guide"),
      blueprintTabB2: document.getElementById("btn-bp-floor-b2"),
      blueprintTabB3: document.getElementById("btn-bp-floor-b3")
    };

    var sceneRenderNeeded = true;
    var cctvMainRenderAccum = 0;

    var worldCrimsonPayload = { intensity: 0, alarmActive: false, nightmare: false };
    var rigCrimsonPayload = { intensity: 0, heartbeatPulse: 0, nightmare: false };

    var fearFramePos = { x: 0, y: 1.62, z: 0 };
    var fearFrameFwd = { x: 0, y: 0, z: -1 };
    var fearFrameInput = {
      room: "guard_booth",
      playerPos: fearFramePos,
      playerFeetY: 0,
      playerForward: fearFrameFwd,
      lightState: "HALOGEN_ON",
      isMoving: false,
      moveSpeed: 0,
      isSprinting: false,
      isHoldingBreath: false,
      inFloodedEast: false,
      pushingGurney: false,
      inAutopsyModal: false,
      inCctvModal: false,
      inClipboardModal: false,
      openDrawerCount: 0,
      powerOutage: false,
      coldCompressorOn: true,
      corridorLightingOn: true,
      boothMagLockActive: false,
      coldInnerBoltLocked: false,
      brazierLit: false,
      uvReady: false,
      uvCharge: 0
    };
    var rigFrameInput = {
      moveSpeed: 0,
      isSprinting: false,
      pulseBPM: 68,
      isHoldingBreath: false,
      breathHoldRatio: 0,
      breathExhausted: false,
      room: "guard_booth",
      inColdRoom: false,
      roomTemperature: 16.5,
      powerOutage: false,
      dreadLevel: 0.08,
      stage: 0,
      hideOverlay: false
    };
    var rigIdleInput = {
      moveSpeed: 0,
      isSprinting: false,
      pulseBPM: 68,
      room: "guard_booth",
      inColdRoom: false,
      dreadLevel: 0.08,
      stage: 0,
      hideOverlay: true
    };
    var worldFrameInput = {
      playerPos: camera.position,
      playerForward: tmpForward
    };
    var _avatarPose = {
      x: 0,
      y: 0,
      z: 9.8,
      yaw: 0,
      pitch: 0,
      speed: 0,
      lightMode: "HALOGEN",
      holdingBreath: false,
      viewingCctv: false
    };
    var cctvFrameInput = {
      renderer: renderer,
      scene: scene,
      world: world,
      modalOpen: false,
      inGuardBooth: true,
      monitorVisible: true,
      simTimeSeconds: 0
    };
    var lastHudState = {};
    var hudDelta = {
      clockStr: undefined,
      act: undefined,
      floor: undefined,
      stamina: undefined,
      chase: undefined,
      act4RemainingSec: undefined,
      roomId: undefined,
      bpm: undefined,
      lightMode: undefined,
      uvCharge: undefined,
      noiseLevel: undefined,
      promptText: undefined,
      hoverType: undefined,
      hoverDistance: undefined,
      crimsonLevel: undefined,
      heartbeatPulse: undefined,
      mode: undefined,
      muted: undefined,
      crimsonCluesCount: undefined,
      ghostCodexCount: undefined,
      ghostCodexTotal: undefined,
      objectiveText: undefined,
      pointerLocked: undefined,
      breathHolding: undefined,
      breathHeldSec: undefined,
      revoltRemainingSec: undefined,
      revoltStepText: undefined
    };
    var hudChaseSnap = {
      active: false,
      id: null,
      pursuer: "b2_stalker",
      title: "",
      hint: "",
      dist: 0,
      stalled: false,
      stunned: false,
      bashingDoorId: null,
      grabArmed: false,
      grabTimer: 0,
      grabRatio: 0,
      doorsSlammed: 0
    };
    var cachedGhostCodexCount = typeof StorySpec.getGhostCodexCount === "function"
      ? StorySpec.getGhostCodexCount()
      : (typeof StorySpec.loadGhostCodex === "function" ? StorySpec.loadGhostCodex().length : 0);
    var cachedGhostCodexTotal = Array.isArray(StorySpec.GHOST_CODEX) ? StorySpec.GHOST_CODEX.length : 20;
    var codexSyncAccum = 0;
    var frameElevState = null;

    function resetHudDelta() {
      hudDelta.clockStr = undefined;
      hudDelta.act = undefined;
      hudDelta.floor = undefined;
      hudDelta.stamina = undefined;
      hudDelta.chase = undefined;
      hudDelta.act4RemainingSec = undefined;
      hudDelta.roomId = undefined;
      hudDelta.bpm = undefined;
      hudDelta.lightMode = undefined;
      hudDelta.uvCharge = undefined;
      hudDelta.noiseLevel = undefined;
      hudDelta.promptText = undefined;
      hudDelta.hoverType = undefined;
      hudDelta.hoverDistance = undefined;
      hudDelta.crimsonLevel = undefined;
      hudDelta.heartbeatPulse = undefined;
      hudDelta.mode = undefined;
      hudDelta.muted = undefined;
      hudDelta.crimsonCluesCount = undefined;
      hudDelta.ghostCodexCount = undefined;
      hudDelta.ghostCodexTotal = undefined;
      hudDelta.objectiveText = undefined;
      hudDelta.pointerLocked = undefined;
      hudDelta.breathHolding = undefined;
      hudDelta.breathHeldSec = undefined;
      hudDelta.revoltRemainingSec = undefined;
      hudDelta.revoltStepText = undefined;
    }

    function refreshGhostCodexCountCache() {
      codexSyncAccum = 0;
      cachedGhostCodexTotal = Array.isArray(StorySpec.GHOST_CODEX) ? StorySpec.GHOST_CODEX.length : 20;
      if (typeof StorySpec.getGhostCodexCount === "function") {
        cachedGhostCodexCount = StorySpec.getGhostCodexCount();
      } else if (typeof StorySpec.loadGhostCodex === "function") {
        cachedGhostCodexCount = StorySpec.loadGhostCodex().length;
      }
    }

    var fpsEstimate = 60;
    var fpsAccumTime = 0;
    var fpsAccumFrames = 0;
    var lastFrameTime = performance.now();
    var initialShaderPrograms = 0;
    var precompiled = false;
    var shiftActive = false;

    var rig = new Rig({
      scene: scene,
      camera: camera,
      container: document.getElementById("diegetic-fx-layer"),
      initialMode: "HALOGEN",
      uvUnlocked: false,
      hasSpareCapacitor: false,
      uvCharge: 0,
      shadowMapSize: 512,
      onModeChange: function (mode, lightState) {
        if (suppressRigModeAudio) return;
        if (mode === "HALOGEN" || mode === "UV") {
          Audio.playFlashlightClick(true);
        } else if (mode === "OFF") {
          Audio.playFlashlightClick(false);
        }
        void lightState;
      },
      onUvFlash: function (payload) {
        state.uvCharge = rig.uvCharge;
        Audio.playUvCapacitor("flash");
        Modals.triggerUvFlashVisual();
        var res = fear.notifyUvFlash(payload);
        addCameraShake(res && res.effect ? 0.055 : 0.032, res && res.effect ? 0.42 : 0.25);
        if (res && res.handled) {
          state.uvParriesCount = (state.uvParriesCount || 0) + 1;
        }
        if (res && res.effect === "E1_FURNACE_SUPPRESSED") {
          state.flags.furnaceRevoltSuppressed = true;
        }
      },
      onUvFlashDenied: function (info) {
        Audio.playUiSound("keypad_err");
        if (info && info.reason === "UV_LOCKED") {
          Modals.showSubtitle("尚未取得【365nm 法医紫外勘验灯】（位于解剖洗消间洗手槽充电座）。", 3200, "uv");
        } else if (info && info.reason === "UV_DEPLETED") {
          Modals.showSubtitle("365nm 紫外电容电量耗尽（0%），请返回洗消间通电快充座补电！", 3400, "uv");
        } else if (info && info.reason === "INSUFFICIENT_CHARGE") {
          Modals.showSubtitle("紫外电容低于 50%，无法释放聚能爆闪！等待应急涓流回充或前往洗消间快充座补满。", 3400, "uv");
        }
      },
      onToggleClick: function () {
        if (suppressRigModeAudio) return;
        Audio.playUvCapacitor("toggle");
      }
    });

    CCTV.init({
      renderer: renderer,
      scene: scene,
      world: world,
      playerAvatar: world.playerAvatar || null,
      modalCanvas: Modals.getCCTVCanvas(),
      monitorMesh: world.crtScreenMesh,
      hiddenObjects: (rig.beamGroup ? [rig.beamGroup] : []).concat(world.cctvPropMeshes || []),
      irRig: {
        ambientLight: world.ambientLight,
        hemiLight: world.hemiLight,
        pointLightPool: world.pointLightPool,
        spotLight: rig.spotLight
      }
    });

    function markD1SurvivedState() {
      var wasActive = Boolean(state.flags.d1BetrayalActive);
      state.flags.d1BetrayalActive = false;
      state.flags.d1Survived = true;
      Modals.setCCTVBetrayalD1(false);
      CCTV.setBetrayalActive(false, { switchChannel: false });
      if (wasActive || Modals.isOpen("cctv")) {
        CCTV.update(0.1, {
          renderer: renderer,
          scene: scene,
          modalOpen: Modals.isOpen("cctv"),
          inGuardBooth: state.currentRoom === "guard_booth",
          forceRender: true,
          simTimeSeconds: computeSimTimeSeconds()
        });
      }
    }

    var fear = new FearDirector({
      seed: state.seed,
      hostDrawerId: state.hostDrawerId,
      act: state.act,
      mode: state.mode || "canonical",
      adapters: {
        world: world,
        audio: Audio,
        cctv: CCTV,
        rig: rig,
        modals: Modals,
        getState: function () {
          return state;
        },
        isBlueprintOpen: function () {
          return blueprintOpen;
        },
        onChaseStart: function (chaseId, chaseSnap) {
          lastDiedDuringChase = false;
          state.stamina = 100;
          staminaExhausted = false;
          captureChaseCheckpoint(chaseId, chaseSnap && chaseSnap.startOpts ? chaseSnap.startOpts : null);
          objectiveDirty = true;
          updateHudNow(true);
          updateNavGuideFrame(0, true);
        },
        onChaseEnd: function (chaseId, escaped, reason) {
          if (escaped) {
            if (!state.chasesCompleted || typeof state.chasesCompleted !== "object") {
              state.chasesCompleted = {};
            }
            state.chasesCompleted[chaseId] = true;
            if (chaseId === "CHASE_1_ARCHIVE") {
              state.flags.chase1Done = true;
              state.doors.D_SHUTTER_NE.locked = false;
              state.doors.D_SHUTTER_NE.open = true;
              world.setDoorState("D_SHUTTER_NE", { locked: false, open: true });
            } else if (chaseId === "CHASE_2_PUMP_LIFT") {
              state.flags.chase2Done = true;
            } else if (chaseId === "CHASE_3_OLD_MORGUE") {
              state.flags.chase3Done = true;
            } else if (chaseId === "CHASE_4_FINAL_ESCAPE") {
              state.flags.chase4Done = true;
            }
            captureCheckpoint();
            saveGameToStorage();
          } else if (reason === "caught") {
            lastDiedDuringChase = true;
          }
          objectiveDirty = true;
          updateHudNow(true);
          updateNavGuideFrame(0, true);
        },
        onD1Survived: function () {
          markD1SurvivedState();
        },
        addCameraShake: addCameraShake,
        onCameraShake: addCameraShake,
        cameraShake: addCameraShake,
        onCameraFovShock: triggerCameraFovShock,
        triggerCameraFovShock: triggerCameraFovShock,
        onSubtitle: function (text, durSec, tone) {
          Modals.showSubtitle(text, Math.round((durSec || 3.8) * 1000), tone || "dread");
        },
        onScare: function (scareId, payload, codexInfo) {
          if (state.scaresTriggered.indexOf(scareId) === -1) {
            state.scaresTriggered.push(scareId);
          }
          notifyGhostEncounterCodex(scareId, codexInfo || (payload && payload.codex) || null);
          if (scareId === "C3") {
            state.flags.drawer4Banged = true;
            addCameraShake(0.058, 0.55);
          } else if (scareId === "B3") {
            addCameraShake(0.068, 0.52);
          } else if (scareId === "D1") {
            state.flags.d1BetrayalActive = true;
            addCameraShake(0.048, 0.45);
            rig.setMode("OFF");
            if (!Modals.isOpen("cctv")) {
              Modals.openCCTV("CAM-04");
            }
            Modals.setCCTVBetrayalD1(true);
            CCTV.update(0.1, {
              renderer: renderer,
              scene: scene,
              modalOpen: true,
              inGuardBooth: true,
              forceRender: true,
              simTimeSeconds: computeSimTimeSeconds()
            });
          } else if (scareId === "D2") {
            addCameraShake(0.034, 0.35);
            Modals.setCCTVDeadFrame(fear.deadFrameChannel || "CAM-01", true);
          } else if (scareId === "D3") {
            addCameraShake(0.036, 0.38);
            state.flags.d3LedgerCorrupted = true;
            state.flags.sixDrawersGaped = true;
          } else if (scareId === "E1") {
            addCameraShake(0.072, 0.65);
            state.flags.furnaceRevoltActive = true;
          } else if (scareId === "E2" || scareId === "E3") {
            addCameraShake(0.11, 0.85);
            state.deathsCount = (state.deathsCount || 0) + 1;
            stopPushingGurney(true);
            uvDockCharging = false;
          } else if (scareId === "A1" || scareId === "A2" || scareId === "A3" || scareId === "A4") {
            addCameraShake(0.045, 0.40);
          } else if (scareId === "B1" || scareId === "B2" || scareId === "C1" || scareId === "C4") {
            addCameraShake(0.032, 0.30);
          }
        },
        onStageChange: function (prev, next, reason) {
          if (reason === "D1_survived") {
            markD1SurvivedState();
          }
          if (next === 3 && (Modals.anyOpen() || blueprintOpen) && !Modals.isOpen("title") && !Modals.isOpen("lethal") && !Modals.isOpen("pause")) {
            if (blueprintOpen) {
              blueprintOpen = false;
              if (navDom.blueprintModal) navDom.blueprintModal.hidden = true;
              if (typeof Modals.syncToastLayerState === "function") Modals.syncToastLayerState();
            }
            Modals.closeAllGameplayModals(true);
            cancelRigUvHold();
            sceneRenderNeeded = true;
          }
          void prev;
        },
        onMagLockDrain: function (ratio) {
          if (state.doors && state.doors.D_BOOTH && state.doors.D_BOOTH.magLockRemaining > 0) {
            state.doors.D_BOOTH.magLockRemaining = Math.max(0, state.doors.D_BOOTH.magLockRemaining * (1 - clamp(ratio || 0.4, 0, 1)));
          }
        },
        onEnding: function (endingId) {
          state.endingId = endingId;
          stopPushingGurney(true);
          uvDockCharging = false;
          cancelRigUvHold();
          clearMovementKeys();
          clearModalBreathHold();
          if (document.pointerLockElement && document.exitPointerLock) {
            try {
              document.exitPointerLock();
            } catch (err) {}
          }
          objectiveDirty = true;
        },
        onNonLethalShock: function () {
          state.forensicShocksCount = (state.forensicShocksCount || 0) + 1;
          state.flags.d1BetrayalActive = false;
          addCameraShake(0.11, 0.55);
          sceneRenderNeeded = true;
        },
        getDebriefSummary: function (endingId, meta) {
          return StorySpec.computeDebriefSummary(state, Object.assign({ endingId: endingId }, meta || {}));
        }
      }
    });

    function countSceneLights(kind) {
      var count = 0;
      scene.traverse(function (obj) {
        if (kind === "PointLight" && obj.isPointLight) {
          count += 1;
        } else if (kind === "SpotLight" && obj.isSpotLight) {
          count += 1;
        }
      });
      return count;
    }

    function getShaderProgramCount() {
      if (renderer && renderer.info && Array.isArray(renderer.info.programs)) {
        return renderer.info.programs.length;
      }
      return 0;
    }

    function addCameraShake(amp, dur) {
      var a = clamp(Number(amp) || 0, 0, 0.25);
      var d = clamp(Number(dur) || 0.35, 0.05, 3.0);
      if (a <= 0) return;
      camShakeAmp = Math.max(camShakeAmp, a);
      camShakeDur = Math.max(camShakeDur, d);
      camShakeRem = Math.max(camShakeRem, d);
      if (a >= 0.04 && typeof rig.triggerFlinch === "function") {
        rig.triggerFlinch(clamp(a * 11.0, 0.35, 1.0));
      }
    }

    function steadyMovementView() {
      return state.currentRoom === "b2_b3_stairwell" || state.floor === 1;
    }

    function updateCameraShake(dt) {
      if (camShakeRem > 0) {
        camShakeRem = Math.max(0, camShakeRem - dt);
        camShakePhase += dt;
        if (camShakeRem <= 0) {
          camShakeAmp = 0;
          camShakeDur = 0;
        }
      }
      var targetDynFov = 0;
      if (shiftActive && !Modals.anyOpen() && !blueprintOpen && !fear.dead && !fear.ended) {
        var chaseActiveNow = Boolean(fear.activeChase && fear.activeChase.active);
        if (!steadyMovementView() && player.isSprinting && player.speed > 2.4) {
          targetDynFov += 3.2;
        }
        if (chaseActiveNow) {
          targetDynFov += 1.8;
        }
        if (targetDynFov > 4.5) {
          targetDynFov = 4.5;
        }
        if (targetDynFov === 0 && isBreathHeldNow() && fear.breathExhaustedCooldown <= 0) {
          targetDynFov = -1.8;
        }
      }
      if (Math.abs(targetDynFov - camDynamicFov) > 0.008) {
        camDynamicFov += (targetDynFov - camDynamicFov) * (1.0 - Math.exp(-6.5 * dt));
      } else {
        camDynamicFov = targetDynFov;
      }

      var shockDip = 0;
      if (camFovShockActive) {
        camFovShockElapsed += dt;
        var ratio = clamp(camFovShockElapsed / Math.max(0.05, camFovShockDur), 0, 1);
        var dipWeight = ratio < 0.28
          ? Math.sin((ratio / 0.28) * Math.PI * 0.5)
          : Math.cos(((ratio - 0.28) / 0.72) * Math.PI * 0.5);
        shockDip = (BASE_CAMERA_FOV - camFovShockTarget) * clamp(dipWeight, 0, 1);
        if (ratio >= 1) {
          camFovShockActive = false;
          shockDip = 0;
        }
      }
      var nextFov = clamp(BASE_CAMERA_FOV + camDynamicFov - shockDip, 54, 73.0);
      if (Math.abs(camera.fov - nextFov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    function triggerCameraFovShock(targetFov, durationSec) {
      var fovGoal = typeof targetFov === "number" ? clamp(targetFov, 54, BASE_CAMERA_FOV) : 61;
      var dur = clamp(Number(durationSec) || 0.58, 0.18, 1.5);
      camFovShockTarget = camFovShockActive ? Math.min(camFovShockTarget, fovGoal) : fovGoal;
      camFovShockActive = true;
      camFovShockDur = dur;
      camFovShockElapsed = 0;
    }

    function getGhostCodexSnapshot() {
      var snap = typeof StorySpec.getGhostCodex === "function"
        ? StorySpec.getGhostCodex()
        : { count: 0, total: 20, list: [], entries: StorySpec.GHOST_CODEX || [] };
      return {
        count: snap.count,
        total: snap.total,
        list: snap.list.slice(),
        entries: snap.entries,
        runScares: state && Array.isArray(state.scaresTriggered) ? state.scaresTriggered.slice() : []
      };
    }

    function notifyGhostEncounterCodex(scareId, existingInfo) {
      var info = existingInfo;
      if (!info && typeof StorySpec.recordGhostEncounter === "function") {
        info = StorySpec.recordGhostEncounter(scareId);
      }
      if (!info || !info.entry) return;
      var enriched = Object.assign({}, info, {
        toastText: "【B2 怨煞遭遇录】已收录 " + info.id + " · " + info.entry.name + "（" + info.count + "/" + info.total + "）"
      });
      if (typeof Modals.refreshGhostCodex === "function") {
        Modals.refreshGhostCodex();
      }
      if (typeof Modals.onGhostEncounter === "function") {
        Modals.onGhostEncounter(enriched);
      } else if (enriched.newlyUnlocked) {
        if (codexToastTimerId !== null) {
          clearTimeout(codexToastTimerId);
          codexToastTimerId = null;
        }
        codexToastTimerId = setTimeout(function () {
          codexToastTimerId = null;
          if (!shiftActive || fear.dead || fear.ended || fear.activeSequence || fear.furnaceRevolt.active) return;
          Modals.showSubtitle(enriched.toastText, 3200, "uv");
        }, 2900);
      }
      cachedGhostCodexCount = enriched.count;
      cachedGhostCodexTotal = enriched.total;
      codexSyncAccum = 0;
      lastHudState.ghostCodexCount = enriched.count;
      lastHudState.ghostCodexTotal = enriched.total;
      Modals.updateHud({
        ghostCodexCount: enriched.count,
        ghostCodexTotal: enriched.total
      });
    }

    function blurActiveControl() {
      var el = document.activeElement;
      if (el && el !== document.body && typeof el.blur === "function") {
        try {
          el.blur();
        } catch (err) {
          void err;
        }
      }
    }

    function clearMovementKeys() {
      keys.KeyW = false;
      keys.KeyA = false;
      keys.KeyS = false;
      keys.KeyD = false;
      keys.ShiftLeft = false;
      keys.ShiftRight = false;
      keys.ArrowLeft = false;
      keys.ArrowRight = false;
      keys.ArrowUp = false;
      keys.ArrowDown = false;
      pointerDragging = false;
    }

    function clearModalBreathHold() {
      keys.Space = false;
      modalBreathButtonHeld = false;
      if (typeof Modals.clearBreathHold === "function") {
        Modals.clearBreathHold();
      }
    }

    function isTextInputFocused() {
      var el = document.activeElement;
      if (!el || !el.tagName) return false;
      var tag = el.tagName.toUpperCase();
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(el.isContentEditable);
    }

    function resolveKeyCode(ev) {
      if (!ev) return "";
      var code = ev.code;
      if (typeof code === "string" && code.length > 0 && code !== "Unidentified") {
        return code;
      }
      var key = ev.key;
      if (typeof key === "string" && key.length > 0 && key !== "Process" && key !== "Unidentified") {
        if (key === "Escape" || key === "Esc") return "Escape";
        if (key === " " || key === "Spacebar" || key === "Space") return "Space";
        if (key === "Tab") return "Tab";
        if (key === "Enter") return "Enter";
        if (key === "Backspace") return "Backspace";
        if (key === "Delete" || key === "Del") return "Delete";
        if (key === "ArrowUp" || key === "Up") return "ArrowUp";
        if (key === "ArrowDown" || key === "Down") return "ArrowDown";
        if (key === "ArrowLeft" || key === "Left") return "ArrowLeft";
        if (key === "ArrowRight" || key === "Right") return "ArrowRight";
        if (key === "Shift") return "ShiftLeft";
        if (key.length === 1) {
          var ch = key.charCodeAt(0);
          if (ch >= 65 && ch <= 90) return "Key" + key;
          if (ch >= 97 && ch <= 122) return "Key" + key.toUpperCase();
          if (ch >= 48 && ch <= 57) return "Digit" + key;
        }
      }
      var kc = ev.keyCode || ev.which || 0;
      if (kc === 27) return "Escape";
      if (kc === 32) return "Space";
      if (kc === 9) return "Tab";
      if (kc === 13) return "Enter";
      if (kc === 8) return "Backspace";
      if (kc === 46) return "Delete";
      if (kc === 16) return "ShiftLeft";
      if (kc === 37) return "ArrowLeft";
      if (kc === 38) return "ArrowUp";
      if (kc === 39) return "ArrowRight";
      if (kc === 40) return "ArrowDown";
      if (kc >= 65 && kc <= 90) return "Key" + String.fromCharCode(kc);
      if (kc >= 48 && kc <= 57) return "Digit" + String.fromCharCode(kc);
      if (kc >= 96 && kc <= 105) return "Numpad" + String(kc - 96);
      return "";
    }

    function isBreathHeldNow() {
      if (fear.dead || fear.ended || Modals.isOpen("title") || Modals.isOpen("pause") || Modals.isOpen("lethal")) {
        return false;
      }
      var modalHeld = typeof Modals.isBreathHeld === "function" && Modals.isBreathHeld();
      return Boolean(keys.Space || modalBreathButtonHeld || modalHeld);
    }

    function isObjectChainVisible(obj) {
      var cur = obj;
      while (cur) {
        if (cur.visible === false) {
          return false;
        }
        cur = cur.parent;
      }
      return true;
    }

    function isPlayerOverlappingCollider(col, radius) {
      if (!col) return false;
      var r = typeof radius === "number" ? radius : 0.30;
      return (
        player.x + r > col.minX &&
        player.x - r < col.maxX &&
        player.z + r > col.minZ &&
        player.z - r < col.maxZ
      );
    }

    function stopPushingGurney(silent) {
      pushingGurney = false;
      var col = world.colliderMap.col_cold_gurney;
      if (col && !state.gurneyInFurnace) {
        if (isPlayerOverlappingCollider(col, 0.34)) {
          col.blocksMove = false;
          gurneyColliderPendingEnable = true;
        } else {
          col.blocksMove = true;
          gurneyColliderPendingEnable = false;
        }
      }
      if (!silent) {
        Modals.showSubtitle("已松手刹停接尸推车。", 2200);
      }
    }

    function ejectPlayerFromClosedDoor(doorId) {
      if (typeof world.ejectFromDoor === "function") {
        var ej = world.ejectFromDoor(doorId, player.x, player.z, 0.28, player.feetY);
        if (ej && ej.ejected && Number.isFinite(ej.x) && Number.isFinite(ej.z)) {
          player.x = ej.x;
          player.z = ej.z;
          applyCameraFromPlayer();
          return;
        }
      }
      var wDoor = world.doors[doorId];
      if (!wDoor || !wDoor.collider) return;
      var col = wDoor.collider;
      if (!isPlayerOverlappingCollider(col, 0.30)) return;
      var cx = (col.minX + col.maxX) * 0.5;
      var cz = (col.minZ + col.maxZ) * 0.5;
      var spanX = col.maxX - col.minX;
      var spanZ = col.maxZ - col.minZ;
      var nx = player.x;
      var nz = player.z;
      if (spanZ <= spanX) {
        nz = player.z >= cz ? col.maxZ + 0.36 : col.minZ - 0.36;
      } else {
        nx = player.x >= cx ? col.maxX + 0.36 : col.minX - 0.36;
      }
      var resolved = world.resolveMove(nx, nz, 0, 0, 0.28, player.feetY);
      player.x = resolved.x;
      player.z = resolved.z;
      applyCameraFromPlayer();
    }

    function syncAtmosphereFog() {
      if (!scene.fog) return;
      if (state.breaker && state.breaker.overloaded) {
        scene.fog.color.setHex(0x030102);
        scene.fog.density = 0.175;
      } else if (state.act >= 5) {
        scene.fog.color.setHex(0x0c0204);
        scene.fog.density = 0.155;
      } else if (state.floor === 1) {
        scene.fog.color.setHex(0x030508);
        scene.fog.density = 0.160;
      } else if (state.mode === "nightmare" || (state.flags && state.flags.zhouSaved)) {
        scene.fog.color.setHex(0x090204);
        scene.fog.density = 0.152;
      } else if (state.breaker && !state.breaker.corridor_lighting) {
        scene.fog.color.setHex(0x080204);
        scene.fog.density = 0.156;
      } else {
        scene.fog.color.setHex(0x020406);
        scene.fog.density = 0.145;
      }
    }

    function resolveHoverType(meta) {
      if (!meta) return null;
      if (meta.doorId) return "door";
      if (meta.drawerId) return "drawer";
      if (meta.type === "evidence" || (StorySpec.CRIMSON_CLUES && StorySpec.CRIMSON_CLUES[meta.interactId])) return "evidence";
      var id = meta.interactId;
      if (
        id === "cold_probe_kit" ||
        id === "cold_wash_key" ||
        id === "wash_mirror_tray" ||
        id === "wash_uv_dock" ||
        id === "booth_keybox" ||
        id === "farewell_stamp_drawer"
      ) {
        return "tool";
      }
      return "device";
    }

    function toggleAudioMuteHotkey() {
      settings.muted = !settings.muted;
      Audio.setMuted(settings.muted);
      if (!settings.muted) {
        Audio.setVolume(settings.volume);
      }
      var muteBtn = document.getElementById("pause-mute");
      if (muteBtn) {
        muteBtn.textContent = settings.muted ? "已静音（点击恢复）" : "声音已开启";
      }
      if (typeof Modals.setMutedState === "function") {
        Modals.setMutedState(settings.muted);
      }
      Modals.updateHud({ muted: settings.muted });
      lastHudState.mutedNow = Boolean(settings.muted);
      Modals.showSubtitle(
        settings.muted ? "音频已静音 [M]（再按 M 恢复声效）" : "音频已恢复开启 [M]",
        2200,
        settings.muted ? "warning" : "relief"
      );
      updateHudNow(false);
    }

    function formatRelativeDirection(dx, dz, dist) {
      var fwdX = -Math.sin(player.yaw);
      var fwdZ = -Math.cos(player.yaw);
      var rightX = Math.cos(player.yaw);
      var rightZ = -Math.sin(player.yaw);
      var inv = 1 / Math.max(dist, 0.001);
      var dotFwd = (dx * fwdX + dz * fwdZ) * inv;
      var dotRight = (dx * rightX + dz * rightZ) * inv;
      if (dotFwd < -0.45) return "身后";
      if (dotFwd >= 0.55) {
        return Math.abs(dotRight) < 0.32 ? "正前方" : (dotRight > 0 ? "右前方" : "左前方");
      }
      return dotRight >= 0 ? "右侧" : "左侧";
    }

    function triggerEnvironmentalScanPulse() {
      if (scanPulseCooldown > 0) {
        Audio.playUiSound("click");
        Modals.showSubtitle("勘验感知脉冲回充中（剩余 " + Math.ceil(scanPulseCooldown) + " 秒）……", 1800);
        return false;
      }
      scanPulseCooldown = 6.0;
      if (typeof world.triggerScanPulse === "function") {
        world.triggerScanPulse({ x: player.x, y: player.feetY, z: player.z });
      }
      if (typeof Audio.playScanPulse === "function") {
        Audio.playScanPulse();
      } else {
        Audio.playUiSound("beep");
      }

      var map = world.interactables || {};
      var keysList = Object.keys(map);
      var bestMeta = null;
      var bestScore = Infinity;
      var bestDist = Infinity;
      var bestDx = 0;
      var bestDz = 0;
      var nearestClueMeta = null;
      var nearestClueDist = Infinity;
      var nearestClueDx = 0;
      var nearestClueDz = 0;
      var cluesMap = (state.flags && state.flags.crimsonClues) || {};

      for (var i = 0; i < keysList.length; i++) {
        var meta = map[keysList[i]];
        if (!meta || !meta.enabled) continue;
        var wx = 0;
        var wy = 0;
        var wz = 0;
        if (meta.worldPos) {
          wx = meta.worldPos.x;
          wy = meta.worldPos.y;
          wz = meta.worldPos.z;
        } else if (meta.viewStandPos) {
          wx = meta.viewStandPos.x;
          wy = meta.viewStandPos.y;
          wz = meta.viewStandPos.z;
        } else if (Array.isArray(meta.standPos)) {
          wx = meta.standPos[0];
          wy = meta.standPos[1];
          wz = meta.standPos[2];
        } else {
          continue;
        }
        if (Math.abs(wy - (player.feetY + 1.15)) > 2.65) continue;
        var dx = wx - player.x;
        var dz = wz - player.z;
        var dist = Math.hypot(dx, dz);
        var isClue = Boolean(StorySpec.CRIMSON_CLUES && StorySpec.CRIMSON_CLUES[meta.interactId]);
        var clueDone = isClue && Boolean(cluesMap[meta.interactId]);
        if (isClue && !clueDone && dist < nearestClueDist) {
          nearestClueMeta = meta;
          nearestClueDist = dist;
          nearestClueDx = dx;
          nearestClueDz = dz;
        }
        if (dist < 0.35 || dist > 15.0) continue;
        var isEscapeTarget = Boolean(
          state.cremationCompleted &&
          (meta.doorId === "D_STAIR_HATCH" || meta.interactId === "stair_exit" || meta.interactId === "stairwell_exit" || meta.interactId === "dawn_exit")
        );
        var priorityBias = isEscapeTarget
          ? -100
          : ((isClue && !clueDone) ? -7.0 : (clueDone ? 8.0 : (meta.doorId ? 2.5 : 0)));
        var score = dist + priorityBias;
        if (score < bestScore) {
          bestScore = score;
          bestMeta = meta;
          bestDist = dist;
          bestDx = dx;
          bestDz = dz;
        }
      }

      if (bestMeta) {
        var dirLabel = formatRelativeDirection(bestDx, bestDz, bestDist);
        var clueObj = StorySpec.CRIMSON_CLUES && StorySpec.CRIMSON_CLUES[bestMeta.interactId];
        if (clueObj && !cluesMap[bestMeta.interactId]) {
          var cluePlace = clueObj.location || clueObj.roomLabel || "";
          Modals.showSubtitle(
            "【感知脉冲】" + dirLabel + "约 " + bestDist.toFixed(1) + "m 处检测到未勘验血证：" + clueObj.title + (cluePlace ? "（" + cluePlace + "）" : ""),
            3800,
            "uv"
          );
        } else {
          var label = clueObj ? clueObj.title : (bestMeta.label || bestMeta.interactId);
          var msg = "【感知脉冲】" + dirLabel + "约 " + bestDist.toFixed(1) + "m 处检测到交互目标：" + label;
          if (!state.cremationCompleted && nearestClueMeta) {
            var nClue = StorySpec.CRIMSON_CLUES[nearestClueMeta.interactId];
            var nDir = formatRelativeDirection(nearestClueDx, nearestClueDz, nearestClueDist);
            var nLoc = (nClue && (nClue.location || nClue.roomLabel)) || nearestClueMeta.label;
            msg += " ｜ 最近未勘验血证：" + nLoc + "（" + nDir + "约 " + nearestClueDist.toFixed(1) + "m）";
          }
          Modals.showSubtitle(msg, 3800, "uv");
        }
      } else if (nearestClueMeta) {
        var farClue = StorySpec.CRIMSON_CLUES[nearestClueMeta.interactId];
        var farDir = formatRelativeDirection(nearestClueDx, nearestClueDz, nearestClueDist);
        var farLoc = (farClue && (farClue.location || farClue.roomLabel)) || nearestClueMeta.label;
        Modals.showSubtitle(
          "【感知脉冲】最近未勘验血证位于【" + farLoc + "】（" + farDir + "约 " + nearestClueDist.toFixed(1) + "m，按 [Tab]→[2] 查看坐标提示）",
          3800,
          "uv"
        );
      } else {
        Modals.showSubtitle("【感知脉冲】当前近距范围内未发现新的未勘验目标。", 2600, "uv");
      }
      return true;
    }

    function syncInteractableEnabledStates() {
      if (typeof world.setInteractableEnabled !== "function") return;
      world.setInteractableEnabled("booth_keybox", !StorySpec.hasItem(state, "item_cold_key"));
      world.setInteractableEnabled("cold_probe_kit", !StorySpec.hasItem(state, "item_thermometer_stetho"));
      world.setInteractableEnabled("cold_wash_key", !StorySpec.hasItem(state, "item_wash_key"));
      world.setInteractableEnabled("wash_drain_grate", !state.flags.drainCleared);
      world.setInteractableEnabled("wash_mirror_tray", !StorySpec.hasItem(state, "item_laryngeal_mirror"));
      world.setInteractableEnabled("wash_med_cabinet", !state.flags.cabinetOpened);
      world.setInteractableEnabled("farewell_intercom", !state.flags.intercomAnswered);
      world.setInteractableEnabled("farewell_stamp_drawer", !StorySpec.hasItem(state, "item_brass_stamp"));
      world.setInteractableEnabled("cold_gurney", !state.gurneyInFurnace);
    }

    function applyCameraFromPlayer() {
      var ox = 0;
      var oy = 0;
      var shakePitch = 0;
      var shakeYaw = 0;
      var shakeRoll = 0;
      if (camShakeRem > 0 && camShakeDur > 0 && camShakeAmp > 0) {
        var ratio = clamp(camShakeRem / camShakeDur, 0, 1);
        var strength = camShakeAmp * ratio * ratio;
        ox = Math.sin(camShakePhase * 37.0) * strength * 0.65;
        oy = Math.cos(camShakePhase * 43.0) * strength * 0.55;
        shakePitch = Math.sin(camShakePhase * 31.0) * strength * 0.9;
        shakeYaw = Math.cos(camShakePhase * 29.0) * strength * 0.7;
        shakeRoll = Math.sin(camShakePhase * 41.0) * strength * 1.15;
      }
      camera.position.set(player.x + ox, player.y + oy, player.z);
      camera.rotation.set(clamp(player.pitch + shakePitch, -1.42, 1.42), player.yaw + shakeYaw, shakeRoll, "YXZ");
      camera.updateMatrixWorld(true);
      camera.getWorldDirection(tmpForward).normalize();
    }

    function syncPlayerAvatarPose() {
      if (!world || typeof world.setPlayerAvatarPose !== "function") return;
      _avatarPose.x = player.x;
      _avatarPose.y = player.feetY;
      _avatarPose.z = player.z;
      _avatarPose.yaw = player.yaw;
      _avatarPose.pitch = player.pitch;
      _avatarPose.speed = player.speed;
      _avatarPose.lightMode = rig ? rig.mode : "OFF";
      _avatarPose.holdingBreath = isBreathHeldNow();
      _avatarPose.viewingCctv = Modals.isOpen("cctv");
      world.setPlayerAvatarPose(_avatarPose);
    }

    function runZeroStutterPrecompile() {
      if (precompiled) {
        return;
      }
      precompiled = true;
      applyCameraFromPlayer();
      rig.update(0.016, {
        moveSpeed: 0,
        isSprinting: false,
        room: state.currentRoom,
        inColdRoom: false,
        pulseBPM: 68,
        dreadLevel: 0.08,
        stage: 0,
        hideOverlay: true
      });
      world.update(0.016, { playerPos: camera.position, playerForward: tmpForward });
      syncPlayerAvatarPose();

      world.setPrecompileMode(true);
      rig.prepareForPrecompile();
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      CCTV.prewarm(renderer, scene);
      if (CCTV._renderTarget) {
        var prevRt = renderer.getRenderTarget();
        renderer.setRenderTarget(CCTV._renderTarget);
        renderer.compile(scene, camera);
        renderer.setRenderTarget(prevRt);
      }
      CCTV.update(0.1, {
        renderer: renderer,
        scene: scene,
        modalOpen: false,
        inGuardBooth: true,
        monitorVisible: true,
        forceRender: true,
        simTimeSeconds: 0
      });
      world.setPrecompileMode(false);
      rig.restoreAfterPrecompile();
      renderer.render(scene, camera);
      initialShaderPrograms = getShaderProgramCount();
    }

    function hasSavedShift() {
      try {
        var raw = global.localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        var parsed = JSON.parse(raw);
        return Boolean(parsed && parsed.state && parsed.state.version === 1);
      } catch (err) {
        return false;
      }
    }

    function captureCheckpoint() {
      checkpointSnapshot = {
        state: deepClone(state),
        player: { x: player.x, z: player.z, yaw: player.yaw, pitch: player.pitch, feetY: player.feetY },
        rig: {
          mode: lightModeBeforeAutopsy || rig.mode,
          uvUnlocked: rig.uvUnlocked,
          hasSpareCapacitor: rig.hasSpareCapacitor,
          uvCharge: rig.uvCharge
        }
      };
    }

    function captureChaseCheckpoint(chaseId, chaseOpts) {
      chaseCheckpointSnapshot = {
        chaseId: chaseId || (fear.activeChase && fear.activeChase.id) || null,
        chaseOpts: deepClone(chaseOpts || (fear.activeChase && fear.activeChase.startOpts) || null),
        state: deepClone(state),
        player: { x: player.x, z: player.z, yaw: player.yaw, pitch: player.pitch, feetY: player.feetY },
        rig: {
          mode: lightModeBeforeAutopsy || rig.mode,
          uvUnlocked: rig.uvUnlocked,
          hasSpareCapacitor: rig.hasSpareCapacitor,
          uvCharge: rig.uvCharge
        }
      };
    }

    function cancelRigUvHold() {
      if (typeof rig.cancelUvHold === "function") {
        rig.cancelUvHold();
      } else {
        rig.uvHoldActive = false;
        rig.uvHoldElapsed = 0;
        rig.uvHoldFiredFlash = false;
      }
    }

    function clearAllScheduledTimers() {
      if (pointerLockTimerId !== null) {
        clearTimeout(pointerLockTimerId);
        pointerLockTimerId = null;
      }
      if (codexToastTimerId !== null) {
        clearTimeout(codexToastTimerId);
        codexToastTimerId = null;
      }
      var rimIds = Object.keys(drawerRimTimers);
      for (var i = 0; i < rimIds.length; i++) {
        clearTimeout(drawerRimTimers[rimIds[i]]);
        delete drawerRimTimers[rimIds[i]];
        if (typeof world.triggerDrawerRimScare === "function") {
          world.triggerDrawerRimScare(rimIds[i], false);
        }
      }
    }

    function resetTransientWorldAndUi() {
      clearAllScheduledTimers();
      resetTransientHorrorState();
      cancelRigUvHold();
      if (typeof world.resetTransientVisuals === "function") {
        world.resetTransientVisuals();
      }
      if (typeof world.setB3StokerState === "function") {
        world.setB3StokerState({ visible: false, opacity: 0, instant: true });
      }
      if (typeof world.resetTransientVisuals !== "function") {
        if (typeof world.setFrostedPalms === "function") world.setFrostedPalms({ visible: false });
        if (typeof world.setDoorSliver === "function") world.setDoorSliver({ active: false });
        if (typeof world.setApparitionState === "function") world.setApparitionState({ visible: false, opacity: 0, lookAtLock: false });
        if (typeof world.setUvFootprintsVisible === "function") world.setUvFootprintsVisible(false, 0);
        if (typeof world.setPeepSlotOpen === "function") world.setPeepSlotOpen(false, false);
        if (typeof world.setPortraitMutation === "function") world.setPortraitMutation({ level: 0, intensity: 0, gazeYaw: 0, gazePitch: 0 });
        for (var i = 0; i < StorySpec.DRAWERS.length; i++) {
          var drId = StorySpec.DRAWERS[i].id;
          if (typeof world.triggerDrawerRimScare === "function") world.triggerDrawerRimScare(drId, false);
          if (typeof world.setDrawerCorpseState === "function") {
            world.setDrawerCorpseState(drId, { headTiltDeg: 0, sitUpFactor: 0, twitch: 0, bangShake: 0, breathPhase: 0 });
          }
        }
      }
      if (typeof CCTV.resetState === "function") {
        CCTV.resetState();
      } else {
        if (typeof CCTV.clearDeadFrame === "function") CCTV.clearDeadFrame();
        if (typeof CCTV.setCam02Anomaly === "function") CCTV.setCam02Anomaly(false);
        if (typeof CCTV.setCam02SheetBlocked === "function") CCTV.setCam02SheetBlocked(false);
        if (typeof CCTV.setSignalInterference === "function") CCTV.setSignalInterference(0.14);
      }
      if (typeof Modals.resetTransientState === "function") {
        Modals.resetTransientState();
      } else {
        Modals.setCCTVBetrayalD1(false);
        Modals.setCCTVDeadFrame("CAM-01", false);
        Modals.setCCTVDeadFrame("CAM-02", false);
        Modals.setCCTVDeadFrame("CAM-03", false);
        Modals.setCCTVDeadFrame("CAM-04", false);
      }
      rig.setParryUrgency(false, 0);
      rig.setFrostLevel(0);
      if (typeof rig.resetTransientEffects === "function") {
        rig.resetTransientEffects();
      }
      lastHoveredInteractId = null;
      activeTargetDist = 0;
      scanPulseCooldown = 0;
      drawerBangFeedbackCooldown = 0;
      liveHeartbeatPulse = 0;
      if (typeof world.setHoveredInteractable === "function") {
        world.setHoveredInteractable(null);
      }
      if (typeof world.setCrimsonAtmosphere === "function") {
        worldCrimsonPayload.intensity = 0;
        worldCrimsonPayload.alarmActive = false;
        worldCrimsonPayload.nightmare = false;
        world.setCrimsonAtmosphere(worldCrimsonPayload);
      }
      if (typeof rig.setCrimsonOverlay === "function") {
        rigCrimsonPayload.intensity = 0;
        rigCrimsonPayload.heartbeatPulse = 0;
        rigCrimsonPayload.nightmare = false;
        rig.setCrimsonOverlay(rigCrimsonPayload);
      }
      if (typeof CCTV.setCrimsonAlert === "function") {
        CCTV.setCrimsonAlert(0, false);
      }
      if (typeof Audio.setCrimsonAlarm === "function") {
        Audio.setCrimsonAlarm(0);
      }
    }

    function sanitizeLoadedState(rawState) {
      var seedVal = rawState && typeof rawState.seed === "number" ? rawState.seed : StorySpec.META.defaultSeed;
      var savedMode = StorySpec.normalizeModeId(
        (rawState && rawState.mode) || (rawState && !rawState.isCanonical ? "seeded" : "canonical")
      );
      var base = StorySpec.createRunState(seedVal, {
        mode: savedMode,
        seededRandom: savedMode === "seeded" || savedMode === "nightmare" || Boolean(rawState && !rawState.isCanonical),
        forceCanonical: savedMode === "canonical"
      });
      if (!rawState || typeof rawState !== "object") return base;
      var merged = Object.assign(base, rawState);
      merged.mode = savedMode;
      merged.modeLabel = StorySpec.getModeSpec(savedMode).label;
      if (typeof merged.act4DeadlineSec !== "number" || merged.act4DeadlineSec <= 0) {
        merged.act4DeadlineSec = StorySpec.getModeSpec(savedMode).act4DeadlineSec;
      }
      if (typeof merged.uvParriesCount !== "number") merged.uvParriesCount = 0;
      if (typeof merged.forensicShocksCount !== "number") merged.forensicShocksCount = 0;
      var rawBr = rawState.breaker && typeof rawState.breaker === "object" ? rawState.breaker : {};
      merged.breaker = Object.assign({}, base.breaker, rawBr);
      merged.breaker.maxAmps = StorySpec.BREAKER_BUDGET.maxAmps;
      if (typeof rawBr.corridor_lighting !== "boolean") {
        merged.breaker.corridor_lighting = false;
        if (
          !merged.breaker.overloaded &&
          StorySpec.getBreakerAmps(merged.breaker) + StorySpec.BREAKER_BUDGET.branches.corridor_lighting.amps <= StorySpec.BREAKER_BUDGET.maxAmps
        ) {
          merged.breaker.corridor_lighting = true;
        }
      }
      merged.flags = Object.assign({}, base.flags, rawState.flags || {});
      merged.flags.crimsonClues = Object.assign(
        {},
        rawState.flags && rawState.flags.crimsonClues && typeof rawState.flags.crimsonClues === "object"
          ? rawState.flags.crimsonClues
          : {}
      );
      merged.flags.sideClues = Object.assign(
        {},
        rawState.flags && rawState.flags.sideClues && typeof rawState.flags.sideClues === "object"
          ? rawState.flags.sideClues
          : {}
      );
      merged.choices = Object.assign({}, base.choices, rawState.choices && typeof rawState.choices === "object" ? rawState.choices : {});
      merged.chasesCompleted = Object.assign({}, rawState.chasesCompleted && typeof rawState.chasesCompleted === "object" ? rawState.chasesCompleted : {});
      if (typeof merged.floor !== "number") merged.floor = 0;
      if (typeof merged.stamina !== "number" || !Number.isFinite(merged.stamina)) merged.stamina = 100;
      if (!Array.isArray(merged.flags.crtCheckedCams)) merged.flags.crtCheckedCams = [];
      if (!Array.isArray(merged.flags.checkedDrawers)) merged.flags.checkedDrawers = [];
      if (!Array.isArray(merged.inventory)) merged.inventory = ["item_flashlight"];
      if (!Array.isArray(merged.scaresTriggered)) merged.scaresTriggered = [];
      merged.doors = Object.assign({}, base.doors);
      if (rawState.doors && typeof rawState.doors === "object") {
        var dKeys = Object.keys(base.doors);
        for (var i = 0; i < dKeys.length; i++) {
          if (rawState.doors[dKeys[i]]) {
            merged.doors[dKeys[i]] = Object.assign({}, base.doors[dKeys[i]], rawState.doors[dKeys[i]]);
          }
        }
      }
      merged.drawers = Object.assign({}, base.drawers);
      if (rawState.drawers && typeof rawState.drawers === "object") {
        var drKeys = Object.keys(base.drawers);
        for (var j = 0; j < drKeys.length; j++) {
          if (rawState.drawers[drKeys[j]]) {
            var srcDr = rawState.drawers[drKeys[j]];
            var dstDr = Object.assign({}, base.drawers[drKeys[j]], srcDr);
            dstDr.playerMarks = Object.assign({}, base.drawers[drKeys[j]].playerMarks, srcDr.playerMarks || {});
            dstDr.forensics = Object.assign({}, base.drawers[drKeys[j]].forensics, srcDr.forensics || {});
            merged.drawers[drKeys[j]] = dstDr;
          }
        }
      }
      return merged;
    }

    function flushSaveGameToStorage() {
      if (deferredSaveTimer !== null) {
        clearTimeout(deferredSaveTimer);
        deferredSaveTimer = null;
      }
      if (!shiftActive || fear.dead || fear.ended || state.endingId) return false;
      try {
        var activeChaseSave = (fear.activeChase && fear.activeChase.active && fear.activeChase.id)
          ? {
            id: fear.activeChase.id,
            opts: deepClone(fear.activeChase.startOpts || null)
          }
          : null;
        var payload = {
          version: 1,
          savedAt: Date.now(),
          state: state,
          checkpoint: checkpointSnapshot,
          chaseCheckpoint: chaseCheckpointSnapshot,
          activeChase: activeChaseSave,
          pendingChaseAfterNote: pendingChaseAfterNote,
          player: { x: player.x, z: player.z, yaw: player.yaw, pitch: player.pitch, feetY: player.feetY },
          rig: {
            mode: lightModeBeforeAutopsy || rig.mode,
            uvUnlocked: rig.uvUnlocked,
            hasSpareCapacitor: rig.hasSpareCapacitor,
            uvCharge: rig.uvCharge
          },
          settings: settings
        };
        global.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
        saveDirty = false;
        Modals.setContinueAvailable(true);
        return true;
      } catch (err) {
        return false;
      }
    }

    function saveGameToStorage(immediate) {
      if (!shiftActive || fear.dead || fear.ended || state.endingId) return false;
      if (immediate) {
        return flushSaveGameToStorage();
      }
      saveDirty = true;
      if (deferredSaveTimer !== null) return true;
      deferredSaveTimer = setTimeout(function () {
        deferredSaveTimer = null;
        flushSaveGameToStorage();
      }, 95);
      return true;
    }

    function loadGameFromStorage() {
      try {
        var raw = global.localStorage.getItem(SAVE_KEY);
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        if (!parsed || !parsed.state) return null;
        return parsed;
      } catch (err) {
        return null;
      }
    }

    function syncWorldFromState() {
      resetTransientWorldAndUi();
      var doorIds = Object.keys(state.doors || {});
      for (var i = 0; i < doorIds.length; i++) {
        var did = doorIds[i];
        var ds = state.doors[did];
        world.setDoorState(did, {
          locked: Boolean(ds.locked),
          bolted: Boolean(ds.insideBolted || (did === "D_COLD_WASH" && !state.flags.coldWashUnlatched) || (did === "D_WASH_EAST" && !state.flags.washEastUnlatched) || (did === "D_FAREWELL_NORTH" && !state.flags.farewellNorthUnlatched)),
          open: Boolean(ds.open),
          halfOpen: Boolean(did === "D_SHUTTER_SE" && state.act >= 2 && ds.locked && !ds.open),
          instant: true
        });
      }

      for (var j = 0; j < StorySpec.DRAWERS.length; j++) {
        var drId = StorySpec.DRAWERS[j].id;
        var dSt = state.drawers[drId];
        if (dSt) {
          world.setDrawerPull(drId, dSt.pulled ? 1.38 : 0.0, true);
        }
      }

      world.setPickupVisible("item_cold_key", !StorySpec.hasItem(state, "item_cold_key"));
      world.setPickupVisible("item_thermometer_stetho", !StorySpec.hasItem(state, "item_thermometer_stetho"));
      world.setPickupVisible("item_wash_key", !StorySpec.hasItem(state, "item_wash_key"));
      world.setPickupVisible("item_farewell_key", !StorySpec.hasItem(state, "item_farewell_key"));
      world.setPickupVisible("item_uv_lamp", !StorySpec.hasItem(state, "item_uv_lamp"));
      world.setPickupVisible("item_laryngeal_mirror", !StorySpec.hasItem(state, "item_laryngeal_mirror"));
      world.setPickupVisible("item_blank_seal", !state.flags.cabinetOpened);
      world.setPickupVisible("item_furnace_key", !state.flags.furnaceKeyTaken);

      world.setBreakerSwitches(state.breaker);
      world.setPowerState({
        emergencyRed: Boolean(state.act >= 5 || (state.flags && state.flags.zhouSaved)),
        blackout: Boolean(state.breaker.overloaded)
      });

      if (state.flags.freonValveReset && state.breaker.cold_compressor && !state.breaker.overloaded) {
        world.setColdTempDisplay(-4.0, false);
        CCTV.setColdTempAlarm(false);
      } else {
        var warmT = state.flags.freonValveReset ? 6.2 : 8.6;
        world.setColdTempDisplay(warmT, true);
        CCTV.setColdTempAlarm(true, "+" + warmT.toFixed(1) + "°C");
      }

      world.setDrainCleared(Boolean(state.flags.drainCleared));
      world.setMedCabinetOpen(Boolean(state.flags.cabinetOpened));
      world.setBrazierLit(Boolean(state.flags.brazierLit));
      world.setIntercomRinging(Boolean(state.act >= 4 && !state.flags.intercomAnswered));
      world.setWreathsBlocked(Boolean(state.flags.intercomAnswered && !state.flags.farewellNorthUnlatched));
      world.setCorridorMutation(state.act >= 5 ? 3 : (state.act >= 4 ? 2 : (state.act >= 2 ? 1 : 0)));
      if (typeof world.setB3DieselRunning === "function") {
        world.setB3DieselRunning(Boolean(state.flags.b3DieselRunning));
      }
      if (typeof world.setElevatorFloor === "function") {
        world.setElevatorFloor(typeof state.flags.elevatorFloor === "number" ? state.flags.elevatorFloor : 1, true);
      }
      if (typeof world.setElevatorPowered === "function") {
        world.setElevatorPowered(Boolean(state.flags.elevatorPowered));
      }
      if (typeof world.setOriginUrnPurged === "function") {
        world.setOriginUrnPurged(Boolean(state.flags.originUrnPurged));
      }
      if (typeof world.setZhouRescuedVisual === "function") {
        world.setZhouRescuedVisual(Boolean(state.flags.zhouSaved));
      }
      if (typeof world.setDrawer07OpenedVisual === "function") {
        world.setDrawer07OpenedVisual(Boolean(state.flags.drawer07Opened));
      }
      if (world.doors.D_B2_ELEVATOR && state.doors.D_B2_ELEVATOR) {
        state.doors.D_B2_ELEVATOR.locked = Boolean(world.doors.D_B2_ELEVATOR.locked);
        state.doors.D_B2_ELEVATOR.open = Boolean(world.doors.D_B2_ELEVATOR.open);
      }
      if (world.doors.D_B3_ELEVATOR && state.doors.D_B3_ELEVATOR) {
        state.doors.D_B3_ELEVATOR.locked = Boolean(world.doors.D_B3_ELEVATOR.locked);
        state.doors.D_B3_ELEVATOR.open = Boolean(world.doors.D_B3_ELEVATOR.open);
      }
      world.setUvCipherText([
        "老周消毒批号修正",
        "0822 + " + String(state.uvOffset),
        String(state.cabinetCode)
      ]);

      var boothDoor = state.doors.D_BOOTH;
      world.setBoothMagLockVisual(
        Boolean(boothDoor && boothDoor.magLockRemaining > 0),
        Boolean(boothDoor && boothDoor.magLockCooldown > 0)
      );

      if (state.gurneyInFurnace) {
        world.setGurneyPosition(-5.20, -10.20, 0);
        if (world.colliderMap.col_cold_gurney) {
          world.colliderMap.col_cold_gurney.blocksMove = false;
        }
      } else {
        world.setGurneyPosition(0.35, -2.20, 0);
        if (world.colliderMap.col_cold_gurney) {
          world.colliderMap.col_cold_gurney.blocksMove = true;
        }
      }
      world.setGurneyLoaded(
        Boolean(state.gurneyDrawerId && !state.flags.furnaceDoorSlammed && !state.cremationCompleted),
        state.gurneyDrawerId,
        Boolean(state.boundSealDrawerId)
      );
      world.setFurnaceState({
        doorOpen: Boolean(state.gurneyInFurnace && !state.flags.furnaceDoorSlammed && !state.cremationCompleted),
        pressureMPa: state.flags.furnacePressureMPa || 0,
        tempC: state.flags.furnaceTempC || 24,
        roaring: Boolean(state.cremationCompleted),
        revoltActive: Boolean(state.flags.furnaceRevoltActive),
        readyToIgnite: Boolean(state.gurneyInFurnace && state.flags.furnaceDoorSlammed && !state.cremationCompleted)
      });

      var hasUv = StorySpec.hasItem(state, "item_uv_lamp");
      rig.uvUnlocked = hasUv;
      rig.setHasSpareCapacitor(Boolean(state.hasUvCapacitorUpgrade));
      rig.setUvCharge(typeof state.uvCharge === "number" ? state.uvCharge : 0);

      gurneyColliderPendingEnable = false;
      objectiveDirty = true;
      sceneRenderNeeded = true;
      syncInteractableEnabledStates();
      syncAtmosphereFog();

      CCTV.setPowered(Boolean(state.breaker.booth_lock_cctv && !state.breaker.overloaded));
      CCTV.setBetrayalActive(Boolean(state.flags.d1BetrayalActive), { switchChannel: false });

      fear.reset({
        seed: state.seed,
        hostDrawerId: state.hostDrawerId,
        act: state.act,
        mode: state.mode || "canonical"
      });
      if (Array.isArray(state.scaresTriggered)) {
        for (var si = 0; si < state.scaresTriggered.length; si++) {
          fear.oneShotPlayed[state.scaresTriggered[si]] = true;
        }
      }
      if (state.flags.d1Survived) {
        fear.oneShotPlayed.D1 = true;
      }
      if (state.flags.drawer4Banged) {
        fear.oneShotPlayed.C3 = true;
      }
      for (var oj = 0; oj < StorySpec.DRAWERS.length; oj++) {
        var openDrId = StorySpec.DRAWERS[oj].id;
        if (state.drawers[openDrId] && state.drawers[openDrId].pulled) {
          fear.openDrawers[openDrId] = true;
        }
      }
      fear.openDrawerCount = Object.keys(fear.openDrawers).length;
      fear.cremationCompleted = Boolean(state.cremationCompleted);
      fear.crematedDrawerId = state.crematedDrawerId || null;
      if (state.cremationCompleted) {
        var waitingUrnPurge = Boolean(state.choices && state.choices.finalPurge === "purge_b3_urn" && !state.flags.originUrnPurged);
        state.flags.stairHatchUnlocked = !waitingUrnPurge;
        if (state.doors && state.doors.D_STAIR_HATCH) {
          state.doors.D_STAIR_HATCH.locked = waitingUrnPurge;
          state.doors.D_STAIR_HATCH.open = !waitingUrnPurge;
          world.setDoorState("D_STAIR_HATCH", { locked: waitingUrnPurge, open: !waitingUrnPurge });
        }
      }
      if (typeof Audio.setNightmareAudioMode === "function") {
        Audio.setNightmareAudioMode(state.mode === "nightmare");
      }
      fear.setDoorFlags({
        coldWash: Boolean(state.flags.coldWashUnlatched),
        washSouth: Boolean(state.flags.washDoorUnlocked),
        farewellSouth: Boolean(state.flags.farewellDoorUnlocked),
        furnaceMain: Boolean(state.flags.furnaceDoorUnlocked),
        boothMagLockActive: Boolean(boothDoor && boothDoor.magLockRemaining > 0),
        coldInnerBoltLocked: Boolean(state.doors.D_COLD_MAIN && state.doors.D_COLD_MAIN.insideBolted)
      });
      fear.brazierLit = Boolean(state.flags.brazierLit);
      syncPlayerAvatarPose();
    }

    function applyPlayerPosition(x, z, yaw, pitch, feetY) {
      player.x = Number(x) || 0;
      player.z = Number(z) || 0;
      var fy = typeof feetY === "number" && Number.isFinite(feetY) ? feetY : 0.0;
      player.feetY = fy;
      player.y = fy + EYE_HEIGHT;
      player.bobAmp = 0;
      player.vx = 0;
      player.vz = 0;
      player.speed = 0;
      player.isSprinting = false;
      if (typeof yaw === "number") player.yaw = yaw;
      if (typeof pitch === "number") player.pitch = clamp(pitch, -1.32, 1.32);
      state.floor = player.feetY < -2.10 ? 1 : 0;
      var rm = world.getRoomAt(player.x, player.z, player.feetY);
      state.currentRoom = rm ? rm.zoneId : (state.floor === 1 ? "b3_corridor" : "guard_booth");
      syncAtmosphereFog();
      sceneRenderNeeded = true;
      applyCameraFromPlayer();
      syncPlayerAvatarPose();
      updateInteractionRaycast(true);
    }

    function requestCanvasPointerLock() {
      if (!shiftActive || Modals.anyOpen() || blueprintOpen || fear.dead || fear.ended) return;
      if (document.pointerLockElement === renderer.domElement) return;
      if (renderer.domElement && typeof renderer.domElement.requestPointerLock === "function") {
        if (pointerLockTimerId !== null) {
          clearTimeout(pointerLockTimerId);
          pointerLockTimerId = null;
        }
        pointerLockPending = true;
        try {
          var p = renderer.domElement.requestPointerLock();
          if (p && typeof p.then === "function") {
            p.then(function () {
              pointerLockPending = false;
            }, function () {
              pointerLockPending = false;
            });
          } else {
            pointerLockTimerId = setTimeout(function () {
              pointerLockTimerId = null;
              pointerLockPending = false;
            }, 250);
          }
        } catch (err) {
          pointerLockPending = false;
          void err;
        }
      }
    }

    function resetTransientHorrorState() {
      camShakeAmp = 0;
      camShakeDur = 0;
      camShakeRem = 0;
      camShakePhase = 0;
      camDynamicFov = 0;
      camFovShockActive = false;
      camFovShockTarget = 61;
      camFovShockDur = 0;
      camFovShockElapsed = 0;
      if (camera && Math.abs(camera.fov - BASE_CAMERA_FOV) > 0.01) {
        camera.fov = BASE_CAMERA_FOV;
        camera.updateProjectionMatrix();
      }
      gurneyColliderPendingEnable = false;
      corpseHorror.drawer02Tilt = 0;
      corpseHorror.drawer02LookedAway = false;
      corpseHorror.drawer05SitUp = 0;
      corpseHorror.drawer05SitTriggered = false;
      corpseHorror.drawer05WatchTimer = 3.5;
    }

    function startNewShift(opts) {
      if (typeof opts === "string") {
        opts = { mode: opts };
      } else {
        opts = opts || {};
      }
      Audio.unlock();
      Audio.stopAllTransient();
      if (typeof opts.volume === "number") {
        settings.volume = opts.volume;
        Audio.setVolume(settings.volume);
      }
      if (typeof opts.sensitivity === "number") {
        settings.sensitivity = opts.sensitivity;
      }

      var chosenMode = StorySpec.normalizeModeId(
        opts.mode || (opts.seededRandom ? "seeded" : "canonical")
      );
      var chosenSeed = opts.seed || StorySpec.META.defaultSeed;
      state = StorySpec.createRunState(chosenSeed, {
        mode: chosenMode,
        seededRandom: chosenMode === "seeded" || chosenMode === "nightmare" || Boolean(opts.seededRandom),
        forceCanonical: chosenMode === "canonical"
      });
      shiftActive = true;
      pushingGurney = false;
      uvDockCharging = false;
      uvDockElapsed = 0;
      lightModeBeforeCctv = null;
      wasPointerLocked = false;
      blueprintOpen = false;
      blueprintViewFloor = 0;
      chaseCheckpointSnapshot = null;
      lastDiedDuringChase = false;
      pendingChaseAfterNote = null;
      staminaExhausted = false;
      staminaPantCooldown = 0;
      if (navDom.blueprintModal) navDom.blueprintModal.hidden = true;
      if (typeof Modals.syncToastLayerState === "function") Modals.syncToastLayerState();
      clearMovementKeys();
      clearModalBreathHold();

      Modals.closeAllGameplayModals(true);
      Modals.closeModal("lethal");
      leaveTitleDiorama();
      Modals.hideTitleScreen();
      Modals.setBlackoutCurtain(false);
      blurActiveControl();

      applyPlayerPosition(0.0, 10.35, 0.0, -0.04, 0.0);
      rig.setMode("HALOGEN");
      syncWorldFromState();
      captureCheckpoint();
      saveGameToStorage();

      Audio.playUiSound("title_enter");
      Audio.playUiSound("clock_chime");
      triggerCameraFovShock(5.5, 0.92);
      var introMsg = "1999-08-22 00:00 — 防汛液压闸落锁。先查阅桌面《B2 夜班交接台账》并核验四路 CRT 监控警报。";
      var introTone = "dread";
      if (state.mode === "nightmare") {
        introMsg = "【血夜噩梦模式】00:00 血雾封井！主煞极度躁动，封炉倒计时缩至 2 分钟——查阅台账并谨慎前行！";
        introTone = "danger";
      } else if (state.mode === "forensic") {
        introMsg = "【无杀勘验模式】00:00 完整血色恐怖与三联铁证推演已开启（禁用致命处决），可从容查清全馆物证。";
        introTone = "uv";
      }
      Modals.showSubtitle(introMsg, 5400, introTone);
      updateHudNow(true);
      updateNavGuideFrame(0, true);
      renderer.shadowMap.needsUpdate = true;
    }

    function continueSavedShift() {
      var saved = loadGameFromStorage();
      if (!saved) {
        startNewShift({ mode: "canonical", seed: StorySpec.META.defaultSeed });
        return;
      }
      Audio.unlock();
      Audio.stopAllTransient();
      var loadedRaw = saved.state;
      var expiredEnding = Boolean(
        loadedRaw.endingId ||
        (loadedRaw.act >= 5 && (Number(loadedRaw.act4RemainingSec) || 0) <= 0)
      );
      var useCp = expiredEnding && saved.checkpoint && saved.checkpoint.state;
      if (expiredEnding && !useCp) {
        var fallbackMode = StorySpec.normalizeModeId(loadedRaw.mode || (loadedRaw.isCanonical ? "canonical" : "seeded"));
        startNewShift({
          mode: fallbackMode,
          seededRandom: fallbackMode === "seeded" || fallbackMode === "nightmare",
          seed: loadedRaw.seed || StorySpec.META.defaultSeed
        });
        return;
      }
      state = sanitizeLoadedState(useCp ? saved.checkpoint.state : loadedRaw);
      state.endingId = null;
      checkpointSnapshot = saved.checkpoint || null;
      chaseCheckpointSnapshot = (!useCp && saved.chaseCheckpoint) ? saved.chaseCheckpoint : null;
      if (saved.settings) {
        settings.volume = typeof saved.settings.volume === "number" ? saved.settings.volume : settings.volume;
        settings.muted = Boolean(saved.settings.muted);
        settings.sensitivity = typeof saved.settings.sensitivity === "number" ? saved.settings.sensitivity : settings.sensitivity;
        Audio.setVolume(settings.volume);
        Audio.setMuted(settings.muted);
      }
      shiftActive = true;
      pushingGurney = false;
      uvDockCharging = false;
      lightModeBeforeCctv = null;
      wasPointerLocked = false;
      blueprintOpen = false;
      if (navDom.blueprintModal) navDom.blueprintModal.hidden = true;
      if (typeof Modals.syncToastLayerState === "function") Modals.syncToastLayerState();
      clearMovementKeys();
      clearModalBreathHold();

      Modals.closeAllGameplayModals(true);
      Modals.closeModal("lethal");
      leaveTitleDiorama();
      Modals.hideTitleScreen();
      blurActiveControl();
      syncWorldFromState();
      Audio.playUiSound("title_enter");
      triggerCameraFovShock(5.0, 0.85);

      var rigSnap = useCp ? saved.checkpoint.rig : saved.rig;
      if (rigSnap) {
        rig.uvUnlocked = StorySpec.hasItem(state, "item_uv_lamp");
        rig.setHasSpareCapacitor(Boolean(rigSnap.hasSpareCapacitor || state.hasUvCapacitorUpgrade));
        rig.setUvCharge(rigSnap.uvCharge || 0);
        var loadedRigMode = rigSnap.mode === "OFF" ? "OFF" : "HALOGEN";
        suppressRigModeAudio = true;
        try {
          rig.setMode(loadedRigMode);
        } finally {
          suppressRigModeAudio = false;
        }
      }
      var sp = (useCp ? saved.checkpoint.player : saved.player) || { x: 0.0, z: 10.35, yaw: 0, pitch: -0.04, feetY: 0.0 };
      var loadedFeetY = typeof sp.feetY === "number" && Number.isFinite(sp.feetY)
        ? sp.feetY
        : (state.floor === 1 ? world.B3_FLOOR_Y : 0.0);
      if (sp.x >= 6.80 && sp.x <= 9.65 && sp.z >= 5.00 && sp.z <= 7.80 && typeof world.getElevatorState === "function") {
        loadedFeetY = world.getElevatorState().cabY;
      }
      applyPlayerPosition(sp.x, sp.z, sp.yaw, sp.pitch, loadedFeetY);
      blueprintViewFloor = state.floor === 1 ? 1 : 0;
      syncBlueprintFloorTabs();
      lastDiedDuringChase = false;
      pendingChaseAfterNote = null;
      staminaExhausted = false;
      if (!checkpointSnapshot) {
        captureCheckpoint();
      }
      var resumedChase = false;
      if (!useCp && saved.activeChase && saved.activeChase.id && !(state.chasesCompleted && state.chasesCompleted[saved.activeChase.id])) {
        resumedChase = true;
        fear.startChase(saved.activeChase.id, Object.assign({}, saved.activeChase.opts || {}, { initialDelay: 2.0 }));
      } else if (!useCp && saved.pendingChaseAfterNote === "CHASE_1_ARCHIVE" && !state.flags.chase1Done) {
        resumedChase = true;
        launchArchiveChase1();
      } else if (!useCp && state.cremationCompleted && state.crematedDrawerId === state.hostDrawerId && (!state.choices || !state.choices.finalPurge)) {
        openFinalPurgeChoice();
      }
      if (!resumedChase) {
        Modals.showSubtitle("已读取子夜值班存档（当前 " + state.clockStr + " · 第 " + state.act + " 幕）。", 3800);
      }
      updateHudNow(true);
      updateNavGuideFrame(0, true);
      renderer.shadowMap.needsUpdate = true;
    }

    function retryActCheckpoint() {
      Audio.unlock();
      Audio.stopAllTransient();
      Modals.closeAllGameplayModals(true);
      Modals.closeModal("lethal");
      blurActiveControl();
      wasPointerLocked = false;
      blueprintOpen = false;
      if (navDom.blueprintModal) navDom.blueprintModal.hidden = true;
      if (typeof Modals.syncToastLayerState === "function") Modals.syncToastLayerState();
      clearMovementKeys();
      clearModalBreathHold();
      lightModeBeforeCctv = null;
      var prevDeathsCount = Math.max(0, Number(state && state.deathsCount) || 0);
      var prevShocksCount = Math.max(0, Number(state && state.forensicShocksCount) || 0);
      var wasChaseActive = Boolean(fear.activeChase && fear.activeChase.active);
      var retryChase = Boolean((lastDiedDuringChase || wasChaseActive) && chaseCheckpointSnapshot && chaseCheckpointSnapshot.state);
      var activeSnap = retryChase ? chaseCheckpointSnapshot : checkpointSnapshot;
      lastDiedDuringChase = false;
      pendingChaseAfterNote = null;
      staminaExhausted = false;
      if (activeSnap && activeSnap.state) {
        state = sanitizeLoadedState(deepClone(activeSnap.state));
        state.stamina = 100;
        state.deathsCount = Math.max(prevDeathsCount, Number(state.deathsCount) || 0);
        state.forensicShocksCount = Math.max(prevShocksCount, Number(state.forensicShocksCount) || 0);
        syncWorldFromState();
        var cp = activeSnap.player || { x: 0.0, z: 10.35, yaw: 0, pitch: -0.04, feetY: 0.0 };
        var cpFeetY = typeof cp.feetY === "number" && Number.isFinite(cp.feetY)
          ? cp.feetY
          : (state.floor === 1 ? world.B3_FLOOR_Y : 0.0);
        applyPlayerPosition(cp.x, cp.z, cp.yaw, cp.pitch, cpFeetY);
        if (activeSnap.rig) {
          rig.uvUnlocked = StorySpec.hasItem(state, "item_uv_lamp");
          rig.setHasSpareCapacitor(Boolean(activeSnap.rig.hasSpareCapacitor || state.hasUvCapacitorUpgrade));
          rig.setUvCharge(activeSnap.rig.uvCharge || 0);
          var cpRigMode = activeSnap.rig.mode === "OFF" ? "OFF" : "HALOGEN";
          suppressRigModeAudio = true;
          try {
            rig.setMode(cpRigMode);
          } finally {
            suppressRigModeAudio = false;
          }
        }
      } else {
        syncWorldFromState();
        applyPlayerPosition(0.0, 10.35, 0.0, -0.04, 0.0);
      }
      blueprintViewFloor = state.floor === 1 ? 1 : 0;
      syncBlueprintFloorTabs();
      state.endingId = null;
      state.flags.furnaceRevoltActive = false;
      state.flags.furnaceRevoltSuppressed = false;
      state.flags.furnaceDoorSlammed = false;
      pushingGurney = false;
      uvDockCharging = false;
      fear.recoverToCheckpoint({ graceSec: retryChase ? 12.0 : 22.0 });
      if (retryChase && activeSnap && activeSnap.chaseId) {
        resetTransientHorrorState();
        if (typeof rig.resetTransientEffects === "function") rig.resetTransientEffects();
        if (typeof rig.setParryUrgency === "function") rig.setParryUrgency(false, 0);
        fear.startChase(activeSnap.chaseId, Object.assign({}, activeSnap.chaseOpts || {}, { initialDelay: 1.8 }));
        Modals.showSubtitle("已重置追逐战起点！精力回满，深呼吸准备沿暗红箭头全速突围！", 4200, "danger");
      } else {
        resetTransientHorrorState();
        if (typeof rig.resetTransientEffects === "function") rig.resetTransientEffects();
        if (typeof rig.setParryUrgency === "function") rig.setParryUrgency(false, 0);
        saveGameToStorage();
        Modals.showSubtitle("已从第 " + state.act + " 幕检查点恢复值班，冷静观察声光前兆。", 3800);
      }
      updateHudNow(true);
      updateNavGuideFrame(0, true);
      renderer.shadowMap.needsUpdate = true;
    }

    function advanceToAct(nextAct) {
      if (nextAct <= state.act) return;
      state.act = clamp(nextAct, 1, 6);
      state.hour = Math.min(3, Math.max(0, state.act - 1));
      state.clockStr = StorySpec.formatActClock(state);

      if (state.act === 2) {
        state.breaker.aux_uv_furnace = false;
        state.flags.furnacePowerInterlock = false;
        world.setBreakerSwitches(state.breaker);
        world.setDoorState("D_SHUTTER_SE", { locked: true, open: false, halfOpen: true });
        world.triggerVoltageDip(0.38);
        rig.triggerBrownout(0.38);
        Audio.playBallastDip();
        Audio.playDoorSound("shutter", { x: 3.88, y: 1.8, z: 6.40 });
        Audio.playUiSound("clock_chime");
        fear.setAct(2);
        fear.unlockStage2();
        if (typeof fear.grantGraceSilence === "function") {
          fear.grantGraceSilence(26.0, "act2_autopsy_entry");
        }
        fear.setDoorFlags({ washSouth: true });
        Modals.showSubtitle("01:00 第二幕·尸变与旧档！在洗消间取紫光灯开密码药柜，随后持旧档钥赴东翼【旧档证物室】查清 1996 封井密案！", 6200, "danger");
      } else if (state.act === 3) {
        state.doors.D_SHUTTER_NE.locked = false;
        state.doors.D_SHUTTER_NE.open = true;
        world.setDoorState("D_SHUTTER_NE", { locked: false, open: true });
        world.setCorridorMutation(1);
        Audio.playDoorSound("shutter", { x: 3.88, y: 1.8, z: -6.40 });
        Audio.playUiSound("clock_chime");
        fear.setAct(3);
        Modals.showSubtitle("01:45 第三幕·深井排涝！沿折返混凝土步梯下探 B3 深层，寻找困在泵房水密隔栅后的老周并恢复重型运尸货梯电力！", 6000, "danger");
      } else if (state.act === 4) {
        state.doors.D_SHUTTER_NE.locked = false;
        state.doors.D_SHUTTER_NE.open = true;
        world.setDoorState("D_SHUTTER_NE", { locked: false, open: true });
        world.setIntercomRinging(true);
        world.setCorridorMutation(2);
        Audio.playDoorSound("shutter", { x: 3.88, y: 1.8, z: -6.40 });
        Audio.playIntercomRing({ x: -6.96, y: 1.42, z: 0.20 });
        Audio.playUiSound("clock_chime");
        fear.setAct(4);
        fear.setDoorFlags({ farewellSouth: true });
        Modals.showSubtitle("02:15 第四幕·借窍旧冷库！旧告别厅内线电话凄厉振铃——点燃黄铜火盆取得【B3 旧冷库钥】下探 1996 第七格！", 5800, "danger");
      } else if (state.act === 5) {
        var act5Limit = state.act4DeadlineSec || StorySpec.getModeSpec(state.mode).act4DeadlineSec || StorySpec.META.act4DeadlineSec;
        state.act4DeadlineSec = act5Limit;
        state.act4RemainingSec = act5Limit;
        state.doors.D_SHUTTER_SE.locked = false;
        state.doors.D_SHUTTER_SE.open = true;
        state.doors.D_SHUTTER_NE.locked = false;
        state.doors.D_SHUTTER_NE.open = true;
        world.setDoorState("D_SHUTTER_SE", { locked: false, open: true, halfOpen: false });
        world.setDoorState("D_SHUTTER_NE", { locked: false, open: true, halfOpen: false });
        world.setPowerState({ emergencyRed: true });
        world.setCorridorMutation(3);
        Audio.playBallastDip();
        Audio.playUiSound("clock_chime");
        fear.setAct(5);
        fear.setDoorFlags({ furnaceMain: true });
        var minsLeft = Math.max(1, Math.round(act5Limit / 60));
        Modals.showSubtitle("03:00 第五幕·丙炉封煞！全馆红光警戒，距离 04:00 仅剩 " + minsLeft + " 分钟！立即将【" + (state.boundSealDrawerId || state.hostDrawerId) + "】装车推入丙号炉！", 6000, "danger");
        if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
          Modals.showRadioCallout("老周对讲机 · CH-02", "丙号炉防爆门已经打开！快把盖印绑定的主煞推上炉轨，稳压到 0.45 MPa 轰燃 820°C！", 5600);
        }
      } else if (state.act === 6) {
        world.setPowerState({ emergencyRed: true });
        world.setCorridorMutation(3);
        Audio.playUiSound("clock_chime");
        fear.setAct(6);
      }

      syncAtmosphereFog();
      objectiveDirty = true;
      addCameraShake(0.042, 0.45);
      captureCheckpoint();
      saveGameToStorage();
    }

    function ensureBoothBreakerPoweredForChase1() {
      state.breaker.overloaded = false;
      state.breaker.booth_lock_cctv = true;
      var maxAmps = StorySpec.BREAKER_BUDGET.maxAmps || 32;
      if (StorySpec.getBreakerAmps(state.breaker) > maxAmps) {
        state.breaker.corridor_lighting = false;
      }
      if (StorySpec.getBreakerAmps(state.breaker) > maxAmps) {
        state.breaker.cold_compressor = false;
      }
      world.setBreakerSwitches(state.breaker);
      world.setPowerState({
        emergencyRed: Boolean(state.act >= 5 || (state.flags && state.flags.zhouSaved)),
        blackout: false
      });
      CCTV.setPowered(true);
    }

    function launchArchiveChase1() {
      state.doors.D_SHUTTER_SE.locked = false;
      state.doors.D_SHUTTER_SE.open = true;
      world.setDoorState("D_SHUTTER_SE", { locked: false, open: true });
      state.doors.D_BOOTH.magLockCooldown = 0;
      ensureBoothBreakerPoweredForChase1();
      world.triggerVoltageDip(0.55);
      Audio.playBallastDip();
      fear.startChase("CHASE_1_ARCHIVE", {
        pursuer: "b2_stalker",
        spawn: { x: 5.40, y: 0, z: -2.20 },
        speed: 2.72,
        initialDelay: 1.5
      });
      Modals.showSubtitle("全馆电压骤降！东廊北侧传来狂奔湿赤足声——立刻按 [Shift] 狂奔冲回【值班监控室】按 [E] 拍下电磁门锁！", 5800, "danger");
    }

    function triggerBoothMagLock() {
      var inChase1 = Boolean(fear.activeChase && fear.activeChase.active && fear.activeChase.id === "CHASE_1_ARCHIVE");
      var insideOrDoorway = state.currentRoom === "guard_booth" || (player.z >= 7.65 && Math.abs(player.x) <= 2.2);
      if (inChase1 && insideOrDoorway) {
        ensureBoothBreakerPoweredForChase1();
        state.doors.D_BOOTH.magLockCooldown = 0;
        if (player.z < 8.20) {
          player.z = 8.20;
          applyCameraFromPlayer();
        }
      }
      var powered = Boolean(state.breaker && state.breaker.booth_lock_cctv && !state.breaker.overloaded);
      if (!powered) {
        Audio.playUiSound("keypad_err");
        Modals.showSubtitle("值班室电磁门锁断电失效！请先于 32A 四分路配电箱合上【BR-A 值班监控与电磁门锁】。", 3800, "danger");
        return false;
      }
      var d = state.doors.D_BOOTH;
      if (d.magLockRemaining > 0) {
        Modals.showSubtitle("防爆电磁门锁已处于吸合锁定状态（剩余 " + d.magLockRemaining.toFixed(1) + " 秒）。", 2600);
        return false;
      }
      if (d.magLockCooldown > 0) {
        Audio.playUiSound("keypad_err");
        Modals.showSubtitle("电磁锁线圈过热冷却中（还需 " + d.magLockCooldown.toFixed(1) + " 秒）！", 2800, "danger");
        return false;
      }
      d.open = false;
      d.magLockRemaining = StorySpec.META.magLockDurationSec;
      world.setDoorState("D_BOOTH", { open: false });
      ejectPlayerFromClosedDoor("D_BOOTH");
      world.setBoothMagLockVisual(true, false);
      fear.setDoorFlags({ boothMagLockActive: true });
      addCameraShake(0.036, 0.28);
      Audio.playMagLock("engage", { x: 0, y: 1.36, z: 7.80 });
      if (inChase1 && insideOrDoorway) {
        Audio.playDoorBash({ x: 0, y: 1.36, z: 7.50 });
        fear.stopChase(true, "booth_maglock_escape");
        Modals.showSubtitle("防爆电磁锁轰然吸合，门外重撞三声后陷入死寂！持【B3 检修步梯钥】赴北东廊开启【B2—B3 检修步梯门】下探地下三层！", 5600, "relief");
      } else {
        Modals.showSubtitle("重型钢门电磁插销吸合锁定 18.0 秒！", 3200);
      }
      return true;
    }

    function checkFurnacePressureBalanced() {
      var p = Number(state.flags.furnacePressureMPa) || 0;
      var inWin = p >= StorySpec.META.furnaceTargetMinMPa && p <= StorySpec.META.furnaceTargetMaxMPa;
      world.setFurnaceState({ pressureMPa: p, tempC: state.flags.furnaceTempC || 24 });
      if (inWin && state.gurneyInFurnace && !state.cremationCompleted && !fear.furnaceRevolt.active && !state.flags.furnaceDoorSlammed) {
        if (Modals.isOpen("forensic")) {
          Modals.closeModal("forensic");
        }
        if (state.hasUvCapacitorUpgrade && rig.uvUnlocked && rig.uvCharge < StorySpec.META.uvFlashCost) {
          rig.setUvCharge(StorySpec.META.uvFlashCost);
          state.uvCharge = rig.uvCharge;
        }
        state.flags.furnaceRevoltActive = true;
        objectiveDirty = true;
        Audio.playFurnace("chain_snap", { x: -5.2, y: 1.0, z: -10.2 });
        fear.notifyFurnaceValvesBalanced();
        return true;
      }
      return false;
    }

    function adjustFurnaceValve(which) {
      if (!state.gurneyInFurnace) {
        Audio.playUiSound("keypad_err");
        Modals.showSubtitle("请先将装有贴符遗体的接尸推车推入丙号焚化炉滑轨，再调平燃气与风门双阀。", 3600);
        return;
      }
      var delta = which === "A" ? StorySpec.META.furnaceValveAStep : StorySpec.META.furnaceValveBStep;
      if (which === "A") {
        state.flags.valveASteps += 1;
      } else {
        state.flags.valveBSteps += 1;
      }
      state.flags.furnacePressureMPa = Number(clamp((state.flags.furnacePressureMPa || 0) + delta, 0, 0.80).toFixed(2));
      var pos = which === "A" ? { x: -9.25, y: 1.32, z: -10.40 } : { x: 0.45, y: 1.32, z: -10.40 };
      world.setFurnaceState({
        spinValveA: which === "A",
        spinValveB: which === "B",
        pressureMPa: state.flags.furnacePressureMPa
      });
      Audio.playFurnace(which === "A" ? "valve_turn" : "gas_hiss", pos);
      var pStr = state.flags.furnacePressureMPa.toFixed(2) + " MPa";
      if (!checkFurnacePressureBalanced()) {
        Modals.showSubtitle("丙号炉气压调整至 " + pStr + "（绿窗目标 0.40 – 0.48 MPa）。", 2800);
      }
    }

    function dockGurneyIntoFurnace() {
      pushingGurney = false;
      state.gurneyInFurnace = true;
      world.setGurneyPosition(-5.20, -10.20, 0);
      if (world.colliderMap.col_cold_gurney) {
        world.colliderMap.col_cold_gurney.blocksMove = false;
      }
      if (typeof world.setInteractableEnabled === "function") {
        world.setInteractableEnabled("cold_gurney", false);
      }
      world.setFurnaceState({
        doorOpen: true,
        pressureMPa: state.flags.furnacePressureMPa || 0,
        readyToIgnite: false
      });
      Audio.playDoorSound("close", { x: -5.2, y: 0.6, z: -10.2 });
      Modals.showSubtitle("接尸推车已锁入丙号炉铸铁滑轨！请往返调节西燃气阀 A (+0.18) 与东排烟阀 B (-0.07) 至 0.40–0.48 MPa！", 4600);
      objectiveDirty = true;
      saveDirty = true;
      saveGameToStorage();
    }

    function notifyDoorChaseSlam(doorId, isClosed) {
      if (isClosed && fear.activeChase && fear.activeChase.active) {
        fear.notifyChaseDoorSlammed(doorId, doorId === "D_B3_SHUTTER" ? 4.0 : 2.8);
        objectiveDirty = true;
        updateNavGuideFrame(0, true);
      }
    }

    function handleDoorInteract(doorId) {
      var dState = state.doors[doorId];
      var wDoor = world.doors[doorId];
      if (!dState || !wDoor) return;
      var doorPos = { x: wDoor.spec.x, y: (wDoor.spec.yBase || 0) + 1.2, z: wDoor.spec.z };

      if (doorId === "D_BOOTH") {
        if (dState.magLockRemaining > 0) {
          Audio.playDoorSound("locked", doorPos);
          Modals.showSubtitle("值班室电磁门锁正在吸合锁定中（剩余 " + dState.magLockRemaining.toFixed(1) + " 秒）。", 2600);
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_BOOTH", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_BOOTH");
          notifyDoorChaseSlam("D_BOOTH", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        fear.notifyNoise(0.32, doorPos, 0);
        return;
      }

      if (doorId === "D_COLD_MAIN") {
        if (dState.locked) {
          if (StorySpec.hasItem(state, "item_cold_key")) {
            dState.locked = false;
            dState.open = true;
            world.setDoorState("D_COLD_MAIN", { locked: false, open: true });
            Audio.playDoorSound("unlock", doorPos);
            Modals.showSubtitle("铜钥拧开一号冷藏库双开保温门，冷雾倾泻而出。先拧紧北墙氟利昂阀恢复制冷！", 4200);
            saveGameToStorage();
          } else {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("一号冷库双开保温门机械反锁。请先在值班室查阅台账并巡查 CRT 后取钥匙盒内的冷库铜钥。", 3800);
          }
          return;
        }
        if (dState.insideBolted) {
          Audio.playDoorSound("locked", doorPos);
          Modals.showSubtitle("冷库防寒内插销已落栓，请先拔开内插销再开门。", 3000);
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_COLD_MAIN", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_COLD_MAIN");
          notifyDoorChaseSlam("D_COLD_MAIN", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_WASH_SOUTH") {
        if (dState.locked) {
          if (!StorySpec.hasItem(state, "item_wash_key")) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("解剖洗消间南门反锁。需先在一号冷库复位氟利昂阀并拾取 #04 滑轨旁老周遗落的洗消间钥匙。", 3800);
            return;
          }
          dState.locked = false;
          dState.open = true;
          state.flags.washDoorUnlocked = true;
          world.setDoorState("D_WASH_SOUTH", { locked: false, open: true });
          Audio.playDoorSound("unlock", doorPos);
          if (state.act < 2) {
            advanceToAct(2);
          } else {
            saveGameToStorage();
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_WASH_SOUTH", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_WASH_SOUTH");
          notifyDoorChaseSlam("D_WASH_SOUTH", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_COLD_WASH") {
        if (dState.locked) {
          if (state.currentRoom === "autopsy_wash") {
            dState.locked = false;
            dState.open = true;
            state.flags.coldWashUnlatched = true;
            world.setDoorState("D_COLD_WASH", { locked: false, bolted: false, open: true });
            fear.setDoorFlags({ coldWash: true });
            Audio.playDoorSound("unlock", doorPos);
            Modals.showSubtitle("已从洗消间南侧拨开不锈钢暗闩！冷库 ↔ 洗消间内环捷径永久打通。", 3800);
            saveGameToStorage();
          } else {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("此门由解剖洗消间南侧单向暗闩锁死，须绕行进入洗消间后从内侧拨开。", 3400);
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_COLD_WASH", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_COLD_WASH");
          notifyDoorChaseSlam("D_COLD_WASH", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_WASH_EAST") {
        if (dState.locked) {
          if (state.currentRoom === "autopsy_wash") {
            dState.locked = false;
            dState.open = true;
            state.flags.washEastUnlatched = true;
            world.setDoorState("D_WASH_EAST", { locked: false, bolted: false, open: true });
            Audio.playDoorSound("unlock", doorPos);
            Modals.showSubtitle("已拉起生锈铁插销！洗消间通往东段涉水排污廊与旧档证物室的侧门已打通。", 3600);
            saveGameToStorage();
          } else {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("东侧排污门从洗消间内侧插死了铁插销。", 3000);
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_WASH_EAST", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_WASH_EAST");
          notifyDoorChaseSlam("D_WASH_EAST", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_SHUTTER_SE") {
        if (dState.locked) {
          if (state.act >= 2 && state.flags.drainCleared) {
            dState.locked = false;
            dState.open = true;
            world.setDoorState("D_SHUTTER_SE", { locked: false, open: true, halfOpen: false });
            Audio.playDoorSound("shutter", doorPos);
          } else {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("东南防火防烟卷帘处于电磁闭合状态（须推进至 01:00 并清理洗消间排污地漏后升起）。", 3400);
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_SHUTTER_SE", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_SHUTTER_SE");
          notifyDoorChaseSlam("D_SHUTTER_SE", true);
        }
        Audio.playDoorSound("shutter", doorPos);
        return;
      }

      if (doorId === "D_SHUTTER_NE") {
        if (dState.locked) {
          if (state.act >= 3 || state.flags.chase1Done) {
            dState.locked = false;
            dState.open = true;
            world.setDoorState("D_SHUTTER_NE", { locked: false, open: true });
            Audio.playDoorSound("shutter", doorPos);
          } else {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("东北防火防烟卷帘处于电磁闭锁状态，完成旧档证物室调查后自动升起。", 3400);
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_SHUTTER_NE", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_SHUTTER_NE");
          notifyDoorChaseSlam("D_SHUTTER_NE", true);
        }
        Audio.playDoorSound("shutter", doorPos);
        return;
      }

      if (doorId === "D_ARCHIVE_DOOR") {
        if (dState.locked) {
          if (!StorySpec.hasItem(state, "item_archive_key") && !state.flags.cabinetOpened) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("东翼旧档证物室铁门反锁！请先在解剖洗消间解开四轮密码药柜取得【东翼旧档证物室铁钥】。", 4000);
            return;
          }
          dState.locked = false;
          dState.open = true;
          state.flags.archiveDoorUnlocked = true;
          world.setDoorState("D_ARCHIVE_DOOR", { locked: false, open: true });
          Audio.playDoorSound("unlock", doorPos);
          Modals.showSubtitle("铁钥拧开旧档证物室！先播放桌上的 1996 录音磁带，再拆封东桌原始密封血卷。", 4400);
          saveGameToStorage();
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_ARCHIVE_DOOR", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_ARCHIVE_DOOR");
          notifyDoorChaseSlam("D_ARCHIVE_DOOR", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_B2_STAIR") {
        if (dState.locked) {
          if (!StorySpec.hasItem(state, "item_b3_stair_key") && !state.flags.dossier1996Taken) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("通往 B3 地下三层的折返步梯防汛铁门已锁死！须先在东翼旧档证物室取得【B3 检修步梯铁钥】。", 4200);
            return;
          }
          if (!state.flags.chase1Done) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle(
              fear.activeChase && fear.activeChase.active
                ? "主煞正紧追不舍！步梯门防汛联锁未解除——立刻全速冲回南侧【值班监控室】拍下电磁门锁甩脱追兵！"
                : "步梯门防汛联锁未解除！请先回【值班监控室】拍下电磁锁甩脱追兵。",
              4200,
              "danger"
            );
            return;
          }
          dState.locked = false;
          dState.open = true;
          state.flags.b3StairUnlocked = true;
          world.setDoorState("D_B2_STAIR", { locked: false, open: true });
          Audio.playDoorSound("unlock", doorPos);
          if (state.act < 3) {
            advanceToAct(3);
          } else {
            saveGameToStorage();
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_B2_STAIR", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_B2_STAIR");
          notifyDoorChaseSlam("D_B2_STAIR", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_B2_ELEVATOR" || doorId === "D_B3_ELEVATOR") {
        var gateFloor = doorId === "D_B3_ELEVATOR" ? 1 : 0;
        if (!state.flags.elevatorPowered) {
          Audio.playDoorSound("locked", doorPos);
          Modals.showSubtitle("重型运尸货梯无电锁闭！请下探 B3 深井排涝泵房启动备用柴油机并合上货梯主供电闸。", 4200);
          return;
        }
        var elevSt = typeof world.getElevatorState === "function" ? world.getElevatorState() : { currentFloor: gateFloor, moving: false };
        if (elevSt.moving) {
          Modals.showSubtitle("重型运尸货梯正在井道运行中，请稍候栅门开启……", 2600);
          return;
        }
        if (elevSt.currentFloor !== gateFloor) {
          world.setElevatorFloor(gateFloor, false);
          Audio.playElevatorRide(doorPos);
          Modals.showSubtitle("已呼叫重型运尸货梯驶向本层（约 3 秒到达）……", 3000);
          return;
        }
        dState.locked = false;
        dState.open = !dState.open;
        world.setDoorState(doorId, { locked: false, open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor(doorId);
          notifyDoorChaseSlam(doorId, true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_B3_PUMP" || doorId === "D_B3_ASH_VAULT" || doorId === "D_B3_TUNNEL_EXIT") {
        dState.locked = false;
        dState.open = !dState.open;
        world.setDoorState(doorId, { locked: false, open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor(doorId);
          notifyDoorChaseSlam(doorId, true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_B3_SHUTTER") {
        dState.locked = false;
        dState.open = !dState.open;
        world.setDoorState("D_B3_SHUTTER", { locked: false, open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_B3_SHUTTER");
          notifyDoorChaseSlam("D_B3_SHUTTER", true);
        }
        Audio.playDoorSound("shutter", doorPos);
        return;
      }

      if (doorId === "D_B3_OLD_MORGUE") {
        if (dState.locked) {
          if (!StorySpec.hasItem(state, "item_old_morgue_key") && !state.flags.brazierLit) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("1996 封存旧冷库焊门反锁！请先回 B2 旧告别厅点燃黄铜镇魂火盆融蜡取出【B3 旧冷库铜钥】。", 4200);
            return;
          }
          dState.locked = false;
          dState.open = true;
          state.flags.oldMorgueUnlocked = true;
          world.setDoorState("D_B3_OLD_MORGUE", { locked: false, open: true });
          Audio.playDoorSound("unlock", doorPos);
          Modals.showSubtitle("铜钥拧开 1996 封存旧冷库——空气中弥漫着煤灰与腐泥恶臭。去撬开最里侧的【第七格冷柜 #07】！", 4600, "dread");
          saveGameToStorage();
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_B3_OLD_MORGUE", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_B3_OLD_MORGUE");
          notifyDoorChaseSlam("D_B3_OLD_MORGUE", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_FAREWELL_SOUTH") {
        if (dState.locked) {
          if (!StorySpec.hasItem(state, "item_farewell_key")) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("旧告别厅南正门被黄铜挂锁锁死——去解剖洗消间东南角清理堵塞的排污地漏找钥匙。", 3800);
            return;
          }
          if (!state.flags.cabinetOpened) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("进入旧告别厅前，请先在解剖洗消间给 365nm 紫外灯充电并解开西墙四轮密码药柜取得空白封炉符、火柴与东翼旧档钥。", 4200);
            return;
          }
          if (!state.flags.chase1Done) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("先持【东翼旧档证物室铁钥】前往东廊调查 1996 封井密案并安全撤回值班室！", 4200);
            return;
          }
          if (!state.flags.chase2Done) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("老周仍困在地下三层！先沿北东廊【B2—B3 检修步梯门】下探 B3 排涝泵房恢复货梯供电并返回 B2！", 4400);
            return;
          }
          var inspectedCnt = StorySpec.countInspectedDrawers(state);
          if (inspectedCnt < 3) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("进入旧告别厅前，请先回冷库完成至少 3 格遗体的法医取证（当前 " + inspectedCnt + " / 3）。", 4000);
            return;
          }
          dState.locked = false;
          dState.open = true;
          state.flags.farewellDoorUnlocked = true;
          world.setDoorState("D_FAREWELL_SOUTH", { locked: false, open: true });
          Audio.playDoorSound("unlock", doorPos);
          if (state.act < 4) {
            advanceToAct(4);
          } else {
            saveGameToStorage();
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_FAREWELL_SOUTH", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_FAREWELL_SOUTH");
          notifyDoorChaseSlam("D_FAREWELL_SOUTH", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_FAREWELL_NORTH") {
        if (dState.locked) {
          if (state.currentRoom === "farewell_hall") {
            dState.locked = false;
            dState.open = true;
            state.flags.farewellNorthUnlatched = true;
            world.setDoorState("D_FAREWELL_NORTH", { locked: false, bolted: false, open: true });
            world.setWreathsBlocked(false);
            Audio.playDoorSound("unlock", doorPos);
            Modals.showSubtitle("已拔开木闩打通旧告别厅北花圈暗门！西翼双门迂回逃生环已贯通。", 3800);
            saveGameToStorage();
          } else {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("北侧暗门在旧告别厅内侧上了木闩，须从告别厅内部拔开。", 3200);
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_FAREWELL_NORTH", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_FAREWELL_NORTH");
          notifyDoorChaseSlam("D_FAREWELL_NORTH", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_FURNACE_MAIN") {
        if (dState.locked) {
          if (!StorySpec.hasItem(state, "item_furnace_key")) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("丙号焚化炉防爆双开门机械重锁！请先在旧告别厅点燃黄铜火盆融化封蜡取出【丙号炉重型铁钥】。", 4200);
            return;
          }
          if (!state.flags.drawer07Opened || !state.flags.chase3Done) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("丙炉封煞前须先持【1996 旧冷库焊封铜钥】下探 B3 北侧旧冷库撬开第七格 #07 查清替命真相并突围回 B2！", 4600, "danger");
            return;
          }
          if (!state.boundSealDrawerId || !StorySpec.hasItem(state, "item_bound_seal")) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("稳压罐余气今晚仅够烧一次！请先在旧告别厅黄铜火盆盖印绑定唯一主煞柜号再开炉门。", 4200);
            return;
          }
          if (!StorySpec.hasItem(state, "item_uv_lamp") || !state.flags.uvFirstCharged) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("进入终局焚化前必须先在解剖洗消间取得并充满【365nm 法医紫外勘验灯】以备压制炉口暴起！", 4400, "uv");
            return;
          }
          if (!state.breaker.aux_uv_furnace || state.breaker.overloaded) {
            Audio.playDoorSound("locked", doorPos);
            Modals.showSubtitle("丙号炉排风电联锁未通电！请返回值班室 32A 四分路配电箱合上【BR-C 紫光快充 / 丙炉排风联锁 (12A)】。", 4400);
            return;
          }
          dState.locked = false;
          dState.open = true;
          state.flags.furnaceDoorUnlocked = true;
          world.setDoorState("D_FURNACE_MAIN", { locked: false, open: true });
          Audio.playDoorSound("unlock", doorPos);
          if (state.act < 5) {
            advanceToAct(5);
          } else {
            saveGameToStorage();
          }
          return;
        }
        dState.open = !dState.open;
        world.setDoorState("D_FURNACE_MAIN", { open: dState.open });
        if (!dState.open) {
          ejectPlayerFromClosedDoor("D_FURNACE_MAIN");
          notifyDoorChaseSlam("D_FURNACE_MAIN", true);
        }
        Audio.playDoorSound(dState.open ? "open" : "close", doorPos);
        return;
      }

      if (doorId === "D_STAIR_HATCH") {
        if (!state.cremationCompleted) {
          Audio.playDoorSound("locked", doorPos);
          Modals.showSubtitle("负压排烟联锁死锁中！必须将贴封签遗体推入丙号炉并完成 820°C 点火焚化方能泄压开启。", 4200);
          return;
        }
        if (state.choices && state.choices.finalPurge === "purge_b3_urn" && !state.flags.originUrnPurged) {
          Audio.playDoorSound("locked", doorPos);
          Modals.showSubtitle("你已抉择彻底断根！先携丙炉阳火余烬下探 B3 骨灰窖粉碎【1996 源头怨匣】，逃生门才会为你大开！", 4400, "danger");
          return;
        }
        triggerStairwellEscape();
      }
    }

    function openFinalPurgeChoice() {
      if (typeof Modals.openChoiceModal !== "function") return false;
      return Modals.openChoiceModal("CHOICE_FINAL_PURGE", function (optId) {
        state.choices.finalPurge = optId;
        if (optId === "purge_b3_urn") {
          if (!StorySpec.hasItem(state, "item_purge_ember")) {
            state.inventory.push("item_purge_ember");
          }
          state.flags.stairHatchUnlocked = false;
          state.doors.D_STAIR_HATCH.locked = true;
          state.doors.D_STAIR_HATCH.open = false;
          world.setDoorState("D_STAIR_HATCH", { locked: true, open: false });
          state.doors.D_B2_STAIR.locked = false;
          state.doors.D_B2_STAIR.open = true;
          world.setDoorState("D_B2_STAIR", { locked: false, open: true });
          state.act4RemainingSec = Math.max((Number(state.act4RemainingSec) || 0) + 180, 220);
          state.act4DeadlineSec = state.act4RemainingSec;
          advanceToAct(6);
          if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
            Modals.showRadioCallout("老周对讲机 · CH-02", "小陈你真要再下 B3 斩断怨源？！我死守在 B2 配电闸边——只要你砸碎骨灰窖黑釉怨匣，我立刻远程替你拉满丙炉破晓逃生门！", 6500);
          } else {
            Modals.showSubtitle("已蘸取丙炉 820°C 阳火余烬！冲下 B3 骨灰窖彻底销毁【1996 源头替命怨匣】！", 5400, "danger");
          }
        } else {
          state.flags.stairHatchUnlocked = true;
          state.doors.D_STAIR_HATCH.locked = false;
          state.doors.D_STAIR_HATCH.open = true;
          world.setDoorState("D_STAIR_HATCH", { locked: false, open: true });
          state.act4RemainingSec = Math.max(Number(state.act4RemainingSec) || 0, 90);
          state.act4DeadlineSec = state.act4RemainingSec;
          advanceToAct(6);
          fear.startChase("CHASE_4_FINAL_ESCAPE", {
            pursuer: "b2_stalker",
            spawn: { x: -5.20, y: 0, z: -6.40 },
            speed: state.flags.dossier1996Burned ? 2.74 : 2.94,
            initialDelay: 1.6
          });
          if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
            Modals.showRadioCallout("老周对讲机 · CH-02", "820°C 点燃成功！残余怨影正从北廊反扑——东北角逃生门绿灯已开，别回头全速冲出去！", 6000);
          } else {
            Modals.showSubtitle("丙号炉 820°C 轰燃！残余煞影从北廊反扑——立即冲向东北角绿灯【B2 应急排烟步梯门】迎向破晓！", 5600, "action");
          }
        }
        objectiveDirty = true;
        saveGameToStorage();
      });
    }

    function resolveFinalEndingId(crematedId) {
      if (crematedId !== state.hostDrawerId) {
        return "ENDING_BAD_WRONG_BODY";
      }
      if (state.flags && state.flags.originUrnPurged) {
        return state.choices && state.choices.dossier1996 === "keep_dossier"
          ? "ENDING_TRUE_PURGE"
          : "ENDING_TRUTH_SACRIFICE";
      }
      return "ENDING_TRUE";
    }

    function triggerStairwellEscape() {
      if (!state.cremationCompleted || fear.ended) return false;
      if (state.choices && state.choices.finalPurge === "purge_b3_urn" && !state.flags.originUrnPurged) {
        Modals.showSubtitle("先携丙炉余烬下 B3 骨灰窖摧毁 1996 源头怨匣！", 3600, "danger");
        return false;
      }
      var crematedId = state.crematedDrawerId || state.gurneyDrawerId || state.boundSealDrawerId || "";
      var endId = resolveFinalEndingId(crematedId);
      state.flags.stairHatchUnlocked = true;
      state.endingId = endId;
      clearMovementKeys();
      clearModalBreathHold();
      if (document.pointerLockElement && document.exitPointerLock) {
        try {
          document.exitPointerLock();
        } catch (err) {}
      }
      Audio.playDoorSound("open", { x: -0.15, y: 1.2, z: -13.40 });
      if (typeof fear.notifyStairHatchEscaped === "function") {
        fear.notifyStairHatchEscaped(crematedId, endId);
      } else {
        fear.ended = true;
        fear.endingId = endId;
        var debrief = StorySpec.computeDebriefSummary(state, {
          endingId: endId,
          hostDrawerId: state.hostDrawerId,
          crematedDrawerId: crematedId
        });
        Modals.showEnding(endId, debrief);
      }
      saveGameToStorage();
      return true;
    }

    function checkStairwellEscapeZone() {
      if (!state.cremationCompleted || fear.ended || Modals.isOpen("lethal") || Modals.isOpen("choice")) return false;
      if (state.floor !== 0) return false;
      if (state.choices && state.choices.finalPurge === "purge_b3_urn" && !state.flags.originUrnPurged) return false;
      var hatchUnlocked = Boolean(
        state.flags.stairHatchUnlocked ||
        (state.doors && state.doors.D_STAIR_HATCH && !state.doors.D_STAIR_HATCH.locked)
      );
      if (!hatchUnlocked) return false;
      if (player.x >= -1.15 && player.x <= 0.85 && player.z <= -13.45) {
        return triggerStairwellEscape();
      }
      return false;
    }

    function executeInteraction(meta) {
      if (!meta) return false;
      var id = meta.interactId;

      if (id === "stair_exit" || id === "stairwell_exit" || id === "dawn_exit") {
        if (!state.cremationCompleted) {
          Audio.playDoorSound("locked", { x: -0.15, y: 1.2, z: -13.40 });
          Modals.showSubtitle("负压排烟联锁死锁中！必须将贴封签遗体推入丙号炉并完成 820°C 点火焚化方能泄压开启。", 4200);
          return true;
        }
        triggerStairwellEscape();
        return true;
      }

      if (StorySpec.CRIMSON_CLUES && StorySpec.CRIMSON_CLUES[id]) {
        var clue = StorySpec.CRIMSON_CLUES[id];
        if (!state.flags.crimsonClues || typeof state.flags.crimsonClues !== "object") {
          state.flags.crimsonClues = {};
        }
        var firstFound = !state.flags.crimsonClues[id];
        state.flags.crimsonClues[id] = true;
        var cluePos = meta.worldPos || (meta.viewStandPos ? { x: meta.viewStandPos.x, y: 1.0, z: meta.viewStandPos.z } : camera.position);
        var sfxName = clue.sfx || "playBloodDrip";
        if (typeof Audio[sfxName] === "function") {
          Audio[sfxName](cluePos, firstFound ? 0.9 : 0.55);
        } else {
          Audio.playWaterDrip(cluePos);
        }
        var foundCount = StorySpec.countCrimsonClues(state);
        if (firstFound) {
          if (typeof fear.bumpCrimsonPulse === "function") {
            fear.bumpCrimsonPulse(clue.dreadBump || 0.16);
          }
          fear.dreadLevel = clamp((fear.dreadLevel || 0) + 0.08, 0, 1);
          fear.pulseBPM = clamp((fear.pulseBPM || 68) + 10, 62, 165);
          addCameraShake(0.032, 0.28);
          if (typeof rig.triggerFlinch === "function") {
            rig.triggerFlinch(0.55);
          }
          Modals.showSubtitle("【" + clue.clueTag + " " + foundCount + "/4】" + clue.subtitle, 4800, "danger");
          objectiveDirty = true;
          saveDirty = true;
          saveGameToStorage();
        } else {
          Modals.showSubtitle("【" + clue.clueTag + " 已入台账】" + clue.lore, 4200, "dread");
        }
        updateHudNow(false);
        return true;
      }

      if (meta.doorId && world.doors[meta.doorId]) {
        handleDoorInteract(meta.doorId);
        return true;
      }

      if (id === "booth_peepslot") {
        Audio.playDoorSound("peepslot", { x: 0, y: 1.52, z: 7.80 });
        var peepRes = fear.notifyPeepSlotOpened();
        if (!peepRes || !peepRes.eyeSlam) {
          world.setPeepSlotOpen(true, false);
          Modals.openPeepSlotModal({ threatAtDoor: false });
        } else {
          world.setPeepSlotOpen(true, true);
        }
        return true;
      }

      if (id === "booth_crt") {
        openCctvWithRigSync();
        return true;
      }

      if (id === "booth_logbook") {
        state.flags.logbookRead = true;
        if (!StorySpec.hasItem(state, "item_clipboard")) {
          state.inventory.push("item_clipboard");
        }
        Audio.playUiSound("paper");
        Modals.openNoteModal("note_handover");
        saveGameToStorage();
        return true;
      }

      if (id === "booth_keybox") {
        if (StorySpec.hasItem(state, "item_cold_key")) {
          Modals.showSubtitle("钥匙暗柜已空，【一号冷藏库值班铜钥】已在身上。", 2800);
          return true;
        }
        if (!state.flags.logbookRead || state.flags.crtCheckedCams.length === 0) {
          Audio.playDoorSound("locked", { x: -2.86, y: 1.48, z: 8.06 });
          Modals.showSubtitle("钥匙暗柜电磁扣锁死——请先查阅桌面《交接台账》并打开四路 CRT 监控核验冷库报警。", 4000);
          return true;
        }
        state.inventory.push("item_cold_key");
        state.flags.coldKeyTaken = true;
        world.setPickupVisible("item_cold_key", false);
        if (typeof world.setInteractableEnabled === "function") {
          world.setInteractableEnabled("booth_keybox", false);
        }
        Audio.playUiSound("key_pickup");
        Modals.showSubtitle("电磁扣弹开！取得【一号冷藏库值班铜钥】与【法医勘验夹板 [Tab]】，请前往北廊开启一号冷库。", 4600);
        saveGameToStorage();
        return true;
      }

      if (id === "booth_breaker") {
        Modals.openBreakerPanel();
        return true;
      }

      if (id === "booth_mag_lock") {
        triggerBoothMagLock();
        return true;
      }

      if (meta.drawerId) {
        var normId = StorySpec.normalizeDrawerId(meta.drawerId);
        var dSt = state.drawers[normId];
        var wDr = world.getDrawer(normId);
        if (!dSt || !wDr) return false;
        if (!dSt.pulled) {
          dSt.pulled = true;
          dSt.pullProgress = 1.38;
          world.setDrawerPull(normId, 1.38, false);
          Audio.playDrawerSlide("open", wDr.worldDoorPos);
          fear.notifyDrawerOpened(normId);
          var shouldBang = drawerBangFeedbackCooldown <= 0 &&
            (state.mode === "nightmare" || fear.dreadLevel >= 0.42 || state.act >= 2) &&
            Math.random() < (state.mode === "nightmare" ? 0.55 : 0.35);
          if (shouldBang) {
            var bangId = null;
            if (state.isCanonical && normId !== state.hostDrawerId && state.drawers[state.hostDrawerId] && !state.drawers[state.hostDrawerId].pulled) {
              bangId = state.hostDrawerId;
            } else {
              var closedCands = [];
              for (var bi = 0; bi < StorySpec.DRAWERS.length; bi++) {
                var candId = StorySpec.DRAWERS[bi].id;
                if (candId !== normId && state.drawers[candId] && !state.drawers[candId].pulled) {
                  closedCands.push(candId);
                }
              }
              if (closedCands.length > 0) {
                bangId = closedCands[Math.floor(Math.random() * closedCands.length)];
              }
            }
            if (bangId) {
              drawerBangFeedbackCooldown = state.mode === "nightmare" ? 12.0 : 18.0;
              var adjDr = world.getDrawer(bangId);
              var adjPos = adjDr && adjDr.worldDoorPos ? adjDr.worldDoorPos : wDr.worldDoorPos;
              if (typeof Audio.playDrawerBang === "function") {
                Audio.playDrawerBang(adjPos, 0.85);
              } else {
                Audio.playDrawerInternalBang(bangId);
              }
              if (typeof world.animateDrawerBang === "function") {
                world.animateDrawerBang(bangId);
              }
              if (typeof fear.bumpCrimsonPulse === "function") {
                fear.bumpCrimsonPulse(0.18);
              }
              addCameraShake(0.036, 0.26);
              Modals.showSubtitle("拉出 " + normId + " 的瞬间，紧闭的邻柜 " + bangId + " 内部传来一声沉闷钢板重击！", 3800, "danger");
            } else {
              Modals.showSubtitle("不锈钢冷柜 " + normId + " 滑出导轨——再按 [E] 俯身进入近景尸检台（查完请记得推回锁紧）。", 3400);
            }
          } else {
            Modals.showSubtitle("不锈钢冷柜 " + normId + " 滑出导轨——再按 [E] 俯身进入近景尸检台（查完请记得推回锁紧）。", 3400);
          }
        } else {
          var lMode = rig.mode === "UV" ? "uv" : (rig.mode === "HALOGEN" ? "halogen" : "off");
          var wantA2 = state.act >= 2 && StorySpec.hasItem(state, "item_laryngeal_mirror") && fear.canPlayScare("A2");
          Modals.openDrawerAutopsy(normId, {
            lightMode: lMode,
            triggerA2MirrorScare: wantA2
          });
        }
        return true;
      }

      if (id === "cold_freon_valve") {
        world.spinFreonValve();
        Audio.playFurnace("valve_turn", { x: -0.60, y: 1.42, z: -4.82 });
        if (!state.flags.freonValveReset) {
          state.flags.freonValveReset = true;
          world.setColdTempDisplay(-4.0, false);
          CCTV.setColdTempAlarm(false);
          Modals.showSubtitle("拧紧氟利昂膨胀阀，一号冷藏库恢复 -4.0°C 制冷！请拾取推车上的测温探针并核查冷柜。", 4200);
          saveGameToStorage();
        } else {
          Modals.showSubtitle("氟利昂膨胀阀已紧固，库温稳定于 -4.0°C。", 2600);
        }
        return true;
      }

      if (id === "cold_probe_kit") {
        if (!StorySpec.hasItem(state, "item_thermometer_stetho")) {
          state.inventory.push("item_thermometer_stetho");
          world.setPickupVisible("item_thermometer_stetho", false);
          if (typeof world.setInteractableEnabled === "function") {
            world.setInteractableEnabled("cold_probe_kit", false);
          }
          Audio.playUiSound("key_pickup");
          Modals.showSubtitle("取得【刺入式测温探针与胸腔听诊器】！可在冷柜近景中检测核心逆温与 13 秒听诊。", 4200);
          saveGameToStorage();
        } else {
          Modals.showSubtitle("已携带测温探针与胸腔听诊器。", 2200);
        }
        return true;
      }

      if (id === "cold_wash_key") {
        if (StorySpec.hasItem(state, "item_wash_key")) {
          Modals.showSubtitle("已取得【解剖洗消间门禁钥匙】。", 2200);
          return true;
        }
        if (!state.flags.freonValveReset) {
          Modals.showSubtitle("冷库仍在高温报警——请先拧紧北墙氟利昂膨胀阀恢复制冷。", 3200);
          return true;
        }
        if (!state.flags.drawer4Banged) {
          state.flags.drawer4Banged = true;
          fear.triggerScare("C3", { drawerId: state.isCanonical ? state.hostDrawerId : "#04", force: true });
        }
        state.inventory.push("item_wash_key");
        state.flags.washKeyTaken = true;
        world.setPickupVisible("item_wash_key", false);
        if (typeof world.setInteractableEnabled === "function") {
          world.setInteractableEnabled("cold_wash_key", false);
        }
        Audio.playUiSound("key_pickup");
        Modals.showSubtitle("取得老周遗落的【解剖洗消间门禁钥匙】！请返回南廊打开解剖洗消间南门。", 4400);
        saveGameToStorage();
        return true;
      }

      if (id === "cold_inner_bolt") {
        var coldDoor = state.doors.D_COLD_MAIN;
        coldDoor.insideBolted = !coldDoor.insideBolted;
        if (coldDoor.insideBolted) {
          coldDoor.open = false;
          world.setDoorState("D_COLD_MAIN", { open: false, bolted: true });
          ejectPlayerFromClosedDoor("D_COLD_MAIN");
          fear.setDoorFlags({ coldInnerBoltLocked: true });
          Audio.playDoorSound("close", { x: 2.3, y: 1.2, z: -5.0 });
          Modals.showSubtitle("冷库防寒内插销已落栓！可阻挡门外走廊巡猎，但若主煞就在库内切勿自锁。", 3800);
        } else {
          world.setDoorState("D_COLD_MAIN", { bolted: false });
          fear.setDoorFlags({ coldInnerBoltLocked: false });
          Audio.playDoorSound("unlock", { x: 2.3, y: 1.2, z: -5.0 });
          Modals.showSubtitle("已拔开冷库防寒内插销。", 2600);
        }
        return true;
      }

      if (id === "cold_gurney") {
        if (state.act < 5 && !state.flags.furnaceDoorUnlocked) {
          Modals.showSubtitle("液压升降接尸推车。须先于旧告别厅火盆盖印封签并开启丙号焚化炉门后再装车运尸。", 3800);
          return true;
        }
        if (state.gurneyInFurnace) {
          Modals.showSubtitle("接尸推车已锁入丙号炉滑轨，请调平东西双阀至 0.40–0.48 MPa！", 3200);
          return true;
        }
        if (!state.gurneyDrawerId) {
          if (state.boundSealDrawerId && state.drawers[state.boundSealDrawerId] && state.drawers[state.boundSealDrawerId].pulled) {
            loadCorpseOntoGurney(state.boundSealDrawerId);
            return true;
          }
          Modals.showSubtitle("请先拉开已盖印绑定的冷柜【" + (state.boundSealDrawerId || "#04") + "】，在近景验尸台点击【移上接尸推车并贴镇煞封签】。", 4200);
          return true;
        }
        if (pushingGurney) {
          stopPushingGurney(false);
        } else {
          pushingGurney = true;
          gurneyColliderPendingEnable = false;
          if (world.colliderMap.col_cold_gurney) {
            world.colliderMap.col_cold_gurney.blocksMove = false;
          }
          Audio.playGurneyRoll(0.8, camera.position);
          fear.notifyNoise(0.78, camera.position, 10);
          Modals.showSubtitle("开始推动装尸推车（车轮高噪！）——沿北廊推进丙号焚化炉室，遇袭可按 [E] 松车或右键/[U] 紫光爆闪！", 4400);
        }
        return true;
      }

      if (id === "wash_drain_grate") {
        if (state.flags.drainCleared) {
          Modals.showSubtitle("排污地漏已疏通完毕。", 2400);
          return true;
        }
        state.flags.drainCleared = true;
        state.flags.farewellKeyTaken = true;
        if (!StorySpec.hasItem(state, "item_farewell_key")) {
          state.inventory.push("item_farewell_key");
        }
        world.setDrainCleared(true);
        world.setPickupVisible("item_farewell_key", false);
        if (typeof world.setInteractableEnabled === "function") {
          world.setInteractableEnabled("wash_drain_grate", false);
        }
        state.doors.D_SHUTTER_SE.locked = false;
        state.doors.D_SHUTTER_SE.open = true;
        world.setDoorState("D_SHUTTER_SE", { locked: false, open: true, halfOpen: false });
        Audio.playUiSound("key_pickup");
        Audio.playDoorSound("shutter", { x: 3.88, y: 1.8, z: 6.40 });
        Modals.showSubtitle("拽出缠满黑发的淤泥解除浮球短路！摸出【旧告别厅黄铜挂锁钥】，东南卷帘已升起！快回值班室配电箱合闸。", 5000);
        saveGameToStorage();
        return true;
      }

      if (id === "wash_mirror_tray") {
        if (!StorySpec.hasItem(state, "item_laryngeal_mirror")) {
          state.inventory.push("item_laryngeal_mirror");
          state.flags.mirrorTaken = true;
          world.setPickupVisible("item_laryngeal_mirror", false);
          if (typeof world.setInteractableEnabled === "function") {
            world.setInteractableEnabled("wash_mirror_tray", false);
          }
          Audio.playUiSound("key_pickup");
          Modals.showSubtitle("取得【不锈钢口咽反光小圆镜】！验尸时按住 [Space] 屏息 2.5s 查验咽喉五指黑霜。", 4200);
          if (typeof fear.notifyWashTableInteract === "function") {
            fear.notifyWashTableInteract("wash_mirror_tray");
          }
          saveGameToStorage();
        } else {
          Modals.showSubtitle("已携带不锈钢口咽反光小圆镜。", 2200);
        }
        return true;
      }

      if (id === "wash_uv_dock") {
        var dockPowered = Boolean(state.breaker.aux_uv_furnace && !state.breaker.overloaded);
        if (!dockPowered) {
          Audio.playUiSound("keypad_err");
          Modals.showSubtitle("365nm 紫外勘验灯电池耗尽且快充座无电！请先清地漏，再回值班室 32A 四分路配电箱合上【BR-C 紫光快充 (12A)】（须调配负荷防 44A 过载）。", 4800, "danger");
          if (typeof fear.notifyWashTableInteract === "function") {
            fear.notifyWashTableInteract("wash_uv_dock");
          }
          return true;
        }
        if (!StorySpec.hasItem(state, "item_uv_lamp")) {
          state.inventory.push("item_uv_lamp");
          state.flags.uvLampTaken = true;
          world.setPickupVisible("item_uv_lamp", false);
          rig.unlockUV(Math.max(1, state.uvCharge || 0));
          Audio.playUiSound("key_pickup");
          saveGameToStorage();
        } else if (!rig.uvUnlocked) {
          rig.unlockUV(Math.max(1, state.uvCharge || 0));
        }
        if (rig.uvCharge >= 99.5) {
          state.flags.uvFirstCharged = true;
          Modals.showSubtitle("365nm 紫外勘验灯已满电 100%！用 [U] 爆闪照亮左侧水池墙砖，或到药柜查看显影记录。", 3800, "uv");
          if (typeof fear.notifyWashTableInteract === "function") {
            fear.notifyWashTableInteract("wash_uv_dock");
          }
          return true;
        }
        uvDockCharging = true;
        uvDockElapsed = (rig.uvCharge / 100) * StorySpec.META.uvChargeDurationSec;
        Audio.playUvCapacitor("whine");
        Modals.showSubtitle("正在快充 365nm 紫外灯（6 秒充满）——保持在充电座附近，当心前方 40cm 磨砂玻璃！", 4200, "uv");
        if (typeof fear.notifyWashTableInteract === "function") {
          fear.notifyWashTableInteract("wash_uv_dock");
        }
        return true;
      }

      if (id === "wash_med_cabinet") {
        if (state.flags.cabinetOpened) {
          Modals.showSubtitle("四轮密码药柜已解锁，空白封炉符、防潮火柴与备用电容均已取走。", 3000);
          return true;
        }
        Modals.openKeypadModal({ uvFormulaRevealed: Boolean(state.flags.uvFirstCharged) });
        return true;
      }

      if (id === "farewell_intercom") {
        world.setIntercomRinging(false);
        state.flags.intercomAnswered = true;
        if (typeof world.setInteractableEnabled === "function") {
          world.setInteractableEnabled("farewell_intercom", false);
        }
        if (!state.flags.farewellNorthUnlatched) {
          world.setWreathsBlocked(true);
        }
        fear.notifyIntercomAnswered("farewell_hall");
        Modals.openNoteModal("note_intercom_call");
        saveGameToStorage();
        return true;
      }

      if (id === "farewell_portrait") {
        world.setPortraitMutation({ level: 2 });
        Modals.openNoteModal("note_portrait_verse");
        return true;
      }

      if (id === "farewell_stamp_drawer") {
        if (!StorySpec.hasItem(state, "item_brass_stamp")) {
          state.inventory.push("item_brass_stamp");
          state.flags.brassStampTaken = true;
          if (typeof world.setInteractableEnabled === "function") {
            world.setInteractableEnabled("farewell_stamp_drawer", false);
          }
          Audio.playUiSound("key_pickup");
          Modals.showSubtitle("从白布灵台底盘暗屉取得【丙炉司炉镇煞铜印】！前往黄铜镇魂火盆盖印绑定主煞。", 4400);
          saveGameToStorage();
        } else {
          Modals.showSubtitle("白布灵台底盘暗屉已空。", 2200);
        }
        return true;
      }

      if (id === "farewell_brazier") {
        Modals.openBrazierModal();
        return true;
      }

      if (id === "furnace_rails") {
        if (fear.furnaceRevolt.active) {
          var slamRes = fear.notifyFurnaceDoorSlam();
          if (slamRes && slamRes.ok && !slamRes.alreadySlammed) {
            state.flags.furnaceDoorSlammed = true;
            state.flags.furnaceRevoltActive = false;
            addCameraShake(0.065, 0.45);
            world.setFurnaceState({
              doorOpen: false,
              revoltActive: false,
              pressureMPa: state.flags.furnacePressureMPa,
              readyToIgnite: true
            });
            world.setGurneyLoaded(false, null, false);
            Audio.playFurnace("door_slam", { x: -5.2, y: 1.2, z: -11.4 });
          }
          return true;
        }
        if (state.flags.furnaceDoorSlammed && !state.cremationCompleted) {
          Modals.showSubtitle("炉门已锁闭！向右前方发光的【双联锁点火控制台】按 [E] 引爆 820°C！", 3600, "action");
          return true;
        }
        if (state.gurneyDrawerId && !state.gurneyInFurnace) {
          if (pushingGurney || state.currentRoom === "furnace_room") {
            dockGurneyIntoFurnace();
            return true;
          }
        }
        if (state.gurneyInFurnace && !state.cremationCompleted) {
          Modals.showSubtitle("运尸车已入轨。请调平东西双阀至 0.40–0.48 MPa 后迎战封炉点火！", 3400);
        } else {
          Modals.showSubtitle("丙号焚化炉重型铸铁进尸导轨。须先在冷库将选定遗体装上接尸推车推进此处。", 3600);
        }
        return true;
      }

      if (id === "furnace_valve_a") {
        adjustFurnaceValve("A");
        return true;
      }

      if (id === "furnace_valve_b") {
        adjustFurnaceValve("B");
        return true;
      }

      if (id === "furnace_ignition") {
        if (state.cremationCompleted) {
          Modals.showSubtitle("丙号炉已完成 820°C 烈焰封炉！立即冲向东北角绿灯【B2 应急排烟步梯门】撤离！", 3600, "action");
          return true;
        }
        if (!state.gurneyInFurnace) {
          Audio.playUiSound("keypad_err");
          Modals.showSubtitle("炉轨空置！请先将装有贴符遗体的接尸推车推进丙号焚化炉滑轨。", 3600);
          return true;
        }
        var doorAlreadyLocked = Boolean(state.flags.furnaceDoorSlammed || (fear.furnaceRevolt.active && fear.furnaceRevolt.doorSlammed));
        var pNow = Number(state.flags.furnacePressureMPa) || 0;
        var inWindow = pNow >= StorySpec.META.furnaceTargetMinMPa && pNow <= StorySpec.META.furnaceTargetMaxMPa;
        if (!doorAlreadyLocked && !inWindow) {
          Modals.openValveModal();
          return true;
        }
        if (fear.furnaceRevolt.active && !fear.furnaceRevolt.uvSuppressed) {
          Audio.playUiSound("keypad_err");
          Modals.showSubtitle("主煞破单暴起扑出炉口！立刻按右键或长按 [U] 轰出紫光爆闪将其压回推床！", 3400, "danger");
          return true;
        }
        if (fear.furnaceRevolt.active && !fear.furnaceRevolt.doorSlammed) {
          Audio.playUiSound("keypad_err");
          Modals.showSubtitle("炉门尚未落闩！立刻对准丙号炉口按 [E] 推入炉膛并砸下百斤铸铁门！", 3400, "danger");
          return true;
        }
        if (!doorAlreadyLocked && !fear.furnaceRevolt.active) {
          checkFurnacePressureBalanced();
          return true;
        }
        state.flags.furnaceTempC = StorySpec.META.furnaceTargetTempC;
        state.flags.stairHatchUnlocked = true;
        state.flags.furnaceRevoltActive = false;
        state.cremationCompleted = true;
        state.crematedDrawerId = state.gurneyDrawerId;
        state.doors.D_STAIR_HATCH.locked = false;
        state.doors.D_STAIR_HATCH.open = true;
        world.setDoorState("D_STAIR_HATCH", { locked: false, open: true });
        world.setFurnaceState({
          doorOpen: false,
          revoltActive: false,
          roaring: true,
          readyToIgnite: false,
          pressureMPa: pNow,
          tempC: 820
        });
        addCameraShake(0.095, 1.15);
        Audio.playFurnace("ignite", { x: -5.2, y: 1.2, z: -11.5 });
        Audio.playDoorSound("unlock", { x: -0.15, y: 1.2, z: -13.40 });
        if (typeof fear.notifyFurnaceIgnited === "function") {
          fear.notifyFurnaceIgnited(state.gurneyDrawerId);
        } else {
          fear.furnaceRevolt.active = false;
          fear.furnaceRevolt.ignited = true;
          fear.furnaceRevolt.phase = "IGNITED";
          rig.setParryUrgency(false, 0);
          fear.pressure = 0;
          fear.dreadLevel = 0.28;
          if (fear.stage > 0) {
            fear.stage = 0;
          }
        }
        if (state.crematedDrawerId === state.hostDrawerId && !state.choices.finalPurge && typeof Modals.openChoiceModal === "function") {
          openFinalPurgeChoice();
        } else {
          Modals.showSubtitle("丙号炉 820°C 烈焰轰燃！东北角【B2 应急排烟步梯门】已泄压弹开——立刻冲向绿灯出口撤离！", 6000, "action");
          saveGameToStorage();
        }
        objectiveDirty = true;
        return true;
      }

      if (id === "archive_tape_deck") {
        state.flags.tape01Played = true;
        Audio.playTapeClick({ x: 9.80, y: 0.90, z: -0.25 });
        var t1 = StorySpec.TAPES && StorySpec.TAPES.tape_1996_well;
        if (t1) {
          Modals.openNoteModal(null, {
            stamp: "磁带转写 · 1996.08.14 封井录音",
            title: t1.title,
            body: t1.lines
          });
        }
        saveGameToStorage();
        return true;
      }

      if (id === "archive_side_clue") {
        if (!state.flags.sideClues || typeof state.flags.sideClues !== "object") {
          state.flags.sideClues = {};
        }
        state.flags.sideClues.note_side_corpse06 = true;
        Audio.playUiSound("paper");
        Modals.openNoteModal("note_side_corpse06");
        saveGameToStorage();
        return true;
      }

      if (id === "archive_dossier_box") {
        var firstTakeDossier = !state.flags.dossier1996Taken;
        state.flags.dossier1996Taken = true;
        state.flags.b3StairKeyTaken = true;
        if (!StorySpec.hasItem(state, "item_1996_dossier")) {
          state.inventory.push("item_1996_dossier");
        }
        if (!StorySpec.hasItem(state, "item_b3_stair_key")) {
          state.inventory.push("item_b3_stair_key");
        }
        Audio.playUiSound("key_pickup");
        if (firstTakeDossier && !state.flags.chase1Done) {
          pendingChaseAfterNote = "CHASE_1_ARCHIVE";
        }
        Modals.openNoteModal("note_1996_dossier");
        saveGameToStorage();
        return true;
      }

      if (id === "b2_elev_call" || id === "b3_elev_call") {
        var callTargetFl = id === "b3_elev_call" ? 1 : 0;
        if (!state.flags.elevatorPowered) {
          Audio.playUiSound("keypad_err");
          Modals.showSubtitle("货梯外呼面板失电熄灭！需先下 B3 泵房启动备用柴油机并合上货梯主供电闸。", 4000);
          return true;
        }
        var curElev = typeof world.getElevatorState === "function" ? world.getElevatorState() : { currentFloor: 1, moving: false };
        if (curElev.moving) {
          Modals.showSubtitle("重型货梯正在井道运行中……", 2200);
          return true;
        }
        if (curElev.currentFloor === callTargetFl) {
          var gateIdNow = callTargetFl === 1 ? "D_B3_ELEVATOR" : "D_B2_ELEVATOR";
          state.doors[gateIdNow].locked = false;
          state.doors[gateIdNow].open = true;
          world.setDoorState(gateIdNow, { locked: false, open: true });
          Audio.playDoorSound("open", camera.position);
          Modals.showSubtitle("货梯轿厢已停靠本层，栅门已敞开。", 2600);
        } else {
          world.setElevatorFloor(callTargetFl, false);
          Audio.playElevatorRide(camera.position);
          Modals.showSubtitle("重型运尸货梯正轰鸣驶向本层（约 3 秒到达）……", 3200);
        }
        return true;
      }

      if (id === "elevator_controls") {
        if (!state.flags.elevatorPowered) {
          Audio.playUiSound("keypad_err");
          Modals.showSubtitle("轿厢控制盘无电！请先在 B3 泵房合上【重型货梯主供电闸】。", 3600);
          return true;
        }
        var eState = typeof world.getElevatorState === "function" ? world.getElevatorState() : { currentFloor: 1, moving: false };
        if (eState.moving) {
          Modals.showSubtitle("重型货梯运行中，请抓紧扶手……", 2200);
          return true;
        }
        var nextFloor = eState.currentFloor === 1 ? 0 : 1;
        if (player.x >= 6.70 && player.x <= 9.60 && player.z >= 5.00 && player.z <= 7.80) {
          var nudged = false;
          if (player.x < 7.42) {
            player.x = 7.42;
            nudged = true;
          } else if (player.x > 9.00) {
            player.x = 9.00;
            nudged = true;
          }
          if (player.z < 5.62) {
            player.z = 5.62;
            nudged = true;
          } else if (player.z > 7.18) {
            player.z = 7.18;
            nudged = true;
          }
          if (nudged) {
            applyCameraFromPlayer();
          }
        }
        world.setElevatorFloor(nextFloor, false);
        state.doors.D_B2_ELEVATOR.locked = true;
        state.doors.D_B2_ELEVATOR.open = false;
        state.doors.D_B3_ELEVATOR.locked = true;
        state.doors.D_B3_ELEVATOR.open = false;
        Audio.playElevatorRide({ x: 8.20, y: player.feetY + 1.2, z: 6.40 }, 2.8);
        addCameraShake(0.042, 0.70);
        if (nextFloor === 0 && fear.activeChase && fear.activeChase.active && fear.activeChase.id === "CHASE_2_PUMP_LIFT") {
          Audio.playDoorBash({ x: 6.80, y: world.B3_FLOOR_Y + 1.2, z: 6.40 });
          fear.stopChase(true, "elevator_escape");
          if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
            Modals.showRadioCallout("老周对讲机 · CH-02", "漂亮！货梯钢栅把黑水司炉死死锁在 B3 了！回到 B2 后快去一号冷库补齐三联取证，再去西廊开旧告别厅！", 6200);
          } else {
            Modals.showSubtitle("重型货梯栅门猛然合死，将追至门前的黑水司炉甩在 B3！轿厢正轰鸣升回 B2 层！", 5200, "relief");
          }
        } else if (nextFloor === 0 && fear.activeChase && fear.activeChase.active && fear.activeChase.id === "CHASE_3_OLD_MORGUE") {
          Audio.playDoorBash({ x: 6.80, y: world.B3_FLOOR_Y + 1.2, z: 6.40 });
          fear.stopChase(true, "elevator_escape");
          var c3LiftDoneSeal = Boolean(state.flags.sealStamped && state.boundSealDrawerId);
          if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
            Modals.showRadioCallout(
              "老周对讲机 · CH-02",
              c3LiftDoneSeal
                ? "干得漂亮！重型货梯把铁链司炉锁在深井里了！封炉符已开印，回 B2 后立刻切通 BR-C 排风电源打开丙号焚化炉防爆门！"
                : "干得漂亮！重型货梯把铁链司炉锁在深井里了！回 B2 补齐六格铁证并去旧告别厅火盆盖印封炉！",
              6000
            );
          } else {
            Modals.showSubtitle(
              c3LiftDoneSeal
                ? "重型货梯铁栅合死，成功甩脱 B3 黑水司炉升回 B2 层！速去北廊开启【丙号焚化炉防爆双开门】！"
                : "重型货梯铁栅合死，成功甩脱 B3 黑水司炉升回 B2 层！核齐六格铁证后前往旧告别厅火盆盖印！",
              5000,
              "relief"
            );
          }
        } else {
          Modals.showSubtitle(nextFloor === 0 ? "重型运尸货梯启动，正在升往 B2 停尸层……" : "重型运尸货梯启动，正在降往 B3 深井层……", 3200);
        }
        saveGameToStorage();
        return true;
      }

      if (id === "b3_zhou_grate") {
        state.flags.zhouFound = true;
        if (!state.choices.pumpZhou && typeof Modals.openChoiceModal === "function") {
          Modals.openChoiceModal("CHOICE_PUMP_ZHOU", function (optId) {
            state.choices.pumpZhou = optId;
            if (optId === "save_zhou") {
              state.flags.zhouSaved = true;
              if (typeof world.setZhouRescuedVisual === "function") {
                world.setZhouRescuedVisual(true);
              }
              world.setPowerState({ emergencyRed: true });
              syncAtmosphereFog();
              Audio.playDoorSound("shutter", { x: -2.50, y: world.B3_FLOOR_Y + 1.2, z: 0.72 });
              if (typeof Modals.showRadioCallout === "function") {
                Modals.showRadioCallout("老周对讲机 · CH-02", "咳咳……小陈多亏你拉开了泄压阀！我已钻进检修暗格脱险，B2 掉压变红别慌——快拉柴油机给重型货梯送电！", 6400);
              }
            } else {
              state.flags.zhouSaved = false;
              Audio.playFurnace("valve_turn", { x: -2.50, y: world.B3_FLOOR_Y + 1.2, z: 0.72 });
              Modals.showSubtitle("主配电井黑水迅速抽退，B2 供电恢复满压稳定……铁栏后彻底归于死寂。接下来去拉动备用柴油机！", 5200, "dread");
            }
            captureCheckpoint();
            objectiveDirty = true;
            saveGameToStorage();
          });
        } else {
          Modals.showSubtitle(
            state.flags.zhouSaved
              ? "泄压暗门已被冲开，老周已撤入高处安全检修暗格，正通过无线电协助你。"
              : "水密隔栅已被黑水没顶，铁栏后再无半点回响。",
            3600
          );
        }
        return true;
      }

      if (id === "b3_diesel_gen") {
        if (state.flags.b3DieselRunning) {
          Modals.showSubtitle("备用柴油发电机正在轰鸣满载运转！请合上东南墙【重型货梯主供电闸】。", 3200);
          return true;
        }
        if (!state.choices || !state.choices.pumpZhou) {
          Audio.playUiSound("keypad_err");
          Audio.playDoorBash({ x: -2.50, y: world.B3_FLOOR_Y + 1.2, z: 0.72 }, 0.85);
          Modals.showSubtitle("泵房主配电井积水短路无法强启！西墙【水密隔栅】后传来老周撕心裂肺的呼救——先查看隔栅决定泄压方向！", 4800, "danger");
          return true;
        }
        state.flags.b3DieselRunning = true;
        if (typeof world.setB3DieselRunning === "function") {
          world.setB3DieselRunning(true);
        }
        Audio.playDieselStart({ x: 1.72, y: world.B3_FLOOR_Y + 1.1, z: 2.35 });
        addCameraShake(0.085, 0.58);
        if (!state.flags.chase2Done) {
          fear.startChase("CHASE_2_PUMP_LIFT", {
            pursuer: "b3_stoker",
            spawn: { x: -5.40, y: world.B3_FLOOR_Y, z: 3.50 },
            speed: 2.78,
            initialDelay: 1.5
          });
          if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
            Modals.showRadioCallout("老周对讲机 · CH-02", "小陈小心！柴油机一轰鸣，1996 黑水司炉拖着铁链从西廊杀过来了！快合上泵房东南墙货梯闸门冲进东南货梯！", 6200);
          } else {
            Modals.showSubtitle("柴油机轰鸣唤醒了深井中的 1996 黑水司炉！冲向东南墙合上【货梯主供电闸】再奔东南重型货梯逃回 B2！", 5400, "danger");
          }
        }
        objectiveDirty = true;
        saveGameToStorage();
        return true;
      }

      if (id === "b3_lift_breaker") {
        if (!state.flags.b3DieselRunning) {
          Audio.playUiSound("keypad_err");
          Modals.showSubtitle("货梯高压母线无电！请先拉动泵房中央绿色【备用柴油发电机】起机供电。", 3800);
          return true;
        }
        if (state.flags.elevatorPowered) {
          Modals.showSubtitle("重型运尸货梯已通电待命！冲向 B3 东南角乘货梯升回 B2！", 3000);
          return true;
        }
        state.flags.elevatorPowered = true;
        if (typeof world.setElevatorPowered === "function") {
          world.setElevatorPowered(true);
        }
        if (world.doors.D_B3_ELEVATOR) {
          state.doors.D_B3_ELEVATOR.locked = Boolean(world.doors.D_B3_ELEVATOR.locked);
          state.doors.D_B3_ELEVATOR.open = Boolean(world.doors.D_B3_ELEVATOR.open);
        }
        if (world.doors.D_B2_ELEVATOR) {
          state.doors.D_B2_ELEVATOR.locked = Boolean(world.doors.D_B2_ELEVATOR.locked);
          state.doors.D_B2_ELEVATOR.open = Boolean(world.doors.D_B2_ELEVATOR.open);
        }
        Audio.playUiSound("keypad_ok");
        Audio.playDoorSound("unlock", { x: 6.80, y: world.B3_FLOOR_Y + 1.4, z: 6.40 });
        Modals.showSubtitle("重型运尸货梯主闸合拢！B3 东南角货梯栅门已敞开——全速冲进轿厢拍键升回 B2！", 4600, "action");
        objectiveDirty = true;
        saveGameToStorage();
        return true;
      }

      if (id === "b3_tape_zhou") {
        state.flags.tape02Played = true;
        Audio.playTapeClick({ x: 2.45, y: world.B3_FLOOR_Y + 0.9, z: -2.30 });
        var t2 = StorySpec.TAPES && StorySpec.TAPES.tape_zhou_confession;
        if (t2) {
          Modals.openNoteModal(null, {
            stamp: "磁带转写 · 老周留给陈默的忏悔带",
            title: t2.title,
            body: t2.lines
          });
        }
        saveGameToStorage();
        return true;
      }

      if (id === "b3_drawer_07") {
        state.flags.drawer07Opened = true;
        if (!state.flags.sideClues || typeof state.flags.sideClues !== "object") {
          state.flags.sideClues = {};
        }
        state.flags.sideClues.note_b3_drawer07 = true;
        if (typeof world.setDrawer07OpenedVisual === "function") {
          world.setDrawer07OpenedVisual(true);
        }
        Audio.playDrawerSlide("open", { x: -2.90, y: world.B3_FLOOR_Y + 1.15, z: -2.30 });
        addCameraShake(0.068, 0.42);
        if (!state.choices.dossier1996 && typeof Modals.openChoiceModal === "function") {
          Modals.openChoiceModal("CHOICE_1996_EVIDENCE", function (optId) {
            state.choices.dossier1996 = optId;
            if (optId === "burn_dossier") {
              state.flags.dossier1996Burned = true;
              var dIdx = state.inventory.indexOf("item_1996_dossier");
              if (dIdx !== -1) state.inventory.splice(dIdx, 1);
            } else {
              state.flags.dossier1996Burned = false;
            }
            state.flags.chase3EnteredVault = false;
            state.doors.D_B3_SHUTTER.locked = false;
            state.doors.D_B3_SHUTTER.open = true;
            world.setDoorState("D_B3_SHUTTER", { locked: false, open: true });
            fear.startChase("CHASE_3_OLD_MORGUE", {
              pursuer: "b3_stoker",
              spawn: { x: 2.60, y: world.B3_FLOOR_Y, z: -6.40 },
              speed: optId === "burn_dossier" ? 2.68 : 2.88,
              initialDelay: 1.5
            });
            if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
              Modals.showRadioCallout("老周对讲机 · CH-02", "东边北廊被铁链封死了！往西冲进【骨灰窖暗道】，路过西廊时按 [E] 砸下红色防火卷帘挡住它 4 秒，再冲上东北步梯回 B2！", 6400);
            } else {
              Modals.showSubtitle("第七格内刻满血字！黑水司炉堵死了东侧北廊——沿暗红箭头钻西侧【骨灰窖暗道】摔卷帘突围冲上 B2！", 5600, "danger");
            }
            objectiveDirty = true;
            saveGameToStorage();
          });
        } else {
          Modals.openNoteModal("note_b3_drawer07");
        }
        return true;
      }

      if (id === "b3_ash_note") {
        if (!state.flags.sideClues || typeof state.flags.sideClues !== "object") {
          state.flags.sideClues = {};
        }
        state.flags.sideClues.note_ash_vault = true;
        Audio.playUiSound("paper");
        Modals.openNoteModal(null, {
          stamp: "B3 地下骨灰窖 · 1996 封匣仪轨",
          title: "黑釉镇源怨匣封存备忘",
          body: [
            "此黑釉骨灰匣封于 1996 年中元夜，匣内压着老司炉工赵铁柱的一截烧焦煤钩与染黑工牌。",
            "凡台风阴水倒灌之夜，怨匣便会借 B2 冷库未封口遗体还魂；单靠普通阳火无法毁匣，唯有用丙号焚化炉 820°C 刚焚出主煞的阳火铜印砸入匣心，方可彻底斩断循环。"
          ]
        });
        saveGameToStorage();
        return true;
      }

      if (id === "b3_origin_urn") {
        if (state.flags.originUrnPurged) {
          Modals.showSubtitle("1996 源头怨匣已化为焦黑碎瓦！全速冲上 B2 丙号炉东北角破晓出口！", 3400, "action");
          return true;
        }
        if (!state.cremationCompleted || state.choices.finalPurge !== "purge_b3_urn") {
          Modals.showSubtitle("一尊缠满朱砂黄符与铁链的黑釉怨匣在黑水中微微颤动——缺少丙号炉 820°C 封煞后的阳火余烬，此刻无法销毁。", 4400, "dread");
          return true;
        }
        state.flags.originUrnPurged = true;
        if (typeof world.setOriginUrnPurged === "function") {
          world.setOriginUrnPurged(true);
        }
        state.flags.stairHatchUnlocked = true;
        state.doors.D_STAIR_HATCH.locked = false;
        state.doors.D_STAIR_HATCH.open = true;
        world.setDoorState("D_STAIR_HATCH", { locked: false, open: true });
        state.doors.D_B2_STAIR.locked = false;
        state.doors.D_B2_STAIR.open = true;
        world.setDoorState("D_B2_STAIR", { locked: false, open: true });
        state.doors.D_FURNACE_MAIN.locked = false;
        state.doors.D_FURNACE_MAIN.open = true;
        world.setDoorState("D_FURNACE_MAIN", { locked: false, open: true });
        state.doors.D_SHUTTER_NE.locked = false;
        state.doors.D_SHUTTER_NE.open = true;
        world.setDoorState("D_SHUTTER_NE", { locked: false, open: true });
        state.doors.D_SHUTTER_SE.locked = false;
        state.doors.D_SHUTTER_SE.open = true;
        world.setDoorState("D_SHUTTER_SE", { locked: false, open: true });
        state.doors.D_B3_SHUTTER.locked = false;
        state.doors.D_B3_SHUTTER.open = true;
        world.setDoorState("D_B3_SHUTTER", { locked: false, open: true });
        state.doors.D_B3_TUNNEL_EXIT.locked = false;
        state.doors.D_B3_TUNNEL_EXIT.open = true;
        world.setDoorState("D_B3_TUNNEL_EXIT", { locked: false, open: true });
        state.doors.D_B3_ASH_VAULT.locked = false;
        state.doors.D_B3_ASH_VAULT.open = true;
        world.setDoorState("D_B3_ASH_VAULT", { locked: false, open: true });
        Audio.playFurnace("ignite", { x: -10.85, y: world.B3_FLOOR_Y + 1.0, z: -0.60 });
        addCameraShake(0.16, 0.72);
        fear.startChase("CHASE_4_FINAL_ESCAPE", {
          pursuer: "b3_stoker",
          spawn: { x: -5.40, y: world.B3_FLOOR_Y, z: 4.20 },
          speed: state.flags.dossier1996Burned ? 2.74 : 2.94,
          initialDelay: 1.5
        });
        if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
          Modals.showRadioCallout("老周对讲机 · CH-02", "成了！怨匣碎了！我已经远程顶开 B2 丙号炉东北破晓逃生门！沿暗红逃生箭头冲上步梯井，我绝不让你折在底下！", 6500);
        } else {
          Modals.showSubtitle("阳火铜印砸碎 1996 源头怨匣！双层红警封井——全速冲上 B2 折返步梯直奔【丙号炉破晓出口】！", 6000, "danger");
        }
        objectiveDirty = true;
        saveGameToStorage();
        return true;
      }

      return false;
    }

    function loadCorpseOntoGurney(drawerId) {
      var norm = StorySpec.normalizeDrawerId(drawerId);
      state.gurneyDrawerId = norm;
      if (state.drawers[norm]) {
        state.drawers[norm].pulled = false;
        state.drawers[norm].pullProgress = 0;
      }
      world.setDrawerPull(norm, 0, false);
      fear.notifyDrawerClosed(norm, { silentLoad: true });
      world.setGurneyLoaded(true, norm, true);
      Audio.playDrawerSlide("close");
      Modals.showSubtitle("已将【" + norm + "】移上接尸推车并贴紧镇煞封签！对准中央推车按 [E] 推往丙号焚化炉室！", 4600);
      objectiveDirty = true;
      saveGameToStorage();
    }

    function openCctvWithRigSync(initialCh) {
      if (!state.breaker.booth_lock_cctv || state.breaker.overloaded) {
        Audio.playUiSound("keypad_err");
        Modals.showSubtitle("四路 CRT 监视器无电！请检查值班室东墙 32A 四分路配电副箱【BR-A】。", 3600, "danger");
        return;
      }
      if (lightModeBeforeCctv === null) {
        lightModeBeforeCctv = rig.mode;
      }
      if (rig.mode === "HALOGEN") {
        rig.setMode("OFF");
      }
      Modals.openCCTV(initialCh);
      syncPlayerAvatarPose();
      CCTV.update(0.1, {
        renderer: renderer,
        scene: scene,
        modalOpen: true,
        inGuardBooth: true,
        forceRender: true,
        simTimeSeconds: computeSimTimeSeconds()
      });
    }

    function computeSimTimeSeconds() {
      if (state.act >= 5) {
        var deadline = state.act4DeadlineSec || StorySpec.META.act4DeadlineSec;
        var elapsedLate = deadline - Math.max(0, state.act4RemainingSec);
        return 3 * 3600 + Math.floor((elapsedLate / Math.max(1, deadline)) * 3600);
      }
      var actBaseSec = [0, 3600, 6300, 8100, 10800, 13200];
      var base = actBaseSec[clamp((state.act || 1) - 1, 0, actBaseSec.length - 1)] || 0;
      return base + Math.floor((state.elapsedSec % 1800));
    }

    function computeContextualPrompt(meta) {
      if (!meta) return null;
      var id = meta.interactId;
      if (meta.drawerId) {
        var dSt = state.drawers[StorySpec.normalizeDrawerId(meta.drawerId)];
        return dSt && dSt.pulled
          ? "[E] 俯身近景验尸 " + meta.drawerId
          : "[E] 拉出不锈钢冷柜 " + meta.drawerId;
      }
      if (id === "cold_gurney") {
        if (pushingGurney) return "[E] 松手刹停接尸推车";
        if (state.gurneyDrawerId && !state.gurneyInFurnace) return "[E] 推动装尸推车前往丙号焚化炉";
        return meta.promptText;
      }
      if (id === "elevator_controls") {
        if (!state.flags.elevatorPowered) return "重型货梯无电（需在 B3 泵房合上货梯主闸）";
        var elSt = typeof world.getElevatorState === "function" ? world.getElevatorState() : { currentFloor: 1, moving: false };
        if (elSt.moving) return "重型货梯井道运行中……";
        return elSt.currentFloor === 1 ? "[E] 启动重型货梯升回 B2 层" : "[E] 启动重型货梯降往 B3 深井层";
      }
      if (id === "b2_elev_call" || id === "b3_elev_call") {
        return state.flags.elevatorPowered ? "[E] 呼叫重型运尸货梯" : "货梯外呼无电（需在 B3 泵房合闸）";
      }
      if (id === "b3_zhou_grate") {
        return state.choices && state.choices.pumpZhou ? "[E] 查看排涝泵房水密隔栅" : "[E] 靠近水密隔栅查看呼救的老周";
      }
      if (id === "b3_diesel_gen") {
        if (state.flags.b3DieselRunning) return "备用柴油发电机满载运转中";
        if (!state.choices || !state.choices.pumpZhou) return "配电井积水短路（先查看西侧水密隔栅后的老周）";
        return "[E] 拉绳启动 B3 备用柴油发电机";
      }
      if (id === "b3_lift_breaker") {
        if (state.flags.elevatorPowered) return "重型货梯主供电闸已合拢";
        return state.flags.b3DieselRunning ? "[E] 合上重型运尸货梯主供电闸" : "总线无电（需先启动泵房备用柴油机）";
      }
      if (id === "b3_origin_urn") {
        if (state.flags.originUrnPurged) return "1996 源头怨匣已彻底粉碎";
        if (state.cremationCompleted && state.choices && state.choices.finalPurge === "purge_b3_urn") {
          return "[E] 以丙炉阳火铜印砸碎销毁【1996 源头怨匣】！";
        }
        return "[E] 检视缠满朱砂黄符的黑釉骨灰匣";
      }
      if (id === "furnace_rails") {
        if (fear.furnaceRevolt.active) {
          if (fear.furnaceRevolt.doorSlammed) {
            return "炉门已锁闭！向右前方发光的【双联锁点火控制台】按 [E] 引爆 820°C！";
          }
          return fear.furnaceRevolt.uvSuppressed
            ? "[E] 猛推入炉膛并砸下百斤铸铁炉门！"
            : "先按右键 / 长按 [U] 紫光爆闪压回主煞！";
        }
        if (state.flags.furnaceDoorSlammed && !state.cremationCompleted) {
          return "炉门已锁闭！向右前方发光的【双联锁点火控制台】按 [E] 引爆 820°C！";
        }
        if (state.gurneyDrawerId && !state.gurneyInFurnace) {
          return "[E] 将接尸推车卡入丙号炉滑轨";
        }
      }
      if (id === "furnace_ignition" && state.gurneyInFurnace) {
        if (state.cremationCompleted) {
          return "丙号炉 820°C 烈焰轰燃中 — 冲向东北角绿灯出口！";
        }
        if (state.flags.furnaceDoorSlammed || (fear.furnaceRevolt.active && fear.furnaceRevolt.doorSlammed)) {
          return "[E] 立即点火引爆 820°C 烈焰封炉！";
        }
        var p = state.flags.furnacePressureMPa || 0;
        if (p < StorySpec.META.furnaceTargetMinMPa || p > StorySpec.META.furnaceTargetMaxMPa) {
          return "[E] 查看双阀稳压总表（当前 " + p.toFixed(2) + " MPa）";
        }
      }
      if (id === "stair_exit" || id === "stairwell_exit" || id === "dawn_exit") {
        if (!state.cremationCompleted) {
          return "负压排烟封锁中（需先完成 820°C 丙号炉封炉）";
        }
        if (state.choices && state.choices.finalPurge === "purge_b3_urn" && !state.flags.originUrnPurged) {
          return "需先下 B3 骨灰窖粉碎 1996 源头怨匣！";
        }
        return "[E] 登阶离开地下二层 · 迎接破晓";
      }
      if (meta.doorId && state.doors[meta.doorId]) {
        if (meta.doorId === "D_STAIR_HATCH" && state.cremationCompleted) {
          if (state.choices && state.choices.finalPurge === "purge_b3_urn" && !state.flags.originUrnPurged) {
            return "需先下 B3 骨灰窖粉碎 1996 源头怨匣！";
          }
          return "[E] 登阶离开地下二层 · 迎接破晓";
        }
        var ds = state.doors[meta.doorId];
        if (meta.doorId === "D_B3_SHUTTER") {
          return ds.open ? "[E] 猛拉下落 B3 防火卷帘阻挡追兵！" : "[E] 升起 B3 防火卷帘";
        }
        if (ds.locked) {
          return "[E] 尝试解锁 " + meta.label;
        }
        return ds.open ? "[E] 关上 " + meta.label : "[E] 推开 " + meta.label;
      }
      return meta.promptText;
    }

    function updateInteractionRaycast(force) {
      if (Modals.anyOpen() || blueprintOpen || fear.dead || fear.ended) {
        activeTarget = null;
        activeTargetDist = 0;
        if (lastHoveredInteractId !== null) {
          lastHoveredInteractId = null;
          if (typeof world.setHoveredInteractable === "function") {
            world.setHoveredInteractable(null);
          }
        }
        return;
      }
      if (!force) {
        var moved = Math.abs(player.x - lastRayX) > 0.035 ||
          Math.abs(player.y - lastRayY) > 0.035 ||
          Math.abs(player.z - lastRayZ) > 0.035 ||
          Math.abs(player.yaw - lastRayYaw) > 0.020 ||
          Math.abs(player.pitch - lastRayPitch) > 0.020;
        if (moved) {
          if (raycastAccum < 0.032) {
            return;
          }
        } else if (raycastAccum < 0.20) {
          return;
        }
      }
      raycastAccum = 0;
      lastRayX = player.x;
      lastRayY = player.y;
      lastRayZ = player.z;
      lastRayYaw = player.yaw;
      lastRayPitch = player.pitch;
      raycaster.setFromCamera(centerNdc, camera);
      raycaster.far = Math.max(StorySpec.META.raycastMaxDist, 3.4);
      raycastHits.length = 0;
      raycaster.intersectObjects(world.interactableMeshes, true, raycastHits);
      var chosen = null;
      var chosenDist = 0;
      for (var i = 0; i < raycastHits.length; i++) {
        var hit = raycastHits[i];
        if (!isObjectChainVisible(hit.object)) {
          continue;
        }
        var meta = world.resolveInteractableMeta(hit.object);
        if (!meta || !meta.enabled || hit.distance > meta.maxDist) {
          continue;
        }
        if ((pushingGurney || state.gurneyInFurnace) && meta.interactId === "cold_gurney") {
          continue;
        }
        if (!world.hasLineOfSight(camera.position, hit.point, meta.ignoreColliderIds)) {
          continue;
        }
        chosen = meta;
        chosenDist = hit.distance;
        break;
      }
      activeTarget = chosen;
      activeTargetDist = chosenDist;
      var nextHoverId = chosen ? chosen.interactId : null;
      if (nextHoverId !== lastHoveredInteractId) {
        lastHoveredInteractId = nextHoverId;
        if (typeof world.setHoveredInteractable === "function") {
          world.setHoveredInteractable(nextHoverId);
        }
      }
    }

    function computeObjectiveText(force) {
      if (!force && !objectiveDirty && objectiveCheckAccum < 0.25) {
        return cachedObjectiveText;
      }
      if (objectiveDirty) {
        navObjectiveDirty = true;
      }
      objectiveDirty = false;
      objectiveCheckAccum = 0;
      var prevObjText = cachedObjectiveText;
      var NavGuide = global.MorgueB2 && global.MorgueB2.NavGuide;
      if (NavGuide && typeof NavGuide.resolveNextObjective === "function") {
        navResolveOpts.pushingGurney = pushingGurney;
        navResolveOpts.gurneyRoomId = world && world.interactables && world.interactables.cold_gurney ? world.interactables.cold_gurney.roomId : "cold_storage";
        var nextObj = NavGuide.resolveNextObjective(state, fear, navResolveOpts);
        if (nextObj && nextObj.label) {
          var rmLbl = (NavGuide.ROOM_LABELS && NavGuide.ROOM_LABELS[nextObj.roomId]) || "";
          cachedObjectiveText = rmLbl ? ("【" + rmLbl + "】" + nextObj.label) : nextObj.label;
          if (cachedObjectiveText !== prevObjText) {
            navObjectiveDirty = true;
          }
          return cachedObjectiveText;
        }
      }
      if (state.cremationCompleted && !state.endingId) {
        if (state.choices && state.choices.finalPurge === "purge_b3_urn" && !state.flags.originUrnPurged) {
          cachedObjectiveText = "携丙炉阳火余烬冲下 B3 骨灰窖粉碎【1996 源头替命怨匣】！";
        } else {
          cachedObjectiveText = "820°C 焚化完成 — 立即冲向东北角绿灯【B2 应急排烟步梯门】撤离！";
        }
        if (cachedObjectiveText !== prevObjText) {
          navObjectiveDirty = true;
        }
        return cachedObjectiveText;
      }
      var evaluated = StorySpec.evaluateHintGate(state);
      if (evaluated && evaluated.spec) {
        cachedObjectiveText = evaluated.spec.title + " — " + evaluated.spec.tier1;
        if (cachedObjectiveText !== prevObjText) {
          navObjectiveDirty = true;
        }
        return cachedObjectiveText;
      }
      cachedObjectiveText = "查阅值班台账并核验四路 CRT 监控警报";
      return cachedObjectiveText;
    }

    function syncGuideButtonsUi() {
      if (navDom.hudGuideBtn) {
        navDom.hudGuideBtn.classList.toggle("hud-chip-active", guideEnabled);
        navDom.hudGuideBtn.textContent = guideEnabled ? "[G] 指引" : "[G] 指引关";
      }
      if (navDom.minimapGuideBtn) {
        navDom.minimapGuideBtn.classList.toggle("active", guideEnabled);
        navDom.minimapGuideBtn.textContent = guideEnabled ? "[G] 地面线: 开" : "[G] 地面线: 关";
      }
      if (navDom.blueprintToggleBtn) {
        navDom.blueprintToggleBtn.textContent = guideEnabled
          ? "3D 地面导引光带：已开启 [G]"
          : "3D 地面导引光带：已隐藏 [G]";
      }
    }

    function toggleRouteGuide() {
      guideEnabled = !guideEnabled;
      syncGuideButtonsUi();
      if (typeof world.setGuideVisible === "function") {
        world.setGuideVisible(guideEnabled && !Modals.anyOpen() && !blueprintOpen);
      }
      Audio.playUiSound("paper");
      Modals.showSubtitle(
        guideEnabled ? "3D 地面导引路线与目标浮标已开启 [G]" : "3D 地面导引路线与目标浮标已隐藏（按 [G] 可随时恢复）",
        2400
      );
      updateNavGuideFrame(0, true);
    }

    function syncBlueprintFloorTabs() {
      if (navDom.blueprintTabB2) {
        navDom.blueprintTabB2.classList.toggle("active", blueprintViewFloor === 0);
      }
      if (navDom.blueprintTabB3) {
        navDom.blueprintTabB3.classList.toggle("active", blueprintViewFloor === 1);
      }
    }

    function setBlueprintFloor(fl) {
      blueprintViewFloor = fl === 1 ? 1 : 0;
      syncBlueprintFloorTabs();
      if (blueprintOpen) {
        updateNavGuideFrame(0, true);
      }
    }

    function setBlueprintOpen(open) {
      var wantOpen = Boolean(open);
      if (wantOpen && (Modals.anyOpen() || !shiftActive || fear.dead || fear.ended)) {
        return;
      }
      if (blueprintOpen === wantOpen) return;
      blueprintOpen = wantOpen;
      if (blueprintOpen) {
        blueprintViewFloor = state.floor === 1 ? 1 : 0;
        syncBlueprintFloorTabs();
      }
      if (navDom.blueprintModal) {
        navDom.blueprintModal.hidden = !blueprintOpen;
      }
      if (typeof Modals.syncToastLayerState === "function") {
        Modals.syncToastLayerState();
      }
      if (blueprintOpen) {
        hadPointerLockBeforeModal = document.pointerLockElement === renderer.domElement || wasPointerLocked;
        wasPointerLocked = false;
        pendingLookX = 0;
        pendingLookY = 0;
        cancelRigUvHold();
        clearMovementKeys();
        if (document.pointerLockElement && typeof document.exitPointerLock === "function") {
          try {
            document.exitPointerLock();
          } catch (err) {
            void err;
          }
        }
        if (typeof world.setGuideVisible === "function") {
          world.setGuideVisible(false);
        }
        Audio.playUiSound("paper");
        updateHudNow(true);
        updateNavGuideFrame(0, true);
      } else {
        blurActiveControl();
        if (hadPointerLockBeforeModal) {
          hadPointerLockBeforeModal = false;
          requestCanvasPointerLock();
        }
        updateHudNow(true);
        updateNavGuideFrame(0, true);
      }
    }

    function toggleBlueprintModal() {
      setBlueprintOpen(!blueprintOpen);
    }

    function hideNavHudElements() {
      if (blueprintOpen) {
        blueprintOpen = false;
        if (navDom.blueprintModal) navDom.blueprintModal.hidden = true;
        if (typeof Modals.syncToastLayerState === "function") Modals.syncToastLayerState();
      }
      if (navDom.waypointPin && !navPinCache.hidden) {
        navDom.waypointPin.hidden = true;
        navPinCache.hidden = true;
      }
      if (navDom.minimapWrap && !navUiCache.minimapHidden) {
        navDom.minimapWrap.hidden = true;
        navUiCache.minimapHidden = true;
      }
      if (typeof world.setGuideVisible === "function") {
        world.setGuideVisible(false);
      }
    }

    function updateWaypointScreenPin(obj, coords, pathDist) {
      var pin = navDom.waypointPin;
      if (!pin) return;
      if (!guideEnabled || !obj || !coords || blueprintOpen || Modals.anyOpen() || !shiftActive || fear.dead || fear.ended) {
        if (!navPinCache.hidden) {
          pin.hidden = true;
          navPinCache.hidden = true;
        }
        return;
      }
      var directDist = Math.hypot(coords.x - camera.position.x, coords.y - camera.position.y, coords.z - camera.position.z);
      if (directDist < 1.45) {
        if (!navPinCache.hidden) {
          pin.hidden = true;
          navPinCache.hidden = true;
        }
        return;
      }
      var vw = viewportWidth;
      var vh = viewportHeight;
      navProjectVec.set(coords.x, coords.y + 0.18, coords.z);
      navToTargetVec.subVectors(navProjectVec, camera.position);
      camera.getWorldDirection(navCamDirVec);
      var inFront = navToTargetVec.dot(navCamDirVec) > 0.05;
      navProjectVec.project(camera);
      var sx = (navProjectVec.x * 0.5 + 0.5) * vw;
      var sy = (-navProjectVec.y * 0.5 + 0.5) * vh;
      if (!inFront) {
        sx = vw - sx;
        sy = vh - sy;
      }
      var padX = 76;
      var padTop = 74;
      var padBottom = 104;
      var offScreen = !inFront || sx < padX || sx > vw - padX || sy < padTop || sy > vh - padBottom;
      if (offScreen) {
        var cx = vw * 0.5;
        var cy = vh * 0.5;
        var dx = sx - cx;
        var dy = sy - cy;
        var maxX = cx - padX;
        var maxY = cy - padTop;
        var scaleEdge = Math.max(Math.abs(dx) / Math.max(1, maxX), Math.abs(dy) / Math.max(1, maxY), 1);
        sx = cx + dx / scaleEdge;
        sy = clamp(cy + dy / scaleEdge, padTop, vh - padBottom);
      }
      var tlRight = 326;
      var tlBottom = 148;
      var trLeft = vw - 364;
      var trBottom = 186;
      var mapRight = vw <= 900 ? 204 : 244;
      var mapTop = vh - (vw <= 900 ? 270 : 308);
      if (sx < tlRight && sy < tlBottom) {
        sy = tlBottom;
      } else if (sx > trLeft && sy < trBottom) {
        sy = trBottom;
      } else if (sx < mapRight && sy > mapTop) {
        sy = mapTop;
      }
      sx = clamp(sx, padX, vw - padX);
      sy = clamp(sy, padTop, vh - padBottom);
      var arrowChar = "◆";
      if (offScreen) {
        var angDeg = Math.atan2(sy - vh * 0.5, sx - vw * 0.5) * 180 / Math.PI;
        if (angDeg > -25 && angDeg <= 25) arrowChar = "→";
        else if (angDeg > 25 && angDeg <= 65) arrowChar = "↘";
        else if (angDeg > 65 && angDeg <= 115) arrowChar = "↓";
        else if (angDeg > 115 && angDeg <= 155) arrowChar = "↙";
        else if (angDeg > 155 || angDeg <= -155) arrowChar = "←";
        else if (angDeg > -155 && angDeg <= -115) arrowChar = "↖";
        else if (angDeg > -115 && angDeg <= -65) arrowChar = "↑";
        else arrowChar = "↗";
      }
      if (navPinCache.hidden) {
        pin.hidden = false;
        navPinCache.hidden = false;
      }
      var isUrg = Boolean(obj.urgent);
      if (navPinCache.urgent !== isUrg) {
        pin.classList.toggle("urgent", isUrg);
        navPinCache.urgent = isUrg;
      }
      var tfStr = "translate3d(" + Math.round(sx) + "px, " + Math.round(sy) + "px, 0) translate(-50%, -50%)";
      if (navPinCache.transform !== tfStr) {
        pin.style.transform = tfStr;
        navPinCache.transform = tfStr;
      }
      if (navDom.waypointArrow && navPinCache.arrow !== arrowChar) {
        navDom.waypointArrow.textContent = arrowChar;
        navPinCache.arrow = arrowChar;
      }
      var lblStr = obj.shortLabel || obj.label;
      if (navDom.waypointLabel && navPinCache.label !== lblStr) {
        navDom.waypointLabel.textContent = lblStr;
        navPinCache.label = lblStr;
      }
      var distStr = Math.max(0.5, pathDist).toFixed(1) + "m";
      if (navDom.waypointDist && navPinCache.dist !== distStr) {
        navDom.waypointDist.textContent = distStr;
        navPinCache.dist = distStr;
      }
    }

    function updateNavGuideFrame(dt, force) {
      var NavGuide = global.MorgueB2 && global.MorgueB2.NavGuide;
      if (!NavGuide) return;
      navAnimTime += dt || 0;
      if (!shiftActive || fear.dead || fear.ended || Modals.anyOpen()) {
        hideNavHudElements();
        return;
      }

      navGuideAccum += dt || 0;
      navMapAccum += dt || 0;
      var movedDist = isNaN(navLastPlayerX) ? 99 : Math.hypot(camera.position.x - navLastPlayerX, camera.position.y - (navLastPlayerY || 0), camera.position.z - navLastPlayerZ);
      var chaseActiveNow = Boolean(fear.activeChase && fear.activeChase.active);
      var navStateChanged = !navCachedObjective ||
        navObjectiveDirty ||
        navLastChaseActive !== chaseActiveNow ||
        navLastPushingGurney !== pushingGurney ||
        navLastFloor !== state.floor ||
        navLastRoom !== state.currentRoom;

      if (force || navStateChanged || navGuideAccum >= 0.14 || movedDist >= 0.18) {
        navObjectiveDirty = false;
        navLastChaseActive = chaseActiveNow;
        navLastPushingGurney = pushingGurney;
        navLastFloor = state.floor;
        navLastRoom = state.currentRoom;
        navResolveOpts.pushingGurney = pushingGurney;
        navResolveOpts.gurneyRoomId = world && world.interactables && world.interactables.cold_gurney ? world.interactables.cold_gurney.roomId : "cold_storage";
        var objNow = NavGuide.resolveNextObjective(state, fear, navResolveOpts);
        var nextObjKey = objNow.interactId + "|" + objNow.label + "|" + String(state.floor);
        var objChanged = !navCachedObjective || navLastObjectiveId !== nextObjKey;
        if (force || objChanged || navGuideAccum >= 0.14 || movedDist >= 0.18) {
          navGuideAccum = 0;
          navLastPlayerX = camera.position.x;
          navLastPlayerY = camera.position.y;
          navLastPlayerZ = camera.position.z;
          navLastObjectiveId = nextObjKey;
          navCachedObjective = objNow;
          navCachedCoords = NavGuide.resolveTargetCoords(objNow.interactId, world);
          navPlayerPos.x = player.x;
          navPlayerPos.y = player.y;
          navPlayerPos.feetY = player.feetY;
          navPlayerPos.z = player.z;
          navPlayerPos.floor = state.floor;
          navCachedPath = NavGuide.computePath(navPlayerPos, navCachedCoords, state, world, objNow.interactId);
          navCachedDist = NavGuide.computePathLength(navCachedPath);
          if (typeof world.setGuidePath === "function") {
            world.setGuidePath(navCachedPath, {
              visible: guideEnabled && !blueprintOpen,
              urgent: Boolean(objNow.urgent),
              chase: Boolean(objNow.chase),
              targetPos: navCachedCoords
            });
          }
        }
      }

      if (navDom.minimapWrap && navUiCache.minimapHidden !== blueprintOpen) {
        navDom.minimapWrap.hidden = blueprintOpen;
        navUiCache.minimapHidden = blueprintOpen;
      }

      updateWaypointScreenPin(navCachedObjective, navCachedCoords, navCachedDist);

      if (force || navMapAccum >= 0.08) {
        navMapAccum = 0;
        navMapPayload.state = state;
        navMapPayload.world = world;
        navMapPayload.currentRoom = state.currentRoom;
        navMapPayload.playerFloor = state.floor;
        navMapPayload.viewFloor = state.floor;
        navMapPayload.playerPos = camera.position;
        navMapPayload.playerForward = tmpForward;
        navMapPayload.pursuerPos = (fear.activeChase && fear.activeChase.active) ? fear.activeChase.pos : null;
        navMapPayload.objective = navCachedObjective;
        navMapPayload.targetCoords = navCachedCoords;
        navMapPayload.path = navCachedPath;
        navMapPayload.time = navAnimTime;
        var distLabel = Math.max(0.5, navCachedDist).toFixed(1) + "m";
        if (!blueprintOpen && navDom.minimapCanvas) {
          NavGuide.renderFloorplanCanvas(navDom.minimapCanvas, navMapPayload, false);
          if (navDom.minimapDist && navUiCache.dist !== distLabel) {
            navDom.minimapDist.textContent = distLabel;
            navUiCache.dist = distLabel;
          }
          if (navDom.minimapTarget && navCachedObjective && navUiCache.target !== navCachedObjective.label) {
            navDom.minimapTarget.textContent = navCachedObjective.label;
            navUiCache.target = navCachedObjective.label;
          }
        }
        if (blueprintOpen && navDom.blueprintCanvas) {
          navMapPayload.viewFloor = blueprintViewFloor;
          NavGuide.renderFloorplanCanvas(navDom.blueprintCanvas, navMapPayload, true);
          if (navDom.blueprintObjTitle && navCachedObjective && navUiCache.bpTitle !== navCachedObjective.label) {
            navDom.blueprintObjTitle.textContent = navCachedObjective.label;
            navUiCache.bpTitle = navCachedObjective.label;
          }
          if (navDom.blueprintObjRoom && navCachedObjective) {
            var roomText = (NavGuide.ROOM_LABELS && NavGuide.ROOM_LABELS[navCachedObjective.roomId]) || "地下二层";
            if (navUiCache.bpRoom !== roomText) {
              navDom.blueprintObjRoom.textContent = roomText;
              navUiCache.bpRoom = roomText;
            }
          }
          if (navDom.blueprintObjDist && navUiCache.bpDist !== distLabel) {
            navDom.blueprintObjDist.textContent = distLabel;
            navUiCache.bpDist = distLabel;
          }
          if (navDom.blueprintRouteText && navCachedObjective) {
            var routeText = NavGuide.summarizeRouteRooms(navCachedPath, state.currentRoom, navCachedObjective.roomId);
            if (navUiCache.bpRoute !== routeText) {
              navDom.blueprintRouteText.textContent = routeText;
              navUiCache.bpRoute = routeText;
            }
          }
        }
      }
    }

    function updateHudNow(force) {
      if (!force && (Modals.isOpen("title") || Modals.isOpen("pause") || Modals.isOpen("lethal"))) {
        return;
      }
      if (force) {
        lastHudState = {};
        refreshGhostCodexCountCache();
      } else if (codexSyncAccum >= 1.5) {
        refreshGhostCodexCountCache();
      }
      var lightMode = rig.mode === "UV" ? "uv" : (rig.mode === "HALOGEN" ? "halogen" : "off");
      var holdingBreath = Boolean(isBreathHeldNow() && fear.breathExhaustedCooldown <= 0);
      var pointerLocked = Boolean(
        !shiftActive ||
        fear.dead ||
        fear.ended ||
        blueprintOpen ||
        document.pointerLockElement === renderer.domElement
      );
      var revoltRemRaw = fear.furnaceRevolt.active ? fear.furnaceRevolt.timer : 0;
      var revoltRem = Math.round(revoltRemRaw * 20) / 20;
      var revoltStep = "";
      if (fear.furnaceRevolt.active) {
        if (!fear.furnaceRevolt.uvSuppressed) {
          revoltStep = "① 右键或长按 [U] 轰出紫光爆闪压回推床";
        } else if (!fear.furnaceRevolt.doorSlammed) {
          revoltStep = "② 冲向炉口导轨按 [E] 推入炉膛砸下铸铁门！";
        } else {
          revoltStep = "③ 奔向双联锁点火控制台按 [E] 轰燃 820°C！";
        }
      }

      var clockStr = StorySpec.formatActClock(state);
      var act4Sec = Math.max(0, Math.ceil(state.act4RemainingSec || 0));
      var bpmInt = Math.round(fear.pulseBPM);
      var uvInt = Math.round(clamp(rig.uvCharge, 0, 100));
      var noisePct = Math.round(clamp(fear.noiseLevel * 100, 0, 100));
      var promptText = computeContextualPrompt(activeTarget);
      var objectiveText = computeObjectiveText(Boolean(force));
      var breathHeldQ = Math.round(fear.breathHoldElapsed * 10) / 10;
      var anyModalOpen = Modals.anyOpen() || blueprintOpen;
      var modalVisChanged = lastHudState.anyModalOpen !== anyModalOpen;
      if (modalVisChanged) {
        lastHudState.anyModalOpen = anyModalOpen;
      }
      var hoverType = activeTarget && !anyModalOpen ? resolveHoverType(activeTarget) : null;
      var hoverDist = activeTarget && !anyModalOpen ? Math.round(activeTargetDist * 10) / 10 : null;
      var crimsonQ = Math.round(clamp(typeof fear.crimsonLevel === "number" ? fear.crimsonLevel : 0, 0, 1) * 50) / 50;
      var hbPulseQ = (crimsonQ < 0.14 && bpmInt < 95)
        ? 0
        : (liveHeartbeatPulse < 0.08 ? 0 : Math.round(clamp(liveHeartbeatPulse, 0, 1) * 10) / 10);
      var modeNow = state.mode || "canonical";
      var mutedNow = Boolean(settings.muted);
      var crimsonCluesCount = StorySpec.countCrimsonClues(state);
      var ghostCodexCount = cachedGhostCodexCount;
      var ghostCodexTotal = cachedGhostCodexTotal;
      var floorNow = state.floor === 1 ? 1 : 0;
      var staminaInt = Math.round(clamp(typeof state.stamina === "number" ? state.stamina : 100, 0, 100));

      var acRaw = fear.activeChase;
      var chaseActive = Boolean(acRaw && acRaw.active);
      var chaseDistQ = chaseActive ? Math.round((acRaw.distToPlayer || 0) * 10) / 10 : 0;
      var chaseGrabRatio = chaseActive && acRaw.grabArmed && acRaw.grabMaxSec > 0 ? clamp(acRaw.grabTimer / acRaw.grabMaxSec, 0, 1) : 0;
      var chaseKey = chaseActive
        ? (acRaw.id + "|" + chaseDistQ + "|" + (acRaw.stallTimer > 0 ? 1 : 0) + "|" + (acRaw.stunTimer > 0 ? 1 : 0) + "|" + (acRaw.grabArmed ? Math.round(chaseGrabRatio * 20) : -1))
        : "off";

      resetHudDelta();
      var dirty = false;
      if (lastHudState.clockStr !== clockStr) { lastHudState.clockStr = clockStr; hudDelta.clockStr = clockStr; dirty = true; }
      if (lastHudState.act !== state.act) { lastHudState.act = state.act; hudDelta.act = state.act; dirty = true; }
      if (lastHudState.floorNow !== floorNow) { lastHudState.floorNow = floorNow; hudDelta.floor = floorNow; dirty = true; }
      if (lastHudState.staminaInt !== staminaInt) { lastHudState.staminaInt = staminaInt; hudDelta.stamina = staminaInt; dirty = true; }
      if (lastHudState.chaseKey !== chaseKey) {
        lastHudState.chaseKey = chaseKey;
        hudChaseSnap.active = chaseActive;
        if (chaseActive) {
          hudChaseSnap.id = acRaw.id;
          hudChaseSnap.pursuer = acRaw.pursuer;
          hudChaseSnap.title = acRaw.title;
          hudChaseSnap.hint = acRaw.hint;
          hudChaseSnap.dist = chaseDistQ;
          hudChaseSnap.stalled = acRaw.stallTimer > 0;
          hudChaseSnap.stunned = acRaw.stunTimer > 0;
          hudChaseSnap.bashingDoorId = acRaw.bashingDoorId || null;
          hudChaseSnap.grabArmed = Boolean(acRaw.grabArmed);
          hudChaseSnap.grabTimer = acRaw.grabTimer;
          hudChaseSnap.grabRatio = chaseGrabRatio;
          hudChaseSnap.doorsSlammed = acRaw.doorsSlammed;
        } else {
          hudChaseSnap.id = null;
          hudChaseSnap.grabArmed = false;
          hudChaseSnap.grabRatio = 0;
        }
        hudDelta.chase = hudChaseSnap;
        dirty = true;
      }
      if (lastHudState.act4Sec !== act4Sec) { lastHudState.act4Sec = act4Sec; hudDelta.act4RemainingSec = state.act4RemainingSec; dirty = true; }
      if (lastHudState.roomId !== state.currentRoom) { lastHudState.roomId = state.currentRoom; hudDelta.roomId = state.currentRoom; dirty = true; }
      if (lastHudState.bpmInt !== bpmInt) { lastHudState.bpmInt = bpmInt; hudDelta.bpm = fear.pulseBPM; dirty = true; }
      if (lastHudState.lightMode !== lightMode) { lastHudState.lightMode = lightMode; hudDelta.lightMode = lightMode; dirty = true; }
      if (lastHudState.uvInt !== uvInt) { lastHudState.uvInt = uvInt; hudDelta.uvCharge = rig.uvCharge; dirty = true; }
      if (lastHudState.noisePct !== noisePct) { lastHudState.noisePct = noisePct; hudDelta.noiseLevel = fear.noiseLevel; dirty = true; }
      if (lastHudState.promptText !== promptText || modalVisChanged) { lastHudState.promptText = promptText; hudDelta.promptText = promptText; dirty = true; }
      if (lastHudState.hoverType !== hoverType || modalVisChanged) { lastHudState.hoverType = hoverType; hudDelta.hoverType = hoverType; dirty = true; }
      if (lastHudState.hoverDist !== hoverDist || modalVisChanged) { lastHudState.hoverDist = hoverDist; hudDelta.hoverDistance = hoverDist; dirty = true; }
      if (lastHudState.crimsonQ !== crimsonQ) { lastHudState.crimsonQ = crimsonQ; hudDelta.crimsonLevel = crimsonQ; dirty = true; }
      if (lastHudState.hbPulseQ !== hbPulseQ) { lastHudState.hbPulseQ = hbPulseQ; hudDelta.heartbeatPulse = hbPulseQ; dirty = true; }
      if (lastHudState.modeNow !== modeNow) { lastHudState.modeNow = modeNow; hudDelta.mode = modeNow; dirty = true; }
      if (lastHudState.mutedNow !== mutedNow) { lastHudState.mutedNow = mutedNow; hudDelta.muted = mutedNow; dirty = true; }
      if (lastHudState.crimsonCluesCount !== crimsonCluesCount) { lastHudState.crimsonCluesCount = crimsonCluesCount; hudDelta.crimsonCluesCount = crimsonCluesCount; dirty = true; }
      if (lastHudState.ghostCodexCount !== ghostCodexCount || lastHudState.ghostCodexTotal !== ghostCodexTotal) {
        lastHudState.ghostCodexCount = ghostCodexCount;
        lastHudState.ghostCodexTotal = ghostCodexTotal;
        hudDelta.ghostCodexCount = ghostCodexCount;
        hudDelta.ghostCodexTotal = ghostCodexTotal;
        dirty = true;
      }
      if (lastHudState.objectiveText !== objectiveText) { lastHudState.objectiveText = objectiveText; hudDelta.objectiveText = objectiveText; dirty = true; }
      if (lastHudState.pointerLocked !== pointerLocked || modalVisChanged) { lastHudState.pointerLocked = pointerLocked; hudDelta.pointerLocked = pointerLocked; dirty = true; }
      if (lastHudState.holdingBreath !== holdingBreath || lastHudState.breathHeldQ !== breathHeldQ) {
        lastHudState.holdingBreath = holdingBreath;
        lastHudState.breathHeldQ = breathHeldQ;
        hudDelta.breathHolding = holdingBreath;
        hudDelta.breathHeldSec = breathHeldQ;
        dirty = true;
      }
      if (lastHudState.revoltRem !== revoltRem || lastHudState.revoltStep !== revoltStep) {
        lastHudState.revoltRem = revoltRem;
        lastHudState.revoltStep = revoltStep;
        hudDelta.revoltRemainingSec = revoltRem;
        hudDelta.revoltStepText = revoltStep;
        dirty = true;
      }

      if (dirty) {
        Modals.updateHud(hudDelta);
      }
    }

    function updatePlayerMovement(dt) {
      if (Modals.anyOpen() || blueprintOpen || fear.dead || fear.ended) {
        player.vx *= Math.exp(-14 * dt);
        player.vz *= Math.exp(-14 * dt);
        player.speed = 0;
        player.isSprinting = false;
        return;
      }

      var turnSpeed = 1.9 * settings.sensitivity;
      var arrowDx = 0;
      var arrowDy = 0;
      if (keys.ArrowLeft) {
        player.yaw += turnSpeed * dt;
        arrowDx -= turnSpeed * dt * 180;
      }
      if (keys.ArrowRight) {
        player.yaw -= turnSpeed * dt;
        arrowDx += turnSpeed * dt * 180;
      }
      if (keys.ArrowUp) {
        player.pitch = clamp(player.pitch + turnSpeed * 0.72 * dt, -1.32, 1.32);
        arrowDy -= turnSpeed * dt * 120;
      }
      if (keys.ArrowDown) {
        player.pitch = clamp(player.pitch - turnSpeed * 0.72 * dt, -1.32, 1.32);
        arrowDy += turnSpeed * dt * 120;
      }
      if (arrowDx !== 0 || arrowDy !== 0) {
        rig.addLookDelta(arrowDx, arrowDy);
      }

      var inFwd = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
      var inSide = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
      var hasMove = inFwd !== 0 || inSide !== 0;

      if (staminaPantCooldown > 0) {
        staminaPantCooldown = Math.max(0, staminaPantCooldown - dt);
      }
      if (typeof state.stamina !== "number" || !Number.isFinite(state.stamina)) {
        state.stamina = 100;
      }
      if (staminaExhausted && state.stamina >= 24) {
        staminaExhausted = false;
      }

      var holdingBreath = Boolean(isBreathHeldNow() && fear.breathExhaustedCooldown <= 0);
      var wantSprint = Boolean((keys.ShiftLeft || keys.ShiftRight) && hasMove && !pushingGurney && !holdingBreath);
      var isSprinting = Boolean(wantSprint && !staminaExhausted && state.stamina > 0);

      if (isSprinting) {
        state.stamina = Math.max(0, state.stamina - 24.0 * dt);
        if (state.stamina <= 0.1) {
          state.stamina = 0;
          staminaExhausted = true;
          isSprinting = false;
          if (staminaPantCooldown <= 0) {
            staminaPantCooldown = 3.2;
            Audio.playBreathGasp();
          }
        }
      } else {
        var recRate = hasMove ? 16.0 : 26.0;
        state.stamina = Math.min(100, state.stamina + recRate * dt);
      }
      player.isSprinting = isSprinting;

      var stillMoving = hasMove || Math.abs(player.vx) > 0.002 || Math.abs(player.vz) > 0.002;
      var movedDist = 0;
      var fx = -Math.sin(player.yaw);
      var fz = -Math.cos(player.yaw);

      if (stillMoving) {
        var maxSpeed = pushingGurney ? 1.70 : (holdingBreath ? 1.20 : (isSprinting ? 4.15 : 2.55));
        if (fear.activeChase && fear.activeChase.active && fear.activeChase.grabArmed) {
          maxSpeed *= 0.35;
        }
        var rx = Math.cos(player.yaw);
        var rz = -Math.sin(player.yaw);

        var targetVx = 0;
        var targetVz = 0;
        if (hasMove) {
          var len = Math.hypot(inFwd, inSide) || 1;
          var nf = inFwd / len;
          var ns = inSide / len;
          targetVx = (fx * nf + rx * ns) * maxSpeed;
          targetVz = (fz * nf + rz * ns) * maxSpeed;
        }

        var rmInfo = world.getRoomAt(player.x, player.z, player.feetY);
        var isWet = rmInfo && (rmInfo.subId === "C_EAST" || rmInfo.zoneId === "autopsy_wash");
        var accel = hasMove ? (isWet ? 9.5 : 16.5) : (isWet ? 7.2 : 14.0);
        if (!hasMove && steadyMovementView()) accel = 20.0;
        var blend = 1.0 - Math.exp(-accel * dt);
        player.vx += (targetVx - player.vx) * blend;
        player.vz += (targetVz - player.vz) * blend;

        var stepDx = player.vx * dt;
        var stepDz = player.vz * dt;
        var res = world.resolveMove(player.x, player.z, stepDx, stepDz, 0.28, player.feetY);
        movedDist = Math.hypot(res.x - player.x, res.z - player.z);
        player.x = res.x;
        player.z = res.z;
        player.speed = movedDist / Math.max(dt, 0.001);

        if (checkStairwellEscapeZone()) {
          return;
        }
      } else {
        player.vx = 0;
        player.vz = 0;
        player.speed = 0;
      }

      var prevFeetY = player.feetY;
      player.feetY = world.getFloorHeightAt(player.x, player.z, prevFeetY);

      var prevFloor = state.floor;
      state.floor = player.feetY < -2.10 ? 1 : 0;
      if (state.floor !== prevFloor) {
        syncAtmosphereFog();
        objectiveDirty = true;
      }
      if (movedDist > 0.0001 || Math.abs(player.feetY - prevFeetY) > 0.0001) {
        var curRmNow = world.getRoomAt(player.x, player.z, player.feetY);
        if (curRmNow) {
          state.currentRoom = curRmNow.zoneId;
        }
      }

      var walking = stillMoving && player.speed > 0.05;
      var targetBobAmp = walking && !steadyMovementView() ? (isSprinting ? 0.034 : 0.019) : 0;
      if (Math.abs(targetBobAmp - player.bobAmp) > 0.0003) {
        player.bobAmp += (targetBobAmp - player.bobAmp) * (1.0 - Math.exp(-11.0 * dt));
      } else {
        player.bobAmp = targetBobAmp;
      }

      if (walking) {
        player.bobTime += dt * (isSprinting ? 10.6 : 7.0);
        player.stepDist += movedDist;
        var stride = isSprinting ? 1.55 : 1.32;
        if (player.stepDist >= stride) {
          player.stepDist -= stride;
          var wetNow = Boolean(state.floor === 1 || state.currentRoom === "autopsy_wash" || (state.currentRoom === "corridor_b2" && player.x >= 4.0));
          var stepKind = wetNow ? "puddle" : (isSprinting ? "sprint" : "normal");
          Audio.playPlayerFootstep(stepKind, player.stepIndex++);
        }
      } else if (!hasMove && player.speed <= 0.05) {
        player.vx = 0;
        player.vz = 0;
      }
      player.y = player.feetY + EYE_HEIGHT + Math.sin(player.bobTime) * player.bobAmp;

      if (pushingGurney && state.gurneyDrawerId && !state.gurneyInFurnace) {
        var gx = player.x + fx * 1.18;
        var gz = player.z + fz * 1.18;
        var gRes = world.resolveMove(player.x, player.z, gx - player.x, gz - player.z, 0.36);
        world.setGurneyPosition(gRes.x, gRes.z, player.yaw);
        gurneySoundCooldown = Math.max(0, gurneySoundCooldown - dt);
        if (player.speed > 0.15 && gurneySoundCooldown <= 0) {
          gurneySoundCooldown = 0.32;
          tmpSoundPos.x = gRes.x;
          tmpSoundPos.y = 0.3;
          tmpSoundPos.z = gRes.z;
          Audio.playGurneyRoll(clamp(player.speed / 2.2, 0.3, 1.5), tmpSoundPos);
          tmpSoundPos.y = 0.5;
          fear.notifyNoise(0.78, tmpSoundPos, 0);
        }
        var distToRail = Math.hypot(gRes.x - (-5.20), gRes.z - (-10.20));
        if (state.currentRoom === "furnace_room" && distToRail <= 1.85) {
          dockGurneyIntoFurnace();
        }
      }

      if (gurneyColliderPendingEnable && !pushingGurney && !state.gurneyInFurnace) {
        var gCol = world.colliderMap.col_cold_gurney;
        if (gCol && !isPlayerOverlappingCollider(gCol, 0.36)) {
          gCol.blocksMove = true;
          gurneyColliderPendingEnable = false;
        }
      }

      applyCameraFromPlayer();
    }

    function updateCorpseHorrorHooks(dt) {
      if (typeof world.setDrawerCorpseState !== "function") return;
      if (state.currentRoom !== "cold_storage" && !Modals.isOpen("cctv")) {
        return;
      }
      if (state.drawers["#01"] && state.drawers["#01"].pulled && state.act >= 2) {
        corpse01State.twitch = 0.38 + 0.32 * Math.sin(state.elapsedSec * 5.2);
        corpse01State.breathPhase = state.elapsedSec * 2.1;
        world.setDrawerCorpseState("#01", corpse01State);
      }
      if (state.drawers[state.hostDrawerId] && state.drawers[state.hostDrawerId].pulled) {
        corpseHostState.breathPhase = state.elapsedSec * 2.8;
        corpseHostState.twitch = fear.dreadLevel > 0.45 ? 0.55 : 0.22;
        world.setDrawerCorpseState(state.hostDrawerId, corpseHostState);
      }
      if (state.currentRoom !== "cold_storage" || Modals.anyOpen()) {
        return;
      }
      if (state.drawers["#02"] && state.drawers["#02"].pulled) {
        var wDr02 = world.getDrawer("#02");
        if (wDr02 && wDr02.worldDoorPos) {
          var dx02 = wDr02.worldDoorPos.x - player.x;
          var dz02 = wDr02.worldDoorPos.z - player.z;
          var dist02 = Math.hypot(dx02, dz02) || 0.001;
          var dot02 = (dx02 * tmpForward.x + dz02 * tmpForward.z) / dist02;
          if (dot02 < 0.25) {
            corpseHorror.drawer02LookedAway = true;
          } else if (dot02 > 0.68 && corpseHorror.drawer02LookedAway && dist02 < 4.5) {
            corpseHorror.drawer02LookedAway = false;
            corpseHorror.drawer02Tilt = corpseHorror.drawer02Tilt <= 0 ? 36 : -32;
            world.setDrawerCorpseState("#02", { headTiltDeg: corpseHorror.drawer02Tilt, twitch: 0.85 });
            if (typeof Audio.playCervicalSnap === "function") {
              Audio.playCervicalSnap(wDr02.worldDoorPos);
            } else {
              Audio.playEyeOpenWetClick("left");
            }
            addCameraShake(0.028, 0.24);
          }
        }
      }
      if (state.drawers["#05"] && state.drawers["#05"].pulled) {
        var wDr05 = world.getDrawer("#05");
        if (wDr05 && wDr05.worldDoorPos) {
          var dx05 = wDr05.worldDoorPos.x - player.x;
          var dz05 = wDr05.worldDoorPos.z - player.z;
          var dist05 = Math.hypot(dx05, dz05) || 0.001;
          var dot05 = (dx05 * tmpForward.x + dz05 * tmpForward.z) / dist05;
          if (dist05 < 3.6) {
            corpseHorror.drawer05WatchTimer -= dt;
            if (corpseHorror.drawer05WatchTimer <= 0) {
              corpseHorror.drawer05WatchTimer = 6.2 + Math.random() * 4.2;
              Audio.playWatchReverseTick(wDr05.worldDoorPos, 4);
            }
          }
          if (!corpseHorror.drawer05SitTriggered && (state.act >= 2 || fear.dreadLevel >= 0.32) && dist05 > 1.9 && dot05 < 0.45) {
            corpseHorror.drawer05SitTriggered = true;
            corpseHorror.drawer05SitUp = 0.92;
            world.setDrawerCorpseState("#05", { sitUpFactor: 0.92, headTiltDeg: -16 });
          } else if (corpseHorror.drawer05SitUp > 0.1 && ((dot05 > 0.78 && rig.mode === "HALOGEN") || dist05 < 1.55)) {
            corpseHorror.drawer05SitUp = 0;
            world.setDrawerCorpseState("#05", { sitUpFactor: 0, bangShake: 0.75, headTiltDeg: 0 });
            Audio.playDrawerSlide("jam", wDr05.worldDoorPos);
            addCameraShake(0.052, 0.40);
            Modals.showSubtitle("#05 冷柜里的白单刚才直挺挺坐着——光束扫过的刹那轰然砸回钢板！", 4200, "danger");
          }
        }
      }
    }

    function updateSystems(dt) {
      if (shiftActive && !Modals.isOpen("title") && !Modals.isOpen("pause") && !Modals.isOpen("lethal")) {
        state.elapsedSec += dt;

        var dBooth = state.doors.D_BOOTH;
        if (dBooth) {
          if (dBooth.magLockRemaining > 0) {
            dBooth.magLockRemaining = Math.max(0, dBooth.magLockRemaining - dt);
            if (dBooth.magLockRemaining <= 0) {
              dBooth.magLockCooldown = StorySpec.META.magLockCooldownSec;
              world.setBoothMagLockVisual(false, true);
              fear.setDoorFlags({ boothMagLockActive: false });
              Audio.playMagLock("overheat", { x: 0, y: 1.36, z: 7.80 });
              Modals.showSubtitle("防爆电磁锁线圈过热强制断开！进入 30 秒冷却，切勿盲目开灯暴露！", 3800, "danger");
            }
          } else if (dBooth.magLockCooldown > 0) {
            dBooth.magLockCooldown = Math.max(0, dBooth.magLockCooldown - dt);
            if (dBooth.magLockCooldown <= 0) {
              world.setBoothMagLockVisual(false, false);
            }
          }
        }

        if (uvDockCharging) {
          var distDock = Math.hypot(player.x - (-0.55), player.z - 0.94);
          var dockHasPower = Boolean(state.breaker.aux_uv_furnace && !state.breaker.overloaded);
          if (!dockHasPower || distDock > 2.8) {
            uvDockCharging = false;
            Modals.showSubtitle(dockHasPower ? "离开充电座过远，紫外灯快充中断。" : "电源中断，紫外灯快充停止。", 2600);
          } else {
            rig.chargeFromDock(dt);
            state.uvCharge = rig.uvCharge;
            uvDockElapsed += dt;
            if (!state.flags.uvFirstCharged && rig.uvCharge >= 35) {
              state.flags.uvFirstCharged = true;
              saveGameToStorage();
            }
            fear.notifyUvDockCharging(true, uvDockElapsed);
            if (rig.uvCharge >= 99.5) {
              uvDockCharging = false;
              rig.setUvCharge(100);
              state.uvCharge = 100;
              state.flags.uvFirstCharged = true;
              Audio.playUiSound("keypad_ok");
              Modals.showSubtitle("365nm 紫外勘验灯充满 100%！用 [U] 爆闪照亮左侧水池墙砖，或到药柜查看显影记录。", 4800, "uv");
              saveGameToStorage();
            }
          }
        }

        if (frameElevState) {
          var elNow = frameElevState;
          var prevElevFl = state.flags.elevatorFloor;
          state.flags.elevatorFloor = elNow.currentFloor;
          if (world.doors.D_B2_ELEVATOR && state.doors.D_B2_ELEVATOR) {
            state.doors.D_B2_ELEVATOR.locked = Boolean(world.doors.D_B2_ELEVATOR.locked);
            state.doors.D_B2_ELEVATOR.open = Boolean(world.doors.D_B2_ELEVATOR.open);
          }
          if (world.doors.D_B3_ELEVATOR && state.doors.D_B3_ELEVATOR) {
            state.doors.D_B3_ELEVATOR.locked = Boolean(world.doors.D_B3_ELEVATOR.locked);
            state.doors.D_B3_ELEVATOR.open = Boolean(world.doors.D_B3_ELEVATOR.open);
          }
          if (prevElevFl !== elNow.currentFloor && !elNow.moving) {
            objectiveDirty = true;
            saveGameToStorage();
          }
        }

        if (fear.activeChase && fear.activeChase.active) {
          var acId = fear.activeChase.id;
          if (acId === "CHASE_3_OLD_MORGUE") {
            if (state.currentRoom === "b3_ash_vault" && !state.flags.chase3EnteredVault) {
              state.flags.chase3EnteredVault = true;
              objectiveDirty = true;
            }
            if (state.floor === 0 && state.currentRoom !== "b2_b3_stairwell") {
              fear.stopChase(true, "b2_stair_escape");
              var c3StairDoneSeal = Boolean(state.flags.sealStamped && state.boundSealDrawerId);
              if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
                Modals.showRadioCallout(
                  "老周对讲机 · CH-02",
                  c3StairDoneSeal
                    ? "你冲上 B2 了！好险！封炉符已经盖好印，确保值班室 BR-C 通电后立刻去北廊开丙号焚化炉防爆门！"
                    : "你冲上 B2 了！好险！核齐六格冷柜三联铁证后去旧告别厅火盆盖印，然后开启丙号焚化炉防爆门！",
                  6000
                );
              } else {
                var c3Msg = c3StairDoneSeal
                  ? "已逃回 B2 层甩脱黑水司炉！封炉符已开印，速去北廊开启【丙号焚化炉防爆双开门】！"
                  : "已逃回 B2 层甩脱黑水司炉！核齐六格冷柜三联铁证后前往旧告别厅火盆盖印绑定主煞！";
                Modals.showSubtitle(c3Msg, 5400, "relief");
              }
            }
          } else if (acId === "CHASE_2_PUMP_LIFT" && state.flags.elevatorPowered && state.floor === 0 && state.currentRoom !== "b2_b3_stairwell" && state.currentRoom !== "b2_b3_elevator") {
            fear.stopChase(true, "b2_stair_fallback");
            if (state.flags.zhouSaved && typeof Modals.showRadioCallout === "function") {
              Modals.showRadioCallout("老周对讲机 · CH-02", "沿步梯杀回 B2 也成了！货梯已经通电待命——快去一号冷库补齐三联取证，再去西廊开旧告别厅！", 6000);
            } else {
              Modals.showSubtitle("成功逃回 B2 停尸层！先赴一号冷库补齐三联法医验尸，再去西廊开旧告别厅！", 5000, "relief");
            }
          }
        }

        if (state.act >= 4 && !state.flags.intercomAnswered) {
          intercomRingCooldown -= dt;
          if (intercomRingCooldown <= 0) {
            intercomRingCooldown = 6.5;
            Audio.playIntercomRing({ x: -6.96, y: 1.42, z: 0.20 });
          }
        }

        if (scanPulseCooldown > 0) {
          scanPulseCooldown = Math.max(0, scanPulseCooldown - dt);
        }
        if (drawerBangFeedbackCooldown > 0) {
          drawerBangFeedbackCooldown = Math.max(0, drawerBangFeedbackCooldown - dt);
        }

        waterDripTimer -= dt;
        if (waterDripTimer <= 0) {
          waterDripTimer = 4.2 + Math.random() * 5.0;
          tmpSoundPos.x = player.x + (Math.random() - 0.5) * 6.0;
          tmpSoundPos.y = player.feetY + 2.6;
          tmpSoundPos.z = player.z + (Math.random() - 0.5) * 6.0;
          Audio.playWaterDrip(tmpSoundPos);
        }

        if (state.act >= 5 && !fear.ended && !Modals.anyOpen() && !blueprintOpen) {
          state.act4RemainingSec = Math.max(0, state.act4RemainingSec - dt);
          state.clockStr = StorySpec.formatActClock(state);
          if (state.act4RemainingSec <= 0) {
            fear.notifyTimeout0400({ allowAfterCremation: true });
          }
        }
        if (checkStairwellEscapeZone()) {
          return;
        }

        var openDrawers = 0;
        for (var i = 0; i < StorySpec.DRAWERS.length; i++) {
          var dObj = state.drawers[StorySpec.DRAWERS[i].id];
          if (dObj && dObj.pulled) openDrawers += 1;
        }

        var inCctv = Modals.isOpen("cctv");
        var inAutopsy = Modals.isOpen("forensic");
        var inLedger = Modals.isOpen("ledger");
        var holdingBreath = isBreathHeldNow();
        var rmMeta = StorySpec.ROOM_META[state.currentRoom] || StorySpec.ROOM_META.guard_booth;
        var effectiveLight = inCctv && rig.mode !== "UV" ? "DARK_STEALTH" : rig.getLightState();
        var sprintingNow = Boolean(player.isSprinting && player.speed > 2.4);

        fearFramePos.x = player.x;
        fearFramePos.y = player.y;
        fearFramePos.z = player.z;
        fearFrameInput.playerFeetY = player.feetY;
        fearFrameFwd.x = tmpForward.x;
        fearFrameFwd.y = tmpForward.y;
        fearFrameFwd.z = tmpForward.z;
        fearFrameInput.room = state.currentRoom;
        fearFrameInput.lightState = effectiveLight;
        fearFrameInput.isMoving = player.speed > 0.2;
        fearFrameInput.moveSpeed = player.speed;
        fearFrameInput.isSprinting = sprintingNow;
        fearFrameInput.isHoldingBreath = holdingBreath;
        fearFrameInput.inFloodedEast = state.currentRoom === "corridor_b2" && player.x >= 4.0;
        fearFrameInput.pushingGurney = pushingGurney;
        fearFrameInput.inAutopsyModal = inAutopsy;
        fearFrameInput.inCctvModal = inCctv;
        fearFrameInput.inClipboardModal = inLedger;
        fearFrameInput.openDrawerCount = openDrawers;
        fearFrameInput.powerOutage = Boolean(state.breaker.overloaded);
        fearFrameInput.coldCompressorOn = Boolean(state.breaker.cold_compressor && !state.breaker.overloaded);
        fearFrameInput.corridorLightingOn = Boolean(state.breaker.corridor_lighting && !state.breaker.overloaded);
        fearFrameInput.boothMagLockActive = Boolean(state.doors.D_BOOTH && state.doors.D_BOOTH.magLockRemaining > 0);
        fearFrameInput.coldInnerBoltLocked = Boolean(state.doors.D_COLD_MAIN && state.doors.D_COLD_MAIN.insideBolted);
        fearFrameInput.brazierLit = Boolean(state.flags.brazierLit);
        fearFrameInput.uvReady = Boolean(StorySpec.hasItem(state, "item_uv_lamp") && rig && rig.uvCharge >= 50);
        fearFrameInput.uvCharge = rig ? rig.uvCharge : 0;

        fear.update(dt, fearFrameInput);

        updateCorpseHorrorHooks(dt);

        state.uvCharge = rig.uvCharge;
        rigFrameInput.moveSpeed = player.speed;
        rigFrameInput.isSprinting = sprintingNow;
        rigFrameInput.pulseBPM = fear.pulseBPM;
        rigFrameInput.isHoldingBreath = holdingBreath && fear.breathExhaustedCooldown <= 0;
        rigFrameInput.breathHoldRatio = clamp(fear.breathHoldElapsed / StorySpec.META.breathMaxSec, 0, 1);
        rigFrameInput.breathExhausted = fear.breathExhaustedCooldown > 2.5;
        rigFrameInput.room = state.currentRoom;
        rigFrameInput.inColdRoom = state.currentRoom === "cold_storage";
        rigFrameInput.roomTemperature = rmMeta.ambientTempC;
        rigFrameInput.powerOutage = Boolean(state.breaker.overloaded);
        rigFrameInput.dreadLevel = fear.dreadLevel;
        rigFrameInput.stage = fear.stage;
        rigFrameInput.hideOverlay = Modals.anyOpen() || blueprintOpen;
        rig.update(dt, rigFrameInput);

        var hbPhase = rig.heartbeatPhase || 0;
        var hbLub = hbPhase < 0.16 ? Math.sin((hbPhase / 0.16) * Math.PI) : 0;
        var hbDub = hbPhase >= 0.22 && hbPhase < 0.36 ? Math.sin(((hbPhase - 0.22) / 0.14) * Math.PI) * 0.72 : 0;
        liveHeartbeatPulse = clamp(hbLub + hbDub, 0, 1);

        var crimsonNow = clamp(typeof fear.crimsonLevel === "number" ? fear.crimsonLevel : 0, 0, 1);
        var isNightmareMode = state.mode === "nightmare";
        if (typeof world.setCrimsonAtmosphere === "function") {
          worldCrimsonPayload.intensity = crimsonNow;
          worldCrimsonPayload.alarmActive = Boolean(state.act >= 5 || fear.stage >= 2 || (fear.activeChase && fear.activeChase.active) || fear.furnaceRevolt.active || state.breaker.overloaded);
          worldCrimsonPayload.nightmare = isNightmareMode;
          world.setCrimsonAtmosphere(worldCrimsonPayload);
        }
        if (typeof rig.setCrimsonOverlay === "function") {
          rigCrimsonPayload.intensity = crimsonNow;
          rigCrimsonPayload.heartbeatPulse = liveHeartbeatPulse;
          rigCrimsonPayload.nightmare = isNightmareMode;
          rig.setCrimsonOverlay(rigCrimsonPayload);
        }
        if (typeof CCTV.setCrimsonAlert === "function") {
          CCTV.setCrimsonAlert(crimsonNow, isNightmareMode);
        }
        if (typeof Audio.setCrimsonAlarm === "function") {
          Audio.setCrimsonAlarm(crimsonNow);
        }

        Audio.setListener(camera.position, tmpForward, tmpUp);
        Audio.update(dt);
        Modals.tick(dt);
        if (typeof Modals.tickHudAtmosphere === "function") {
          hudAtmosPayload.bpm = Math.round(fear.bpm || 68);
          hudAtmosPayload.dread = fear.dreadLevel || 0;
          hudAtmosPayload.crimson = crimsonNow;
          hudAtmosPayload.chaseActive = Boolean(fear.activeChase && fear.activeChase.active);
          hudAtmosPayload.roomTemp = rmMeta ? rmMeta.ambientTempC : 14;
          Modals.tickHudAtmosphere(dt, hudAtmosPayload);
        }

        autosaveTimer += dt;
        if (autosaveTimer >= 15.0) {
          if (saveDirty && !fear.dead && !fear.ended && !state.endingId && fear.stage < 2 && !(fear.activeChase && fear.activeChase.active) && !fear.furnaceRevolt.active && !fear.activeSequence && !Modals.isOpen("choice")) {
            autosaveTimer = 0;
            saveGameToStorage();
          } else {
            autosaveTimer = 11.0;
          }
        }
      } else {
        rigIdleInput.room = state.currentRoom;
        rig.update(dt, rigIdleInput);
      }

      syncPlayerAvatarPose();
      worldFrameInput.playerPos = camera.position;
      worldFrameInput.playerForward = tmpForward;
      world.update(dt, worldFrameInput);

      cctvFrameInput.modalOpen = Modals.isOpen("cctv");
      cctvFrameInput.inGuardBooth = state.currentRoom === "guard_booth";
      cctvFrameInput.monitorVisible = state.currentRoom === "guard_booth";
      cctvFrameInput.simTimeSeconds = computeSimTimeSeconds();
      CCTV.update(dt, cctvFrameInput);
    }

    Modals.init({
      getState: function () {
        return state;
      },
      getGhostCodex: getGhostCodexSnapshot,
      audio: Audio,
      fear: fear,
      cctv: CCTV,
      rig: rig,
      world: world,
      callbacks: {
        getGhostCodex: getGhostCodexSnapshot,
        onStartShift: function (optsOrMode) {
          startNewShift(optsOrMode);
        },
        onContinueShift: function () {
          continueSavedShift();
        },
        onRetryCheckpoint: function () {
          retryActCheckpoint();
        },
        onReturnToTitle: function () {
          if (saveDirty) flushSaveGameToStorage();
          if (deferredSaveTimer !== null) {
            clearTimeout(deferredSaveTimer);
            deferredSaveTimer = null;
          }
          shiftActive = false;
          pushingGurney = false;
          uvDockCharging = false;
          keys = {};
          pointerDragging = false;
          pointerLockPending = false;
          wasPointerLocked = false;
          blueprintOpen = false;
          blueprintViewFloor = 0;
          chaseCheckpointSnapshot = null;
          lastDiedDuringChase = false;
          pendingChaseAfterNote = null;
          staminaExhausted = false;
          staminaPantCooldown = 0;
          if (navDom.blueprintModal) navDom.blueprintModal.hidden = true;
          if (typeof Modals.syncToastLayerState === "function") Modals.syncToastLayerState();
          clearModalBreathHold();
          lightModeBeforeCctv = null;
          Audio.stopAllTransient();
          Audio.setBreathMuffle(false);
          if (typeof Audio.setNightmareAudioMode === "function") {
            Audio.setNightmareAudioMode(false);
          }
          resetTransientWorldAndUi();
          fear.reset({ seed: state.seed, hostDrawerId: state.hostDrawerId, act: 1, mode: "canonical" });
          enterTitleDiorama();
          sceneRenderNeeded = true;
        },
        onTitleHover: function (camTag) {
          titleDiorama.hoverTag = camTag || "idle";
        },
        onCheckHasSave: function () {
          return hasSavedShift();
        },
        onSettingsChanged: function (s) {
          if (s) {
            if (typeof s.volume === "number") settings.volume = s.volume;
            if (typeof s.muted === "boolean") settings.muted = s.muted;
            if (typeof s.sensitivity === "number") settings.sensitivity = s.sensitivity;
          }
        },
        onCameraShake: function (amp, dur) {
          addCameraShake(amp, dur);
        },
        onModalStateChange: function (snap, modalId, isNowOpen) {
          if (isNowOpen) {
            if (modalId === "pause" || modalId === "title" || modalId === "lethal") {
              hadPointerLockBeforeModal = false;
            } else if (!hadPointerLockBeforeModal) {
              hadPointerLockBeforeModal = document.pointerLockElement === renderer.domElement || wasPointerLocked;
            }
            wasPointerLocked = false;
            pendingLookX = 0;
            pendingLookY = 0;
            clearMovementKeys();
            cancelRigUvHold();
            if (modalId === "pause" || modalId === "title" || modalId === "lethal") {
              clearModalBreathHold();
            }
          } else {
            sceneRenderNeeded = true;
            if (modalId === "pause" || modalId === "title" || modalId === "lethal") {
              clearModalBreathHold();
            }
          }
          if (modalId === "forensic" && isNowOpen && snap.activeForensicMode === "autopsy") {
            lightModeBeforeAutopsy = rig.mode === "OFF" ? "OFF" : "HALOGEN";
          }
          if (modalId === "forensic" && !isNowOpen) {
            if (lightModeBeforeAutopsy !== null) {
              if (rig.mode !== lightModeBeforeAutopsy) rig.setMode(lightModeBeforeAutopsy);
              lightModeBeforeAutopsy = null;
            }
            world.setPeepSlotOpen(false, false);
            modalBreathButtonHeld = false;
            if (pendingChaseAfterNote === "CHASE_1_ARCHIVE" && !state.flags.chase1Done && !fear.dead && !fear.ended) {
              pendingChaseAfterNote = null;
              launchArchiveChase1();
            }
          }
          if (modalId === "cctv" && !isNowOpen) {
            modalBreathButtonHeld = false;
            fear.notifyCctvState(false, CCTV.activeChannel);
            if (lightModeBeforeCctv && !fear.dead && !fear.ended) {
              rig.setMode(lightModeBeforeCctv);
            }
            lightModeBeforeCctv = null;
          }
          if (modalId === "ledger") {
            fear.notifyClipboardToggle(isNowOpen, fear.clipboardOpenSec, state.currentRoom);
          }
          if (!Modals.anyOpen()) {
            blurActiveControl();
          }
          void snap;
        },
        onAllModalsClosed: function () {
          blurActiveControl();
          sceneRenderNeeded = true;
          if (hadPointerLockBeforeModal) {
            hadPointerLockBeforeModal = false;
            requestCanvasPointerLock();
          }
          updateInteractionRaycast(true);
          updateHudNow(true);
        },
        onShroudPeeled: function (drawerId, stageIdx) {
          fear.notifyAutopsyPeel(stageIdx, drawerId, false);
        },
        onForensicEvidenceLogged: function () {
          objectiveDirty = true;
          saveDirty = true;
          saveGameToStorage();
        },
        onAutopsyLightMode: function (mode) {
          if (lightModeBeforeAutopsy === null) return;
          suppressRigModeAudio = true;
          try {
            if (mode === "uv" && rig.uvUnlocked && rig.uvCharge >= 1) {
              rig.setMode("UV");
            } else if (mode === "halogen") {
              rig.setMode("HALOGEN");
            } else {
              rig.setMode("OFF");
            }
          } finally {
            suppressRigModeAudio = false;
          }
          updateHudNow(false);
        },
        onScareTriggered: function (scareId) {
          if (state.scaresTriggered.indexOf(scareId) === -1) {
            state.scaresTriggered.push(scareId);
          }
          notifyGhostEncounterCodex(scareId, null);
          if (scareId === "A2") {
            if (fear.oneShotPlayed) {
              fear.oneShotPlayed.A2 = true;
            }
            if (!fear.activeSequence || fear.activeSequence.type !== "A2_MIRROR_TEST") {
              fear.activeSequence = { type: "A2_MIRROR_TEST", elapsed: 0, holdSec: 0 };
            }
            fear.dreadLevel = Math.max(fear.dreadLevel || 0, 0.78);
            fear.pulseBPM = Math.max(fear.pulseBPM || 68, 128);
            if (typeof Audio.playWetRattle === "function") {
              Audio.playWetRattle(camera.position, 0.85);
            }
            addCameraShake(0.052, 0.45);
          } else if (scareId === "A1") {
            if (fear.oneShotPlayed) {
              fear.oneShotPlayed.A1 = true;
            }
            fear.dreadLevel = Math.max(fear.dreadLevel || 0, 0.68);
            fear.pressure = Math.min(100, (fear.pressure || 0) + 16);
            fear.pulseBPM = Math.max(fear.pulseBPM || 68, 118);
            if (typeof Audio.playBoneCrack === "function") {
              Audio.playBoneCrack(camera.position, 0.72);
            }
            addCameraShake(0.042, 0.35);
          }
        },
        onA2Survived: function () {
          if (typeof fear.notifyA2Survived === "function") {
            fear.notifyA2Survived();
          } else if (fear.activeSequence && fear.activeSequence.type === "A2_MIRROR_TEST") {
            fear.activeSequence = null;
          }
        },
        onA2Failed: function () {
          if (typeof fear.notifyA2Failed === "function") {
            fear.notifyA2Failed();
          } else {
            fear.triggerScare("E2", { reason: "A2_mirror_failed", force: true });
          }
        },
        onLoadCorpseOntoGurney: function (drawerId) {
          loadCorpseOntoGurney(drawerId);
        },
        onPushDrawerShut: function (drawerId) {
          var norm = StorySpec.normalizeDrawerId(drawerId);
          var dSt = state.drawers[norm];
          if (dSt) {
            dSt.pulled = false;
            dSt.pullProgress = 0;
          }
          if (norm === "#05") {
            corpseHorror.drawer05SitTriggered = false;
            corpseHorror.drawer05SitUp = 0;
          }
          if (drawerRimTimers[norm]) {
            clearTimeout(drawerRimTimers[norm]);
            delete drawerRimTimers[norm];
          }
          var closeRes = fear.notifyDrawerClosed(norm);
          if (closeRes && closeRes.delayedByFingers) {
            addCameraShake(0.036, 0.28);
            world.triggerDrawerRimScare(norm, true);
            world.setDrawerPull(norm, 0.14, false);
            drawerRimTimers[norm] = setTimeout(function () {
              delete drawerRimTimers[norm];
              world.triggerDrawerRimScare(norm, false);
              if (shiftActive && state.drawers[norm] && !state.drawers[norm].pulled) {
                world.setDrawerPull(norm, 0.0, false);
                Audio.playDrawerSlide("close");
              }
            }, Math.round((closeRes.delaySec || 0.6) * 1000));
          } else {
            world.setDrawerPull(norm, 0.0, false);
            Audio.playDrawerSlide("close");
          }
        },
        onBreakerChanged: function (br) {
          world.setBreakerSwitches(br);
          syncAtmosphereFog();
          CCTV.setPowered(Boolean(br.booth_lock_cctv && !br.overloaded));
          if ((!br.booth_lock_cctv || br.overloaded) && state.doors && state.doors.D_BOOTH && state.doors.D_BOOTH.magLockRemaining > 0) {
            state.doors.D_BOOTH.magLockRemaining = 0;
            world.setBoothMagLockVisual(false, state.doors.D_BOOTH.magLockCooldown > 0);
            fear.setDoorFlags({ boothMagLockActive: false });
            Audio.playMagLock("release", { x: 0, y: 1.36, z: 7.80 });
            Modals.showSubtitle("BR-A 断电，值班室电磁门锁瞬间失磁释放！", 3200, "danger");
          }
          if (!br.cold_compressor) {
            world.setColdTempDisplay(6.2, true);
            CCTV.setColdTempAlarm(true, "+6.2°C");
          } else if (state.flags.freonValveReset) {
            world.setColdTempDisplay(-4.0, false);
            CCTV.setColdTempAlarm(false);
          }
          if (!Audio.powerOnline && (br.booth_lock_cctv || br.cold_compressor || br.aux_uv_furnace || br.corridor_lighting)) {
            Audio.triggerPowerRestore({ x: 3.0, y: 1.5, z: 9.6 });
          }
          objectiveDirty = true;
          saveDirty = true;
          saveGameToStorage();
        },
        onBreakerOverload: function (br) {
          world.setBreakerSwitches(br);
          syncAtmosphereFog();
          CCTV.setPowered(false);
          if (state.doors && state.doors.D_BOOTH && state.doors.D_BOOTH.magLockRemaining > 0) {
            state.doors.D_BOOTH.magLockRemaining = 0;
            world.setBoothMagLockVisual(false, state.doors.D_BOOTH.magLockCooldown > 0);
            fear.setDoorFlags({ boothMagLockActive: false });
          }
          rig.triggerBrownout(0.55);
          addCameraShake(0.055, 0.48);
          fear.notifyNoise(0.85, { x: 3.0, y: 1.5, z: 9.6 }, 18);
          objectiveDirty = true;
        },
        onCabinetUnlocked: function () {
          world.setMedCabinetOpen(true);
          world.setPickupVisible("item_blank_seal", false);
          if (typeof world.setInteractableEnabled === "function") {
            world.setInteractableEnabled("wash_med_cabinet", false);
          }
          state.flags.archiveKeyTaken = true;
          rig.unlockSpareCapacitor();
          state.hasUvCapacitorUpgrade = true;
          Audio.playUiSound("keypad_ok");
          objectiveDirty = true;
          saveGameToStorage();
        },
        onBrazierLit: function () {
          world.setBrazierLit(true);
          world.setPickupVisible("item_furnace_key", false);
          state.flags.oldMorgueKeyTaken = true;
          fear.notifyBrazierLit();
          objectiveDirty = true;
          saveGameToStorage();
        },
        onSealStamped: function (drawerId) {
          state.boundSealDrawerId = drawerId;
          state.flags.sealStamped = true;
          objectiveDirty = true;
          saveGameToStorage();
        },
        onPeepSlotThreatSlam: function () {
          addCameraShake(0.062, 0.45);
          if (state.doors && state.doors.D_BOOTH && state.doors.D_BOOTH.magLockRemaining > 0) {
            state.doors.D_BOOTH.magLockRemaining = Math.max(0, state.doors.D_BOOTH.magLockRemaining * 0.6);
          }
        },
        onValveAdjusted: function (which, pressureMPa) {
          world.setFurnaceState({
            spinValveA: which === "A",
            spinValveB: which === "B",
            pressureMPa: pressureMPa
          });
          checkFurnacePressureBalanced();
        },
        onCCTVChannelChanged: function (camId) {
          fear.notifyCctvState(true, camId);
          CCTV.update(0.1, {
            renderer: renderer,
            scene: scene,
            modalOpen: Modals.isOpen("cctv"),
            inGuardBooth: state.currentRoom === "guard_booth",
            forceRender: true,
            simTimeSeconds: computeSimTimeSeconds()
          });
        },
        onD1Survived: function () {
          if (typeof fear.notifyD1Survived === "function") {
            fear.notifyD1Survived();
          } else if (fear.activeSequence && fear.activeSequence.type === "D1_CAM04_BETRAYAL") {
            fear.activeSequence = null;
          }
          markD1SurvivedState();
        },
        onD1BetrayalBreach: function () {
          state.flags.d1BetrayalActive = false;
          CCTV.setBetrayalActive(false);
          fear.triggerScare("E3", { reason: "D1_breach", force: true });
        },
        onTriggerMagLock: function () {
          triggerBoothMagLock();
        },
        onDrawerRuledOut: function () {
          fear.notifyCorpseExcluded();
        },
        onLedgerLongReadOutsideBooth: function () {
        },
        onLedgerClosedAfterLongRead: function () {
          fear.notifyClipboardToggle(false, 8.0, state.currentRoom);
        }
      }
    });

    function bindInputEvents() {
      global.addEventListener("resize", function () {
        var nw = Math.max(320, global.innerWidth || 1280);
        var nh = Math.max(240, global.innerHeight || 800);
        viewportWidth = nw;
        viewportHeight = nh;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        applyRendererResolution(nw, nh);
        sceneRenderNeeded = true;
      });

      global.addEventListener("pagehide", function () {
        if (saveDirty) flushSaveGameToStorage();
      });
      global.addEventListener("beforeunload", function () {
        if (saveDirty) flushSaveGameToStorage();
      });

      global.addEventListener("keydown", function (ev) {
        Audio.unlock();
        var code = resolveKeyCode(ev);
        if ((fear.dead || fear.ended) && !Modals.isOpen("lethal")) {
          if (code === "Escape" || code === "Tab" || code === "KeyH" || code === "KeyJ" || code === "Space") {
            ev.preventDefault();
          }
          return;
        }
        var blockedModal = Modals.isOpen("title") || Modals.isOpen("pause") || Modals.isOpen("lethal");
        if (code === "KeyM" && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !isTextInputFocused()) {
          ev.preventDefault();
          toggleAudioMuteHotkey();
          return;
        }
        if (blueprintOpen) {
          if (!ev.repeat && !isTextInputFocused()) {
            if (code === "Escape" || code === "KeyV") {
              ev.preventDefault();
              setBlueprintOpen(false);
            } else if (code === "KeyG") {
              ev.preventDefault();
              toggleRouteGuide();
            }
          }
          return;
        }
        if (code === "Space" && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !blockedModal && !fear.dead && !fear.ended && !isTextInputFocused()) {
          keys.Space = true;
        }
        if (Modals.handleKeyDown(ev)) {
          return;
        }
        if (Modals.anyOpen() || fear.dead || fear.ended) {
          return;
        }
        if (ev.ctrlKey || ev.metaKey || ev.altKey) {
          return;
        }
        if (code === "KeyG" && !ev.repeat) {
          ev.preventDefault();
          toggleRouteGuide();
          return;
        }
        if (code === "KeyV" && !ev.repeat) {
          ev.preventDefault();
          toggleBlueprintModal();
          return;
        }
        if (code) {
          keys[code] = true;
        }

        if (code === "Space" || code === "ArrowUp" || code === "ArrowDown" || code === "ArrowLeft" || code === "ArrowRight") {
          ev.preventDefault();
        }

        if (code === "KeyE" && !ev.repeat) {
          ev.preventDefault();
          updateInteractionRaycast(true);
          if (activeTarget) {
            if (executeInteraction(activeTarget)) {
              objectiveDirty = true;
              saveDirty = true;
            }
          } else if (pushingGurney) {
            stopPushingGurney(false);
          }
          return;
        }

        if (code === "KeyF" && !ev.repeat) {
          ev.preventDefault();
          rig.onHalogenKeyDown();
          return;
        }

        if (code === "KeyU" && !ev.repeat) {
          ev.preventDefault();
          if (!rig.uvUnlocked) {
            Audio.playUiSound("keypad_err");
            Modals.showSubtitle("尚未取得【365nm 法医紫外勘验灯】（位于解剖洗消间洗手槽充电座）。", 3200, "uv");
            return;
          }
          if (rig.uvCharge < 1) {
            Audio.playUiSound("keypad_err");
            Modals.showSubtitle("365nm 紫外电容电量耗尽（0%），请返回洗消间通电快充座补电！", 3200, "uv");
            return;
          }
          rig.onUvKeyDown();
          return;
        }

        if (code === "KeyC" && !ev.repeat) {
          ev.preventDefault();
          if (state.currentRoom === "guard_booth") {
            openCctvWithRigSync();
          } else {
            Modals.showSubtitle("仅限在【值班监控室】内可快捷查看四路黑白 CRT 监控。", 2800);
          }
          return;
        }

        if (code === "KeyR" && !ev.repeat) {
          ev.preventDefault();
          triggerEnvironmentalScanPulse();
          return;
        }
      });

      if (navDom.hudGuideBtn) {
        navDom.hudGuideBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          toggleRouteGuide();
        });
      }
      if (navDom.minimapGuideBtn) {
        navDom.minimapGuideBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          toggleRouteGuide();
        });
      }
      if (navDom.blueprintToggleBtn) {
        navDom.blueprintToggleBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          toggleRouteGuide();
        });
      }
      if (navDom.blueprintTabB2) {
        navDom.blueprintTabB2.addEventListener("click", function (ev) {
          ev.stopPropagation();
          setBlueprintFloor(0);
        });
      }
      if (navDom.blueprintTabB3) {
        navDom.blueprintTabB3.addEventListener("click", function (ev) {
          ev.stopPropagation();
          setBlueprintFloor(1);
        });
      }
      if (navDom.hudMapBtn) {
        navDom.hudMapBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          toggleBlueprintModal();
        });
      }
      if (navDom.minimapCanvas) {
        navDom.minimapCanvas.addEventListener("click", function (ev) {
          ev.stopPropagation();
          setBlueprintOpen(true);
        });
      }
      if (navDom.minimapExpandBtn) {
        navDom.minimapExpandBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          setBlueprintOpen(true);
        });
      }
      if (navDom.blueprintCloseBtn) {
        navDom.blueprintCloseBtn.addEventListener("click", function () {
          setBlueprintOpen(false);
        });
      }
      if (navDom.blueprintResumeBtn) {
        navDom.blueprintResumeBtn.addEventListener("click", function () {
          setBlueprintOpen(false);
        });
      }
      if (navDom.blueprintModal) {
        navDom.blueprintModal.addEventListener("click", function (ev) {
          if (ev.target === navDom.blueprintModal) {
            setBlueprintOpen(false);
          }
        });
      }
      syncGuideButtonsUi();

      global.addEventListener("keyup", function (ev) {
        var code = resolveKeyCode(ev);
        if (code) {
          keys[code] = false;
        }
        Modals.handleKeyUp(ev);
        if (code === "KeyU") {
          if (!Modals.anyOpen() && !blueprintOpen && !fear.dead && !fear.ended) {
            rig.onUvKeyUp();
          } else {
            cancelRigUvHold();
          }
        }
      });

      global.addEventListener("blur", function () {
        keys = {};
        clearMovementKeys();
        player.vx = 0;
        player.vz = 0;
        player.speed = 0;
        player.isSprinting = false;
        pointerDragging = false;
        pointerLockPending = false;
        clearModalBreathHold();
        cancelRigUvHold();
      });

      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          keys = {};
          clearMovementKeys();
          player.vx = 0;
          player.vz = 0;
          player.speed = 0;
          player.isSprinting = false;
          pointerDragging = false;
          pointerLockPending = false;
          wasPointerLocked = false;
          if (blueprintOpen) {
            blueprintOpen = false;
            if (navDom.blueprintModal) navDom.blueprintModal.hidden = true;
            if (typeof Modals.syncToastLayerState === "function") Modals.syncToastLayerState();
          }
          clearModalBreathHold();
          cancelRigUvHold();
          if (shiftActive && !fear.dead && !fear.ended && !Modals.isOpen("title") && !Modals.isOpen("lethal") && !Modals.isOpen("pause")) {
            Modals.openPauseMenu();
          }
        } else {
          lastFrameTime = performance.now();
          sceneRenderNeeded = true;
        }
      });

      var domEl = renderer.domElement;

      document.addEventListener("pointerlockchange", function () {
        if (pointerLockTimerId !== null) {
          clearTimeout(pointerLockTimerId);
          pointerLockTimerId = null;
        }
        pointerLockPending = false;
        pointerDragging = false;
        var lockedNow = document.pointerLockElement === domEl;
        var lostLock = wasPointerLocked && !lockedNow;
        wasPointerLocked = lockedNow;
        if (lockedNow) {
          pointerLockSpikeSkip = 2;
          blurActiveControl();
        } else {
          clearMovementKeys();
          player.isSprinting = false;
          if (lostLock && shiftActive && !Modals.anyOpen() && !blueprintOpen && !fear.dead && !fear.ended && !document.hidden) {
            Modals.openPauseMenu();
          }
        }
        updateHudNow(true);
      });

      document.addEventListener("pointerlockerror", function () {
        if (pointerLockTimerId !== null) {
          clearTimeout(pointerLockTimerId);
          pointerLockTimerId = null;
        }
        pointerLockPending = false;
        updateHudNow(true);
      });

      global.addEventListener("contextmenu", function (ev) {
        if (shiftActive && !Modals.anyOpen() && !blueprintOpen && !fear.dead && !fear.ended) {
          ev.preventDefault();
        }
      });

      global.addEventListener("mousedown", function (ev) {
        if (ev.button !== 2) return;
        if (!shiftActive || Modals.anyOpen() || blueprintOpen || fear.dead || fear.ended) return;
        var tgt = ev.target;
        if (tgt && tgt.closest && tgt.closest("button, input, textarea, select, a")) return;
        Audio.unlock();
        ev.preventDefault();
        rig.onRightClickFlash();
      });

      domEl.addEventListener("contextmenu", function (ev) {
        ev.preventDefault();
      });

      domEl.addEventListener("mousedown", function (ev) {
        Audio.unlock();
        if (Modals.anyOpen() || blueprintOpen || fear.dead || fear.ended) return;
        blurActiveControl();
        if (ev.button === 2) {
          ev.preventDefault();
          return;
        }
        if (ev.button === 0) {
          if (document.pointerLockElement !== domEl) {
            pointerDragging = true;
            lastPointerX = ev.clientX;
            lastPointerY = ev.clientY;
            requestCanvasPointerLock();
          }
        }
      });

      global.addEventListener("mouseup", function () {
        pointerDragging = false;
        modalBreathButtonHeld = false;
      });

      global.addEventListener("mousemove", function (ev) {
        if (Modals.anyOpen() || blueprintOpen || fear.dead || fear.ended) return;
        if (document.pointerLockElement === domEl) {
          if (pointerLockSpikeSkip > 0) {
            var skipIdx = pointerLockSpikeSkip;
            pointerLockSpikeSkip -= 1;
            if (skipIdx === 2 || Math.hypot(ev.movementX || 0, ev.movementY || 0) > 120) {
              return;
            }
          }
          pendingLookX += clamp(ev.movementX || 0, -160, 160);
          pendingLookY += clamp(ev.movementY || 0, -160, 160);
        } else if (pointerDragging && !pointerLockPending) {
          var dx = ev.clientX - lastPointerX;
          var dy = ev.clientY - lastPointerY;
          lastPointerX = ev.clientX;
          lastPointerY = ev.clientY;
          if (Math.hypot(dx, dy) > 160) return;
          pendingLookX += clamp(dx, -120, 120) * 1.4;
          pendingLookY += clamp(dy, -120, 120) * 1.4;
        }
      });

      var holdIds = ["btn-autopsy-breath-hold", "btn-cctv-d1-hold"];
      for (var h = 0; h < holdIds.length; h++) {
        var btn = document.getElementById(holdIds[h]);
        if (btn) {
          btn.addEventListener("pointerdown", function () {
            modalBreathButtonHeld = true;
          });
        }
      }
      global.addEventListener("pointerup", function () {
        modalBreathButtonHeld = false;
      });
      global.addEventListener("pointercancel", function () {
        pointerDragging = false;
        modalBreathButtonHeld = false;
      });
    }

    var titleDiorama = {
      active: false,
      elapsed: 0,
      mouseTargetX: 0,
      mouseTargetY: 0,
      mouseX: 0,
      mouseY: 0,
      hoverTag: "idle",
      hoverX: 0,
      hoverY: 0,
      hoverZ: 0,
      hauntTimer: 6.2,
      hauntSeq: 0,
      hauntKind: null,
      hauntAge: 0,
      hauntDur: 0,
      bpm: 68,
      tempC: -4.0,
      dread: 0.18,
      camPos: new THREE.Vector3(2.28, 1.40, -4.16),
      lookTarget: new THREE.Vector3(-0.68, 1.02, -2.35),
      forward: new THREE.Vector3(),
      appPos: new THREE.Vector3(-0.56, 0, -2.40),
      worldInput: { playerPos: null, playerForward: null },
      crimsonPayload: { intensity: 0.28, alarmActive: true, nightmare: false },
      atmosPayload: { bpm: 68, dread: 0.18, tempC: -4.0, crimson: false }
    };
    var hudAtmosPayload = {
      bpm: 68,
      dread: 0,
      crimson: 0,
      chaseActive: false,
      roomTemp: 14
    };
    var pauseCamSnapshot = {
      active: false,
      elapsed: 0,
      x: 0,
      y: 0,
      z: 0,
      yaw: 0,
      pitch: 0
    };

    function enterTitleDiorama() {
      titleDiorama.active = true;
      titleDiorama.elapsed = 0;
      titleDiorama.hoverTag = "idle";
      titleDiorama.hauntKind = null;
      titleDiorama.hauntAge = 0;
      titleDiorama.hauntDur = 0;
      titleDiorama.hauntTimer = 6.0;
      titleDiorama.bpm = 68;
      titleDiorama.tempC = -4.0;
      titleDiorama.dread = 0.18;
      if (world.playerAvatar) world.playerAvatar.visible = false;
      if (rig && rig.beamGroup) rig.beamGroup.visible = false;
      if (rig && rig.spotLight) {
        rig.spotLight.color.setHex(0xb8dce8);
        rig.spotLight.intensity = 1.05;
        rig.spotLight.angle = 0.72;
        rig.spotLight.penumbra = 0.88;
        rig.spotLight.distance = 13.5;
      }
      if (typeof world.setDrawerPull === "function") {
        world.setDrawerPull("drawer_04", 0.08, true);
      }
      if (typeof world.setDoorState === "function") {
        world.setDoorState("D_COLD_MAIN", { open: true, locked: false });
      }
      if (typeof world.setApparitionState === "function") {
        world.setApparitionState({ visible: false, instant: true });
      }
      if (typeof world.setCrimsonAtmosphere === "function") {
        titleDiorama.crimsonPayload.intensity = 0.28;
        titleDiorama.crimsonPayload.alarmActive = true;
        titleDiorama.crimsonPayload.nightmare = false;
        world.setCrimsonAtmosphere(titleDiorama.crimsonPayload);
      }
      if (Math.abs(camera.fov - 62) > 0.1) {
        camera.fov = 62;
        camera.updateProjectionMatrix();
      }
      camera.position.set(2.28, 1.40, -4.16);
      camera.lookAt(-0.68, 1.02, -2.35);
      camera.updateMatrixWorld(true);
    }

    function leaveTitleDiorama() {
      if (!titleDiorama.active) return;
      titleDiorama.active = false;
      titleDiorama.hauntKind = null;
      if (rig && rig.beamGroup) rig.beamGroup.visible = true;
      if (typeof world.setDrawerPull === "function") {
        world.setDrawerPull("drawer_04", 0, true);
      }
      if (typeof world.setApparitionState === "function") {
        world.setApparitionState({ visible: false, instant: true });
      }
      if (typeof Audio.setTitleAmbience === "function") {
        Audio.setTitleAmbience(false);
      }
      if (Math.abs(camera.fov - 68) > 0.1) {
        camera.fov = 68;
        camera.updateProjectionMatrix();
      }
    }

    function triggerTitleDioramaHaunt(forcedKind) {
      if (!titleDiorama.active) return;
      if (typeof world.setApparitionState === "function") {
        world.setApparitionState({ visible: false, instant: true });
      }
      if (typeof world.setDrawerPull === "function") {
        world.setDrawerPull("drawer_04", 0.08);
      }
      var kinds = ["drawer04", "stalker", "handprint"];
      var chosen = forcedKind || kinds[titleDiorama.hauntSeq % kinds.length];
      titleDiorama.hauntSeq += 1;
      titleDiorama.hauntKind = chosen;
      titleDiorama.hauntAge = 0;
      if (chosen === "drawer04") {
        titleDiorama.hauntDur = 7.4;
        if (typeof world.setDrawerPull === "function") {
          world.setDrawerPull("drawer_04", 0.56);
        }
        Audio.playUiSound("title_haunt_drawer");
        if (typeof Modals.triggerTitleHaunt === "function") {
          Modals.triggerTitleHaunt("whisper", "四号冷柜……刚才自己滑开了");
        }
      } else if (chosen === "stalker") {
        titleDiorama.hauntDur = 7.8;
        Audio.playUiSound("title_haunt_whisper");
        if (typeof Modals.triggerTitleHaunt === "function") {
          Modals.triggerTitleHaunt("whisper", "别开四号柜 · 它已经站起来了");
        }
      } else {
        titleDiorama.hauntDur = 6.8;
        Audio.playUiSound("title_haunt_whisper");
        if (typeof Modals.triggerTitleHaunt === "function") {
          Modals.triggerTitleHaunt("handprint", "门外有人在听……十三秒一次呼吸");
        }
      }
    }

    function updateTitleDiorama(dt) {
      if (!titleDiorama.active) {
        enterTitleDiorama();
      }
      titleDiorama.elapsed += dt;
      var t = titleDiorama.elapsed;

      var ease = 1 - Math.exp(-3.6 * dt);
      titleDiorama.mouseX += (titleDiorama.mouseTargetX - titleDiorama.mouseX) * ease;
      titleDiorama.mouseY += (titleDiorama.mouseTargetY - titleDiorama.mouseY) * ease;

      var hx = 0;
      var hy = 0;
      var hz = 0;
      if (titleDiorama.hoverTag === "start" || titleDiorama.hoverTag === "continue") {
        hx = -0.32;
        hy = -0.06;
        hz = 0.24;
      } else if (titleDiorama.hoverTag === "codex") {
        hx = 0.14;
        hy = 0.08;
        hz = -0.22;
      } else if (titleDiorama.hoverTag === "mode") {
        hx = -0.14;
        hy = 0.02;
        hz = 0.08;
      } else if (titleDiorama.hoverTag === "settings") {
        hx = 0.12;
        hy = -0.04;
        hz = 0.10;
      }
      titleDiorama.hoverX += (hx - titleDiorama.hoverX) * ease;
      titleDiorama.hoverY += (hy - titleDiorama.hoverY) * ease;
      titleDiorama.hoverZ += (hz - titleDiorama.hoverZ) * ease;

      var swayX = Math.sin(t * 0.36) * 0.11;
      var swayY = Math.sin(t * 0.62) * 0.045;
      var swayZ = Math.cos(t * 0.27) * 0.12;
      var hauntPush = 0;
      var hauntBpm = 0;
      var hauntTemp = 0;
      var hauntCrimson = 0;

      if (titleDiorama.hauntKind) {
        titleDiorama.hauntAge += dt;
        var hNorm = clamp(titleDiorama.hauntAge / Math.max(0.1, titleDiorama.hauntDur), 0, 1);
        var env = Math.sin(hNorm * Math.PI);
        if (titleDiorama.hauntKind === "drawer04") {
          hauntBpm = env * 36;
          hauntTemp = -env * 4.8;
          hauntCrimson = env * 0.28;
          hauntPush = env * 0.14;
          if (hNorm >= 0.68 && typeof world.setDrawerPull === "function") {
            world.setDrawerPull("drawer_04", 0.08);
          }
        } else if (titleDiorama.hauntKind === "stalker") {
          hauntBpm = env * 48;
          hauntTemp = -env * 7.4;
          hauntCrimson = env * 0.42;
          hauntPush = env * 0.18;
          var sIn = clamp(hNorm / 0.22, 0, 1);
          var sOut = hNorm > 0.72 ? clamp(1 - (hNorm - 0.72) / 0.28, 0, 1) : 1;
          var sOp = sIn * sOut * 0.88;
          titleDiorama.appPos.set(-0.82 + Math.sin(t * 0.65) * 0.06, 0, -2.62 + hNorm * 0.42);
          if (typeof world.setApparitionState === "function") {
            world.setApparitionState({
              visible: sOp > 0.02,
              position: titleDiorama.appPos,
              lookAtPos: titleDiorama.camPos,
              opacity: sOp,
              scale: 1.00 + env * 0.03
            });
          }
        } else if (titleDiorama.hauntKind === "handprint") {
          hauntBpm = env * 30;
          hauntTemp = -env * 5.6;
          hauntCrimson = env * 0.24;
          hauntPush = env * 0.10;
        }
        if (hNorm >= 1) {
          if (titleDiorama.hauntKind === "drawer04" && typeof world.setDrawerPull === "function") {
            world.setDrawerPull("drawer_04", 0.08);
          }
          if (titleDiorama.hauntKind === "stalker" && typeof world.setApparitionState === "function") {
            world.setApparitionState({ visible: false });
          }
          titleDiorama.hauntKind = null;
          titleDiorama.hauntTimer = 11.5 + Math.random() * 4.5;
        }
      } else {
        titleDiorama.hauntTimer -= dt;
        if (titleDiorama.hauntTimer <= 0) {
          triggerTitleDioramaHaunt();
        }
      }

      titleDiorama.camPos.set(
        2.28 + swayX + titleDiorama.mouseX * 0.22 + titleDiorama.hoverX * 0.35 - hauntPush * 0.65,
        1.40 + swayY - titleDiorama.mouseY * 0.11 + titleDiorama.hoverY * 0.25,
        -4.16 + swayZ + titleDiorama.hoverZ * 0.35 + hauntPush * 0.45
      );
      titleDiorama.lookTarget.set(
        -0.68 + titleDiorama.mouseX * 0.42 + titleDiorama.hoverX,
        1.02 - titleDiorama.mouseY * 0.22 + titleDiorama.hoverY,
        -2.35 + titleDiorama.hoverZ
      );

      camera.position.copy(titleDiorama.camPos);
      camera.lookAt(titleDiorama.lookTarget);
      camera.updateMatrixWorld(true);
      camera.getWorldDirection(titleDiorama.forward);

      var idleCreep = Math.min(1, t / 75.0);
      var targetBpm = 68 + idleCreep * 10 + Math.sin(t * 0.45) * 2.5 + hauntBpm;
      var targetTemp = -4.0 - idleCreep * 2.4 + hauntTemp;
      var targetDread = clamp(0.18 + idleCreep * 0.22 + hauntCrimson * 1.1, 0, 1);
      var statEase = 1 - Math.exp(-2.8 * dt);
      titleDiorama.bpm += (targetBpm - titleDiorama.bpm) * statEase;
      titleDiorama.tempC += (targetTemp - titleDiorama.tempC) * statEase;
      titleDiorama.dread += (targetDread - titleDiorama.dread) * statEase;

      if (typeof world.setCrimsonAtmosphere === "function") {
        titleDiorama.crimsonPayload.intensity = clamp(0.24 + 0.12 * (0.5 + 0.5 * Math.sin(t * 0.58)) + hauntCrimson, 0.16, 0.88);
        titleDiorama.crimsonPayload.alarmActive = true;
        titleDiorama.crimsonPayload.nightmare = false;
        world.setCrimsonAtmosphere(titleDiorama.crimsonPayload);
      }

      titleDiorama.worldInput.playerPos = camera.position;
      titleDiorama.worldInput.playerForward = titleDiorama.forward;
      world.update(dt, titleDiorama.worldInput);

      if (typeof Modals.tickTitleAtmosphere === "function") {
        titleDiorama.atmosPayload.bpm = titleDiorama.bpm;
        titleDiorama.atmosPayload.dread = titleDiorama.dread;
        titleDiorama.atmosPayload.tempC = titleDiorama.tempC;
        titleDiorama.atmosPayload.crimson = hauntCrimson > 0.14;
        Modals.tickTitleAtmosphere(dt, titleDiorama.atmosPayload);
      }

      if (rig && rig.spotLight) {
        rig.spotLight.intensity = 0.92 + 0.18 * Math.sin(t * 0.52) - hauntCrimson * 0.25;
      }
      shadowUpdateAccum += dt;
      if (shadowUpdateAccum >= 0.085) {
        shadowUpdateAccum = 0;
        renderer.shadowMap.needsUpdate = true;
      }

      if (Audio.unlocked && typeof Audio.update === "function") {
        Audio.update(dt);
      }
      renderer.render(scene, camera);
    }

    var titleOverlayNode = document.getElementById("title-overlay");
    if (titleOverlayNode) {
      titleOverlayNode.addEventListener("pointermove", function (ev) {
        if (!titleDiorama.active) return;
        var vw = window.innerWidth || 1280;
        var vh = window.innerHeight || 720;
        titleDiorama.mouseTargetX = clamp((ev.clientX / vw) * 2 - 1, -1, 1);
        titleDiorama.mouseTargetY = clamp((ev.clientY / vh) * 2 - 1, -1, 1);
      });
    }

    function frameLoop(now) {
      global.requestAnimationFrame(frameLoop);
      if (document.hidden) {
        lastFrameTime = now;
        return;
      }
      var rawDt = (now - lastFrameTime) / 1000;
      lastFrameTime = now;
      var dt = clamp(Number.isFinite(rawDt) ? rawDt : 0.016, 0.001, 0.08);

      var titleOpen = Modals.isOpen("title");
      var pauseOpen = Modals.isOpen("pause");
      if (titleOpen) {
        hideNavHudElements();
        pauseCamSnapshot.active = false;
        sceneRenderNeeded = false;
        updateTitleDiorama(dt);
        return;
      }
      if (titleDiorama.active) {
        leaveTitleDiorama();
      }
      if (pauseOpen) {
        hideNavHudElements();
        if (!pauseCamSnapshot.active) {
          pauseCamSnapshot.active = true;
          pauseCamSnapshot.elapsed = 0;
          pauseCamSnapshot.x = camera.position.x;
          pauseCamSnapshot.y = camera.position.y;
          pauseCamSnapshot.z = camera.position.z;
          pauseCamSnapshot.yaw = player.yaw;
          pauseCamSnapshot.pitch = player.pitch;
        }
        pauseCamSnapshot.elapsed += dt;
        var pt = pauseCamSnapshot.elapsed;
        camera.position.set(
          pauseCamSnapshot.x + Math.sin(pt * 0.42) * 0.016,
          pauseCamSnapshot.y + Math.sin(pt * 0.72) * 0.012,
          pauseCamSnapshot.z
        );
        camera.rotation.order = "YXZ";
        camera.rotation.y = pauseCamSnapshot.yaw + Math.sin(pt * 0.31) * 0.009;
        camera.rotation.x = pauseCamSnapshot.pitch + Math.cos(pt * 0.48) * 0.005;
        camera.rotation.z = 0;
        camera.updateMatrixWorld(true);
        camera.getWorldDirection(tmpForward);
        worldFrameInput.playerPos = camera.position;
        worldFrameInput.playerForward = tmpForward;
        world.update(dt, worldFrameInput);
        renderer.render(scene, camera);
        return;
      }
      if (pauseCamSnapshot.active) {
        pauseCamSnapshot.active = false;
        applyCameraFromPlayer();
      }

      var lethalOpen = Modals.isOpen("lethal");
      if (lethalOpen) {
        hideNavHudElements();
        if (typeof Modals.tickEndingAtmosphere === "function") {
          Modals.tickEndingAtmosphere(dt);
        }
        if (fear.boothBreachStaging && fear.boothBreachStaging.active) {
          if (typeof fear.stepDeadStaging === "function") {
            fear.stepDeadStaging(dt);
          }
          Audio.update(dt);
        }
        return;
      }

      fpsAccumTime += dt;
      fpsAccumFrames += 1;
      if (drsCooldown > 0) drsCooldown = Math.max(0, drsCooldown - dt);
      if (fpsAccumTime >= 0.6) {
        var avgFrameMs = (fpsAccumTime / Math.max(1, fpsAccumFrames)) * 1000;
        fpsEstimate = Math.round(fpsAccumFrames / fpsAccumTime);
        fpsAccumTime = 0;
        fpsAccumFrames = 0;
        if (drsCooldown <= 0 && !Modals.anyOpen() && !blueprintOpen) {
          if (avgFrameMs > 20.5) {
            drsHighAccum += 1;
            drsLowAccum = 0;
            if (drsHighAccum >= 2 && drsScale > 0.78) {
              drsScale = Math.max(0.78, Number((drsScale - 0.11).toFixed(2)));
              applyRendererResolution(viewportWidth, viewportHeight);
              drsCooldown = 3.0;
              drsHighAccum = 0;
            }
          } else if (avgFrameMs < 11.5 && drsScale < 1.0) {
            drsLowAccum += 1;
            drsHighAccum = 0;
            if (drsLowAccum >= 4) {
              drsScale = Math.min(1.0, Number((drsScale + 0.08).toFixed(2)));
              applyRendererResolution(viewportWidth, viewportHeight);
              drsCooldown = 4.0;
              drsLowAccum = 0;
            }
          } else {
            drsHighAccum = 0;
            drsLowAccum = 0;
          }
        }
      }

      if (pendingLookX !== 0 || pendingLookY !== 0) {
        var lookSens = 0.0022 * settings.sensitivity;
        var lx = clamp(pendingLookX, -220, 220);
        var ly = clamp(pendingLookY, -220, 220);
        pendingLookX = 0;
        pendingLookY = 0;
        player.yaw -= lx * lookSens;
        player.pitch = clamp(player.pitch - ly * lookSens, -1.32, 1.32);
        rig.addLookDelta(lx, ly);
      }

      raycastAccum += dt;
      objectiveCheckAccum += dt;
      codexSyncAccum += dt;
      shadowUpdateAccum += dt;
      frameElevState = typeof world.getElevatorState === "function" ? world.getElevatorState() : null;

      updateCameraShake(dt);
      updatePlayerMovement(dt);
      if (camShakeRem > 0 && (Modals.anyOpen() || fear.dead || fear.ended)) {
        applyCameraFromPlayer();
      }
      updateSystems(dt);
      updateInteractionRaycast(false);
      updateHudNow(false);
      updateNavGuideFrame(dt, false);

      var spotLit = Boolean(rig && rig.spotLight && rig.spotLight.intensity > 0.05);
      if (spotLit) {
        var camDelta = Math.abs(camera.position.x - lastShadowX) +
          Math.abs(camera.position.y - lastShadowY) +
          Math.abs(camera.position.z - lastShadowZ) +
          Math.abs(player.yaw - lastShadowYaw) * 2.5 +
          Math.abs(player.pitch - lastShadowPitch) * 2.5;
        var chaseMoving = Boolean(fear.activeChase && fear.activeChase.active);
        if (!lastShadowLightOn || (shadowUpdateAccum >= 0.016 && (camDelta > 0.012 || chaseMoving)) || shadowUpdateAccum >= 0.14) {
          renderer.shadowMap.needsUpdate = true;
          shadowUpdateAccum = 0;
          lastShadowX = camera.position.x;
          lastShadowY = camera.position.y;
          lastShadowZ = camera.position.z;
          lastShadowYaw = player.yaw;
          lastShadowPitch = player.pitch;
        }
      } else if (lastShadowLightOn) {
        renderer.shadowMap.needsUpdate = true;
        shadowUpdateAccum = 0;
      }
      lastShadowLightOn = spotLit;

      if (Modals.isOpen("cctv")) {
        cctvMainRenderAccum += dt;
        if (sceneRenderNeeded || cctvMainRenderAccum >= 0.25) {
          sceneRenderNeeded = false;
          cctvMainRenderAccum = 0;
          renderer.render(scene, camera);
        }
      } else {
        sceneRenderNeeded = false;
        cctvMainRenderAccum = 0;
        renderer.render(scene, camera);
      }
    }

    function setupDebugApi() {
      global.__MORGUE_DEBUG__ = {
        getState: function () {
          return {
            state: state,
            player: {
              x: Number(player.x.toFixed(3)),
              y: Number(player.y.toFixed(3)),
              z: Number(player.z.toFixed(3)),
              yaw: Number(player.yaw.toFixed(3)),
              pitch: Number(player.pitch.toFixed(3)),
              room: state.currentRoom
            },
            rig: rig.getDebugSnapshot(),
            fear: fear.getDebugSnapshot(),
            cctv: CCTV.getDebugStats(),
            activeTarget: activeTarget ? activeTarget.interactId : null,
            pushingGurney: pushingGurney,
            uvDockCharging: uvDockCharging
          };
        },
        getGameState: function () {
          return {
            mode: state.mode || "canonical",
            modeLabel: state.modeLabel || StorySpec.getModeSpec(state.mode).label,
            directorStyle: fear.directorStyle || StorySpec.getModeSpec(state.mode).directorStyle || "choreographed",
            ghostCodexCount: typeof StorySpec.loadGhostCodex === "function" ? StorySpec.loadGhostCodex().length : 0,
            ghostCodexTotal: Array.isArray(StorySpec.GHOST_CODEX) ? StorySpec.GHOST_CODEX.length : 20,
            hour: state.hour,
            act: state.act,
            clockStr: StorySpec.formatActClock(state),
            act4DeadlineSec: state.act4DeadlineSec,
            act4RemainingSec: state.act4RemainingSec,
            room: state.currentRoom,
            hauntStage: fear.stage,
            crimsonLevel: Math.round((fear.crimsonLevel || 0) * 100) / 100,
            hostDrawerId: state.hostDrawerId,
            cabinetCode: state.cabinetCode,
            uvOffset: state.uvOffset,
            boundSealDrawerId: state.boundSealDrawerId,
            gurneyDrawerId: state.gurneyDrawerId,
            gurneyInFurnace: state.gurneyInFurnace,
            cremationCompleted: state.cremationCompleted,
            crematedDrawerId: state.crematedDrawerId,
            endingId: state.endingId,
            crimsonClues: Object.assign({}, state.flags && state.flags.crimsonClues ? state.flags.crimsonClues : {}),
            crimsonCluesCount: StorySpec.countCrimsonClues(state),
            uvParriesCount: state.uvParriesCount || 0,
            forensicShocksCount: state.forensicShocksCount || 0,
            inventory: state.inventory.slice(),
            flags: state.flags
          };
        },
        startMode: function (modeId, seed) {
          startNewShift({ mode: modeId, seed: seed });
          return this.getGameState();
        },
        triggerScanPulse: function () {
          return triggerEnvironmentalScanPulse();
        },
        getAudit: function () {
          var antiFlicker = world.runAntiFlickerAudit();
          var rayAudit = world.runInteractableRaycastAudit();
          var curPrograms = getShaderProgramCount();
          var svgTurbulenceCount = document.querySelectorAll("feTurbulence").length;
          return {
            passed: Boolean(antiFlicker.passed && rayAudit.passed && svgTurbulenceCount === 0),
            pointLights: antiFlicker.pointLights,
            spotLights: antiFlicker.spotLights,
            roomRectCount: antiFlicker.roomRectCount,
            overlappingRoomSlabs: antiFlicker.overlappingRoomSlabs,
            overlapAreaM2: antiFlicker.overlapAreaM2,
            overlappingWallBoxes: antiFlicker.overlappingWallBoxes,
            minSlabInset: antiFlicker.minSlabInset,
            minDecalOffset: antiFlicker.minDecalOffset,
            materialsMissingDummyMaps: antiFlicker.materialsMissingDummyMaps,
            proceduralHandsCount: rig.getDebugSnapshot().proceduralHandsCount,
            svgTurbulenceCount: svgTurbulenceCount,
            shaderPrograms: curPrograms,
            initialShaderPrograms: initialShaderPrograms,
            shaderRecompiles: Math.max(0, curPrograms - initialShaderPrograms),
            interactableCount: antiFlicker.interactableCount,
            raycastLOS: rayAudit
          };
        },
        auditGeometryAntiFlicker: function () {
          var antiFlicker = world.runAntiFlickerAudit();
          antiFlicker.proceduralHandsCount = rig.getDebugSnapshot().proceduralHandsCount;
          return antiFlicker;
        },
        auditAllInteractablesLOS: function () {
          return world.runInteractableRaycastAudit();
        },
        getCounts: function () {
          var curPrograms = getShaderProgramCount();
          return {
            pointLights: countSceneLights("PointLight"),
            spotLights: countSceneLights("SpotLight"),
            shaderPrograms: curPrograms,
            initialShaderPrograms: initialShaderPrograms,
            shaderRecompiles: Math.max(0, curPrograms - initialShaderPrograms),
            activeAudioVoices: Audio.activeVoiceCount,
            openModalStack: Modals.getOpenStack(),
            room: state.currentRoom,
            act: state.act,
            hostDrawerId: state.hostDrawerId,
            fps: fpsEstimate
          };
        },
        getSceneMetrics: function () {
          var curPrograms = getShaderProgramCount();
          return {
            pointLights: countSceneLights("PointLight"),
            spotLights: countSceneLights("SpotLight"),
            programs: curPrograms,
            shaderPrograms: curPrograms,
            geometries: renderer.info && renderer.info.memory ? renderer.info.memory.geometries : 0,
            svgTurbulenceCount: document.querySelectorAll("feTurbulence").length,
            activeAudioVoices: Audio.activeVoiceCount
          };
        },
        getModalStackState: function () {
          return Modals.getOpenStackSnapshot();
        },
        teleport: function (x, z, yaw, pitch, feetY) {
          applyPlayerPosition(x, z, yaw, pitch, feetY);
          renderer.render(scene, camera);
          return {
            x: player.x,
            y: player.y,
            feetY: player.feetY,
            z: player.z,
            yaw: player.yaw,
            pitch: player.pitch,
            floor: state.floor,
            room: state.currentRoom,
            activeTarget: activeTarget ? activeTarget.interactId : null
          };
        },
        lookAt: function (tx, ty, tz) {
          var dx = tx - player.x;
          var dy = ty - player.y;
          var dz = tz - player.z;
          var horiz = Math.hypot(dx, dz) || 0.0001;
          player.yaw = Math.atan2(-dx, -dz);
          player.pitch = clamp(Math.atan2(dy, horiz), -1.32, 1.32);
          applyCameraFromPlayer();
          syncPlayerAvatarPose();
          updateInteractionRaycast(true);
          renderer.render(scene, camera);
          return {
            yaw: player.yaw,
            pitch: player.pitch,
            activeTarget: activeTarget ? activeTarget.interactId : null
          };
        },
        setAct: function (actNum) {
          var targetAct = clamp(Number(actNum) || 1, 1, 6);
          state.act = targetAct;
          state.hour = Math.min(3, Math.max(0, targetAct - 1));
          state.clockStr = StorySpec.formatActClock(state);
          if (targetAct >= 2) {
            state.flags.logbookRead = true;
            state.flags.coldKeyTaken = true;
            state.flags.freonValveReset = true;
            state.flags.drawer4Banged = true;
            state.flags.washKeyTaken = true;
            state.flags.washDoorUnlocked = true;
            state.doors.D_COLD_MAIN.locked = false;
            state.doors.D_WASH_SOUTH.locked = false;
            state.doors.D_SHUTTER_SE.locked = false;
            state.doors.D_SHUTTER_SE.open = true;
          }
          if (targetAct >= 3) {
            state.flags.drainCleared = true;
            state.flags.farewellKeyTaken = true;
            state.flags.coldWashUnlatched = true;
            state.flags.washEastUnlatched = true;
            state.flags.uvLampTaken = true;
            state.flags.uvFirstCharged = true;
            state.flags.mirrorTaken = true;
            state.flags.cabinetOpened = true;
            state.flags.archiveKeyTaken = true;
            state.flags.archiveDoorUnlocked = true;
            state.flags.dossier1996Taken = true;
            state.flags.b3StairKeyTaken = true;
            state.flags.chase1Done = true;
            state.flags.b3StairUnlocked = true;
            state.hasUvCapacitorUpgrade = true;
            state.doors.D_COLD_WASH.locked = false;
            state.doors.D_WASH_EAST.locked = false;
            state.doors.D_ARCHIVE_DOOR.locked = false;
            state.doors.D_B2_STAIR.locked = false;
            state.doors.D_B2_STAIR.open = true;
            state.doors.D_SHUTTER_NE.locked = false;
            state.doors.D_SHUTTER_NE.open = true;
          }
          if (targetAct >= 4) {
            state.flags.zhouFound = true;
            state.flags.b3DieselRunning = true;
            state.flags.elevatorPowered = true;
            state.flags.chase2Done = true;
            state.flags.farewellDoorUnlocked = true;
            state.doors.D_FAREWELL_SOUTH.locked = false;
          }
          if (targetAct >= 5) {
            state.flags.intercomAnswered = true;
            state.flags.farewellNorthUnlatched = true;
            state.flags.brazierLit = true;
            state.flags.brassStampTaken = true;
            state.flags.furnaceKeyTaken = true;
            state.flags.oldMorgueKeyTaken = true;
            state.flags.oldMorgueUnlocked = true;
            state.flags.drawer07Opened = true;
            state.flags.chase3Done = true;
            state.flags.sealStamped = true;
            state.flags.furnacePowerInterlock = true;
            state.flags.furnaceDoorUnlocked = true;
            state.breaker.booth_lock_cctv = true;
            state.breaker.aux_uv_furnace = true;
            state.breaker.cold_compressor = false;
            state.breaker.corridor_lighting = true;
            state.breaker.overloaded = false;
            state.boundSealDrawerId = state.boundSealDrawerId || state.hostDrawerId;
            state.doors.D_FAREWELL_NORTH.locked = false;
            state.doors.D_B3_OLD_MORGUE.locked = false;
            state.doors.D_FURNACE_MAIN.locked = false;
            state.doors.D_FURNACE_MAIN.open = true;
            state.act4RemainingSec = state.act4DeadlineSec || StorySpec.getModeSpec(state.mode).act4DeadlineSec;
          }
          syncWorldFromState();
          captureCheckpoint();
          updateHudNow(true);
          renderer.render(scene, camera);
          return this.getGameState();
        },
        grantAllTools: function () {
          var allIds = [
            "item_flashlight",
            "item_clipboard",
            "item_cold_key",
            "item_thermometer_stetho",
            "item_wash_key",
            "item_farewell_key",
            "item_uv_lamp",
            "item_laryngeal_mirror",
            "item_blank_seal",
            "item_matches",
            "item_brass_stamp",
            "item_furnace_key",
            "item_archive_key",
            "item_1996_dossier",
            "item_b3_stair_key",
            "item_old_morgue_key",
            "item_purge_ember"
          ];
          for (var i = 0; i < allIds.length; i++) {
            if (state.inventory.indexOf(allIds[i]) === -1) {
              state.inventory.push(allIds[i]);
            }
          }
          state.flags.uvLampTaken = true;
          state.flags.uvFirstCharged = true;
          state.flags.mirrorTaken = true;
          state.flags.drainCleared = true;
          state.flags.coldKeyTaken = true;
          state.flags.washKeyTaken = true;
          state.flags.farewellKeyTaken = true;
          state.flags.brassStampTaken = true;
          state.flags.furnaceKeyTaken = true;
          state.flags.archiveKeyTaken = true;
          state.flags.b3StairKeyTaken = true;
          state.flags.oldMorgueKeyTaken = true;
          state.hasUvCapacitorUpgrade = true;
          state.uvCharge = 100;
          rig.unlockUV(100);
          rig.unlockSpareCapacitor();
          syncWorldFromState();
          updateHudNow(true);
          return state.inventory.slice();
        },
        startChase: function (chaseId, opts) {
          return fear.startChase(chaseId, opts || {});
        },
        stopChase: function (escaped) {
          fear.stopChase(Boolean(escaped), "debug");
          return fear.getActiveChaseSnapshot();
        },
        openChoice: function (choiceId, cb) {
          return Modals.openChoiceModal(choiceId, cb);
        },
        selectChoice: function (optKey) {
          return Modals.resolveChoiceOption(optKey);
        },
        setBlueprintFloor: setBlueprintFloor,
        setBlueprintOpen: setBlueprintOpen,
        getFloor: function () {
          return { floor: state.floor, feetY: player.feetY, room: state.currentRoom };
        },
        triggerScare: function (id, opts) {
          var merged = Object.assign({ force: true }, opts || {});
          return fear.triggerScare(id, merged);
        },
        triggerEnding: function (endingId) {
          var targetId = StorySpec.ENDINGS[endingId] ? endingId : "ENDING_TRUE";
          state.endingId = targetId;
          fear.ended = true;
          fear.endingId = targetId;
          var cremId = (targetId === "ENDING_TRUE" || targetId === "ENDING_TRUE_PURGE" || targetId === "ENDING_TRUTH_SACRIFICE")
            ? state.hostDrawerId
            : (targetId === "ENDING_BAD_WRONG_BODY" ? (state.hostDrawerId === "#01" ? "#02" : "#01") : null);
          var debrief = StorySpec.computeDebriefSummary(state, {
            endingId: targetId,
            hostDrawerId: state.hostDrawerId,
            crematedDrawerId: cremId
          });
          Modals.showEnding(targetId, debrief);
          return targetId;
        },
        interact: function () {
          updateInteractionRaycast(true);
          return activeTarget ? executeInteraction(activeTarget) : false;
        },
        interactWith: function (interactId) {
          var meta = world.interactables[interactId];
          return meta ? executeInteraction(meta) : false;
        },
        setLightMode: function (mode) {
          var upper = String(mode || "HALOGEN").toUpperCase();
          if (upper === "UV" && lightModeBeforeAutopsy === null) return rig.getLightState();
          if (upper === "UV" && !rig.uvUnlocked) {
            rig.unlockUV(100);
          }
          rig.setMode(upper);
          updateHudNow();
          renderer.render(scene, camera);
          return rig.getLightState();
        },
        triggerUvFlash: function () {
          return rig.triggerUvFlash();
        },
        triggerTitleHaunt: function (kind) {
          triggerTitleDioramaHaunt(kind);
          return { active: titleDiorama.active, hauntKind: titleDiorama.hauntKind };
        },
        addCameraShake: addCameraShake,
        triggerCameraFovShock: triggerCameraFovShock,
        getGhostCodex: getGhostCodexSnapshot,
        isBreathHeld: isBreathHeldNow,
        setDoorState: function (doorId, patch) {
          if (state.doors[doorId] && patch) {
            if (typeof patch.locked === "boolean") state.doors[doorId].locked = patch.locked;
            if (typeof patch.open === "boolean") state.doors[doorId].open = patch.open;
          }
          world.setDoorState(doorId, patch);
          return world.getDoorState(doorId);
        },
        saveNow: function () {
          return saveGameToStorage(true);
        },
        clearSave: function () {
          try {
            global.localStorage.removeItem(SAVE_KEY);
          } catch (err) {
            void err;
          }
          Modals.setContinueAvailable(false);
        }
      };
      global.__MORGUE_B2_DEBUG__ = global.__MORGUE_DEBUG__;
    }

    runZeroStutterPrecompile();
    bindInputEvents();
    setupDebugApi();
    Modals.showTitleScreen({ hasSave: hasSavedShift() });
    enterTitleDiorama();
    if (querySeed && querySeed !== StorySpec.META.defaultSeed) {
      var seedInpEl = document.getElementById("title-seed-input");
      if (seedInpEl) seedInpEl.value = String(querySeed);
      var seededBtnEl = document.getElementById("btn-mode-seeded");
      if (seededBtnEl) seededBtnEl.click();
    }
    updateHudNow(true);
    global.requestAnimationFrame(frameLoop);

    return {
      scene: scene,
      camera: camera,
      renderer: renderer,
      world: world,
      rig: rig,
      fear: fear,
      cctv: CCTV,
      audio: Audio,
      modals: Modals,
      getState: function () {
        return state;
      }
    };
  }

  function boot() {
    if (NS.Game) return;
    NS.Game = createGameApp();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
