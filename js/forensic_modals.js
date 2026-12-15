(function (global) {
  "use strict";

  var root = global.MorgueB2 = global.MorgueB2 || {};

  var STACK_PRIORITY = ["lethal", "codex", "title", "pause", "choice", "hint", "ledger", "cctv", "forensic"];
  var MODAL_DOM_IDS = {
    forensic: "forensic-modal",
    cctv: "cctv-modal",
    ledger: "ledger-modal",
    hint: "hint-drawer",
    choice: "choice-modal",
    pause: "pause-overlay",
    title: "title-overlay",
    codex: "codex-overlay",
    lethal: "lethal-ending-layer"
  };

  var GHOST_CODEX_STORAGE_KEY = "morgue_b2_ghost_codex_v1";

  var GHOST_CATEGORY_LABELS = {
    A: "近景验尸",
    B: "视阈异象",
    C: "听觉逼近",
    D: "媒介篡改",
    E: "终局索命",
    F: "双层追逐"
  };

  var FALLBACK_GHOST_CODEX = [
    {
      id: "A1",
      name: "寸寸掀单：闭眼变死盯",
      category: "A",
      actHint: "第一至三幕",
      roomHint: "一号冷藏停尸库 · 冷柜近景",
      desc: "紫光从锁骨扫回额头的刹那，那只浑浊灰白的眼球不知何时已彻底睁开，死死钉在你身上。",
      image: "assets/corpse_face_host_watching.jpg"
    },
    {
      id: "A2",
      name: "口咽反光镜里的身后人",
      category: "A",
      actHint: "第二至三幕",
      roomHint: "一号冷藏停尸库 · 口咽反光镜",
      desc: "小圆镜里没有映出咽喉——它映出你肩膀后方半米处，一截垂着湿黑长发的惨白下巴。",
      image: "assets/mirror_a2_chin_reflection.jpg"
    },
    {
      id: "A3",
      name: "湿白单下的九十度折颈",
      category: "A",
      actHint: "第二至三幕",
      roomHint: "一号冷藏停尸库 · 检视冷柜后",
      desc: "放下夹板的同一毫秒，耳畔传来颈椎错位的潮湿脆响——白单下的头颅已硬生生拧转九十度正对着你。",
      image: "assets/corpse_sheet_shroud_closeup.jpg"
    },
    {
      id: "A4",
      name: "冷柜钢沿的青紫四指",
      category: "A",
      actHint: "第二至三幕",
      roomHint: "一号冷藏停尸库 · 抽拉冷柜沿",
      desc: "抽屉卡死在十厘米缝隙——四根翻裂青紫手指正从漆黑柜内抠死黑色密封条，停顿半秒才缓缓缩回。",
      image: "assets/scare_autopsy_hand_grab.png"
    },
    {
      id: "B1",
      name: "门缝半寸惨白竖视",
      category: "B",
      actHint: "第一至三幕",
      roomHint: "B2 环形冷廊 · 值班室钢门窥视槽",
      desc: "虚掩六厘米的门缝离地一米八八处，一只布满血丝的惨白单眼在余光里一闪，随即无声落锁。",
      image: "assets/peepslot_eye_wet.jpg"
    },
    {
      id: "B2",
      name: "环形冷廊湿白尸影",
      category: "B",
      actHint: "第一至三幕",
      roomHint: "B2 环形冷廊 · 长廊尽头",
      desc: "冷廊尽头立着一具歪颈披湿白单的高挑身影——每次移开视线再回头，它又无声挪近了一段距离。",
      image: "assets/corridor_silhouette_shroud.png"
    },
    {
      id: "B3",
      name: "磨砂玻璃后的贴脸湿掌",
      category: "B",
      actHint: "第二幕",
      roomHint: "解剖洗消间磨砂窗",
      desc: "两只惨白手掌与额头猛地贴死在四十厘米外的磨砂玻璃背面，水汽让掌纹瞬间清晰透亮。",
      image: "assets/frosted_glass_slam.png"
    },
    {
      id: "B4",
      name: "紫光赤足印止于脚后跟",
      category: "B",
      actHint: "第二至四幕",
      roomHint: "B2 环形冷廊 · 365nm 紫光照射",
      desc: "365nm 紫光下，一串荧光湿赤足印顺着冷廊一路走到你脚后跟正后方十五厘米处并排停住。",
      image: "assets/uv_footprint_bare.png"
    },
    {
      id: "C1",
      name: "贴颈赤足的多出两步",
      category: "C",
      actHint: "第一至三幕",
      roomHint: "B2 环形冷廊 · 急步停顿时",
      desc: "你停下脚步——可身后那串湿漉漉的赤足却又往前迈了两步，直停在你右耳后方三十五厘米。",
      image: "assets/scare_corridor_face_flash.jpg"
    },
    {
      id: "C2",
      name: "内线分机里的十秒前呼吸",
      category: "C",
      actHint: "第二至三幕",
      roomHint: "旧告别厅 · 东墙红色内线分机",
      desc: "听筒里响起十秒前你自己压抑的喘息，右后方白挽联后同时传来湿冷耳语：我就站在帘子后头呀。",
      image: "assets/scare_lethal_booth_breach.jpg"
    },
    {
      id: "C3",
      name: "冷柜内侧的指甲抓挠与闷锤",
      category: "C",
      actHint: "第一至二幕",
      roomHint: "一号冷藏停尸库 · 不锈钢冷柜门",
      desc: "紧闭的不锈钢冷柜内爆出三记重锤砸门与十指刮擦钢板声，走近握住把手的刹那却陷入死寂。",
      image: "assets/scare_lethal_drawer_grab.jpg"
    },
    {
      id: "C4",
      name: "真空死寂与耳畔借气",
      category: "C",
      actHint: "第一至四幕",
      roomHint: "B2 任意黑暗区域 · 屏息避猎",
      desc: "环境音骤然抽成真空死寂——耳后紧贴着传来另一道冰冷缓慢的倒吸气，撑住别松手。",
      image: "assets/mirror_host_black_frost.jpg"
    },
    {
      id: "D1",
      name: "四号内线画面里的自己背后",
      category: "D",
      actHint: "第二至三幕",
      roomHint: "值班监控室 · CAM-04 监视器",
      desc: "CAM-04 内线画面骤然劫持异变——湿白尸影正弯腰把下巴搭在你椅背上方，死死盯着监视镜头。",
      image: "assets/cctv_betrayal_behind_player.png"
    },
    {
      id: "D2",
      name: "五秒假死帧监控画面劫持",
      category: "D",
      actHint: "第二至三幕",
      roomHint: "值班监控室 · 四路 CRT 监视器",
      desc: "监视器右上角时间戳停顿了整整五秒——画面定格在空无一人的假象里，而真正的那东西已挪进盲区。",
      image: "assets/cctv_anomaly_coldroom.png"
    },
    {
      id: "D3",
      name: "交接台账上的湿墨第七格",
      category: "D",
      actHint: "第三幕",
      roomHint: "值班室外翻阅 [Tab] 交接台账",
      desc: "台账底栏渗出未干钢笔字：#07 陈默｜04:00 寅初｜尚有体温，勿封口——冷库六格柜门齐刷刷滑开。",
      image: "assets/ending_despair_drawer_seven.jpg"
    },
    {
      id: "D4",
      name: "告别厅黑纱遗像的跟随凝视",
      category: "D",
      actHint: "第四幕 · 02:15",
      roomHint: "旧告别厅 · 黑纱遗像灵台",
      desc: "灵台黑纱遗像深陷的双眼正一寸寸跟随你的脚步转动，白纸花圈在无风处簌簌作响。",
      image: "assets/farewell_portrait_mutate.jpg"
    },
    {
      id: "F1",
      name: "全馆跳闸东廊血影截杀",
      category: "F",
      actHint: "第二幕 · 01:00",
      roomHint: "B2 东翼旧档证物室",
      desc: "拆封 1996 封井密档的瞬间全馆电力骤降，主煞沿湿冷瓷砖东廊疾走堵截，唯靠摔门与值班室电磁锁生还。",
      image: "assets/choice_01_pump_zhou.jpg"
    },
    {
      id: "F2",
      name: "1996 黑水司炉怨煞",
      category: "F",
      actHint: "第三幕起 · B3 深层",
      roomHint: "B3 排涝泵房 / 旧冷库",
      desc: "三年前被活活焊死在地下三层第七格的老司炉工怨魂，裹满黑油煤灰与锈蚀铁链，涉水拖链狂追一切活人。",
      image: "assets/b3_stoker_entity.png"
    },
    {
      id: "F3",
      name: "第七格焊封活尸抓痕",
      category: "F",
      actHint: "第四幕 · 02:15",
      roomHint: "B3 1996 封存旧冷库",
      desc: "撬开尘封三年的 B3 第七格不锈钢柜，空荡柜顶密布带煤灰黑血的求救刻字，触发骨灰窖暗道亡命突围。",
      image: "assets/choice_02_1996_dossier.jpg"
    },
    {
      id: "F4",
      name: "骨灰窖镇源黑泥怨匣",
      category: "F",
      actHint: "第六幕 · 03:40",
      roomHint: "B3 地下骨灰窖",
      desc: "铁链与朱砂湿符捆死的 1996 黑釉骨灰怨匣，裂缝中不断渗出滚烫阴黑尸油，是全馆年年借窍的万恶之源。",
      image: "assets/choice_03_origin_urn.jpg"
    }
  ];

  var MODE_LABELS = {
    canonical: "标准叙事排班",
    seeded: "随机排班重玩",
    nightmare: "血夜噩梦模式",
    forensic: "无杀勘验模式"
  };

  var HOVER_TYPE_LABELS = {
    evidence: "血色物证",
    drawer: "冷藏冷柜",
    door: "安全门锁",
    device: "机电设施",
    tool: "勘验器具"
  };

  var CRIMSON_CLUE_ORDER = [
    "blood_drag_trail",
    "autopsy_drain_blood",
    "wall_scratch_marks",
    "farewell_blood_altar"
  ];

  var CRIMSON_CLUE_FALLBACKS = {
    blood_drag_trail: {
      title: "冷库门槛湿血拖痕",
      location: "一号冷库 / 西廊交界",
      landmark: "一号冷藏冷库西侧门外冷廊地面拖血痕",
      clueTag: "血证一 · 拖行掌印",
      desc: "暗红湿血呈双足拖曳状从冷库不锈钢门槛一路抹向西侧冷廊，边缘留有冰冷掌印。"
    },
    autopsy_drain_blood: {
      title: "解剖排污口暗血倒灌",
      location: "解剖洗消间",
      landmark: "不锈钢解剖台下方溢流血污地漏",
      clueTag: "血证二 · 逆流血水",
      desc: "排污地漏栅格周围凝结暗红血渍与纠缠黑发，水渍沿冷瓷砖缝逆向渗出。"
    },
    wall_scratch_marks: {
      title: "冷廊墙砖血腥指甲抓槽",
      location: "地下二层西侧环形冷廊",
      landmark: "西侧冷廊中段瓷砖墙面齐肩抓痕处",
      clueTag: "血证三 · 齐高指痕",
      desc: "齐肩高瓷砖墙面上刻着五道深窄带血指甲抓痕，方向直指一号冷藏冷库深处。"
    },
    farewell_blood_altar: {
      title: "旧告别厅红烛血渍供台",
      location: "旧告别厅",
      landmark: "告别厅西南侧燃着红蜡烛的血渍供桌",
      clueTag: "血证四 · 朱砂血蜡",
      desc: "惨白灵台桌布浸透暗红蜡油与血印，燃尽赤烛旁残留未封七窍的旧纸灰。"
    }
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function createModalsController() {
    var ctx = {
      getState: null,
      audio: null,
      fear: null,
      cctv: null,
      rig: null,
      world: null,
      callbacks: {}
    };

    var initialized = false;
    var openMap = {
      forensic: false,
      cctv: false,
      ledger: false,
      hint: false,
      choice: false,
      pause: false,
      title: true,
      codex: false,
      lethal: false
    };
    var activeChoiceId = null;
    var activeChoiceCallback = null;
    var radioCalloutTimeout = null;

    var activeForensicMode = null;
    var activeDrawerId = "#01";
    var activeAutopsyView = "head";
    var autopsyHalogenOn = true;
    var autopsyUvOn = false;
    var autopsyMirrorOpen = false;
    var mirrorHoldSec = 0;
    var mirrorA2Active = false;
    var mirrorA2HoldSec = 0;
    var mirrorA2ElapsedSec = 0;
    var mirrorA2Resolved = false;
    var breathKeyHeld = false;
    var pointerBreathHeld = false;
    var uvLowerZoneSec = 0;
    var uvPointerX = 0.5;
    var uvPointerY = 0.56;
    var auscRunning = false;
    var auscElapsed = 0;
    var auscNextPulseAt = 0.4;
    var auscWavePhase = 0;
    var shroudDragging = false;
    var shroudDragStartY = 0;
    var shroudStartPct = 0;
    var shroudCurrentPct = 0;
    var shroudMovedPx = 0;
    var lastWheelStepMs = 0;
    var lastWheelWarnMs = 0;

    var keypadDigits = [0, 0, 0, 0];
    var brazierSelectedDrawer = null;

    var activeCctvChannel = "CAM-01";
    var cctvD1Active = false;
    var cctvD1HoldSec = 0;
    var cctvDeadFrames = {};

    var selectedLedgerDrawer = "#01";
    var activeLedgerTab = "matrix";
    var ledgerOpenElapsedSec = 0;
    var ledgerD3Warned = false;

    var currentHintGate = "G01";
    var unlockedHintTier = 1;

    var titleMode = "canonical";
    var titleDrawerTab = null;
    var titleAudioWanted = true;
    var titleAudioUnlocked = false;
    var titleWhisperTimer = null;
    var titleEntryFadeTimer = null;
    var titleClockSec = 0;
    var titleLastClockText = "";
    var titleLastTempText = "";
    var titleLastBpmText = "";
    var titleFxState = {
      canvas: null,
      ctx: null,
      w: 0,
      h: 0,
      ready: false,
      accum: 0,
      mists: [],
      ashes: [],
      handAlpha: 0,
      handAge: 0,
      handDur: 6.8,
      handActive: false,
      handX: 0.78,
      handY: 0.44,
      handRot: -0.18
    };
    var ecgTitleState = {
      canvas: null,
      ctx: null,
      buf: new Float32Array(144),
      head: 0,
      phase: 0,
      accum: 0
    };
    var ecgHudState = {
      canvas: null,
      ctx: null,
      buf: new Float32Array(92),
      head: 0,
      phase: 0,
      accum: 0
    };
    var endingFxState = {
      canvas: null,
      ctx: null,
      w: 0,
      h: 0,
      active: false,
      tone: "dawn",
      accum: 0,
      motes: []
    };
    var dreadFrostCache = {
      opacity: -1,
      mode: ""
    };
    var audioVolume = 0.8;
    var mouseSensitivity = 1.0;
    var audioMuted = false;

    var subtitleTimeout = null;
    var lethalCardTimeout = null;
    var flashScareTimeout = null;
    var flashAnticipationTimeout = null;
    var handGrabTimeout = null;
    var handAnticipationTimeout = null;
    var ankleScareTimeout = null;
    var uvFlashTimeout = null;
    var codexEncounterTimeout = null;
    var clueFlashTimeout = null;
    var ledgerPingTimeout = null;
    var evPillFlashTimers = {};
    var lastHallucinationAtMs = 0;
    var HALLUCINATION_COOLDOWN_MS = 50000;
    var hudCache = {};
    var domCache = {};
    var cctvUiCache = {};
    var mirrorUiCache = {};
    var auscUiCache = {};
    var evPillCache = {};
    var autopsyCrimsonCache = { dread: null, a2: null };
    var codexRenderSig = { modal: "", ledger: "" };
    var tritiumPipsCache = null;
    var evPillsCache = null;
    var stageRectCache = null;
    var uvRafPending = false;
    var auscCtx = null;
    var idleAssetsPreloaded = false;
    var idlePreloadScheduled = false;
    var preloadedImages = [];

    function focusElSafe(el) {
      if (!el || typeof el.focus !== "function") return;
      try {
        el.focus({ preventScroll: true });
      } catch (err) {
        try {
          el.focus();
        } catch (err2) {
          void err2;
        }
      }
    }

    function resetScrollSafe(el) {
      if (el && typeof el.scrollTop === "number") {
        el.scrollTop = 0;
      }
    }

    function focusModalPrimary(modalId) {
      if (modalId === "pause") {
        focusElSafe(cachedEl("btn-pause-resume"));
      } else if (modalId === "choice") {
        focusElSafe(cachedEl("btn-choice-a"));
      } else if (modalId === "codex") {
        var cModal = cachedEl("codex-overlay");
        focusElSafe(cModal ? cModal.querySelector(".btn-close") : null);
      } else if (modalId === "hint") {
        var t2 = cachedEl("btn-unlock-tier-2");
        var t3 = cachedEl("btn-unlock-tier-3");
        if (t2 && !t2.hidden && !t2.disabled) {
          focusElSafe(t2);
        } else if (t3 && !t3.hidden && !t3.disabled) {
          focusElSafe(t3);
        } else {
          var hModal = cachedEl("hint-drawer");
          focusElSafe(hModal ? hModal.querySelector(".btn-close") : null);
        }
      }
    }

    function cachedEl(id) {
      var el = domCache[id];
      if (!el || !el.isConnected) {
        el = document.getElementById(id);
        if (el) domCache[id] = el;
      }
      return el;
    }

    function setBarScale(el, ratio01) {
      if (!el) return;
      el.style.transform = "scaleX(" + clamp(ratio01, 0, 1).toFixed(4) + ")";
    }

    function preloadCriticalAssets() {
      if (idleAssetsPreloaded || typeof global.Image !== "function") return;
      idleAssetsPreloaded = true;
      var spec = getSpec();
      var assets = spec && spec.ASSETS ? spec.ASSETS : {};
      var urls = [
        assets.faceHostWatching || "assets/corpse_face_host_watching.jpg",
        assets.lethalBoothBreach || "assets/scare_lethal_booth_breach.jpg",
        assets.lethalDrawerGrab || "assets/scare_lethal_drawer_grab.jpg",
        assets.scareCorridorFaceFlash || "assets/scare_corridor_face_flash.jpg",
        assets.scareAutopsyHandGrab || "assets/scare_autopsy_hand_grab.png",
        assets.forensicAnklesStanding || "assets/forensic_ankles_standing.jpg",
        assets.mirrorHostFrost || "assets/mirror_host_black_frost.jpg",
        assets.mirrorA2Chin || "assets/mirror_a2_chin_reflection.jpg",
        assets.peepslotEye || "assets/peepslot_eye_wet.jpg",
        assets.endingDespair || "assets/ending_despair_drawer_seven.jpg"
      ];
      var preloadIdx = 0;
      function loadNextAsset() {
        if (preloadIdx >= urls.length) return;
        var u = urls[preloadIdx++];
        if (u) {
          var img = new global.Image();
          img.decoding = "async";
          img.src = u;
          preloadedImages.push(img);
        }
        if (preloadIdx < urls.length) {
          global.setTimeout(loadNextAsset, 220);
        }
      }
      global.setTimeout(loadNextAsset, 900);
    }

    function scheduleIdleAssetPreload() {
      if (idleAssetsPreloaded || idlePreloadScheduled) return;
      idlePreloadScheduled = true;
      var run = function () {
        preloadCriticalAssets();
      };
      if (typeof global.requestIdleCallback === "function") {
        global.requestIdleCallback(run, { timeout: 2800 });
      } else {
        setTimeout(run, 1500);
      }
    }

    function clearAllTimers() {
      if (subtitleTimeout) {
        clearTimeout(subtitleTimeout);
        subtitleTimeout = null;
      }
      if (lethalCardTimeout) {
        clearTimeout(lethalCardTimeout);
        lethalCardTimeout = null;
      }
      if (flashScareTimeout) {
        clearTimeout(flashScareTimeout);
        flashScareTimeout = null;
      }
      if (flashAnticipationTimeout) {
        clearTimeout(flashAnticipationTimeout);
        flashAnticipationTimeout = null;
      }
      if (handGrabTimeout) {
        clearTimeout(handGrabTimeout);
        handGrabTimeout = null;
      }
      if (handAnticipationTimeout) {
        clearTimeout(handAnticipationTimeout);
        handAnticipationTimeout = null;
      }
      if (ankleScareTimeout) {
        clearTimeout(ankleScareTimeout);
        ankleScareTimeout = null;
      }
      if (uvFlashTimeout) {
        clearTimeout(uvFlashTimeout);
        uvFlashTimeout = null;
      }
      if (radioCalloutTimeout) {
        clearTimeout(radioCalloutTimeout);
        radioCalloutTimeout = null;
      }
      if (clueFlashTimeout) {
        clearTimeout(clueFlashTimeout);
        clueFlashTimeout = null;
      }
      if (ledgerPingTimeout) {
        clearTimeout(ledgerPingTimeout);
        ledgerPingTimeout = null;
      }
      var evKeys = Object.keys(evPillFlashTimers);
      for (var ei = 0; ei < evKeys.length; ei++) {
        clearTimeout(evPillFlashTimers[evKeys[ei]]);
      }
      evPillFlashTimers = {};
    }

    function clearBreathHoldButtons() {
      var holdBtn = cachedEl("btn-autopsy-breath-hold");
      if (holdBtn) holdBtn.classList.remove("holding");
      var d1Hold = cachedEl("btn-cctv-d1-hold");
      if (d1Hold) d1Hold.classList.remove("holding");
    }

    function clearBreathHold() {
      breathKeyHeld = false;
      pointerBreathHeld = false;
      clearBreathHoldButtons();
    }

    function resetMirrorVisuals() {
      autopsyMirrorOpen = false;
      mirrorHoldSec = 0;
      mirrorA2Active = false;
      mirrorA2HoldSec = 0;
      mirrorA2ElapsedSec = 0;
      mirrorUiCache = {};
      var mirrorDisc = cachedEl("laryngeal-mirror-disc");
      if (mirrorDisc) mirrorDisc.hidden = true;
      var mirrorChin = cachedEl("mirror-a2-chin");
      if (mirrorChin) mirrorChin.hidden = true;
      var mirrorRes = cachedEl("mirror-result-visual");
      if (mirrorRes) {
        mirrorRes.classList.remove("revealed", "host-frost", "normal-clear");
        mirrorRes.textContent = "";
      }
      var mirrorVeil = cachedEl("mirror-frost-veil");
      if (mirrorVeil) mirrorVeil.style.setProperty("--mirror-fog", "0.94");
      var mirrorCap = cachedEl("mirror-status-caption");
      if (mirrorCap) {
        mirrorCap.classList.remove("danger");
        mirrorCap.textContent = "长按 [Space] 屏息 2.5s 散去镜面热雾";
      }
      var btnMirror = cachedEl("btn-autopsy-mirror");
      if (btnMirror) btnMirror.classList.remove("active");
      updateAutopsyCrimsonVisuals();
    }

    function resetCctvD1Visuals() {
      cctvD1Active = false;
      cctvD1HoldSec = 0;
      var d1Box = cachedEl("cctv-d1-overlay");
      if (d1Box) d1Box.hidden = true;
      var d1Bar = cachedEl("cctv-d1-progress");
      if (d1Bar) setBarScale(d1Bar, 0);
      var sig = cachedEl("cctv-osd-status");
      if (sig) sig.textContent = "SIGNAL LOCK";
      var deadWarn = cachedEl("cctv-deadframe-warn");
      if (deadWarn) deadWarn.hidden = true;
      cctvUiCache = {};
    }

    function resetTransientState() {
      clearAllTimers();
      stopAuscultation();
      if (shroudDragging) {
        shroudDragging = false;
        safeAudio("stopShroudPeel");
      }
      clearBreathHold();
      resetMirrorVisuals();
      mirrorA2Resolved = false;
      resetCctvD1Visuals();
      cctvDeadFrames = {};
      activeCctvChannel = "CAM-01";
      selectedLedgerDrawer = "#01";
      activeLedgerTab = "matrix";
      ledgerOpenElapsedSec = 0;
      ledgerD3Warned = false;
      currentHintGate = "G01";
      unlockedHintTier = 1;
      lastHallucinationAtMs = 0;
      if (codexEncounterTimeout) {
        clearTimeout(codexEncounterTimeout);
        codexEncounterTimeout = null;
      }
      hudCache = {};
      cctvUiCache = {};
      mirrorUiCache = {};
      auscUiCache = {};
      evPillCache = {};
      autopsyCrimsonCache = { dread: null, a2: null };
      brazierSelectedDrawer = null;
      keypadDigits = [0, 0, 0, 0];
      uvLowerZoneSec = 0;
      stageRectCache = null;

      var flashOv = cachedEl("scare-flash-overlay");
      if (flashOv) {
        flashOv.classList.remove("active");
        flashOv.hidden = true;
      }
      var handOv = cachedEl("scare-hand-grab-overlay");
      if (handOv) {
        handOv.classList.remove("lunging");
        handOv.hidden = true;
      }
      var uvFlash = cachedEl("uv-flash-overlay");
      if (uvFlash) uvFlash.classList.remove("flashing");
      var subEl = cachedEl("hud-subtitle-bar");
      if (subEl) subEl.hidden = true;
      var radioEl = cachedEl("hud-radio-bar");
      if (radioEl) radioEl.hidden = true;
      var chaseEl = cachedEl("hud-chase-banner");
      if (chaseEl) chaseEl.hidden = true;
      var revoltEl = cachedEl("hud-revolt-banner");
      if (revoltEl) revoltEl.hidden = true;
      var breathEl = cachedEl("hud-breath-wrap");
      if (breathEl) breathEl.hidden = true;
      var promptEl = cachedEl("hud-interact-prompt");
      if (promptEl) promptEl.hidden = true;
      var stamEl = cachedEl("hud-stamina-wrap");
      if (stamEl) stamEl.hidden = true;
      var mmWrap = cachedEl("hud-minimap-wrap");
      if (mmWrap) mmWrap.classList.remove("floor-b3");
      var wpPin = cachedEl("hud-waypoint-pin");
      if (wpPin) wpPin.classList.remove("chase");
      var clueBadge = cachedEl("hud-crimson-clues");
      if (clueBadge) clueBadge.classList.remove("clue-flash");
      var ledgerBtn = cachedEl("hud-btn-ledger");
      if (ledgerBtn) ledgerBtn.classList.remove("codex-ping");
      var stgReset = cachedEl("autopsy-stage");
      if (stgReset) stgReset.classList.remove("crimson-dread", "a2-terror");
      var dlgReset = cachedEl("forensic-dialog");
      if (dlgReset) dlgReset.classList.remove("crimson-dread", "a2-terror");
      activeChoiceId = null;
      activeChoiceCallback = null;
      openMap.choice = false;
      syncModalDom("choice");
      var blackout = cachedEl("blackout-curtain");
      if (blackout) blackout.hidden = true;
      var vigReset = cachedEl("vignette-pulse");
      if (vigReset) {
        vigReset.classList.remove("danger-pulse", "crimson-high");
        vigReset.style.setProperty("--crimson-alpha", "0");
        vigReset.style.setProperty("--crimson-scale", "1");
        vigReset.style.setProperty("--chroma-alpha", "0");
      }
      var chReset = cachedEl("hud-crosshair");
      if (chReset) {
        chReset.classList.remove("targeting", "type-evidence", "type-drawer", "type-door", "type-device", "type-tool");
      }
      var retMetaReset = cachedEl("hud-reticle-meta");
      if (retMetaReset) retMetaReset.hidden = true;
    }

    function getSpec() {
      return root.StorySpec || root.Data;
    }

    function getLiveUvCharge(state) {
      if (ctx.rig && typeof ctx.rig.uvCharge === "number") {
        return ctx.rig.uvCharge;
      }
      if (root.Rig && root.Rig.instance && typeof root.Rig.instance.uvCharge === "number") {
        return root.Rig.instance.uvCharge;
      }
      return state && typeof state.uvCharge === "number" ? state.uvCharge : 0;
    }

    function isBreathHeld() {
      return Boolean(breathKeyHeld || pointerBreathHeld);
    }

    function blurFocusedElement() {
      if (document.activeElement && typeof document.activeElement.blur === "function") {
        try {
          document.activeElement.blur();
        } catch (err) {
          void err;
        }
      }
    }

    function syncAutopsyLightToWorld() {
      var mode = autopsyUvOn ? "uv" : (autopsyHalogenOn ? "halogen" : "off");
      callCb("onAutopsyLightMode", mode);
    }

    function getState() {
      if (ctx.getState && typeof ctx.getState === "function") {
        return ctx.getState();
      }
      if (!ctx._fallbackState && getSpec()) {
        ctx._fallbackState = getSpec().createRunState(getSpec().META.defaultSeed);
      }
      return ctx._fallbackState;
    }

    function callCb(name) {
      var cb = ctx.callbacks && ctx.callbacks[name];
      if (typeof cb === "function") {
        var args = Array.prototype.slice.call(arguments, 1);
        return cb.apply(null, args);
      }
      return undefined;
    }

    function safeAudio(method) {
      var audioObj = ctx.audio || root.Audio;
      if (audioObj && typeof audioObj[method] === "function") {
        var args = Array.prototype.slice.call(arguments, 1);
        try {
          return audioObj[method].apply(audioObj, args);
        } catch (err) {
          return undefined;
        }
      }
      return undefined;
    }

    function getOpenStack() {
      var list = [];
      for (var i = 0; i < STACK_PRIORITY.length; i++) {
        var id = STACK_PRIORITY[i];
        if (openMap[id]) list.push(id);
      }
      return list;
    }

    function anyOpen() {
      return getOpenStack().length > 0;
    }

    function isOpen(modalId) {
      return Boolean(openMap[modalId]);
    }

    function getTopModal() {
      var stack = getOpenStack();
      return stack.length > 0 ? stack[0] : null;
    }

    function getOpenStackSnapshot() {
      var spec = getSpec();
      var zMap = spec ? spec.Z_INDEX : {
        FORENSIC: 120, CCTV: 130, LEDGER: 145, HINT: 160, PAUSE: 180, TITLE: 190, CODEX: 192, LETHAL: 200
      };
      var stack = getOpenStack();
      var zOrder = [];
      for (var i = 0; i < stack.length; i++) {
        var key = stack[i].toUpperCase();
        zOrder.push(zMap[key] || (key === "CODEX" ? 192 : 0));
      }
      return {
        stack: stack,
        top: stack.length > 0 ? stack[0] : null,
        zOrder: zOrder,
        activeForensicMode: openMap.forensic ? activeForensicMode : null,
        activeDrawerId: openMap.forensic && activeForensicMode === "autopsy" ? activeDrawerId : null,
        cctvChannel: openMap.cctv ? activeCctvChannel : null,
        d1Active: cctvD1Active
      };
    }

    function syncModalDom(modalId) {
      var el = byId(MODAL_DOM_IDS[modalId]);
      if (!el) return;
      el.hidden = !openMap[modalId];
    }

    function syncToastLayerState() {
      var toastLayer = cachedEl("hud-toast-layer");
      if (toastLayer) {
        var bpEl = cachedEl("modal-blueprint");
        var bpOpen = Boolean(bpEl && !bpEl.hidden);
        toastLayer.classList.toggle("modal-active", Boolean(openMap.forensic || openMap.cctv || openMap.ledger || openMap.hint || openMap.choice || bpOpen));
      }
    }

    function setModalOpen(modalId, isNowOpen, suppressAllClosed) {
      if (!Object.prototype.hasOwnProperty.call(openMap, modalId)) return;
      var wasAny = anyOpen();
      var changed = openMap[modalId] !== isNowOpen;
      openMap[modalId] = isNowOpen;
      syncModalDom(modalId);
      syncToastLayerState();
      if (changed) {
        if (modalId === "pause" || modalId === "title" || modalId === "codex" || modalId === "lethal") {
          clearBreathHold();
        }
        if (isNowOpen && !wasAny) {
          if (document.pointerLockElement && document.exitPointerLock) {
            try {
              document.exitPointerLock();
            } catch (err) {
              void err;
            }
          }
        }
        callCb("onModalStateChange", getOpenStackSnapshot(), modalId, isNowOpen);
        if (!suppressAllClosed && wasAny && !anyOpen()) {
          blurFocusedElement();
          callCb("onAllModalsClosed", modalId);
        }
      }
    }

    function closeModal(modalId) {
      if (!openMap[modalId]) return false;
      if (modalId === "cctv" && cctvD1Active) {
        resetCctvD1Visuals();
        pointerBreathHeld = false;
        clearBreathHoldButtons();
        setModalOpen("cctv", false);
        callCb("onD1BetrayalBreach");
        return true;
      }
      if (modalId === "forensic") {
        stopAuscultation();
        if (shroudDragging) {
          shroudDragging = false;
          safeAudio("stopShroudPeel");
        }
        pointerBreathHeld = false;
        clearBreathHoldButtons();
        var failedA2 = mirrorA2Active && !mirrorA2Resolved;
        resetMirrorVisuals();
        activeForensicMode = null;
        uvLowerZoneSec = 0;
        stageRectCache = null;
        evPillCache = {};
        auscUiCache = {};
        autopsyCrimsonCache = { dread: null, a2: null };
        var stgC = cachedEl("autopsy-stage");
        if (stgC) stgC.classList.remove("crimson-dread", "a2-terror");
        var dlgC = cachedEl("forensic-dialog");
        if (dlgC) dlgC.classList.remove("crimson-dread", "a2-terror");
        if (failedA2) {
          callCb("onA2Failed");
        }
      }
      if (modalId === "ledger") {
        ledgerOpenElapsedSec = 0;
        if (ledgerD3Warned) {
          ledgerD3Warned = false;
          callCb("onLedgerClosedAfterLongRead");
        }
      }
      setModalOpen(modalId, false);
      return true;
    }

    function closeTopModal() {
      var top = getTopModal();
      if (!top) {
        return { closed: null, remainingCount: 0 };
      }
      if (top === "title" || top === "lethal" || top === "choice") {
        return { closed: null, remainingCount: getOpenStack().length };
      }
      closeModal(top);
      return { closed: top, remainingCount: getOpenStack().length };
    }

    function closeAllGameplayModals(suppressAllClosed) {
      var list = ["choice", "hint", "ledger", "cctv", "forensic", "pause"];
      activeChoiceId = null;
      activeChoiceCallback = null;
      for (var i = 0; i < list.length; i++) {
        if (openMap[list[i]]) {
          if (list[i] === "cctv") {
            resetCctvD1Visuals();
          }
          if (list[i] === "forensic") {
            stopAuscultation();
            if (shroudDragging) {
              shroudDragging = false;
              safeAudio("stopShroudPeel");
            }
            resetMirrorVisuals();
            activeForensicMode = null;
            uvLowerZoneSec = 0;
            stageRectCache = null;
            evPillCache = {};
            auscUiCache = {};
            autopsyCrimsonCache = { dread: null, a2: null };
            var stgCl = cachedEl("autopsy-stage");
            if (stgCl) stgCl.classList.remove("crimson-dread", "a2-terror");
            var dlgCl = cachedEl("forensic-dialog");
            if (dlgCl) dlgCl.classList.remove("crimson-dread", "a2-terror");
          }
          if (list[i] === "ledger") {
            ledgerOpenElapsedSec = 0;
            ledgerD3Warned = false;
          }
          setModalOpen(list[i], false, Boolean(suppressAllClosed));
        }
      }
      pointerBreathHeld = false;
      clearBreathHoldButtons();
    }

    function showForensicPane(mode, codeTag, titleText) {
      var panes = ["autopsy", "breaker", "keypad", "brazier", "peepslot", "valve", "note"];
      for (var i = 0; i < panes.length; i++) {
        var el = byId("forensic-pane-" + panes[i]);
        if (el) el.hidden = panes[i] !== mode;
      }
      activeForensicMode = mode;
      var codeEl = byId("forensic-modal-code");
      var titleEl = byId("forensic-modal-title");
      if (codeEl) codeEl.textContent = codeTag || "B2-CLOSEUP";
      if (titleEl) titleEl.textContent = titleText || "近景交互";
      setModalOpen("forensic", true);
    }

    function stageToPercent(stage) {
      if (stage <= 0) return 0;
      if (stage === 1) return 34;
      if (stage === 2) return 68;
      return 100;
    }

    function applyShroudPercent(pct, dragging) {
      var prevStage = shroudCurrentPct < 18 ? 0 : shroudCurrentPct < 52 ? 1 : shroudCurrentPct < 86 ? 2 : 3;
      shroudCurrentPct = clamp(pct, 0, 100);
      var curtain = cachedEl("autopsy-shroud-curtain");
      var handle = cachedEl("autopsy-shroud-handle");
      var hint = cachedEl("autopsy-shroud-hint");
      var footerLabel = cachedEl("autopsy-shroud-stage-label");
      if (!curtain) return;
      curtain.classList.toggle("dragging", Boolean(dragging));
      curtain.style.setProperty("--peel-y", shroudCurrentPct.toFixed(1) + "%");
      var stage = shroudCurrentPct < 18 ? 0 : shroudCurrentPct < 52 ? 1 : shroudCurrentPct < 86 ? 2 : 3;
      if (!dragging || stage !== prevStage || curtain.dataset.stage !== String(stage)) {
        curtain.dataset.stage = String(stage);
        if (handle) handle.setAttribute("aria-valuenow", String(stage));
        var labels = [
          "按住向下拖拽或点击 [E] 掀开潮湿尸单（第 0 / 3 段）",
          "已露额头与眉弓 — 继续下拉或按 [E]（第 1 / 3 段）",
          "已露眼窝与唇缝 — 继续下拉至锁骨（第 2 / 3 段）",
          "尸单已完全掀至胸腹（第 3 / 3 段）"
        ];
        if (hint) hint.textContent = labels[stage];
        if (footerLabel) {
          var stageDesc = ["0%（全覆）", "34%（额眉）", "68%（面唇）", "100%（锁骨/胸口）"][stage];
          footerLabel.textContent = "掀单进度: " + stageDesc;
        }
        var state = getState();
        if (state && state.drawers && state.drawers[activeDrawerId]) {
          var dState = state.drawers[activeDrawerId];
          if (stage > dState.shroudStage) {
            dState.shroudStage = stage;
          }
          if (stage >= 2) {
            dState.inspectedHead = true;
            if (state.flags.checkedDrawers.indexOf(activeDrawerId) === -1) {
              state.flags.checkedDrawers.push(activeDrawerId);
            }
          }
        }
        updateAutopsyLightingVisuals();
        syncShroudStepButton();
      }
    }

    function syncShroudStepButton() {
      var btn = cachedEl("btn-shroud-step");
      if (!btn) return;
      var state = getState();
      var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
      if (activeAutopsyView === "ankle") {
        btn.textContent = (dState && !dState.checkedAnkle) ? "核验双足尸斑 [E]" : "返回首颈掀单 [E]";
      } else {
        var curStage = shroudCurrentPct < 18 ? 0 : shroudCurrentPct < 52 ? 1 : shroudCurrentPct < 86 ? 2 : 3;
        btn.textContent = curStage >= 3 ? "复原盖回尸单 [E]" : "下掀一段尸单 [E]";
      }
    }

    function inspectCurrentAnkle() {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var dr = spec.getDrawerSpec(activeDrawerId);
      var ds = state.drawers[activeDrawerId];
      if (!dr || !ds) return;
      ds.checkedAnkle = true;
      if (state.flags.checkedDrawers.indexOf(activeDrawerId) === -1) {
        state.flags.checkedDrawers.push(activeDrawerId);
      }
      safeAudio("playShroudPeel", 0.35, false);
      renderAnkleView(dr, ds);
      updateAutopsyEvidencePills();
      syncShroudStepButton();
      callCb("onForensicEvidenceLogged", activeDrawerId, "ankle", Boolean(ds.forensics.livorIsStanding));

      if (ds.isHost) {
        safeAudio("playBoneCrack", null, 0.72);
        showSubtitle("【锁定铁证一】双足脚踝爬满暗紫红环状直立坠积尸斑，说明这具遗体死后曾长时间直立！", 4400, "danger");
      }
    }

    function advanceShroudStage() {
      if (mirrorA2Active) {
        safeAudio("playUiSound", "keypad_err");
        showSubtitle("肩后异影未退！切勿挪动尸单，死死按住 [Space] 屏息！", 2200, "danger");
        return;
      }
      var state = getState();
      var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
      var curStage = shroudCurrentPct < 18 ? 0 : shroudCurrentPct < 52 ? 1 : shroudCurrentPct < 86 ? 2 : 3;
      var nextStage = curStage < 3 ? curStage + 1 : 0;
      applyShroudPercent(stageToPercent(nextStage), false);
      safeAudio("playShroudPeel", 0.55, false);
      callCb("onShroudPeeled", activeDrawerId, nextStage, dState);
    }

    function retreatShroudStage() {
      if (mirrorA2Active) {
        safeAudio("playUiSound", "keypad_err");
        showSubtitle("肩后异影未退！切勿挪动尸单，死死按住 [Space] 屏息！", 2200, "danger");
        return;
      }
      var curStage = shroudCurrentPct < 18 ? 0 : shroudCurrentPct < 52 ? 1 : shroudCurrentPct < 86 ? 2 : 3;
      var prevSt = Math.max(0, curStage - 1);
      if (prevSt === curStage) return;
      applyShroudPercent(stageToPercent(prevSt), false);
      safeAudio("playShroudPeel", 0.45, false);
      var state = getState();
      var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
      callCb("onShroudPeeled", activeDrawerId, prevSt, dState);
    }

    function stepShroudByWheel(deltaY) {
      if (activeAutopsyView !== "head") return;
      var now = Date.now();
      if (mirrorA2Active) {
        if (now - lastWheelWarnMs > 700) {
          lastWheelWarnMs = now;
          safeAudio("playUiSound", "keypad_err");
          showSubtitle("肩后异影未退！切勿挪动尸单，死死按住 [Space] 屏息！", 2200, "danger");
        }
        return;
      }
      if (now - lastWheelStepMs < 130) return;
      var curStage = shroudCurrentPct < 18 ? 0 : shroudCurrentPct < 52 ? 1 : shroudCurrentPct < 86 ? 2 : 3;
      var nextStage = deltaY > 0 ? Math.min(3, curStage + 1) : Math.max(0, curStage - 1);
      if (nextStage === curStage) return;
      lastWheelStepMs = now;
      applyShroudPercent(stageToPercent(nextStage), false);
      safeAudio("playShroudPeel", deltaY > 0 ? 0.52 : 0.42, false);
      var state = getState();
      var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
      callCb("onShroudPeeled", activeDrawerId, nextStage, dState);
    }

    function updateAutopsyCrimsonVisuals() {
      var stageEl = cachedEl("autopsy-stage");
      var dialogEl = cachedEl("forensic-dialog");
      var state = getState();
      var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
      var isNightmare = Boolean(state && state.mode === "nightmare");
      var highFear = Boolean(ctx.fear && (ctx.fear.stage >= 2 || ctx.fear.pressure >= 58));
      var foundPos = Boolean(
        dState && (
          dState.awakeEyeTriggered ||
          (dState.checkedAnkle && dState.forensics.livorIsStanding) ||
          (dState.checkedUv && dState.forensics.uvHasBlackMeridians) ||
          (dState.checkedMirror && dState.forensics.mirrorHasBlackFrost) ||
          (dState.checkedTemp && dState.forensics.tempC >= 9.5) ||
          (dState.checkedAuscultation && dState.forensics.inhaleOnly13s)
        )
      );
      var dreadOn = Boolean(openMap.forensic && activeForensicMode === "autopsy" && (isNightmare || highFear || foundPos || mirrorA2Active));
      var a2On = Boolean(openMap.forensic && activeForensicMode === "autopsy" && mirrorA2Active);
      if (autopsyCrimsonCache.dread !== dreadOn) {
        autopsyCrimsonCache.dread = dreadOn;
        if (stageEl) stageEl.classList.toggle("crimson-dread", dreadOn);
        if (dialogEl) dialogEl.classList.toggle("crimson-dread", dreadOn);
      }
      if (autopsyCrimsonCache.a2 !== a2On) {
        autopsyCrimsonCache.a2 = a2On;
        if (stageEl) stageEl.classList.toggle("a2-terror", a2On);
        if (dialogEl) dialogEl.classList.toggle("a2-terror", a2On);
      }
    }

    function handleAutopsyActionE() {
      if (mirrorA2Active) {
        safeAudio("playUiSound", "keypad_err");
        showSubtitle("肩后异影未退！切勿松手操作，死死按住 [Space] 屏息！", 2200, "danger");
        return;
      }
      if (activeAutopsyView === "ankle") {
        var state = getState();
        var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
        if (dState && !dState.checkedAnkle) {
          inspectCurrentAnkle();
        } else {
          setAutopsyView("head");
          advanceShroudStage();
        }
        return;
      }
      advanceShroudStage();
    }

    function syncAutopsyToolLockStates() {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var btnUv = cachedEl("btn-autopsy-uv");
      var btnMirror = cachedEl("btn-autopsy-mirror");
      var btnThermal = cachedEl("btn-autopsy-thermal");
      var btnAusc = cachedEl("btn-autopsy-ausc");
      var hasUv = spec.hasItem(state, "item_uv_lamp") && getLiveUvCharge(state) >= 1;
      var hasMirror = spec.hasItem(state, "item_laryngeal_mirror");
      var hasProbe = spec.hasItem(state, "item_thermometer_stetho");
      if (btnUv) btnUv.classList.toggle("tool-locked", !hasUv);
      if (btnMirror) btnMirror.classList.toggle("tool-locked", !hasMirror);
      if (btnThermal) btnThermal.classList.toggle("tool-locked", !hasProbe);
      if (btnAusc) btnAusc.classList.toggle("tool-locked", !hasProbe);
    }

    function updateAutopsyBreathHint() {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var dState = state.drawers ? state.drawers[activeDrawerId] : null;
      var mirrorReadout = cachedEl("autopsy-mirror-readout");
      if (!mirrorReadout || (dState && dState.checkedMirror)) return;
      if (!spec.hasItem(state, "item_laryngeal_mirror")) {
        mirrorReadout.textContent = "正在屏息避猎… 口咽反光镜尚未拾取（位于解剖洗消间洗手槽消毒盘）。";
        mirrorReadout.className = "tool-readout warn";
      } else if (shroudCurrentPct < 52) {
        mirrorReadout.textContent = "正在屏息… 若要验咽喉黑霜，请先按 [E] 掀单至第 2—3 段再点【探入口咽反光镜】。";
        mirrorReadout.className = "tool-readout warn";
      } else {
        mirrorReadout.textContent = "正在屏息… 请先点击【探入口咽反光镜】凑近唇缝，再长按 [Space] 2.5s 散雾。";
        mirrorReadout.className = "tool-readout warn";
      }
    }

    function toggleAutopsyHalogen() {
      if (mirrorA2Active) {
        safeAudio("playUiSound", "keypad_err");
        showSubtitle("肩后异影未退！切勿切换手电光束，死死按住 [Space] 屏息！", 2200, "danger");
        return;
      }
      autopsyHalogenOn = !autopsyHalogenOn;
      if (autopsyHalogenOn) autopsyUvOn = false;
      safeAudio("playFlashlightClick", autopsyHalogenOn);
      updateAutopsyLightingVisuals();
      syncAutopsyLightToWorld();
    }

    function updateUvPointerDom() {
      uvRafPending = false;
      var uvMask = cachedEl("autopsy-uv-mask");
      var uvRing = cachedEl("autopsy-uv-ring");
      var pctX = (uvPointerX * 100).toFixed(1) + "%";
      var pctY = (uvPointerY * 100).toFixed(1) + "%";
      if (uvMask) {
        uvMask.style.setProperty("--uv-x", pctX);
        uvMask.style.setProperty("--uv-y", pctY);
      }
      if (uvRing) {
        var stageEl = cachedEl("autopsy-stage");
        var rect = stageRectCache || (stageEl ? stageEl.getBoundingClientRect() : null);
        if (rect && rect.width > 0 && rect.height > 0) {
          uvRing.style.setProperty("--uv-ring-x", (uvPointerX * rect.width).toFixed(1) + "px");
          uvRing.style.setProperty("--uv-ring-y", (uvPointerY * rect.height).toFixed(1) + "px");
        }
      }
    }

    function updateAutopsyLightingVisuals() {
      var stageEl = cachedEl("autopsy-stage");
      var uvMask = cachedEl("autopsy-uv-mask");
      var uvImg = cachedEl("autopsy-uv-img");
      var uvDecoy = cachedEl("autopsy-uv-decoy-glow");
      var uvRing = cachedEl("autopsy-uv-ring");
      var btnHal = cachedEl("btn-autopsy-halogen");
      var btnUv = cachedEl("btn-autopsy-uv");
      var statusEl = cachedEl("autopsy-light-status");
      var readoutEl = cachedEl("autopsy-uv-readout");
      var state = getState();
      var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
      if (!stageEl || !dState) return;

      var modeClass = autopsyUvOn ? "light-uv" : (autopsyHalogenOn ? "light-halogen" : "light-off");
      stageEl.classList.remove("light-uv", "light-halogen", "light-off");
      stageEl.classList.add(modeClass);

      if (btnHal) btnHal.classList.toggle("active", autopsyHalogenOn);
      if (btnUv) btnUv.classList.toggle("uv-active", autopsyUvOn);
      if (statusEl) {
        statusEl.textContent = autopsyUvOn
          ? "当前光束: 365nm 法医紫光"
          : (autopsyHalogenOn ? "当前光束: 卤素强光" : "当前光束: 暗室熄灯");
      }

      var revealedEnough = shroudCurrentPct >= 52;
      var showUv = autopsyUvOn && !autopsyHalogenOn && activeAutopsyView === "head";

      if (uvMask) {
        uvMask.hidden = !showUv;
      }
      if (uvRing) {
        uvRing.hidden = !showUv;
      }
      if (showUv) {
        updateUvPointerDom();
      }

      if (showUv) {
        var isHostUv = Boolean(dState.forensics.uvHasBlackMeridians);
        if (uvImg) uvImg.hidden = !(revealedEnough && isHostUv);
        if (uvDecoy) uvDecoy.hidden = !(revealedEnough && !isHostUv);

        if (revealedEnough) {
          if (!dState.checkedUv) {
            dState.checkedUv = true;
            callCb("onForensicEvidenceLogged", activeDrawerId, "uv", isHostUv);
          }
          if (readoutEl) {
            readoutEl.textContent = dState.forensics.uvNote;
            readoutEl.className = "tool-readout " + (isHostUv ? "positive" : "negative");
          }
        } else if (readoutEl) {
          readoutEl.textContent = "白棉尸单仍遮盖着颈部与锁骨，请先下掀尸单至少至第 2—3 段再扫查。";
          readoutEl.className = "tool-readout";
        }
      } else if (readoutEl) {
        if (dState.checkedUv) {
          readoutEl.textContent = dState.forensics.uvNote;
          readoutEl.className = "tool-readout " + (dState.forensics.uvHasBlackMeridians ? "positive" : "negative");
        } else {
          readoutEl.textContent = "需先掀开尸单至锁骨（第 3 段），关闭卤素灯 [F] 并开启 365nm 紫光 [U] 扫查皮下脉络。";
          readoutEl.className = "tool-readout";
        }
      }

      updateAutopsyEvidencePills();
      syncAutopsyToolLockStates();
      updateAutopsyCrimsonVisuals();
    }

    function updateAutopsyEvidencePills(suppressFlash) {
      var wrap = cachedEl("autopsy-evidence-pills");
      var state = getState();
      var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
      if (!wrap || !dState) return;
      if (!evPillsCache || evPillsCache.length === 0 || !evPillsCache[0].isConnected) {
        evPillsCache = wrap.querySelectorAll(".ev-pill");
      }
      var pills = evPillsCache;
      for (var i = 0; i < pills.length; i++) {
        var el = pills[i];
        var ev = el.dataset.ev;
        var nextText = "";
        var nextState = "unk";
        if (ev === "ankle") {
          if (!dState.checkedAnkle) nextText = "铁证一: 未检";
          else if (dState.forensics.livorIsStanding) {
            nextText = "铁证一: 脚踝直立斑!";
            nextState = "pos";
          } else {
            nextText = "铁证一: 正常仰卧斑";
            nextState = "neg";
          }
        } else if (ev === "uv") {
          if (!dState.checkedUv) nextText = "紫光: 未检";
          else if (dState.forensics.uvHasBlackMeridians) {
            nextText = "紫光: 逆生黑煞脉!";
            nextState = "pos";
          } else {
            nextText = "紫光: 无煞脉";
            nextState = "neg";
          }
        } else if (ev === "mirror") {
          if (!dState.checkedMirror) nextText = "口镜: 未检";
          else if (dState.forensics.mirrorHasBlackFrost) {
            nextText = "口镜: 五指黑霜!";
            nextState = "pos";
          } else {
            nextText = "口镜: 洁净无霜";
            nextState = "neg";
          }
        } else if (ev === "temp") {
          if (!dState.checkedTemp) nextText = "测温: 未检";
          else if (dState.forensics.tempC >= 9.5) {
            nextText = "测温: +" + dState.forensics.tempC.toFixed(1) + "°C!";
            nextState = "pos";
          } else {
            nextText = "测温: " + (dState.forensics.tempC >= 0 ? "+" : "") + dState.forensics.tempC.toFixed(1) + "°C";
            nextState = "neg";
          }
        } else if (ev === "ausc") {
          if (!dState.checkedAuscultation) nextText = "听诊: 未检";
          else if (dState.forensics.inhaleOnly13s) {
            nextText = "听诊: 13s 单向吸气!";
            nextState = "pos";
          } else {
            nextText = "听诊: 无借气";
            nextState = "neg";
          }
        }
        var prevInfo = evPillCache[ev];
        if (!prevInfo || prevInfo.text !== nextText || prevInfo.state !== nextState) {
          var justLogged = Boolean(!suppressFlash && prevInfo && prevInfo.state === "unk" && nextState !== "unk");
          evPillCache[ev] = { text: nextText, state: nextState };
          el.textContent = nextText;
          el.classList.toggle("pos", nextState === "pos");
          el.classList.toggle("neg", nextState === "neg");
          if (justLogged) {
            el.classList.add("ev-just-logged");
            if (evPillFlashTimers[ev]) clearTimeout(evPillFlashTimers[ev]);
            (function (pillEl, pillKey) {
              evPillFlashTimers[pillKey] = setTimeout(function () {
                pillEl.classList.remove("ev-just-logged");
                delete evPillFlashTimers[pillKey];
              }, 520);
            })(el, ev);
          }
        }
      }
      if (openMap.ledger) {
        renderLedgerMatrix();
      }
      updateAutopsyCrimsonVisuals();
    }

    function setAutopsyView(viewName) {
      var targetView = viewName === "ankle" ? "ankle" : "head";
      if (mirrorA2Active && targetView !== "head") {
        showSubtitle("肩后异影逼近中！切勿切换视角，死死按住 [Space] 屏息！", 2200, "danger");
        return;
      }
      activeAutopsyView = targetView;
      var headView = cachedEl("autopsy-head-view");
      var ankleView = cachedEl("autopsy-ankle-view");
      var tabHead = cachedEl("autopsy-tab-head");
      var tabAnkle = cachedEl("autopsy-tab-ankle");
      if (headView) headView.hidden = activeAutopsyView !== "head";
      if (ankleView) ankleView.hidden = activeAutopsyView !== "ankle";
      if (tabHead) tabHead.classList.toggle("active", activeAutopsyView === "head");
      if (tabAnkle) tabAnkle.classList.toggle("active", activeAutopsyView === "ankle");
      updateAutopsyLightingVisuals();
      syncShroudStepButton();
    }

    function renderAnkleView(drawerSpec, dState) {
      var idEl = byId("toetag-id");
      var nameEl = byId("toetag-name");
      var sexAgeEl = byId("toetag-sex-age");
      var timeEl = byId("toetag-time");
      var postureEl = byId("toetag-posture");
      var causeEl = byId("toetag-cause");
      var noteEl = byId("toetag-note");
      var diagEl = byId("livor-diagram");
      var chartImg = byId("livor-chart-img");
      var findingEl = byId("livor-finding-text");

      if (idEl) idEl.textContent = drawerSpec.id;
      if (nameEl) nameEl.textContent = drawerSpec.name;
      if (sexAgeEl) sexAgeEl.textContent = drawerSpec.sex + " / " + drawerSpec.age + "岁";
      if (timeEl) timeEl.textContent = drawerSpec.intakeTime;
      if (postureEl) postureEl.textContent = drawerSpec.intakePosture;
      if (causeEl) causeEl.textContent = drawerSpec.causeOfDeath;
      if (noteEl) noteEl.textContent = dState.intakeNoteResolved || drawerSpec.intakeNote;

      if (chartImg) {
        var spec = getSpec();
        var standingSrc = (spec && spec.ASSETS && spec.ASSETS.forensicAnklesStanding) ? spec.ASSETS.forensicAnklesStanding : "assets/forensic_ankles_standing.jpg";
        var normalSrc = (spec && spec.ASSETS && spec.ASSETS.forensicAnklesNormal) ? spec.ASSETS.forensicAnklesNormal : "assets/forensic_ankles_normal.jpg";
        chartImg.src = (dState.checkedAnkle && dState.forensics.livorIsStanding) ? standingSrc : normalSrc;
      }
      if (diagEl) {
        diagEl.classList.remove("standing-positive", "supine-normal");
        if (dState.checkedAnkle) {
          diagEl.classList.add(dState.forensics.livorIsStanding ? "standing-positive" : "supine-normal");
        }
      }
      if (findingEl) {
        if (dState.checkedAnkle) {
          findingEl.textContent = dState.forensics.livorLocation;
        } else {
          findingEl.textContent = "点击下方按钮翻检脚踝皮肤与颈背对照，核实是否存在直立坠积尸斑（铁证一）。";
        }
      }
    }

    function stopAuscultation() {
      auscRunning = false;
      var btn = byId("btn-autopsy-ausc");
      if (btn) btn.classList.remove("active");
    }

    function drawAuscultationWave(dState, progressRatio, isInhaleSpike) {
      var canvas = cachedEl("auscultation-wave-canvas");
      if (!canvas) return;
      if (!auscCtx || auscCtx.canvas !== canvas) {
        auscCtx = canvas.getContext("2d");
      }
      var g = auscCtx;
      if (!g) return;
      var w = canvas.width;
      var h = canvas.height;
      g.fillStyle = "#05090c";
      g.fillRect(0, 0, w, h);

      g.strokeStyle = isInhaleSpike ? "rgba(218, 44, 58, 0.28)" : "rgba(182, 42, 54, 0.14)";
      g.lineWidth = 1;
      g.beginPath();
      for (var gx = 44; gx < w; gx += 44) {
        g.moveTo(gx, 0);
        g.lineTo(gx, h);
      }
      g.moveTo(0, h * 0.5);
      g.lineTo(w, h * 0.5);
      g.stroke();

      var type = dState ? dState.forensics.auscultationType : "silent";
      var activeListen = Boolean(auscRunning || (dState && dState.checkedAuscultation));
      if (activeListen) {
        var ecgX = ((auscWavePhase * 26) % w);
        g.strokeStyle = "rgba(232, 56, 72, 0.42)";
        g.lineWidth = 1.25;
        g.beginPath();
        g.moveTo(ecgX - 18, h * 0.5);
        g.lineTo(ecgX - 8, h * 0.5);
        g.lineTo(ecgX - 4, h * 0.2);
        g.lineTo(ecgX, h * 0.8);
        g.lineTo(ecgX + 4, h * 0.36);
        g.lineTo(ecgX + 9, h * 0.5);
        g.stroke();
      }

      g.strokeStyle = isInhaleSpike ? "#ff4656" : (type === "water_bubbles" ? "#6ec8e8" : "#5be6b0");
      g.lineWidth = isInhaleSpike ? 2.3 : 1.5;
      g.beginPath();
      for (var x = 0; x < w; x++) {
        var nx = x / w;
        var y = h * 0.5;
        if (activeListen) {
          var noise = Math.sin(x * 0.14 + auscWavePhase) * 1.6;
          if (type === "water_bubbles") {
            var bub = Math.sin(x * 0.08 + auscWavePhase * 1.4) * Math.sin(x * 0.31 - auscWavePhase * 2.1);
            y += bub * 10 + noise;
          } else if (type === "tick_reverse") {
            var tick = Math.abs(Math.sin(x * 0.045 + auscWavePhase * 0.8)) > 0.96 ? 13 : 0;
            y += tick + noise;
          } else if (type === "cloth_whisper") {
            y += Math.sin(x * 0.25 + auscWavePhase * 2.6) * 4.5;
          } else if (type === "inhale_only_13s" && (isInhaleSpike || (dState && dState.checkedAuscultation && nx > 0.78))) {
            var env = Math.sin(clamp((nx - 0.72) / 0.28, 0, 1) * Math.PI);
            y -= env * (18 + Math.sin(x * 0.55 + auscWavePhase * 4) * 5);
          } else {
            y += noise;
          }
        }
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();

      if (progressRatio > 0 && progressRatio < 1) {
        var px = progressRatio * w;
        g.strokeStyle = "rgba(232, 194, 125, 0.7)";
        g.beginPath();
        g.moveTo(px, 0);
        g.lineTo(px, h);
        g.stroke();
      }
    }

    function openDrawerAutopsy(drawerId, options) {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var opts = options || {};
      activeDrawerId = spec.normalizeDrawerId(drawerId);
      var drawerSpec = spec.getDrawerSpec(activeDrawerId);
      var dState = state.drawers[activeDrawerId];

      preloadCriticalAssets();
      autopsyHalogenOn = opts.lightMode !== "uv" && opts.lightMode !== "off";
      autopsyUvOn = opts.lightMode === "uv" && spec.hasItem(state, "item_uv_lamp") && getLiveUvCharge(state) >= 1;
      resetMirrorVisuals();
      mirrorA2Resolved = false;
      uvLowerZoneSec = 0;
      stageRectCache = null;
      evPillCache = {};
      auscUiCache = {};
      autopsyCrimsonCache = { dread: null, a2: null };
      stopAuscultation();
      auscElapsed = dState.checkedAuscultation ? spec.META.auscultationDurationSec : 0;
      auscNextPulseAt = 0.4;

      var baseImg = cachedEl("autopsy-base-img");
      if (baseImg) {
        baseImg.src = dState.awakeEyeTriggered ? spec.ASSETS.faceHostWatching : spec.ASSETS.faceDormant;
      }

      var badge = byId("autopsy-drawer-pill");
      if (badge) badge.textContent = drawerSpec.id + " · " + drawerSpec.intakePosture;
      var titleEl = byId("autopsy-corpse-title");
      if (titleEl) titleEl.textContent = drawerSpec.id + " · " + drawerSpec.name + "（" + drawerSpec.sex + "，" + drawerSpec.age + "岁）";
      var appEl = byId("autopsy-appearance-text");
      if (appEl) appEl.textContent = drawerSpec.appearance + (dState.isHost && drawerSpec.hostForensics.hostExtraManifestation ? " " + drawerSpec.hostForensics.hostExtraManifestation : "");

      var tempLcd = byId("autopsy-temp-lcd");
      if (tempLcd) {
        if (dState.checkedTemp) {
          var tVal = dState.forensics.tempC;
          tempLcd.textContent = (tVal >= 0 ? "+" : "") + tVal.toFixed(1) + "°C";
          tempLcd.classList.toggle("temp-hot", tVal >= 9.5);
        } else {
          tempLcd.textContent = "--.-°C";
          tempLcd.classList.remove("temp-hot");
        }
      }

      var auscTimer = cachedEl("autopsy-ausc-timer");
      var auscBar = cachedEl("autopsy-ausc-bar");
      var auscReadout = cachedEl("autopsy-ausc-readout");
      if (auscTimer) auscTimer.textContent = auscElapsed.toFixed(1) + "s / 13.0s";
      if (auscBar) {
        setBarScale(auscBar, auscElapsed / 13.0);
        auscBar.classList.toggle("spike", Boolean(dState.checkedAuscultation && dState.forensics.inhaleOnly13s));
      }
      if (auscReadout) {
        if (dState.checkedAuscultation) {
          auscReadout.textContent = dState.forensics.auscultationNote;
          auscReadout.className = "tool-readout " + (dState.forensics.inhaleOnly13s ? "positive" : "negative");
        } else {
          auscReadout.textContent = "需持续贴胸监听满 13.0 秒以分辨溺水气泡音与主煞单向倒吸气。";
          auscReadout.className = "tool-readout";
        }
      }

      var mirrorReadout = byId("autopsy-mirror-readout");
      if (mirrorReadout) {
        if (dState.checkedMirror) {
          mirrorReadout.textContent = dState.forensics.mirrorNote;
          mirrorReadout.className = "tool-readout " + (dState.forensics.mirrorHasBlackFrost ? "positive" : "negative");
        } else {
          mirrorReadout.textContent = "持【口咽反光小圆镜】凑近唇缝并屏息 2.5s 散去自身呼气白雾。";
          mirrorReadout.className = "tool-readout";
        }
      }

      var gurneyBtn = byId("btn-load-gurney");
      if (gurneyBtn) {
        var showLoadBtn = state.act >= 4 && Boolean(state.boundSealDrawerId) && !state.gurneyInFurnace;
        gurneyBtn.hidden = !showLoadBtn;
        if (showLoadBtn) {
          if (state.boundSealDrawerId === activeDrawerId) {
            gurneyBtn.textContent = "移上接尸推车并贴【" + activeDrawerId + " 镇煞封签】";
            gurneyBtn.disabled = false;
          } else {
            gurneyBtn.textContent = "已开印封签绑定为 " + state.boundSealDrawerId + "（可先回火盆改印）";
            gurneyBtn.disabled = true;
          }
        }
      }

      var dangerPill = byId("forensic-danger-pill");
      if (dangerPill) {
        dangerPill.hidden = !(ctx.fear && ctx.fear.stage >= 2);
      }

      renderAnkleView(drawerSpec, dState);
      setAutopsyView("head");
      applyShroudPercent(stageToPercent(dState.shroudStage || 0), false);
      drawAuscultationWave(dState, auscElapsed / 13.0, dState.checkedAuscultation && dState.forensics.inhaleOnly13s);

      dState._pendingA2 = Boolean(opts.triggerA2MirrorScare);

      showForensicPane("autopsy", "COLD DRAWER " + drawerSpec.id, "冷柜 " + drawerSpec.id + " 近景尸检台 — " + drawerSpec.name);
      var stageEl = cachedEl("autopsy-stage");
      if (stageEl) {
        stageRectCache = stageEl.getBoundingClientRect();
      }
      updateAutopsyLightingVisuals();
      syncShroudStepButton();
      syncAutopsyToolLockStates();
      updateAutopsyCrimsonVisuals();
    }

    function openBreakerPanel() {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      renderBreakerUI();
      showForensicPane("breaker", "32A BUS BREAKER", "值班室 32A 四分路配电负荷副箱");
    }

    function renderBreakerUI() {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var br = state.breaker;
      var amps = spec.getBreakerAmps(br);
      var maxAmps = (spec.BREAKER_BUDGET && spec.BREAKER_BUDGET.maxAmps) || 32;
      var totalDemand = (spec.BREAKER_BUDGET && spec.BREAKER_BUDGET.totalDemandAmps) || 44;

      var fill = byId("breaker-amp-fill");
      var text = byId("breaker-amp-text");
      var badge = byId("breaker-status-badge");
      var fault = byId("breaker-fault-banner");

      if (fill) fill.style.width = clamp((amps / totalDemand) * 100, 0, 100).toFixed(1) + "%";
      if (text) text.textContent = amps + "A / " + maxAmps + "A";
      if (badge) {
        if (br.overloaded) {
          badge.textContent = "过载全跳闸！";
          badge.className = "status-trip";
        } else if (amps > maxAmps) {
          badge.textContent = "严重超载";
          badge.className = "status-trip";
        } else {
          badge.textContent = "负荷稳定";
          badge.className = "status-ok";
        }
      }
      if (fault) {
        fault.hidden = !(state.act >= 2 && !state.flags.drainCleared);
      }

      var keys = ["booth_lock_cctv", "cold_compressor", "aux_uv_furnace", "corridor_lighting"];
      var branchMeta = spec.BREAKER_BUDGET && spec.BREAKER_BUDGET.branches ? spec.BREAKER_BUDGET.branches : null;
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var btn = document.querySelector("[data-toggle-branch=\"" + k + "\"]");
        if (!btn) continue;
        var isOn = Boolean(br[k]);
        btn.classList.toggle("on", isOn);
        btn.classList.toggle("off", !isOn);
        var stateSpan = btn.querySelector(".switch-state");
        if (stateSpan) stateSpan.textContent = isOn ? "已合闸 ON" : "已拉闸 OFF";
        var ampsSpan = btn.querySelector(".switch-amps");
        if (ampsSpan && branchMeta && branchMeta[k] && typeof branchMeta[k].amps === "number") {
          ampsSpan.textContent = branchMeta[k].amps + "A";
        }
      }
    }

    function toggleBreakerBranch(branchKey) {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var br = state.breaker;
      var nextVal = !br[branchKey];

      if (branchKey === "aux_uv_furnace" && nextVal && state.act >= 2 && !state.flags.drainCleared) {
        safeAudio("playBallastDip");
        showSubtitle("配电箱啪地弹跳！报错 WASH_DRAIN_FLOAT_SHORT——必须先去解剖洗消间清理排污地漏！", 4200, "danger");
        renderBreakerUI();
        return;
      }

      br[branchKey] = nextVal;
      br.overloaded = false;
      var amps = spec.getBreakerAmps(br);
      var maxAmps = (spec.BREAKER_BUDGET && spec.BREAKER_BUDGET.maxAmps) || 32;

      if (amps > maxAmps) {
        br.booth_lock_cctv = false;
        br.cold_compressor = false;
        br.aux_uv_furnace = false;
        br.corridor_lighting = false;
        br.overloaded = true;
        state.flags.furnacePowerInterlock = false;
        safeAudio("triggerPowerBlackout");
        showSubtitle(amps + "A 严重超出 " + maxAmps + "A 母线负荷！四路瞬间过载全跳闸，全区陷入黑暗！请将合闸总负荷控制在 " + maxAmps + "A 以内。", 4800, "danger");
        renderBreakerUI();
        callCb("onBreakerOverload", br);
        return;
      }

      state.flags.furnacePowerInterlock = Boolean(br.aux_uv_furnace);
      safeAudio("playUiSound", "switch");
      renderBreakerUI();
      callCb("onBreakerChanged", br, amps);
    }

    function syncKeypadLockControls(opened) {
      var wheels = document.querySelectorAll("#forensic-pane-keypad .wheel-btn");
      for (var i = 0; i < wheels.length; i++) {
        wheels[i].disabled = opened;
      }
      var clr = cachedEl("btn-keypad-clear");
      var sub = cachedEl("btn-keypad-submit");
      if (clr) clr.disabled = opened;
      if (sub) sub.disabled = opened;
    }

    function openKeypadModal(options) {
      var state = getState();
      if (!state) return;
      var opened = Boolean(state.flags.cabinetOpened);
      keypadDigits = opened && state.cabinetCode
        ? String(state.cabinetCode).padStart(4, "0").split("").map(function (ch) { return parseInt(ch, 10) || 0; })
        : [0, 0, 0, 0];
      renderKeypadDigits();
      syncKeypadLockControls(opened);
      var fb = cachedEl("keypad-feedback");
      if (fb) {
        fb.textContent = opened
          ? "药柜已解锁开启。"
          : "拨动四位机械滚轮或直接输入数字后尝试开启药柜插销。";
        fb.className = opened ? "keypad-feedback ok" : "keypad-feedback";
      }
      var hintLine = cachedEl("keypad-uv-hint");
      if (hintLine) {
        hintLine.textContent = (options && options.uvFormulaRevealed)
          ? "365nm 紫外荧光显影记录：0822 + " + state.uvOffset + " = ？"
          : "提示：充好 365nm 紫外灯后关手电 [F]，按 [U] 照洗消间水池上方墙砖即可显影四位修正值。";
      }
      showForensicPane("keypad", "WASH CABINET LOCK", "解剖洗消间 · 四轮密码防腐药柜");
    }

    function renderKeypadDigits() {
      for (var i = 0; i < 4; i++) {
        var el = cachedEl("keypad-digit-" + i);
        if (el) el.textContent = String(keypadDigits[i]);
      }
    }

    function submitKeypadCode() {
      var state = getState();
      if (!state || state.flags.cabinetOpened) return;
      var entered = keypadDigits.join("");
      var fb = cachedEl("keypad-feedback");
      if (entered === String(state.cabinetCode)) {
        safeAudio("playDoorSound", "unlock");
        state.flags.cabinetOpened = true;
        if (state.inventory.indexOf("item_blank_seal") === -1) state.inventory.push("item_blank_seal");
        if (state.inventory.indexOf("item_matches") === -1) state.inventory.push("item_matches");
        if (state.inventory.indexOf("item_archive_key") === -1) state.inventory.push("item_archive_key");
        state.hasUvCapacitorUpgrade = true;
        syncKeypadLockControls(true);
        if (fb) {
          fb.textContent = "咔哒！四轮锁舌弹开——取得【空白朱砂封炉符】、【防潮火柴】、【紫外聚能电容】与【东翼旧档证物室铁钥】！";
          fb.className = "keypad-feedback ok";
        }
        callCb("onCabinetUnlocked", entered);
      } else {
        safeAudio("playDoorSound", "locked");
        if (fb) {
          fb.textContent = "锁芯纹丝不动（" + entered + " 错误）。请核对急送日期 0822 加上洗消间水池瓷砖上的紫外荧光修正值。";
          fb.className = "keypad-feedback err";
        }
      }
    }

    function openBrazierModal() {
      var state = getState();
      if (!state) return;
      brazierSelectedDrawer = state.boundSealDrawerId || null;
      renderBrazierUI();
      showForensicPane("brazier", "FAREWELL BRAZIER", "旧告别厅 · 黄铜镇魂火盆与封签开印台");
    }

    function renderBrazierUI() {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;

      var statusText = byId("brazier-status-text");
      var lightBtn = byId("btn-light-brazier");
      var grid = byId("brazier-drawer-grid");
      var selLabel = byId("brazier-selected-label");
      var stampBtn = byId("btn-stamp-seal");

      var lit = Boolean(state.flags.brazierLit);
      var hasMatches = spec.hasItem(state, "item_matches");
      var hasBlankOrBound = spec.hasItem(state, "item_blank_seal") || spec.hasItem(state, "item_bound_seal");
      var hasStamp = spec.hasItem(state, "item_brass_stamp");

      if (statusText) {
        statusText.textContent = lit
          ? "镇魂香炭火正旺！盆底封蜡已融化并取出【丙号炉重型铁钥】，香灰朱砂印泥已就绪。"
          : (hasMatches
            ? "火盆冰冷未燃，盆底封蜡里冻着一把重型铁钥。可用【防潮红头火柴】点燃。"
            : "火盆尚未点燃，且你还未在解剖洗消间四轮密码药柜取得【防潮红头火柴】。");
      }
      if (lightBtn) {
        lightBtn.disabled = lit || !hasMatches;
        lightBtn.textContent = lit ? "镇魂火盆燃烧中" : "使用防潮火柴点燃镇魂火盆";
      }

      if (grid) {
        grid.innerHTML = "";
        for (var i = 0; i < spec.DRAWERS.length; i++) {
          var dr = spec.DRAWERS[i];
          var ds = state.drawers[dr.id];
          var card = document.createElement("button");
          card.type = "button";
          card.className = "brazier-choice-card" + (brazierSelectedDrawer === dr.id ? " selected" : "");
          card.dataset.brazierDrawer = dr.id;

          var head = document.createElement("div");
          head.className = "brazier-choice-head";
          head.innerHTML = "<span class=\"mono\">" + dr.id + " · " + dr.name + "</span><span>" + (state.boundSealDrawerId === dr.id ? "当前已印" : "") + "</span>";

          var ev = document.createElement("div");
          ev.className = "brazier-choice-ev";
          var c1 = ds.checkedAnkle ? (ds.forensics.livorIsStanding ? "脚踝直立斑(+)" : "仰卧斑(-)") : "脚踝未检";
          var c2Parts = [];
          if (ds.checkedUv) c2Parts.push(ds.forensics.uvHasBlackMeridians ? "黑脉(+)" : "紫光(-)");
          if (ds.checkedMirror) c2Parts.push(ds.forensics.mirrorHasBlackFrost ? "黑霜(+)" : "口镜(-)");
          var c2 = c2Parts.length > 0 ? c2Parts.join("/") : "紫光/口镜未检";
          var c3Parts = [];
          if (ds.checkedTemp) c3Parts.push((ds.forensics.tempC >= 0 ? "+" : "") + ds.forensics.tempC.toFixed(1) + "°C" + (ds.forensics.tempC >= 9.5 ? "(+)" : "(-)"));
          if (ds.checkedAuscultation) c3Parts.push(ds.forensics.inhaleOnly13s ? "13s吸(+)" : "听诊(-)");
          var c3 = c3Parts.length > 0 ? c3Parts.join("/") : "温听未检";
          ev.textContent = c1 + " · " + c2 + " · " + c3;
          card.disabled = Boolean(state.gurneyInFurnace || state.cremationCompleted);

          card.appendChild(head);
          card.appendChild(ev);
          grid.appendChild(card);
        }
      }

      var sealLocked = Boolean(state.gurneyInFurnace || state.cremationCompleted);
      if (selLabel) {
        if (sealLocked) {
          selLabel.textContent = "遗体推车已推入丙号炉滑轨，封签编号已锁定无法改印。";
        } else if (!lit) {
          selLabel.textContent = "请先点燃黄铜镇魂火盆。";
        } else if (!hasStamp) {
          selLabel.textContent = "缺少【丙炉司炉镇煞铜印】（请检查白布灵台底盘暗屉）。";
        } else if (!hasBlankOrBound) {
          selLabel.textContent = "缺少【空白朱砂镇煞封炉符】（位于解剖洗消间密码药柜）。";
        } else if (brazierSelectedDrawer) {
          var chosenSpec = spec.getDrawerSpec(brazierSelectedDrawer);
          selLabel.textContent = "拟定封炉目标：" + chosenSpec.id + " " + chosenSpec.name;
        } else {
          selLabel.textContent = "请在上方点击选定唯一主煞冷柜编号。";
        }
      }

      if (stampBtn) {
        stampBtn.disabled = sealLocked || !(lit && hasStamp && hasBlankOrBound && brazierSelectedDrawer);
      }
    }

    function openPeepSlotModal(options) {
      var opts = options || {};
      var threat = Boolean(opts.threatAtDoor);
      var vp = byId("peepslot-viewport");
      var empty = byId("peepslot-dark-corridor");
      var eye = byId("peepslot-eye-img");
      var cap = byId("peepslot-caption");

      if (empty) empty.hidden = threat;
      if (eye) eye.hidden = !threat;
      if (vp) {
        vp.classList.remove("slam-shake");
        if (threat) {
          void vp.offsetWidth;
          vp.classList.add("slam-shake");
        }
      }
      if (cap) {
        cap.textContent = threat
          ? "零距离充血独眼死死贴满铁缝！青黑手掌狂暴拍击钢门，电磁锁电容瞬间掉电 40%！"
          : "透过狭长铁皮观察槽向外望去，昏暗潮湿的南段冷廊此刻似乎空无一人。";
      }

      showForensicPane("peepslot", "STEEL DOOR PEEPSLOT", "值班室重型钢门 · 铁皮窥视槽");

      if (threat) {
        safeAudio("playDoorSlam");
        callCb("onPeepSlotThreatSlam");
      }
    }

    function openValveModal() {
      renderValveUI();
      showForensicPane("valve", "FURNACE MANOMETER", "丙号焚化炉 · 东西双稳压阀配平总表");
    }

    function renderValveUI() {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var p = clamp(Number(state.flags.furnacePressureMPa) || 0, 0, 0.80);
      var lcd = byId("valve-pressure-lcd");
      var fill = byId("valve-pressure-fill");
      var status = byId("valve-pressure-status");
      var inWindow = p >= spec.META.furnaceTargetMinMPa && p <= spec.META.furnaceTargetMaxMPa;
      if (lcd) lcd.textContent = p.toFixed(2) + " MPa";
      if (fill) fill.style.width = ((p / 0.80) * 100).toFixed(1) + "%";
      if (status) {
        if (inWindow) {
          status.textContent = "绿窗锁定！气压稳态已就绪！";
          status.style.color = "#6ef0b4";
        } else if (p < spec.META.furnaceTargetMinMPa) {
          status.textContent = "气压偏低 · 需拧西墙燃气主阀 A 加压";
          status.style.color = "#e8c27d";
        } else {
          status.textContent = "气压过高 · 需拧东墙排烟风门阀 B 泄压";
          status.style.color = "#ff7680";
        }
      }
    }

    function openNoteModal(noteId, customData) {
      var spec = getSpec();
      var note = customData || (spec && spec.NOTES && spec.NOTES[noteId]);
      if (!note) return;
      var stamp = byId("note-stamp");
      var title = byId("note-title");
      var body = byId("note-body");
      if (stamp) stamp.textContent = note.stamp || "市属第四殡仪馆";
      if (title) title.textContent = note.title || "值班记录";
      if (body) {
        body.innerHTML = "";
        var lines = Array.isArray(note.body) ? note.body : [String(note.body || "")];
        for (var i = 0; i < lines.length; i++) {
          var p = document.createElement("p");
          p.textContent = lines[i];
          body.appendChild(p);
        }
      }
      var notePane = cachedEl("forensic-pane-note");
      resetScrollSafe(notePane);
      showForensicPane("note", "B2 ARCHIVE NOTE", note.title || "档卷阅读");
    }

    function openCCTV(initialChannel) {
      var state = getState();
      if (initialChannel) {
        activeCctvChannel = initialChannel;
      }
      cctvUiCache = {};
      var cctvObj = ctx.cctv || root.CCTV;
      if (cctvObj && typeof cctvObj.bindModalCanvas === "function") {
        cctvObj.bindModalCanvas(getCCTVCanvas());
      }
      setModalOpen("cctv", true);
      selectCCTVChannel(activeCctvChannel, true);
      updateCCTVMagLockUI();
      if (state && state.flags && state.flags.d1BetrayalActive) {
        setCCTVBetrayalD1(true);
      }
      return getCCTVCanvas();
    }

    function getCCTVCanvas() {
      return cachedEl("cctv-canvas");
    }

    function selectCCTVChannel(camId, silent) {
      var spec = getSpec();
      var state = getState();
      activeCctvChannel = camId || "CAM-01";
      var btns = document.querySelectorAll(".cam-btn");
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.toggle("active", btns[i].dataset.cam === activeCctvChannel);
      }
      if (state && state.flags && Array.isArray(state.flags.crtCheckedCams)) {
        if (activeCctvChannel === "QUAD") {
          ["CAM-01", "CAM-02", "CAM-03", "CAM-04"].forEach(function (c) {
            if (state.flags.crtCheckedCams.indexOf(c) === -1) state.flags.crtCheckedCams.push(c);
          });
        } else if (state.flags.crtCheckedCams.indexOf(activeCctvChannel) === -1) {
          state.flags.crtCheckedCams.push(activeCctvChannel);
        }
      }

      var blindEl = cachedEl("cctv-blindspot-text");
      if (blindEl && spec) {
        if (activeCctvChannel === "QUAD") {
          blindEl.textContent = "四画面分割巡检中：留心左上角时间戳秒数是否卡死冻结（5 秒假死帧劫持）。";
        } else {
          for (var c = 0; c < spec.CCTV_CAMERAS.length; c++) {
            if (spec.CCTV_CAMERAS[c].id === activeCctvChannel) {
              blindEl.textContent = spec.CCTV_CAMERAS[c].blindSpotDesc;
              break;
            }
          }
        }
      }

      var cctvObj = ctx.cctv || root.CCTV;
      if (cctvObj && typeof cctvObj.setChannel === "function") {
        cctvObj.setChannel(activeCctvChannel, { silent: true });
      }

      var liveDead = false;
      if (cctvObj && typeof cctvObj.isDeadFrameActive === "function") {
        liveDead = activeCctvChannel === "QUAD"
          ? Boolean(cctvObj.isDeadFrameActive())
          : Boolean(cctvObj.isDeadFrameActive(activeCctvChannel));
        if (!liveDead) {
          if (activeCctvChannel === "QUAD") cctvDeadFrames = {};
          else cctvDeadFrames[activeCctvChannel] = false;
        }
      } else {
        liveDead = Boolean(cctvDeadFrames[activeCctvChannel]);
      }
      var warnEl = cachedEl("cctv-deadframe-warn");
      if (warnEl) {
        warnEl.hidden = !liveDead;
        cctvUiCache.deadWarnHidden = warnEl.hidden;
      }

      if (!silent) {
        safeAudio("playCctvStaticPop", false);
      }
      callCb("onCCTVChannelChanged", activeCctvChannel);
    }

    function setCCTVBetrayalD1(active) {
      cctvD1Active = Boolean(active);
      cctvD1HoldSec = 0;
      var overlay = cachedEl("cctv-d1-overlay");
      var bar = cachedEl("cctv-d1-progress");
      var sig = cachedEl("cctv-osd-status");
      if (overlay) overlay.hidden = !cctvD1Active;
      if (bar) setBarScale(bar, 0);
      cctvUiCache.d1Scale = 0;
      if (sig) sig.textContent = cctvD1Active ? "OVERRIDE · CAM-04" : "SIGNAL LOCK";
      if (cctvD1Active) {
        activeCctvChannel = "CAM-04";
        var btns = document.querySelectorAll(".cam-btn");
        for (var i = 0; i < btns.length; i++) {
          btns[i].classList.toggle("active", btns[i].dataset.cam === "CAM-04");
        }
        var cctvObj = ctx.cctv || root.CCTV;
        if (cctvObj && typeof cctvObj.setBetrayalActive === "function") {
          cctvObj.setBetrayalActive(true);
        }
      } else {
        var cctvOff = ctx.cctv || root.CCTV;
        if (cctvOff && typeof cctvOff.setBetrayalActive === "function") {
          cctvOff.setBetrayalActive(false);
        }
      }
    }

    function setCCTVDeadFrame(camId, frozen) {
      cctvDeadFrames[camId] = Boolean(frozen);
      var warnEl = cachedEl("cctv-deadframe-warn");
      if (warnEl && (activeCctvChannel === camId || activeCctvChannel === "QUAD")) {
        warnEl.hidden = !Boolean(frozen);
        cctvUiCache.deadWarnHidden = warnEl.hidden;
      }
    }

    function updateCCTVMagLockUI() {
      var state = getState();
      var statusEl = cachedEl("cctv-maglock-status");
      var btn = cachedEl("btn-cctv-maglock");
      if (!state || !state.doors || !state.doors.D_BOOTH) return;
      var d = state.doors.D_BOOTH;
      var powered = Boolean(state.breaker && state.breaker.booth_lock_cctv && !state.breaker.overloaded);
      var nextText = "";
      if (!powered) nextText = "断电失效（请于 32A 配电箱合上 BR-A）";
      else if (d.magLockRemaining > 0) nextText = "电磁锁已吸合 · 剩余 " + d.magLockRemaining.toFixed(1) + "s";
      else if (d.magLockCooldown > 0) nextText = "线圈过热冷却 · " + d.magLockCooldown.toFixed(1) + "s";
      else nextText = "待命就绪 · 可锁定 18.0s";
      var nextDisabled = !powered || d.magLockRemaining > 0 || d.magLockCooldown > 0;
      if (statusEl && cctvUiCache.magLockText !== nextText) {
        cctvUiCache.magLockText = nextText;
        statusEl.textContent = nextText;
      }
      if (btn && cctvUiCache.magLockDisabled !== nextDisabled) {
        cctvUiCache.magLockDisabled = nextDisabled;
        btn.disabled = nextDisabled;
      }
    }

    function openLedger(initialTab) {
      if (openMap.hint) {
        closeModal("hint");
      }
      if (initialTab) activeLedgerTab = initialTab;
      ledgerOpenElapsedSec = 0;
      ledgerD3Warned = false;
      renderLedgerAll();
      setModalOpen("ledger", true);
      setLedgerTab(activeLedgerTab);
    }

    function toggleLedger() {
      if (openMap.title || openMap.lethal || openMap.pause || openMap.choice) return;
      if (openMap.hint) {
        closeModal("hint");
        if (!openMap.ledger) {
          openLedger();
        }
        return;
      }
      if (openMap.ledger) {
        closeModal("ledger");
      } else {
        openLedger();
      }
    }

    function setLedgerTab(tabName) {
      activeLedgerTab = tabName || "matrix";
      var tabs = document.querySelectorAll(".ledger-tab");
      for (var i = 0; i < tabs.length; i++) {
        var key = tabs[i].dataset.ledgerTab || tabs[i].dataset.tab;
        tabs[i].classList.toggle("active", key === activeLedgerTab);
      }
      var panels = ["matrix", "inventory", "rules", "codex"];
      for (var p = 0; p < panels.length; p++) {
        var el = cachedEl("ledger-tab-" + panels[p]);
        if (el) {
          el.hidden = panels[p] !== activeLedgerTab;
          if (!el.hidden) resetScrollSafe(el);
        }
      }
      if (activeLedgerTab === "codex") {
        refreshGhostCodex();
      }
    }

    function getGhostCodexEntries() {
      var spec = getSpec();
      if (spec && Array.isArray(spec.GHOST_CODEX) && spec.GHOST_CODEX.length > 0) {
        return spec.GHOST_CODEX;
      }
      return FALLBACK_GHOST_CODEX;
    }

    function loadUnlockedGhostIds() {
      var spec = getSpec();
      var list = [];
      if (spec && typeof spec.loadGhostCodex === "function") {
        try {
          var loaded = spec.loadGhostCodex();
          if (Array.isArray(loaded)) {
            list = loaded.slice();
          }
        } catch (err) {
          list = [];
        }
        return list;
      }
      try {
        var raw = global.localStorage ? global.localStorage.getItem(GHOST_CODEX_STORAGE_KEY) : null;
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            list = parsed.slice();
          }
        }
      } catch (err2) {
        list = [];
      }
      var state = getState();
      if (state && Array.isArray(state.scaresTriggered) && !openMap.title) {
        for (var i = 0; i < state.scaresTriggered.length; i++) {
          var sid = String(state.scaresTriggered[i]);
          if (list.indexOf(sid) === -1) {
            list.push(sid);
          }
        }
      }
      return list;
    }

    function formatGhostHint(entry) {
      var act = entry && entry.actHint ? String(entry.actHint).trim() : "";
      var room = entry && entry.roomHint ? String(entry.roomHint).trim() : "";
      if (act && room) {
        if (room.indexOf(act) !== -1) return room;
        return act + " · " + room;
      }
      return act || room || "地下二层未知区域";
    }

    function buildCodexCardElement(entry, isUnlocked) {
      var card = document.createElement("article");
      card.className = "codex-card " + (isUnlocked ? "unlocked" : "locked");
      card.dataset.ghostId = String(entry.id || "");

      var thumbWrap = document.createElement("div");
      thumbWrap.className = "codex-thumb-wrap" + (isUnlocked ? "" : " codex-silhouette");

      var idBadge = document.createElement("span");
      idBadge.className = "codex-id-badge mono" + (isUnlocked ? "" : " codex-id-locked");
      idBadge.textContent = String(entry.id || "??");
      thumbWrap.appendChild(idBadge);

      if (isUnlocked) {
        var img = document.createElement("img");
        img.className = "codex-thumb-img";
        img.src = entry.image || "assets/scare_corridor_face_flash.jpg";
        img.alt = entry.name || String(entry.id || "怨煞影像");
        img.loading = "lazy";
        img.decoding = "async";
        thumbWrap.appendChild(img);

        var vig = document.createElement("div");
        vig.className = "codex-thumb-vignette";
        thumbWrap.appendChild(vig);

        var catText = entry.categoryLabel
          ? String(entry.categoryLabel)
          : (GHOST_CATEGORY_LABELS[entry.category] || (entry.category ? String(entry.category) : ""));
        if (catText) {
          var catBadge = document.createElement("span");
          catBadge.className = "codex-cat-badge";
          catBadge.textContent = catText;
          thumbWrap.appendChild(catBadge);
        }
      } else {
        var qMark = document.createElement("span");
        qMark.className = "codex-unknown-mark mono";
        qMark.textContent = "???";
        thumbWrap.appendChild(qMark);

        var stamp = document.createElement("span");
        stamp.className = "codex-redacted-stamp mono";
        stamp.textContent = "REDACTED · 未目击";
        thumbWrap.appendChild(stamp);
      }

      var body = document.createElement("div");
      body.className = "codex-card-body";

      var title = document.createElement("h3");
      title.className = "codex-card-name" + (isUnlocked ? "" : " codex-name-locked");
      title.textContent = isUnlocked ? String(entry.name || entry.id || "未知异兆") : "???";
      body.appendChild(title);

      var hintStr = formatGhostHint(entry);
      if (isUnlocked) {
        var loc = document.createElement("div");
        loc.className = "codex-card-loc";
        loc.textContent = hintStr;
        body.appendChild(loc);

        var desc = document.createElement("p");
        desc.className = "codex-card-desc";
        desc.textContent = String(entry.desc || "已收录现场异兆影像与目击记录。");
        body.appendChild(desc);
      } else {
        var hunt = document.createElement("div");
        hunt.className = "codex-hunt-hint";
        var huntLbl = document.createElement("span");
        huntLbl.className = "codex-hunt-label";
        huntLbl.textContent = "出没方位线索";
        var huntTxt = document.createElement("span");
        huntTxt.className = "codex-hunt-text";
        huntTxt.textContent = hintStr;
        hunt.appendChild(huntLbl);
        hunt.appendChild(huntTxt);
        body.appendChild(hunt);

        var lockDesc = document.createElement("p");
        lockDesc.className = "codex-card-desc codex-desc-locked";
        lockDesc.textContent = "尚未遭遇。前往标注地点触发该异兆后自动解封完整档案。";
        body.appendChild(lockDesc);
      }

      card.appendChild(thumbWrap);
      card.appendChild(body);
      return card;
    }

    function renderGhostCodexGrid(gridEl, entries, unlockedMap) {
      if (!gridEl) return;
      gridEl.innerHTML = "";
      var frag = document.createDocumentFragment();
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        var isUnlocked = Boolean(entry && unlockedMap[String(entry.id)]);
        frag.appendChild(buildCodexCardElement(entry, isUnlocked));
      }
      gridEl.appendChild(frag);
    }

    function refreshGhostCodex() {
      var entries = getGhostCodexEntries();
      var totalCount = entries.length;
      var rawUnlocked = loadUnlockedGhostIds();
      var unlockedMap = {};
      for (var i = 0; i < rawUnlocked.length; i++) {
        unlockedMap[String(rawUnlocked[i])] = true;
      }
      var unlockedCount = 0;
      var unlockedIds = [];
      for (var j = 0; j < entries.length; j++) {
        var eid = String(entries[j].id);
        if (unlockedMap[eid]) {
          unlockedCount += 1;
          unlockedIds.push(eid);
        }
      }
      var ratio = totalCount > 0 ? unlockedCount / totalCount : 0;
      var isComplete = totalCount > 0 && unlockedCount >= totalCount;
      var compactText = unlockedCount + "/" + totalCount;
      var fullText = "已遭遇 " + unlockedCount + " / " + totalCount;

      var titlePill = cachedEl("title-codex-count");
      if (titlePill) {
        titlePill.textContent = compactText;
        titlePill.classList.toggle("codex-complete", isComplete);
      }

      var modalCount = cachedEl("codex-modal-count");
      if (modalCount) {
        modalCount.textContent = fullText;
        modalCount.classList.toggle("codex-complete", isComplete);
      }
      setBarScale(cachedEl("codex-progress-fill"), ratio);
      var nextSig = unlockedIds.join(",") + "|" + totalCount;
      var modalGrid = cachedEl("codex-modal-grid");
      if (modalGrid && (codexRenderSig.modal !== nextSig || modalGrid.childElementCount !== totalCount)) {
        codexRenderSig.modal = nextSig;
        renderGhostCodexGrid(modalGrid, entries, unlockedMap);
      }

      var ledgerTabCount = cachedEl("ledger-codex-tab-count");
      if (ledgerTabCount) {
        ledgerTabCount.textContent = compactText;
      }
      var ledgerCount = cachedEl("ledger-codex-count");
      if (ledgerCount) {
        ledgerCount.textContent = fullText;
        ledgerCount.classList.toggle("codex-complete", isComplete);
      }
      setBarScale(cachedEl("ledger-codex-progress-fill"), ratio);
      var ledgerGrid = cachedEl("ledger-codex-grid");
      if (ledgerGrid && (codexRenderSig.ledger !== nextSig || ledgerGrid.childElementCount !== totalCount)) {
        codexRenderSig.ledger = nextSig;
        renderGhostCodexGrid(ledgerGrid, entries, unlockedMap);
      }

      return {
        unlockedCount: unlockedCount,
        totalCount: totalCount,
        unlockedIds: unlockedIds
      };
    }

    function openCodexModal() {
      if (openMap.lethal) return;
      refreshGhostCodex();
      safeAudio("playUiSound", "click");
      setModalOpen("codex", true);
      var scrollBody = document.querySelector("#codex-overlay .codex-scroll-body");
      resetScrollSafe(scrollBody);
      focusModalPrimary("codex");
    }

    function closeCodexModal() {
      closeModal("codex");
    }

    function countDiscoveredCrimsonClues(state) {
      if (!state || !state.flags || !state.flags.crimsonClues) return 0;
      var count = 0;
      for (var i = 0; i < CRIMSON_CLUE_ORDER.length; i++) {
        if (state.flags.crimsonClues[CRIMSON_CLUE_ORDER[i]]) count++;
      }
      return count;
    }

    function renderLedgerCrimsonClues() {
      var spec = getSpec();
      var state = getState();
      var grid = byId("ledger-crimson-clues-grid");
      var countEl = byId("ledger-crimson-clues-count");
      if (!state || !grid) return;
      var foundMap = (state.flags && state.flags.crimsonClues) ? state.flags.crimsonClues : {};
      var specClues = (spec && spec.CRIMSON_CLUES) ? spec.CRIMSON_CLUES : {};
      var foundCount = 0;
      grid.innerHTML = "";

      for (var i = 0; i < CRIMSON_CLUE_ORDER.length; i++) {
        var cid = CRIMSON_CLUE_ORDER[i];
        var discovered = Boolean(foundMap[cid]);
        if (discovered) foundCount++;
        var fallback = CRIMSON_CLUE_FALLBACKS[cid] || {};
        var meta = specClues[cid] || fallback;
        var locationText = meta.location || meta.roomLabel || fallback.location || "B2 现场";
        var landmarkText = meta.landmark || fallback.landmark || "";
        var placeDetail = landmarkText && locationText.indexOf(landmarkText) === -1
          ? (locationText + " · " + landmarkText)
          : locationText;
        var card = document.createElement("div");
        card.className = "crimson-clue-card " + (discovered ? "discovered" : "undiscovered");
        var title = discovered
          ? (meta.title || meta.name || fallback.title || ("血证 #" + (i + 1)))
          : ("血证 #" + (i + 1) + " · " + locationText);
        var tag = discovered
          ? (meta.clueTag || locationText)
          : "未勘验";
        var body = discovered
          ? (meta.lore || meta.desc || meta.subtitle || fallback.desc || "已记录现场血证。")
          : ("位置：" + placeDetail + " — 未勘验 · 前往现场按 [E] 检视（[R] 感知脉冲可指示方向）。");
        var locRow = discovered
          ? ("<div class=\"crimson-clue-loc\">发现位置：" + locationText + "</div>")
          : "";
        card.innerHTML =
          "<div class=\"crimson-clue-title\"><span>" + title + "</span><span class=\"crimson-clue-tag\">" + tag + "</span></div>" +
          locRow +
          "<p class=\"crimson-clue-body\">" + body + "</p>";
        grid.appendChild(card);
      }

      if (countEl) {
        countEl.textContent = foundCount + " / " + CRIMSON_CLUE_ORDER.length;
      }
    }

    function renderLedgerAll() {
      var spec = getSpec();
      var state = getState();
      var seedBadge = byId("ledger-seed-badge");
      if (seedBadge && state) {
        var modeTxt = MODE_LABELS[state.mode] || (state.isCanonical ? "标准叙事排班" : "随机排班重玩");
        seedBadge.textContent = modeTxt + " · 种子 " + state.seed;
      }
      var codexStats = refreshGhostCodex();
      var progEl = byId("ledger-progress-strip");
      if (progEl && state) {
        var verified = spec && typeof spec.countFullyVerifiedDrawers === "function" ? spec.countFullyVerifiedDrawers(state) : 0;
        var clues = countDiscoveredCrimsonClues(state);
        var actIdx = clamp((state.act || 1) - 1, 0, 5);
        progEl.textContent = "三联核验冷柜 " + verified + "/6 · 血色现场物证 " + clues + "/" + CRIMSON_CLUE_ORDER.length + " · 怨煞遭遇 " + codexStats.unlockedCount + "/" + codexStats.totalCount + " · 第" + ["一", "二", "三", "四", "五", "六"][actIdx] + "幕";
      }
      renderLedgerMatrix();
      renderLedgerInventory();
      renderLedgerCrimsonClues();
      renderLedgerNotes();
      var row07 = byId("ledger-row-07-bleed");
      if (row07 && state) {
        row07.hidden = !Boolean(state.flags && state.flags.d3LedgerCorrupted);
      }
    }

    function renderLedgerMatrix() {
      var spec = getSpec();
      var state = getState();
      var tbody = byId("ledger-matrix-body");
      if (!spec || !state || !tbody) return;
      tbody.innerHTML = "";

      for (var i = 0; i < spec.DRAWERS.length; i++) {
        var dr = spec.DRAWERS[i];
        var ds = state.drawers[dr.id];
        var tr = document.createElement("tr");
        tr.dataset.ledgerDrawer = dr.id;
        if (selectedLedgerDrawer === dr.id) tr.classList.add("selected-row");

        var c1Html = !ds.checkedAnkle
          ? "<span class=\"ev-chip-unk\">未查验</span>"
          : (ds.forensics.livorIsStanding ? "<span class=\"ev-chip-pos\">阳性：双踝直立斑</span>" : "<span class=\"ev-chip-neg\">阴性：仰卧背斑</span>");

        var uvStr = !ds.checkedUv ? "紫光未检" : (ds.forensics.uvHasBlackMeridians ? "逆生黑脉(+)" : "无煞脉(-)");
        var mirStr = !ds.checkedMirror ? "口镜未检" : (ds.forensics.mirrorHasBlackFrost ? "五指黑霜(+)" : "洁净(-)");
        var c2Pos = (ds.checkedUv && ds.forensics.uvHasBlackMeridians) || (ds.checkedMirror && ds.forensics.mirrorHasBlackFrost);
        var c2Done = ds.checkedUv || ds.checkedMirror;
        var c2Html = "<span class=\"" + (!c2Done ? "ev-chip-unk" : (c2Pos ? "ev-chip-pos" : "ev-chip-neg")) + "\">" + uvStr + " / " + mirStr + "</span>";

        var tStr = !ds.checkedTemp ? "未测温" : ((ds.forensics.tempC >= 0 ? "+" : "") + ds.forensics.tempC.toFixed(1) + "°C");
        var aStr = !ds.checkedAuscultation ? "未听诊" : (ds.forensics.inhaleOnly13s ? "13s单向吸气(+)" : "无借气(-)");
        var c3Pos = (ds.checkedTemp && ds.forensics.tempC >= 9.5) || (ds.checkedAuscultation && ds.forensics.inhaleOnly13s);
        var c3Done = ds.checkedTemp || ds.checkedAuscultation;
        var c3Html = "<span class=\"" + (!c3Done ? "ev-chip-unk" : (c3Pos ? "ev-chip-pos" : "ev-chip-neg")) + "\">" + tStr + " / " + aStr + "</span>";

        var markStatus = ds.playerMarks.status || "unmarked";
        var markLabel = markStatus === "suspected" ? "锁定主煞" : (markStatus === "ruled-out" ? "已排除从尸" : "待判定");
        var markClass = "ledger-mark-btn" + (markStatus !== "unmarked" ? " " + markStatus : "");

        tr.innerHTML =
          "<td class=\"mono\"><strong>" + dr.id + "</strong></td>" +
          "<td><strong>" + dr.name + "</strong>（" + dr.sex + "," + dr.age + "）<br><small>" + dr.causeOfDeath + " · " + dr.intakeTime + "</small></td>" +
          "<td>" + c1Html + "</td>" +
          "<td>" + c2Html + "</td>" +
          "<td>" + c3Html + "</td>" +
          "<td><button type=\"button\" class=\"" + markClass + "\" data-cycle-mark=\"" + dr.id + "\">" + markLabel + "</button></td>";

        tbody.appendChild(tr);
      }

      renderLedgerDetail(selectedLedgerDrawer);
    }

    function renderLedgerDetail(drawerId) {
      var spec = getSpec();
      var state = getState();
      var box = byId("ledger-selected-dossier");
      if (!spec || !state || !box) return;
      var dr = spec.getDrawerSpec(drawerId);
      var ds = state.drawers[dr.id];
      box.innerHTML =
        "<strong>" + dr.id + " · " + dr.name + "</strong>（" + dr.occupation + "｜" + dr.intakePosture + "）<br>" +
        "入库备注：" + (ds.intakeNoteResolved || dr.intakeNote) + "<br>" +
        "外观体征：" + dr.appearance + "<br>" +
        "已记录勘验：" +
        (ds.checkedAnkle ? "【铁证一】" + ds.forensics.livorLocation + " " : "") +
        (ds.checkedUv ? "【紫光】" + ds.forensics.uvNote + " " : "") +
        (ds.checkedMirror ? "【口咽镜】" + ds.forensics.mirrorNote + " " : "") +
        (ds.checkedTemp ? "【测温】" + (ds.forensics.tempC >= 0 ? "+" : "") + ds.forensics.tempC.toFixed(1) + "°C " : "") +
        (ds.checkedAuscultation ? "【听诊】" + ds.forensics.auscultationNote : "");
    }

    function renderLedgerInventory() {
      var spec = getSpec();
      var state = getState();
      var grid = byId("ledger-inventory-grid");
      if (!spec || !state || !grid) return;
      grid.innerHTML = "";
      for (var i = 0; i < state.inventory.length; i++) {
        var itemId = state.inventory[i];
        var item = spec.ITEMS[itemId];
        if (!item) continue;
        var card = document.createElement("div");
        card.className = "inv-card";
        var extra = itemId === "item_bound_seal" && state.boundSealDrawerId
          ? "（已盖铜印绑定：" + state.boundSealDrawerId + "）"
          : "";
        card.innerHTML =
          "<div class=\"inv-card-head\"><span>" + item.icon + "</span><span>" + item.name + extra + "</span></div>" +
          "<p>" + item.desc + "</p>";
        grid.appendChild(card);
      }
    }

    function renderLedgerNotes() {
      var spec = getSpec();
      var state = getState();
      var list = byId("ledger-notes-list");
      if (!spec || !state || !list) return;
      list.innerHTML = "";
      var visibleIds = ["note_handover", "note_forensic_protocol"];
      if (state.act >= 2 || state.flags.washDoorUnlocked) visibleIds.push("note_cabinet_clue");
      if (state.flags.dossier1996Taken) visibleIds.push("note_1996_dossier");
      if (state.flags.sideClues && state.flags.sideClues.note_side_corpse06) visibleIds.push("note_side_corpse06");
      if (state.flags.intercomAnswered || state.act >= 4) visibleIds.push("note_intercom_call", "note_portrait_verse");
      if (state.flags.drawer07Opened || (state.flags.sideClues && state.flags.sideClues.note_b3_drawer07)) visibleIds.push("note_b3_drawer07");

      for (var i = 0; i < visibleIds.length; i++) {
        var note = spec.NOTES[visibleIds[i]];
        if (!note) continue;
        var card = document.createElement("article");
        card.className = "archive-note-card";
        var h4 = document.createElement("h4");
        h4.textContent = note.title;
        card.appendChild(h4);
        for (var j = 0; j < note.body.length; j++) {
          var p = document.createElement("p");
          p.textContent = note.body[j];
          card.appendChild(p);
        }
        list.appendChild(card);
      }

      if (state.flags.sideClues && state.flags.sideClues.note_ash_vault) {
        var ashCard = document.createElement("article");
        ashCard.className = "archive-note-card";
        var ashH4 = document.createElement("h4");
        ashH4.textContent = "黑釉镇源怨匣封存备忘";
        ashCard.appendChild(ashH4);
        var ashLines = [
          "此黑釉骨灰匣封于 1996 年中元夜，匣内压着老司炉工赵铁柱的一截烧焦煤钩与染黑工牌。",
          "凡台风阴水倒灌之夜，怨匣便会借 B2 冷库未封口遗体还魂；单靠普通阳火无法毁匣，唯有用丙号焚化炉 820°C 刚焚出主煞的阳火铜印砸入匣心，方可彻底斩断循环。"
        ];
        for (var ai = 0; ai < ashLines.length; ai++) {
          var ap = document.createElement("p");
          ap.textContent = ashLines[ai];
          ashCard.appendChild(ap);
        }
        list.appendChild(ashCard);
      }

      if (spec.TAPES) {
        var tapeIds = [];
        if (state.flags.tape01Played) tapeIds.push("tape_1996_well");
        if (state.flags.tape02Played) tapeIds.push("tape_zhou_confession");
        for (var ti = 0; ti < tapeIds.length; ti++) {
          var tape = spec.TAPES[tapeIds[ti]];
          if (!tape) continue;
          var tCard = document.createElement("article");
          tCard.className = "archive-note-card";
          var th4 = document.createElement("h4");
          th4.textContent = "【磁带转写】" + tape.title;
          tCard.appendChild(th4);
          for (var tl = 0; tl < tape.lines.length; tl++) {
            var tp = document.createElement("p");
            tp.textContent = tape.lines[tl];
            tCard.appendChild(tp);
          }
          list.appendChild(tCard);
        }
      }
    }

    function triggerLedgerCorruptionD3() {
      var state = getState();
      if (state && state.flags) {
        state.flags.d3LedgerCorrupted = true;
      }
      var row07 = byId("ledger-row-07-bleed");
      if (row07) row07.hidden = false;
      showSubtitle("台账末行渗出未干蓝黑钢笔字：『#07 陈默｜04:00 寅初｜尚有体温，勿封口』……", 5200, "danger");
    }

    function openHintDrawer() {
      renderHintDrawer();
      setModalOpen("hint", true);
      focusModalPrimary("hint");
    }

    function toggleHintDrawer() {
      if (openMap.title || openMap.lethal || openMap.pause || openMap.choice) return;
      if (openMap.hint) closeModal("hint");
      else openHintDrawer();
    }

    function renderHintDrawer() {
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var evaluated = spec.evaluateHintGate(state);
      if (evaluated.gate !== currentHintGate) {
        currentHintGate = evaluated.gate;
        unlockedHintTier = 1;
      }

      var badge = byId("hint-gate-badge");
      var topic = byId("hint-gate-title");
      var t1Text = byId("hint-tier-1-text");
      var t2Card = byId("hint-tier-2");
      var t2Text = byId("hint-tier-2-text");
      var t2Btn = byId("btn-unlock-tier-2");
      var t3Card = byId("hint-tier-3");
      var t3Text = byId("hint-tier-3-text");
      var t3Btn = byId("btn-unlock-tier-3");

      if (badge) badge.textContent = "GATE " + evaluated.gate + " · ACT " + evaluated.spec.act;
      if (topic) topic.textContent = evaluated.spec.title;
      if (t1Text) t1Text.textContent = evaluated.spec.tier1;

      if (t2Text) {
        t2Text.textContent = evaluated.spec.tier2;
        t2Text.hidden = unlockedHintTier < 2;
      }
      if (t2Card) {
        t2Card.classList.toggle("unlocked", unlockedHintTier >= 2);
        t2Card.classList.toggle("locked", unlockedHintTier < 2);
      }
      if (t2Btn) t2Btn.hidden = unlockedHintTier >= 2;

      if (t3Text) {
        t3Text.textContent = evaluated.dynamicTier3;
        t3Text.hidden = unlockedHintTier < 3;
      }
      if (t3Card) {
        t3Card.classList.toggle("unlocked", unlockedHintTier >= 3);
        t3Card.classList.toggle("locked", unlockedHintTier < 3);
      }
      if (t3Btn) {
        t3Btn.hidden = unlockedHintTier >= 3;
        t3Btn.disabled = unlockedHintTier < 2;
        t3Btn.textContent = unlockedHintTier < 2 ? "翻到页底批注（先解锁二阶）" : "翻到页底批注（解锁三阶精确指引）";
      }
    }

    function openPauseMenu() {
      if (openMap.title || openMap.lethal || openMap.choice) return;
      syncSettingsInputs();
      setModalOpen("pause", true);
      focusModalPrimary("pause");
    }

    function closePauseMenu() {
      closeModal("pause");
    }

    function syncTitleModeDisplay() {
      var summaryMap = {
        canonical: { chip: "STORY", text: "当前排班：标准叙事排班 · #04 完整剧情", cls: "" },
        seeded: { chip: "SEEDED", text: "当前排班：随机排班重玩 · 动态主煞与密码", cls: "" },
        nightmare: { chip: "BLOOD", text: "当前排班：血夜噩梦 · 血雾 +28% · 120s 封炉死限", cls: "mode-nightmare" },
        forensic: { chip: "NO LETHAL", text: "当前排班：无杀勘验 · 全惊吓免处决勘验", cls: "mode-forensic" }
      };
      var info = summaryMap[titleMode] || summaryMap.canonical;
      var pill = byId("title-active-mode-pill");
      if (pill) pill.textContent = info.text;
      var chip = byId("title-mode-chip");
      if (chip) chip.textContent = info.chip;
      var bar = pill ? pill.parentElement : null;
      if (bar) {
        bar.classList.remove("mode-nightmare", "mode-forensic");
        if (info.cls) bar.classList.add(info.cls);
      }
    }

    function openTitleDrawer(tabName) {
      var drawer = byId("title-side-drawer");
      if (!drawer) return;
      var targetTab = tabName === "settings" ? "settings" : "mode";
      if (titleDrawerTab === targetTab && !drawer.hidden) {
        closeTitleDrawer();
        return;
      }
      titleDrawerTab = targetTab;
      drawer.hidden = false;
      var pMode = byId("title-drawer-pane-mode");
      var pSet = byId("title-drawer-pane-settings");
      if (pMode) pMode.hidden = targetTab !== "mode";
      if (pSet) pSet.hidden = targetTab !== "settings";
      var tMode = byId("btn-title-tab-mode");
      var tSet = byId("btn-title-tab-settings");
      if (tMode) tMode.classList.toggle("active", targetTab === "mode");
      if (tSet) tSet.classList.toggle("active", targetTab === "settings");
      var bMode = byId("btn-title-drawer-mode");
      var bSet = byId("btn-title-drawer-settings");
      if (bMode) bMode.classList.toggle("drawer-active", targetTab === "mode");
      if (bSet) bSet.classList.toggle("drawer-active", targetTab === "settings");
      safeAudio("playUiSound", "title_drawer");
    }

    function closeTitleDrawer() {
      var drawer = byId("title-side-drawer");
      if (drawer) drawer.hidden = true;
      titleDrawerTab = null;
      var bMode = byId("btn-title-drawer-mode");
      var bSet = byId("btn-title-drawer-settings");
      if (bMode) bMode.classList.remove("drawer-active");
      if (bSet) bSet.classList.remove("drawer-active");
    }

    function syncTitleAudioPill() {
      var btn = byId("btn-title-audio-toggle");
      if (!btn) return;
      var isOn = titleAudioUnlocked && titleAudioWanted && !audioMuted;
      btn.classList.toggle("active", isOn);
      if (audioMuted || !titleAudioWanted) {
        btn.textContent = "环境音 · 已静音";
      } else if (titleAudioUnlocked) {
        btn.textContent = "环境音 · 运行中";
      } else {
        btn.textContent = "环境音 · 点击唤醒";
      }
    }

    function ensureTitleAudioAwake() {
      if (!openMap.title) return;
      if (!titleAudioWanted || audioMuted) {
        syncTitleAudioPill();
        return;
      }
      if (ctx.audio && typeof ctx.audio.unlock === "function") {
        ctx.audio.unlock();
        if (typeof ctx.audio.setVolume === "function") ctx.audio.setVolume(audioVolume);
        if (typeof ctx.audio.setTitleAmbience === "function") {
          ctx.audio.setTitleAmbience(true);
        }
        titleAudioUnlocked = true;
      }
      syncTitleAudioPill();
    }

    function sampleEcgWaveform(phase, dreadNorm) {
      var p = phase - Math.floor(phase);
      var v = 0;
      if (p > 0.12 && p < 0.22) {
        v = Math.sin(((p - 0.12) / 0.10) * Math.PI) * 0.16;
      } else if (p >= 0.27 && p < 0.30) {
        v = -Math.sin(((p - 0.27) / 0.03) * Math.PI) * 0.18;
      } else if (p >= 0.30 && p < 0.345) {
        v = Math.sin(((p - 0.30) / 0.045) * Math.PI) * (0.92 + dreadNorm * 0.14);
      } else if (p >= 0.345 && p < 0.38) {
        v = -Math.sin(((p - 0.345) / 0.035) * Math.PI) * (0.34 + dreadNorm * 0.12);
      } else if (p >= 0.48 && p < 0.64) {
        v = Math.sin(((p - 0.48) / 0.16) * Math.PI) * 0.26;
      }
      if (dreadNorm > 0.35) {
        v += Math.sin(p * 88.0 + phase * 19.0) * 0.045 * dreadNorm;
      }
      return clamp(v, -0.58, 1.05);
    }

    function preseedEcgBuffer(ecgState, bpm) {
      var buf = ecgState.buf;
      var len = buf.length;
      var freq = bpm / 60.0;
      var dtSample = 1.0 / 58.0;
      for (var i = 0; i < len; i++) {
        ecgState.phase += dtSample * freq;
        buf[i] = sampleEcgWaveform(ecgState.phase, 0.12);
      }
      ecgState.head = len - 1;
    }

    function stepAndDrawEcg(ecgState, canvasId, dt, bpm, dreadNorm, isCrimson) {
      if (!ecgState.canvas) {
        var el = cachedEl(canvasId);
        if (!el) return;
        ecgState.canvas = el;
        ecgState.ctx = el.getContext("2d");
        preseedEcgBuffer(ecgState, Number.isFinite(bpm) ? bpm : 68);
      }
      var c = ecgState.ctx;
      if (!c) return;
      var clampedBpm = clamp(Number.isFinite(bpm) ? bpm : 68, 52, 185);
      ecgState.accum += dt;
      if (ecgState.accum < 0.030) return;
      var stepDt = Math.min(ecgState.accum, 0.09);
      ecgState.accum = 0;

      var buf = ecgState.buf;
      var len = buf.length;
      var samplesToAdvance = Math.max(1, Math.min(4, Math.round(stepDt * 58)));
      var freq = clampedBpm / 60.0;
      for (var s = 0; s < samplesToAdvance; s++) {
        ecgState.phase += (stepDt / samplesToAdvance) * freq;
        ecgState.head = (ecgState.head + 1) % len;
        buf[ecgState.head] = sampleEcgWaveform(ecgState.phase, dreadNorm);
      }

      var w = ecgState.canvas.width;
      var h = ecgState.canvas.height;
      c.clearRect(0, 0, w, h);

      c.strokeStyle = isCrimson ? "rgba(214, 48, 60, 0.16)" : "rgba(92, 186, 162, 0.14)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(0, h * 0.62);
      c.lineTo(w, h * 0.62);
      c.stroke();

      var strokeCol = isCrimson || clampedBpm >= 118
        ? "#ff4a5c"
        : (clampedBpm >= 92 ? "#f6be68" : "#5ce6ba");
      c.strokeStyle = strokeCol;
      c.lineWidth = 1.45;
      c.beginPath();
      var baseLine = h * 0.64;
      var amp = h * 0.46;
      for (var x = 0; x < len; x++) {
        var idx = (ecgState.head + 1 + x) % len;
        var px = (x / (len - 1)) * w;
        var py = baseLine - buf[idx] * amp;
        if (x === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();

      var headY = baseLine - buf[ecgState.head] * amp;
      c.fillStyle = strokeCol;
      c.beginPath();
      c.arc(w - 2, headY, 2.1, 0, Math.PI * 2);
      c.fill();
    }

    function ensureTitleFxInit() {
      var st = titleFxState;
      if (!st.canvas) {
        st.canvas = byId("title-fx-canvas");
        if (st.canvas) st.ctx = st.canvas.getContext("2d");
      }
      if (!st.canvas || !st.ctx) return false;
      var targetW = Math.max(320, Math.min(860, Math.round((window.innerWidth || 1280) * 0.6)));
      var targetH = Math.max(180, Math.min(484, Math.round((window.innerHeight || 720) * 0.6)));
      if (st.w !== targetW || st.h !== targetH) {
        st.w = targetW;
        st.h = targetH;
        st.canvas.width = targetW;
        st.canvas.height = targetH;
      }
      if (!st.mistSprite) {
        var mc = document.createElement("canvas");
        mc.width = 128;
        mc.height = 128;
        var mctx = mc.getContext("2d");
        if (mctx) {
          var mg = mctx.createRadialGradient(64, 64, 5, 64, 64, 64);
          mg.addColorStop(0, "rgba(154, 192, 206, 1)");
          mg.addColorStop(0.55, "rgba(116, 152, 168, 0.42)");
          mg.addColorStop(1, "rgba(116, 152, 168, 0)");
          mctx.fillStyle = mg;
          mctx.fillRect(0, 0, 128, 128);
        }
        st.mistSprite = mc;
      }
      if (!st.ready) {
        st.ready = true;
        st.mists.length = 0;
        st.ashes.length = 0;
        for (var i = 0; i < 16; i++) {
          st.mists.push({
            x: Math.random(),
            y: 0.46 + Math.random() * 0.56,
            r: 0.14 + Math.random() * 0.22,
            vx: -0.008 - Math.random() * 0.014,
            vy: -0.002 + Math.random() * 0.004,
            alpha: 0.04 + Math.random() * 0.06,
            phase: Math.random() * Math.PI * 2
          });
        }
        for (var j = 0; j < 30; j++) {
          st.ashes.push({
            x: Math.random(),
            y: Math.random(),
            r: 0.8 + Math.random() * 1.9,
            vx: (Math.random() - 0.5) * 0.012,
            vy: -0.008 - Math.random() * 0.016,
            crimson: j % 5 === 0,
            alpha: 0.16 + Math.random() * 0.34,
            phase: Math.random() * Math.PI * 2
          });
        }
      }
      return true;
    }

    var titleFrostImg = null;
    var titleFrostImgReady = false;
    function ensureTitleFrostImg() {
      if (titleFrostImg) return titleFrostImgReady;
      titleFrostImg = new Image();
      titleFrostImg.decoding = "async";
      titleFrostImg.onload = function () {
        titleFrostImgReady = true;
      };
      titleFrostImg.src = "assets/frosted_glass_slam.png";
      return false;
    }

    function drawColdHandprint(c, cx, cy, scale, rot, alpha) {
      if (alpha <= 0.004) return;
      ensureTitleFrostImg();
      c.save();
      c.translate(cx, cy);
      c.rotate(rot * 0.35);

      var rGlow = 175 * scale;
      var halo = c.createRadialGradient(0, 0, rGlow * 0.12, 0, 0, rGlow);
      halo.addColorStop(0, "rgba(170, 206, 218, " + (alpha * 0.24).toFixed(3) + ")");
      halo.addColorStop(0.55, "rgba(124, 162, 176, " + (alpha * 0.11).toFixed(3) + ")");
      halo.addColorStop(1, "rgba(124, 162, 176, 0)");
      c.fillStyle = halo;
      c.beginPath();
      c.arc(0, 0, rGlow, 0, Math.PI * 2);
      c.fill();

      if (titleFrostImgReady && titleFrostImg) {
        var drawW = 360 * scale;
        var drawH = drawW * (titleFrostImg.naturalHeight / Math.max(1, titleFrostImg.naturalWidth));
        c.globalAlpha = Math.min(0.46, alpha * 0.56);
        c.globalCompositeOperation = "screen";
        c.drawImage(titleFrostImg, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = 1;
      }

      c.strokeStyle = "rgba(196, 224, 232, " + (alpha * 0.22).toFixed(3) + ")";
      c.lineWidth = 1.4;
      for (var d = -2; d <= 2; d++) {
        var dx = d * 28 * scale;
        var len = (42 + ((d + 3) % 3) * 18) * scale;
        c.beginPath();
        c.moveTo(dx, -10 * scale);
        c.lineTo(dx + d * 2, len);
        c.stroke();
      }
      c.restore();
    }

    function triggerTitleHaunt(kind, whisperText) {
      if (!openMap.title) return;
      if (kind === "handprint") {
        ensureTitleFrostImg();
        titleFxState.handActive = true;
        titleFxState.handAge = 0;
        titleFxState.handDur = 6.6;
        titleFxState.handX = 0.72;
        titleFxState.handY = 0.46;
        titleFxState.handRot = -0.06;
      }
      if (whisperText) {
        var wEl = cachedEl("title-whisper-text");
        if (wEl) {
          wEl.textContent = whisperText;
          wEl.classList.add("visible");
          if (titleWhisperTimer) clearTimeout(titleWhisperTimer);
          titleWhisperTimer = setTimeout(function () {
            wEl.classList.remove("visible");
            titleWhisperTimer = null;
          }, 4800);
        }
      }
    }

    function tickTitleAtmosphere(dt, info) {
      if (!openMap.title) return;
      var data = info || {};
      var bpm = typeof data.bpm === "number" ? data.bpm : 68;
      var dread = clamp(typeof data.dread === "number" ? data.dread : 0.16, 0, 1);
      var tempC = typeof data.tempC === "number" ? data.tempC : -4.0;
      var crimson = Boolean(data.crimson);

      titleClockSec += dt;
      var totalS = Math.floor(titleClockSec) % 3600;
      var mins = Math.floor(totalS / 60);
      var secs = totalS % 60;
      var clkStr = "1999-08-22 00:" + (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
      if (clkStr !== titleLastClockText) {
        titleLastClockText = clkStr;
        var clkEl = cachedEl("title-live-clock");
        if (clkEl) clkEl.textContent = clkStr;
      }

      var tempStr = tempC.toFixed(1) + "°C";
      if (tempStr !== titleLastTempText) {
        titleLastTempText = tempStr;
        var tEl = cachedEl("title-live-temp");
        if (tEl) {
          tEl.textContent = tempStr;
          tEl.classList.toggle("temp-drop", tempC <= -7.2);
        }
      }

      var bpmStr = Math.round(bpm) + " BPM";
      if (bpmStr !== titleLastBpmText) {
        titleLastBpmText = bpmStr;
        var bEl = cachedEl("title-live-bpm");
        if (bEl) {
          bEl.textContent = bpmStr;
          bEl.classList.toggle("bpm-spike", bpm >= 92 || crimson);
        }
      }

      stepAndDrawEcg(ecgTitleState, "title-ecg-canvas", dt, bpm, dread, crimson);

      if (!ensureTitleFxInit()) return;
      var st = titleFxState;
      st.accum += dt;
      if (st.accum < 0.032) return;
      var fdt = Math.min(st.accum, 0.08);
      st.accum = 0;

      var c = st.ctx;
      var w = st.w;
      var h = st.h;
      c.clearRect(0, 0, w, h);

      var timeNow = titleClockSec;
      var mistSprite = st.mistSprite;
      for (var i = 0; i < st.mists.length; i++) {
        var m = st.mists[i];
        m.x += m.vx * fdt;
        m.y += Math.sin(timeNow * 0.35 + m.phase) * 0.002 * fdt;
        if (m.x < -0.26) m.x = 1.24;
        var mx = m.x * w;
        var my = m.y * h;
        var mr = m.r * w;
        var a = m.alpha * (0.78 + 0.22 * Math.sin(timeNow * 0.48 + m.phase)) * (1 + dread * 0.55);
        if (mistSprite) {
          c.globalAlpha = a;
          c.drawImage(mistSprite, mx - mr, my - mr, mr * 2, mr * 2);
        }
      }
      c.globalAlpha = 1;

      for (var j = 0; j < st.ashes.length; j++) {
        var p = st.ashes[j];
        p.x += (p.vx + Math.sin(timeNow * 0.6 + p.phase) * 0.006) * fdt;
        p.y += p.vy * fdt;
        if (p.y < -0.04) {
          p.y = 1.04;
          p.x = Math.random();
        }
        if (p.x < -0.04) p.x = 1.04;
        if (p.x > 1.04) p.x = -0.04;
        var pa = p.alpha * (0.65 + 0.35 * Math.sin(timeNow * 1.1 + p.phase));
        c.fillStyle = p.crimson
          ? "rgba(216, 52, 64, " + (pa * (0.65 + dread * 0.6)).toFixed(3) + ")"
          : "rgba(202, 224, 230, " + (pa * 0.68).toFixed(3) + ")";
        c.beginPath();
        c.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        c.fill();
      }

      if (st.handActive) {
        st.handAge += fdt;
        var norm = st.handAge / st.handDur;
        if (norm >= 1) {
          st.handActive = false;
          st.handAlpha = 0;
        } else {
          var fadeIn = Math.min(1, norm / 0.24);
          var fadeOut = norm > 0.62 ? Math.max(0, 1 - (norm - 0.62) / 0.38) : 1;
          st.handAlpha = fadeIn * fadeOut * 0.78;
          drawColdHandprint(c, st.handX * w, st.handY * h, Math.min(w, h) / 620, st.handRot, st.handAlpha);
        }
      }
    }

    function tickHudAtmosphere(dt, info) {
      if (openMap.title || openMap.lethal) return;
      var data = info || {};
      var bpm = typeof data.bpm === "number" ? data.bpm : 68;
      var dread = clamp(typeof data.dread === "number" ? data.dread : 0, 0, 1);
      var crimson = clamp(typeof data.crimson === "number" ? data.crimson : 0, 0, 1);
      var chase = Boolean(data.chaseActive);
      var tempC = typeof data.roomTemp === "number" ? data.roomTemp : 14;

      stepAndDrawEcg(ecgHudState, "hud-ecg-canvas", dt, bpm, Math.max(dread, crimson), chase || crimson >= 0.45);

      var frostEl = cachedEl("hud-dread-frost");
      if (frostEl) {
        var targetOp = 0;
        var mode = "";
        if (chase || crimson >= 0.42) {
          targetOp = clamp(0.32 + Math.max(crimson, dread) * 0.56, 0, 0.88);
          mode = "frost-crimson";
        } else if (dread >= 0.28 || tempC <= 0.5) {
          var coldBoost = tempC <= 0.5 ? 0.26 : 0;
          targetOp = clamp(Math.max(coldBoost, dread * 0.62), 0, 0.68);
          mode = tempC <= 0.5 && dread < 0.55 ? "frost-cold" : "";
        }
        var quantOp = Math.round(targetOp * 50) / 50;
        if (quantOp !== dreadFrostCache.opacity) {
          dreadFrostCache.opacity = quantOp;
          frostEl.style.opacity = String(quantOp);
        }
        if (mode !== dreadFrostCache.mode) {
          dreadFrostCache.mode = mode;
          frostEl.classList.toggle("frost-cold", mode === "frost-cold");
          frostEl.classList.toggle("frost-crimson", mode === "frost-crimson");
        }
      }
    }

    function setupEndingFx(endingId) {
      var st = endingFxState;
      st.active = true;
      st.tone = (endingId === "ENDING_TRUE_PURGE" || endingId === "ENDING_TRUE")
        ? "dawn"
        : (endingId === "ENDING_TRUTH_SACRIFICE" ? "ember" : "crimson");
      if (!st.canvas) {
        st.canvas = byId("ending-fx-canvas");
        if (st.canvas) st.ctx = st.canvas.getContext("2d");
      }
      if (!st.canvas) return;
      st.w = Math.max(320, Math.min(1280, Math.round((window.innerWidth || 1280) * 0.65)));
      st.h = Math.max(200, Math.min(720, Math.round((window.innerHeight || 720) * 0.65)));
      st.canvas.width = st.w;
      st.canvas.height = st.h;
      st.motes.length = 0;
      for (var i = 0; i < 34; i++) {
        st.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.0 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.014,
          vy: st.tone === "dawn" ? (0.018 + Math.random() * 0.025) : (-0.012 - Math.random() * 0.02),
          alpha: 0.16 + Math.random() * 0.36,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function tickEndingAtmosphere(dt) {
      var st = endingFxState;
      if (!st.active || !openMap.lethal) return;
      var endingView = cachedEl("ending-view");
      if (!endingView || endingView.hidden || !st.ctx) return;
      st.accum += dt;
      if (st.accum < 0.033) return;
      var fdt = Math.min(st.accum, 0.08);
      st.accum = 0;
      var c = st.ctx;
      var w = st.w;
      var h = st.h;
      c.clearRect(0, 0, w, h);
      var colRgb = st.tone === "dawn"
        ? "224, 218, 198"
        : (st.tone === "ember" ? "246, 148, 86" : "216, 48, 62");
      for (var i = 0; i < st.motes.length; i++) {
        var m = st.motes[i];
        m.x += m.vx * fdt;
        m.y += m.vy * fdt;
        if (m.y > 1.05) { m.y = -0.05; m.x = Math.random(); }
        if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
        c.fillStyle = "rgba(" + colRgb + ", " + m.alpha.toFixed(3) + ")";
        c.beginPath();
        c.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        c.fill();
      }
    }

    function playTitleEntryFade() {
      var el = byId("title-entry-fade");
      if (!el) return;
      if (titleEntryFadeTimer) clearTimeout(titleEntryFadeTimer);
      el.classList.add("active");
      titleEntryFadeTimer = setTimeout(function () {
        el.classList.remove("active");
        titleEntryFadeTimer = null;
      }, 420);
    }

    function showTitleScreen(options) {
      var opts = options || {};
      closeAllGameplayModals(true);
      resetTransientState();
      endingFxState.active = false;
      closeTitleDrawer();
      setModalOpen("codex", false, true);
      setModalOpen("lethal", false, true);
      setContinueAvailable(Boolean(opts.hasSave));
      syncSettingsInputs();
      syncTitleModeDisplay();
      setModalOpen("title", true);
      if (document.body) document.body.classList.add("is-title-open");
      refreshGhostCodex();
      if (titleAudioUnlocked && titleAudioWanted && !audioMuted) {
        safeAudio("setTitleAmbience", true);
      }
      syncTitleAudioPill();
    }

    function hideTitleScreen() {
      closeTitleDrawer();
      setModalOpen("codex", false, true);
      setModalOpen("title", false, true);
      if (document.body) document.body.classList.remove("is-title-open");
      if (titleWhisperTimer) {
        clearTimeout(titleWhisperTimer);
        titleWhisperTimer = null;
      }
      var wEl = cachedEl("title-whisper-text");
      if (wEl) wEl.classList.remove("visible");
      safeAudio("setTitleAmbience", false);
      preloadCriticalAssets();
      blurFocusedElement();
    }

    function setContinueAvailable(hasSave) {
      var btn = byId("btn-continue-shift");
      if (btn) btn.hidden = !hasSave;
    }

    function syncSettingsInputs() {
      var volPct = Math.round(audioVolume * 100);
      var sensPct = Math.round(mouseSensitivity * 100);
      var pairs = [
        ["title-volume", "title-volume-val", volPct, volPct + "%"],
        ["pause-volume", "pause-volume-val", volPct, volPct + "%"],
        ["title-sensitivity", "title-sensitivity-val", sensPct, mouseSensitivity.toFixed(1) + "x"],
        ["pause-sensitivity", "pause-sensitivity-val", sensPct, mouseSensitivity.toFixed(1) + "x"]
      ];
      for (var i = 0; i < pairs.length; i++) {
        var inp = byId(pairs[i][0]);
        var lbl = byId(pairs[i][1]);
        if (inp) inp.value = String(pairs[i][2]);
        if (lbl) lbl.textContent = pairs[i][3];
      }
      var muteBtn = byId("pause-mute");
      if (muteBtn) muteBtn.textContent = audioMuted ? "已静音（点击恢复）" : "声音已开启";
      var hudMuteBtn = cachedEl("hud-btn-mute");
      if (hudMuteBtn) {
        hudMuteBtn.textContent = audioMuted ? "[M] 静音" : "[M] 音";
        hudMuteBtn.classList.toggle("muted", Boolean(audioMuted));
      }
    }

    function triggerLethalScare(options) {
      var spec = getSpec();
      var opts = options || {};
      closeAllGameplayModals(true);
      clearAllTimers();
      var flashOv = cachedEl("scare-flash-overlay");
      if (flashOv) {
        flashOv.classList.remove("active");
        flashOv.hidden = true;
      }
      var handOv = cachedEl("scare-hand-grab-overlay");
      if (handOv) {
        handOv.classList.remove("lunging");
        handOv.hidden = true;
      }
      setModalOpen("codex", false, true);
      setModalOpen("title", false, true);
      if (document.body) document.body.classList.remove("is-title-open");
      endingFxState.active = false;
      var entryFade = cachedEl("title-entry-fade");
      if (entryFade) entryFade.classList.remove("active");

      var lethalView = cachedEl("lethal-scare-view");
      var endingView = byId("ending-view");
      var img = byId("lethal-scare-img");
      var card = byId("lethal-aftermath-card");
      var title = byId("lethal-title");
      var cause = byId("lethal-cause");
      var tip = byId("lethal-counter-tip");

      if (endingView) endingView.hidden = true;
      if (lethalView) lethalView.hidden = false;
      if (img && spec) {
        img.src = opts.variant === "booth" ? spec.ASSETS.lethalBoothBreach : spec.ASSETS.lethalDrawerGrab;
        img.classList.remove("impact-zoom");
        void img.offsetWidth;
        img.classList.add("impact-zoom");
      }
      if (title) title.textContent = opts.title || "呼吸停止 · 防线崩溃";
      if (cause) cause.textContent = opts.cause || "主煞破入近身处决圈，潮湿冰冷的尸单瞬间吞没了你的视野。";
      if (tip) tip.textContent = opts.counterTip || "生存提示：Stage 2 迫近时立刻按 [F] 关掉卤素手电并长按 [Space] 屏息 5.5 秒，或在 0.85 秒破防窗内用右键 / 长按 [U] 轰出紫光爆闪弹反。";
      if (card) card.hidden = !Boolean(opts.immediateAftermath);

      setModalOpen("lethal", true);
      if (!opts.skipShriek) {
        safeAudio("playJumpscareShriek", { duration: 2.1, intensity: 1.0, tinnitusDuration: 4.2 });
      }
      safeAudio("playBloodSplatter", 1.0);
      safeAudio("playBoneCrack", null, 1.0);
      if (ctx.rig && typeof ctx.rig.triggerBloodSplatter === "function") {
        ctx.rig.triggerBloodSplatter(1.0, 2.2);
      }

      if (!opts.immediateAftermath) {
        lethalCardTimeout = setTimeout(function () {
          if (card) card.hidden = false;
          lethalCardTimeout = null;
        }, 1900);
      }
    }

    function showEnding(endingId, summary) {
      var spec = getSpec();
      var state = getState();
      if (!spec) return;
      var endSpec = spec.ENDINGS[endingId] || spec.ENDINGS.ENDING_DESPAIR_0400;
      if (state) state.endingId = endSpec.id;

      closeAllGameplayModals(true);
      clearAllTimers();
      var flashOvEnd = cachedEl("scare-flash-overlay");
      if (flashOvEnd) {
        flashOvEnd.classList.remove("active");
        flashOvEnd.hidden = true;
      }
      var handOvEnd = cachedEl("scare-hand-grab-overlay");
      if (handOvEnd) {
        handOvEnd.classList.remove("lunging");
        handOvEnd.hidden = true;
      }
      setModalOpen("codex", false, true);
      setModalOpen("title", false, true);
      if (document.body) document.body.classList.remove("is-title-open");
      setupEndingFx(endSpec.id);
      var entryFade = cachedEl("title-entry-fade");
      if (entryFade) entryFade.classList.remove("active");

      var lethalView = cachedEl("lethal-scare-view");
      var endingView = byId("ending-view");
      var bgImg = byId("ending-bg-img");
      var badge = byId("ending-badge");
      var title = byId("ending-title");
      var sub = byId("ending-subtitle");
      var paras = byId("ending-paragraphs");
      var epilogue = byId("ending-epilogue");
      var debrief = byId("ending-debrief-grid");

      if (lethalView) lethalView.hidden = true;
      if (endingView) {
        endingView.hidden = false;
        resetScrollSafe(endingView);
      }
      if (bgImg) bgImg.src = endSpec.image;
      if (badge) {
        badge.textContent = endSpec.badge;
        badge.className = "ending-badge mono tone-" + endSpec.tone;
      }
      if (title) title.textContent = endSpec.title;
      if (sub) sub.textContent = endSpec.subtitle;
      if (paras) {
        paras.innerHTML = "";
        for (var i = 0; i < endSpec.paragraphs.length; i++) {
          var p = document.createElement("p");
          p.textContent = endSpec.paragraphs[i];
          paras.appendChild(p);
        }
      }
      if (epilogue) {
        var epLines = [endSpec.epilogue || ""];
        if (state && state.choices) {
          if (state.choices.pumpZhou === "save_zhou") {
            epLines.push("【老周命运】因你在水涝泵房冒死拉闸放人，老周撑着最后一口气为你守住了无线电中继与 B2 退路。");
          } else if (state.choices.pumpZhou === "drain_power") {
            epLines.push("【老周命运】水密隔栅在淹没前始终未开，老周留下的对讲机从此只剩台风湿噪声。");
          }
          if (state.choices.dossier1996 === "keep_dossier") {
            epLines.push("【1996 档案】封井替命原始血卷被你贴身带出，第四殡仪馆三年前的隐秘彻底大白于天下。");
          } else if (state.choices.dossier1996 === "burn_dossier") {
            epLines.push("【1996 档案】你选择亲手将旧档付之一炬，换取了最后一段喘息，也将真相永远埋进了炉灰。");
          }
        }
        epilogue.textContent = epLines.filter(Boolean).join(" ");
      }

      if (debrief) {
        var info = summary || {};
        var hostId = info.hostDrawerId || (state ? state.hostDrawerId : "#04");
        var hostSpec = spec.getDrawerSpec(hostId);
        var cremId = info.crematedDrawerId || (state ? state.crematedDrawerId : null);
        var cremSpec = cremId ? spec.getDrawerSpec(cremId) : null;
        var hostState = state && state.drawers ? state.drawers[hostId] : null;
        var missedList = [];
        if (hostState) {
          if (!hostState.checkedAnkle) missedList.push("铁证一(脚踝尸斑)");
          if (!hostState.checkedUv) missedList.push("铁证二(365nm黑脉)");
          if (!hostState.checkedMirror) missedList.push("铁证二(口咽黑霜)");
          if (!hostState.checkedTemp) missedList.push("铁证三(核心逆温)");
          if (!hostState.checkedAuscultation) missedList.push("铁证三(13s单向吸气)");
        }
        var verifiedCount = spec.countFullyVerifiedDrawers(state);
        var clueCount = typeof info.crimsonCluesCount === "number"
          ? info.crimsonCluesCount
          : (typeof info.crimsonCluesFound === "number" ? info.crimsonCluesFound : countDiscoveredCrimsonClues(state));
        var modeId = info.mode || (state && state.mode) || (state && state.isCanonical ? "canonical" : "seeded");
        var modeLabel = info.modeLabel || MODE_LABELS[modeId] || "标准叙事排班";
        var modePill = byId("ending-mode-label");
        if (modePill) modePill.textContent = modeLabel;

        var rankVal = info.rank;
        if (!rankVal) {
          if (endSpec.id === "ENDING_TRUE_PURGE" && missedList.length === 0) rankVal = "S";
          else if ((endSpec.id === "ENDING_TRUE" || endSpec.id === "ENDING_TRUE_PURGE" || endSpec.id === "ENDING_TRUTH_SACRIFICE") && missedList.length === 0 && (verifiedCount >= 4 || clueCount >= 3)) rankVal = "S";
          else if (endSpec.id === "ENDING_TRUE" || endSpec.id === "ENDING_TRUE_PURGE" || endSpec.id === "ENDING_TRUTH_SACRIFICE") rankVal = "A";
          else if (endSpec.id === "ENDING_BAD_WRONG_BODY") rankVal = "B";
          else rankVal = "C";
        }
        var rankSeal = byId("ending-rank-seal");
        if (rankSeal) {
          rankSeal.textContent = String(rankVal);
          rankSeal.className = "rank-seal mono rank-" + String(rankVal).toUpperCase();
          rankSeal.hidden = false;
        }

        var badgesRow = byId("ending-badges-row");
        if (badgesRow) {
          var badgeList = Array.isArray(info.badges) ? info.badges : [];
          badgesRow.innerHTML = "";
          if (badgeList.length > 0) {
            for (var b = 0; b < badgeList.length; b++) {
              var chip = document.createElement("span");
              chip.className = "debrief-badge-chip";
              chip.textContent = String(badgeList[b]);
              badgesRow.appendChild(chip);
            }
            badgesRow.hidden = false;
          } else {
            badgesRow.hidden = true;
          }
        }

        var chaseCount = state && state.chasesCompleted ? Object.keys(state.chasesCompleted).filter(function (k) { return Boolean(state.chasesCompleted[k]); }).length : 0;
        var choiceSummary = [];
        if (state && state.choices) {
          if (state.choices.pumpZhou) choiceSummary.push(state.choices.pumpZhou === "save_zhou" ? "营救老周" : "独保电网");
          if (state.choices.dossier1996) choiceSummary.push(state.choices.dossier1996 === "keep_dossier" ? "保留1996血卷" : "烧毁旧档");
          if (state.choices.finalPurge) choiceSummary.push(state.choices.finalPurge === "purge_b3_urn" ? "B3彻底断根" : "立刻封炉逃生");
        }
        var cells = [
          ["当局真正主煞", hostSpec.id + " · " + hostSpec.name],
          ["实际焚毁冷柜", cremSpec ? (cremSpec.id + " · " + cremSpec.name) : "未完成焚化"],
          ["排班模式与种子", modeLabel + " · " + String(state ? state.seed : 19990822)],
          ["完整核验 / 血证", String(verifiedCount) + "/6 格 · 血证 " + String(clueCount) + "/4"],
          ["追逐突围 / 惊吓", String(chaseCount) + " 场追逐 · " + String(state && state.scaresTriggered ? state.scaresTriggered.length : 0) + " 次异兆"],
          ["关键剧情抉择", choiceSummary.length > 0 ? choiceSummary.join(" / ") : "未触发深层抉择"],
          ["主煞漏检项", missedList.length === 0 ? "全部三联铁证已查清" : missedList.join("、")]
        ];
        debrief.innerHTML = "";
        for (var c = 0; c < cells.length; c++) {
          var div = document.createElement("div");
          div.className = c === cells.length - 1 ? "debrief-cell debrief-cell-wide" : "debrief-cell";
          div.innerHTML = "<span>" + cells[c][0] + "</span><strong>" + cells[c][1] + "</strong>";
          debrief.appendChild(div);
        }
      }

      setModalOpen("lethal", true);
    }

    function updateHud(data) {
      if (!data) return;
      var spec = getSpec();
      if (data.clockStr !== undefined && hudCache.clockStr !== data.clockStr) {
        hudCache.clockStr = data.clockStr;
        var clk = cachedEl("hud-clock");
        if (clk) clk.textContent = data.clockStr;
      }
      if (data.act !== undefined && hudCache.act !== data.act && spec) {
        hudCache.act = data.act;
        var actObj = spec.ACTS[clamp(data.act - 1, 0, spec.ACTS.length - 1)];
        var badge = cachedEl("hud-act-badge");
        var actNums = ["一", "二", "三", "四", "五", "六"];
        if (badge && actObj) badge.textContent = "第" + (actNums[actObj.act - 1] || String(actObj.act)) + "幕 · " + actObj.title.split(" · ")[0];
        var act4Box = cachedEl("hud-act4-timer");
        if (act4Box) act4Box.hidden = data.act < 5;
      }
      if (data.floor !== undefined && hudCache.floor !== data.floor) {
        hudCache.floor = data.floor;
        var flBadge = cachedEl("hud-floor-badge");
        if (flBadge) {
          flBadge.textContent = data.floor === 1 ? "B3 层" : "B2 层";
          flBadge.classList.toggle("floor-b3", data.floor === 1);
        }
        var mmTitle = cachedEl("hud-minimap-title");
        if (mmTitle) {
          mmTitle.textContent = data.floor === 1 ? "B3 路线图" : "B2 路线图";
        }
        var mmWrap = cachedEl("hud-minimap-wrap");
        if (mmWrap) {
          mmWrap.classList.toggle("floor-b3", data.floor === 1);
        }
      }
      if (data.stamina !== undefined) {
        var stamInt = Math.round(clamp(Number(data.stamina), 0, 100));
        if (hudCache.stamina !== stamInt) {
          hudCache.stamina = stamInt;
          var stamWrap = cachedEl("hud-stamina-wrap");
          var stamBar = cachedEl("hud-stamina-bar");
          if (stamWrap) {
            stamWrap.hidden = stamInt >= 99;
            stamWrap.classList.toggle("exhausted", stamInt < 24);
          }
          if (stamBar) setBarScale(stamBar, stamInt / 100);
        }
      }
      if (data.chase !== undefined) {
        var chData = data.chase || {};
        var chActive = Boolean(chData.active);
        if (hudCache.chaseActive !== chActive) {
          hudCache.chaseActive = chActive;
          var chBanner = cachedEl("hud-chase-banner");
          if (chBanner) chBanner.hidden = !chActive;
          var wpPin = cachedEl("hud-waypoint-pin");
          if (wpPin) wpPin.classList.toggle("chase", chActive);
          if (!chActive) {
            hudCache.chaseGrabArmed = false;
            hudCache.chaseGrabQuant = -1;
          }
        }
        if (chActive) {
          var chTitle = cachedEl("hud-chase-title");
          var chHint = cachedEl("hud-chase-hint");
          var chDist = cachedEl("hud-chase-dist");
          var chGrab = cachedEl("hud-chase-grab-alert");
          var chGrabBar = cachedEl("hud-chase-grab-bar");
          if (chTitle && chData.title && hudCache.chaseTitle !== chData.title) {
            hudCache.chaseTitle = chData.title;
            chTitle.textContent = chData.title;
          }
          if (chHint && chData.hint && hudCache.chaseHint !== chData.hint) {
            hudCache.chaseHint = chData.hint;
            chHint.textContent = chData.hint;
          }
          var distTxt = chData.stalled ? "追兵被门阻挡" : (chData.stunned ? "追兵紫光硬直" : ("追兵 " + (Number(chData.dist) || 0).toFixed(1) + "m"));
          if (chDist && hudCache.chaseDist !== distTxt) {
            hudCache.chaseDist = distTxt;
            chDist.textContent = distTxt;
          }
          var grabArmedNow = Boolean(chData.grabArmed);
          if (chGrab && hudCache.chaseGrabArmed !== grabArmedNow) {
            hudCache.chaseGrabArmed = grabArmedNow;
            chGrab.hidden = !grabArmedNow;
          }
          if (chGrabBar && grabArmedNow) {
            var grabRatio = clamp(Number(chData.grabRatio) || 0, 0, 1);
            var grabQuant = Math.round(grabRatio * 100);
            if (hudCache.chaseGrabQuant !== grabQuant) {
              hudCache.chaseGrabQuant = grabQuant;
              setBarScale(chGrabBar, grabRatio);
            }
          }
        }
      }
      if (data.act4RemainingSec !== undefined) {
        var sec = Math.max(0, Math.ceil(data.act4RemainingSec));
        if (hudCache.act4Sec !== sec) {
          hudCache.act4Sec = sec;
          var mm = String(Math.floor(sec / 60)).padStart(2, "0");
          var ss = String(sec % 60).padStart(2, "0");
          var cd = cachedEl("hud-act4-countdown");
          if (cd) cd.textContent = mm + ":" + ss;
        }
      }
      if (data.roomId !== undefined && spec) {
        var rm = spec.ROOM_META[data.roomId];
        if (hudCache.roomId !== data.roomId) {
          hudCache.roomId = data.roomId;
          var rn = cachedEl("hud-room-name");
          var frost = cachedEl("breath-frost-layer");
          if (rm && rn) rn.textContent = rm.name;
          if (frost) frost.classList.toggle("cold-active", Boolean(rm && rm.coldBreath));
        }
        if (rm) {
          var liveTemp = rm.ambientTempC;
          if (data.roomId === "cold_storage") {
            var stTemp = getState();
            if (stTemp && stTemp.flags && stTemp.breaker) {
              var cooled = Boolean(stTemp.flags.freonValveReset && stTemp.breaker.cold_compressor && !stTemp.breaker.overloaded);
              liveTemp = cooled ? -4.0 : (stTemp.flags.freonValveReset ? 6.2 : 8.6);
            }
          }
          var tempStr = (liveTemp > 0 && data.roomId === "cold_storage" ? "+" : "") + liveTemp.toFixed(1) + "°C";
          if (hudCache.roomTempStr !== tempStr) {
            hudCache.roomTempStr = tempStr;
            var rt = cachedEl("hud-room-temp");
            if (rt) rt.textContent = tempStr;
          }
        }
      }
      if (data.bpm !== undefined) {
        var bpmInt = Math.round(data.bpm);
        if (hudCache.bpm !== bpmInt) {
          hudCache.bpm = bpmInt;
          var bpmEl = cachedEl("hud-bpm");
          if (bpmEl) {
            bpmEl.textContent = String(bpmInt);
            bpmEl.classList.toggle("bpm-high", bpmInt >= 120);
          }
          var vig = cachedEl("vignette-pulse");
          if (vig) vig.classList.toggle("danger-pulse", bpmInt >= 125);
        }
      }
      if (data.crimsonLevel !== undefined || data.heartbeatPulse !== undefined) {
        var rawCrim = data.crimsonLevel !== undefined ? clamp(Number(data.crimsonLevel) || 0, 0, 1) : (hudCache.crimsonRaw || 0);
        var rawPulse = data.heartbeatPulse !== undefined ? clamp(Number(data.heartbeatPulse) || 0, 0, 1) : (hudCache.pulseRaw || 0);
        hudCache.crimsonRaw = rawCrim;
        hudCache.pulseRaw = rawPulse;
        var cQuant = Math.round(rawCrim * 50);
        var pQuant = Math.round(rawPulse * 25);
        if (hudCache.crimsonQuant !== cQuant || hudCache.pulseQuant !== pQuant) {
          hudCache.crimsonQuant = cQuant;
          hudCache.pulseQuant = pQuant;
          var vigC = cachedEl("vignette-pulse");
          if (vigC) {
            var pulseBoost = rawCrim > 0.04 ? rawPulse * (0.12 + rawCrim * 0.24) : 0;
            var alpha = clamp(rawCrim * 0.84 + pulseBoost, 0, 1);
            var scale = 1.03 - pulseBoost * 0.045;
            var chroma = clamp((rawCrim - 0.32) * 0.72 + pulseBoost * 0.42, 0, 0.76);
            vigC.style.setProperty("--crimson-alpha", alpha.toFixed(3));
            vigC.style.setProperty("--crimson-scale", scale.toFixed(4));
            vigC.style.setProperty("--chroma-alpha", chroma.toFixed(3));
            vigC.classList.toggle("crimson-high", rawCrim >= 0.45);
          }
        }
      }
      if (data.mode !== undefined && hudCache.mode !== data.mode) {
        hudCache.mode = data.mode;
        var modeBadge = cachedEl("hud-mode-badge");
        if (modeBadge) {
          var showMode = data.mode && data.mode !== "canonical";
          modeBadge.hidden = !showMode;
          if (showMode) {
            modeBadge.textContent = data.mode === "nightmare" ? "血夜噩梦" : (data.mode === "forensic" ? "无杀勘验" : "随机排班");
            modeBadge.className = "hud-mode-badge mode-" + data.mode;
          }
        }
      }
      if (data.crimsonCluesCount !== undefined) {
        var clueNum = clamp(Math.round(Number(data.crimsonCluesCount) || 0), 0, CRIMSON_CLUE_ORDER.length);
        if (hudCache.crimsonCluesCount !== clueNum) {
          var prevClueNum = hudCache.crimsonCluesCount;
          hudCache.crimsonCluesCount = clueNum;
          var clueEl = cachedEl("hud-crimson-clues");
          if (clueEl) {
            clueEl.textContent = "血证 " + clueNum + "/" + CRIMSON_CLUE_ORDER.length;
            clueEl.classList.toggle("has-clues", clueNum > 0);
            clueEl.classList.toggle("clues-full", clueNum >= CRIMSON_CLUE_ORDER.length);
            if (typeof prevClueNum === "number" && clueNum > prevClueNum) {
              clueEl.classList.add("clue-flash");
              if (clueFlashTimeout) clearTimeout(clueFlashTimeout);
              clueFlashTimeout = setTimeout(function () {
                clueEl.classList.remove("clue-flash");
                clueFlashTimeout = null;
              }, 950);
            }
          }
        }
      }
      if (data.muted !== undefined) {
        var nextMuted = Boolean(data.muted);
        if (hudCache.muted !== nextMuted) {
          hudCache.muted = nextMuted;
          audioMuted = nextMuted;
          var hudMute = cachedEl("hud-btn-mute");
          if (hudMute) {
            hudMute.textContent = nextMuted ? "[M] 静音" : "[M] 音";
            hudMute.classList.toggle("muted", nextMuted);
          }
          var pMute = byId("pause-mute");
          if (pMute) pMute.textContent = nextMuted ? "已静音（点击恢复）" : "声音已开启";
        }
      }
      if (data.lightMode !== undefined && hudCache.lightMode !== data.lightMode) {
        hudCache.lightMode = data.lightMode;
        var lm = cachedEl("hud-light-mode");
        if (lm) {
          lm.textContent = data.lightMode === "uv" ? "365nm 紫光 [U]" : (data.lightMode === "halogen" ? "卤素强光 [F]" : "熄灯潜行");
        }
        var bezel = cachedEl("rig-lens-bezel");
        if (bezel && !bezel.hidden) {
          bezel.classList.remove("mode-uv", "mode-off", "mode-halogen");
          bezel.classList.add("mode-" + data.lightMode);
          var stamp = cachedEl("rig-mode-stamp");
          if (stamp) {
            stamp.textContent = data.lightMode === "uv" ? "UV 365NM" : (data.lightMode === "halogen" ? "HALOGEN" : "DARK");
          }
        }
      }
      if (data.uvCharge !== undefined) {
        var uvInt = Math.round(clamp(data.uvCharge, 0, 100));
        if (hudCache.uvCharge !== uvInt) {
          hudCache.uvCharge = uvInt;
          var uvBar = cachedEl("hud-uv-bar");
          var uvPct = cachedEl("hud-uv-pct");
          if (uvBar) setBarScale(uvBar, uvInt / 100);
          if (uvPct) uvPct.textContent = uvInt + "%";
          var bezelUv = cachedEl("rig-lens-bezel");
          if (bezelUv && !bezelUv.hidden) {
            if (!tritiumPipsCache || tritiumPipsCache.length === 0 || !tritiumPipsCache[0].isConnected) {
              tritiumPipsCache = document.querySelectorAll("#rig-tritium-bars .tritium-pip");
            }
            for (var p = 0; p < tritiumPipsCache.length; p++) {
              tritiumPipsCache[p].classList.toggle("lit", uvInt >= (p + 1) * 33);
            }
          }
        }
      }
      if (data.noiseLevel !== undefined) {
        var noisePct = Math.round(clamp(data.noiseLevel * 100, 0, 100));
        if (hudCache.noisePct !== noisePct) {
          hudCache.noisePct = noisePct;
          var nb = cachedEl("hud-noise-bar");
          var np = cachedEl("hud-noise-pct");
          if (nb) {
            setBarScale(nb, noisePct / 100);
            nb.classList.toggle("noise-mid", noisePct >= 15 && noisePct < 45);
            nb.classList.toggle("noise-high", noisePct >= 45);
          }
          if (np) np.textContent = noisePct < 15 ? "静" : (noisePct < 45 ? "中" : "高危");
        }
      }
      if (data.promptText !== undefined || data.hoverType !== undefined || data.hoverDistance !== undefined) {
        var modalOpenNow = anyOpen();
        var nextPrompt = data.promptText !== undefined ? data.promptText : (hudCache.promptText || "");
        var nextType = data.hoverType !== undefined ? (data.hoverType || "") : (hudCache.hoverType || "");
        var nextDistQ = data.hoverDistance !== undefined
          ? (typeof data.hoverDistance === "number" && isFinite(data.hoverDistance) ? Math.round(data.hoverDistance * 10) : -1)
          : (hudCache.hoverDistQ !== undefined ? hudCache.hoverDistQ : -1);
        if (hudCache.promptText !== nextPrompt || hudCache.promptModalOpen !== modalOpenNow || hudCache.hoverType !== nextType || hudCache.hoverDistQ !== nextDistQ) {
          hudCache.promptText = nextPrompt;
          hudCache.promptModalOpen = modalOpenNow;
          hudCache.hoverType = nextType;
          hudCache.hoverDistQ = nextDistQ;
          var pr = cachedEl("hud-interact-prompt");
          var pk = cachedEl("hud-prompt-key");
          var pt = cachedEl("hud-interact-text");
          var ch = cachedEl("hud-crosshair");
          var retMeta = cachedEl("hud-reticle-meta");
          var retType = cachedEl("hud-reticle-type");
          var retDist = cachedEl("hud-reticle-dist");
          var cleanPrompt = "";
          var keyBadge = "E";
          var showKeyBadge = true;
          if (nextPrompt) {
            cleanPrompt = String(nextPrompt).trim();
            var comboRe = /^\[E\s{0,4}\/\s{0,4}([^\]]+)\]\s{0,4}(.*)$/i;
            var singleERe = /^\[E\]\s{0,4}/i;
            var otherKeyRe = /^\[([^\]]+)\]\s{0,4}(.*)$/;
            var statusOnlyRe = /^[（(已需无]/;
            var comboMatch = cleanPrompt.match(comboRe);
            if (comboMatch) {
              keyBadge = "E";
              cleanPrompt = comboMatch[2].trim() + " [" + comboMatch[1].trim() + "]";
            } else if (singleERe.test(cleanPrompt)) {
              keyBadge = "E";
              cleanPrompt = cleanPrompt.replace(singleERe, "");
            } else {
              var otherMatch = cleanPrompt.match(otherKeyRe);
              if (otherMatch) {
                keyBadge = otherMatch[1].trim();
                cleanPrompt = otherMatch[2].trim();
              } else if (statusOnlyRe.test(cleanPrompt) || data.promptKey === null) {
                showKeyBadge = false;
              }
            }
          }
          var targetingNow = Boolean(cleanPrompt) && !modalOpenNow;
          if (pk) {
            pk.textContent = keyBadge;
            pk.hidden = !showKeyBadge;
          }
          if (pr) pr.hidden = !targetingNow;
          if (pt && cleanPrompt) pt.textContent = cleanPrompt;
          if (ch) {
            ch.classList.toggle("targeting", targetingNow);
            ch.classList.remove("type-evidence", "type-drawer", "type-door", "type-device", "type-tool");
            if (targetingNow && nextType && HOVER_TYPE_LABELS[nextType]) {
              ch.classList.add("type-" + nextType);
            }
          }
          if (retMeta) {
            var showMeta = targetingNow && (Boolean(nextType) || nextDistQ >= 0);
            retMeta.hidden = !showMeta;
            if (showMeta) {
              if (retType) retType.textContent = HOVER_TYPE_LABELS[nextType] || "交互";
              if (retDist) {
                retDist.hidden = nextDistQ < 0;
                if (nextDistQ >= 0) retDist.textContent = (nextDistQ / 10).toFixed(1) + "m";
              }
            }
          }
        }
      }
      if (data.pointerLocked !== undefined) {
        var lockedNow = Boolean(data.pointerLocked);
        var hideHint = lockedNow || anyOpen();
        if (hudCache.pointerHintHidden !== hideHint) {
          hudCache.pointerHintHidden = hideHint;
          var ph = cachedEl("hud-pointer-hint");
          if (ph) ph.hidden = hideHint;
        }
      }
      if (data.objectiveText !== undefined && hudCache.objectiveText !== data.objectiveText) {
        hudCache.objectiveText = data.objectiveText;
        var ot = cachedEl("hud-objective-text");
        if (ot) ot.textContent = data.objectiveText;
      }
      if (data.breathHolding !== undefined || data.breathHeldSec !== undefined) {
        var holding = Boolean(data.breathHolding);
        var heldSec = Number(data.breathHeldSec) || 0;
        var bwHidden = !holding && heldSec <= 0.05;
        var heldTenths = Math.round(heldSec * 10);
        var isHypoxic = heldSec >= 6.0;
        if (hudCache.breathHidden !== bwHidden || hudCache.breathHypoxic !== isHypoxic) {
          hudCache.breathHidden = bwHidden;
          hudCache.breathHypoxic = isHypoxic;
          var bw = cachedEl("hud-breath-wrap");
          if (bw) {
            bw.hidden = bwHidden;
            bw.classList.toggle("hypoxic", isHypoxic);
          }
        }
        if (hudCache.breathHolding !== holding) {
          hudCache.breathHolding = holding;
          var frostLayer = cachedEl("breath-frost-layer");
          if (frostLayer) frostLayer.classList.toggle("holding-breath", holding);
        }
        if (!bwHidden && hudCache.breathTenths !== heldTenths) {
          hudCache.breathTenths = heldTenths;
          var bBar = cachedEl("hud-breath-bar");
          var bSec = cachedEl("hud-breath-sec");
          if (bBar) setBarScale(bBar, (8.0 - heldSec) / 8.0);
          if (bSec) bSec.textContent = (heldTenths / 10).toFixed(1) + "s / 8.0s";
        }
      }
      if (data.revoltRemainingSec !== undefined) {
        var revActive = data.revoltRemainingSec > 0;
        if (hudCache.revoltActive !== revActive) {
          hudCache.revoltActive = revActive;
          var revBanner = cachedEl("hud-revolt-banner");
          if (revBanner) revBanner.hidden = !revActive;
        }
        if (revActive) {
          var revQuant = Math.round(clamp(data.revoltRemainingSec, 0, 6.0) * 20);
          if (hudCache.revoltQuant !== revQuant) {
            hudCache.revoltQuant = revQuant;
            var revBar = cachedEl("hud-revolt-bar");
            if (revBar) setBarScale(revBar, data.revoltRemainingSec / 6.0);
          }
          if (data.revoltStepText && hudCache.revoltStep !== data.revoltStepText) {
            hudCache.revoltStep = data.revoltStepText;
            var revStep = cachedEl("hud-revolt-step");
            if (revStep) revStep.textContent = data.revoltStepText;
          }
        }
      }
    }

    function openChoiceModal(choiceId, onSelect) {
      if (openMap.lethal) return false;
      var spec = getSpec();
      var choice = spec && spec.CHOICES ? spec.CHOICES[choiceId] : null;
      if (!choice) return false;
      activeChoiceId = choiceId;
      activeChoiceCallback = typeof onSelect === "function" ? onSelect : null;

      var plateImg = byId("choice-plate-img");
      var badge = byId("choice-badge");
      var title = byId("choice-title");
      var sub = byId("choice-subtitle");
      var body = byId("choice-body");
      var aTitle = byId("choice-a-title");
      var aDesc = byId("choice-a-desc");
      var aTag = byId("choice-a-tag");
      var bTitle = byId("choice-b-title");
      var bDesc = byId("choice-b-desc");
      var bTag = byId("choice-b-tag");

      if (plateImg && choice.image) plateImg.src = choice.image;
      if (badge) badge.textContent = choice.kicker || choice.badge || "生死抉择";
      if (title) title.textContent = choice.title || "命运分岔";
      if (sub) sub.textContent = choice.subtitle || ("第 " + (choice.act || 3) + " 幕 · 你的抉择将改写结局与后续环境");
      if (body) body.textContent = choice.body || choice.prompt || "";
      var optA = Array.isArray(choice.options) ? choice.options[0] : (choice.options && choice.options.A);
      var optB = Array.isArray(choice.options) ? choice.options[1] : (choice.options && choice.options.B);
      var btnChoiceA = byId("btn-choice-a");
      var btnChoiceB = byId("btn-choice-b");
      if (optA) {
        if (aTitle) aTitle.textContent = optA.label || "选项一";
        if (aDesc) aDesc.textContent = optA.consequence || optA.desc || "";
        if (aTag) aTag.textContent = optA.tag || "";
        if (btnChoiceA) {
          btnChoiceA.classList.toggle("tone-clinical", optA.tone === "clinical");
          btnChoiceA.classList.toggle("tone-crimson", optA.tone === "crimson");
        }
      }
      if (optB) {
        if (bTitle) bTitle.textContent = optB.label || "选项二";
        if (bDesc) bDesc.textContent = optB.consequence || optB.desc || "";
        if (bTag) bTag.textContent = optB.tag || "";
        if (btnChoiceB) {
          btnChoiceB.classList.toggle("tone-clinical", optB.tone === "clinical");
          btnChoiceB.classList.toggle("tone-crimson", optB.tone === "crimson");
        }
      }

      closeAllGameplayModals(true);
      activeChoiceId = choiceId;
      activeChoiceCallback = typeof onSelect === "function" ? onSelect : null;
      setModalOpen("choice", true);
      var choiceWin = document.querySelector("#choice-modal .choice-window");
      resetScrollSafe(choiceWin);
      focusModalPrimary("choice");
      safeAudio("playUiSound", "click");
      return true;
    }

    function resolveChoiceOption(optKey) {
      if (!openMap.choice || !activeChoiceId) return false;
      var cid = activeChoiceId;
      var cb = activeChoiceCallback;
      var spec = getSpec();
      var choice = spec && spec.CHOICES ? spec.CHOICES[cid] : null;
      var optObj = null;
      if (choice && Array.isArray(choice.options)) {
        optObj = optKey === "A" ? choice.options[0] : choice.options[1];
      }
      var resolvedOptId = optObj && optObj.id ? optObj.id : optKey;
      activeChoiceId = null;
      activeChoiceCallback = null;
      setModalOpen("choice", false);
      safeAudio("playUiSound", "stamp");
      if (typeof cb === "function") {
        cb(resolvedOptId, cid, optKey);
      }
      callCb("onChoiceSelected", cid, resolvedOptId, optKey);
      return true;
    }

    function closeChoiceModal() {
      activeChoiceId = null;
      activeChoiceCallback = null;
      setModalOpen("choice", false);
    }

    function showRadioCallout(speaker, text, durationMs) {
      var bar = cachedEl("hud-radio-bar");
      var spk = cachedEl("hud-radio-speaker");
      var txt = cachedEl("hud-radio-text");
      if (!bar) return;
      if (radioCalloutTimeout) {
        clearTimeout(radioCalloutTimeout);
        radioCalloutTimeout = null;
      }
      if (!text) {
        bar.hidden = true;
        return;
      }
      if (spk) spk.textContent = speaker || "老周对讲机 · CH-02";
      if (txt) txt.textContent = text;
      bar.hidden = false;
      safeAudio("playRadioChirp");
      radioCalloutTimeout = setTimeout(function () {
        bar.hidden = true;
        radioCalloutTimeout = null;
      }, durationMs || 5200);
    }

    function showSubtitle(text, durationMs, tone) {
      var el = cachedEl("hud-subtitle-bar");
      if (!el) return;
      if (subtitleTimeout) {
        clearTimeout(subtitleTimeout);
        subtitleTimeout = null;
      }
      if (!text) {
        el.hidden = true;
        return;
      }
      el.textContent = text;
      el.className = "subtitle-bar" + (tone ? " tone-" + tone : "");
      el.hidden = false;
      subtitleTimeout = setTimeout(function () {
        el.hidden = true;
      }, durationMs || 4200);
    }

    function triggerUvFlashVisual() {
      var el = cachedEl("uv-flash-overlay");
      if (!el) return;
      if (uvFlashTimeout) {
        clearTimeout(uvFlashTimeout);
        uvFlashTimeout = null;
      }
      el.classList.add("flashing");
      uvFlashTimeout = setTimeout(function () {
        el.classList.remove("flashing");
        uvFlashTimeout = null;
      }, 240);
    }

    function setBlackoutCurtain(visible, text) {
      var el = byId("blackout-curtain");
      var txt = byId("blackout-curtain-text");
      if (txt && text) txt.textContent = text;
      if (el) el.hidden = !visible;
    }

    function triggerFlashScare(imgSrc, durationMs, options) {
      var spec = getSpec();
      var opts = options || {};
      var overlay = byId("scare-flash-overlay");
      var img = byId("scare-flash-img");
      if (!overlay) return false;
      var isLethal = Boolean(opts.isLethal);
      var nowMs = Date.now();
      if (!isLethal && !opts.force && (nowMs - lastHallucinationAtMs) < HALLUCINATION_COOLDOWN_MS) {
        return false;
      }
      if (!isLethal && !opts.skipCooldownStamp) {
        lastHallucinationAtMs = nowMs;
      }
      if (flashScareTimeout) {
        clearTimeout(flashScareTimeout);
        flashScareTimeout = null;
      }
      if (flashAnticipationTimeout) {
        clearTimeout(flashAnticipationTimeout);
        flashAnticipationTimeout = null;
      }
      var dur = isLethal
        ? clamp(Number(durationMs) || 2250, 1800, 3200)
        : clamp(Number(durationMs) || 900, 720, 1050);
      var resolvedSrc = imgSrc || (spec ? spec.ASSETS.scareCorridorFaceFlash : "assets/scare_corridor_face_flash.jpg");

      if (img) {
        img.src = resolvedSrc;
      }
      overlay.hidden = false;
      overlay.classList.remove("active");
      overlay.style.setProperty("--scare-dur", dur + "ms");
      void overlay.offsetWidth;
      overlay.classList.add("active");
      safeAudio("playJumpscareShriek", {
        duration: Math.min(isLethal ? 2.4 : 1.0, dur / 1000),
        intensity: isLethal ? 1.0 : 0.90,
        tinnitusDuration: isLethal ? 3.8 : 1.6
      });
      safeAudio("playBloodSplatter", isLethal ? 0.92 : 0.72);
      safeAudio("playWetRattle", null, isLethal ? 0.90 : 0.72);
      if (ctx.rig && typeof ctx.rig.triggerBloodSplatter === "function") {
        ctx.rig.triggerBloodSplatter(isLethal ? 0.84 : 0.56, isLethal ? 3.8 : 1.5);
      }
      callCb("onCameraShake", isLethal ? 0.22 : 0.16, Math.min(isLethal ? 1.6 : 0.85, dur / 1000));
      flashScareTimeout = setTimeout(function () {
        overlay.classList.remove("active");
        overlay.hidden = true;
        flashScareTimeout = null;
      }, dur + 30);
      return true;
    }

    function triggerAutopsyHandGrab(durationMs, options) {
      var spec = getSpec();
      var opts = options || {};
      var overlay = byId("scare-hand-grab-overlay");
      if (!overlay) return false;
      var isLethal = Boolean(opts.isLethal);
      var nowMs = Date.now();
      if (!isLethal && !opts.force && (nowMs - lastHallucinationAtMs) < HALLUCINATION_COOLDOWN_MS) {
        return false;
      }
      if (!isLethal) {
        lastHallucinationAtMs = nowMs;
      }
      if (handGrabTimeout) {
        clearTimeout(handGrabTimeout);
        handGrabTimeout = null;
      }
      if (handAnticipationTimeout) {
        clearTimeout(handAnticipationTimeout);
        handAnticipationTimeout = null;
      }
      var dur = isLethal
        ? clamp(Number(durationMs) || 2050, 1600, 3000)
        : clamp(Number(durationMs) || 920, 740, 1050);

      if (opts.withFaceFlash) {
        var faceSrc = opts.faceImg || (spec ? spec.ASSETS.scareCorridorFaceFlash : "assets/scare_corridor_face_flash.jpg");
        triggerFlashScare(faceSrc, dur + 40, { force: true, isLethal: isLethal, skipCooldownStamp: true });
      }
      overlay.hidden = false;
      overlay.classList.remove("lunging");
      overlay.style.setProperty("--grab-dur", dur + "ms");
      void overlay.offsetWidth;
      overlay.classList.add("lunging");
      if (!opts.withFaceFlash) {
        safeAudio("playJumpscareShriek", {
          duration: Math.min(isLethal ? 2.2 : 1.0, dur / 1000),
          intensity: isLethal ? 1.0 : 0.88,
          tinnitusDuration: isLethal ? 3.4 : 1.5
        });
        safeAudio("playBloodSplatter", isLethal ? 0.88 : 0.68);
        if (ctx.rig && typeof ctx.rig.triggerBloodSplatter === "function") {
          ctx.rig.triggerBloodSplatter(isLethal ? 0.80 : 0.52, isLethal ? 3.6 : 1.4);
        }
      }
      safeAudio("playBoneCrack", null, 0.90);
      callCb("onCameraShake", isLethal ? 0.20 : 0.15, Math.min(isLethal ? 1.4 : 0.82, dur / 1000));
      handGrabTimeout = setTimeout(function () {
        overlay.classList.remove("lunging");
        overlay.hidden = true;
        handGrabTimeout = null;
      }, dur + 30);
      return true;
    }

    function tick(dt) {
      var safeDt = clamp(Number(dt) || 0, 0, 0.1);
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;

      var isHoldingBreath = breathKeyHeld || pointerBreathHeld;

      if (openMap.forensic && activeForensicMode === "autopsy") {
        var dState = state.drawers[activeDrawerId];
        if (dState) {
          if (autopsyUvOn && !autopsyHalogenOn && shroudCurrentPct >= 52 && activeAutopsyView === "head") {
            if (uvPointerY > 0.56) {
              uvLowerZoneSec += safeDt;
            } else if (uvLowerZoneSec >= 2.1 && uvPointerY < 0.42 && !dState.awakeEyeTriggered) {
              var shouldA1 = Boolean(dState.isHost);
              if (shouldA1) {
                dState.awakeEyeTriggered = true;
                var baseImg = byId("autopsy-base-img");
                if (baseImg) baseImg.src = spec.ASSETS.faceHostWatching;
                safeAudio("playEyeOpenWetClick", "left");
                updateAutopsyCrimsonVisuals();
                showSubtitle("【幻觉闪现 · 锁定主煞】紫光扫回额头的刹那，主煞眼球猛然圆睁，眼前一瞬间闪过腐爪扑面！", 4200, "danger");
                callCb("onScareTriggered", "A1", activeDrawerId);
                triggerAutopsyHandGrab(920, {
                  withFaceFlash: true,
                  faceImg: spec.ASSETS.scareCorridorFaceFlash
                });
              }
            }
          }

          if (autopsyMirrorOpen) {
            var veil = cachedEl("mirror-frost-veil");
            var resVis = cachedEl("mirror-result-visual");
            var a2Chin = cachedEl("mirror-a2-chin");
            var cap = cachedEl("mirror-status-caption");
            var mirrorReadout = cachedEl("autopsy-mirror-readout");

            if (isHoldingBreath) {
              if (!mirrorA2Active) {
                mirrorHoldSec = Math.min(spec.META.a2MirrorClearSec, mirrorHoldSec + safeDt);
                var clearRatio = mirrorHoldSec / spec.META.a2MirrorClearSec;
                var fogStr = (1 - clearRatio * 0.92).toFixed(2);
                if (veil && mirrorUiCache.fog !== fogStr) {
                  mirrorUiCache.fog = fogStr;
                  veil.style.setProperty("--mirror-fog", fogStr);
                }

                if (dState._pendingA2 && !mirrorA2Resolved && mirrorHoldSec >= 1.5) {
                  mirrorA2Active = true;
                  mirrorA2HoldSec = 0;
                  mirrorA2ElapsedSec = 0;
                  if (a2Chin) a2Chin.hidden = false;
                  var a2WarnTxt = "肩后半米浮现湿黑长发与惨白下巴！死按 [Space] 屏息 4 秒别动！";
                  if (cap) {
                    cap.textContent = a2WarnTxt;
                    cap.classList.add("danger");
                    mirrorUiCache.cap = a2WarnTxt;
                  }
                  safeAudio("playSharedBreathNearEar", "right");
                  updateAutopsyCrimsonVisuals();
                  callCb("onScareTriggered", "A2", activeDrawerId);
                } else if (mirrorHoldSec >= spec.META.a2MirrorClearSec) {
                  var hasFrost = Boolean(dState.forensics.mirrorHasBlackFrost);
                  if (!mirrorUiCache.revealed) {
                    mirrorUiCache.revealed = true;
                    if (resVis) {
                      resVis.classList.add("revealed");
                      resVis.classList.toggle("host-frost", hasFrost);
                      resVis.classList.toggle("normal-clear", !hasFrost);
                      resVis.textContent = hasFrost ? "五指乌黑冰霜印！" : "镜面洁净无霜";
                    }
                    var revCap = hasFrost ? "镜面骤结五指乌黑冰霜印！" : "屏息散雾完毕：未见五指黑霜。";
                    if (cap) {
                      cap.textContent = revCap;
                      mirrorUiCache.cap = revCap;
                    }
                    if (mirrorReadout) {
                      mirrorReadout.textContent = dState.forensics.mirrorNote;
                      mirrorReadout.className = "tool-readout " + (hasFrost ? "positive" : "negative");
                    }
                  }
                  if (!dState.checkedMirror) {
                    dState.checkedMirror = true;
                    callCb("onForensicEvidenceLogged", activeDrawerId, "mirror", hasFrost);
                    updateAutopsyEvidencePills();
                  }
                } else if (cap) {
                  var progCap = "屏息散雾中… " + mirrorHoldSec.toFixed(1) + "s / 2.5s";
                  if (mirrorUiCache.cap !== progCap) {
                    mirrorUiCache.cap = progCap;
                    cap.textContent = progCap;
                  }
                }
              } else {
                mirrorA2ElapsedSec += safeDt;
                mirrorA2HoldSec += safeDt;
                var cdCap = "死按 [Space] 切勿喘气！身后黑影退散倒计时 " + Math.max(0, spec.META.a2SurviveHoldSec - mirrorA2HoldSec).toFixed(1) + "s";
                if (cap && mirrorUiCache.cap !== cdCap) {
                  mirrorUiCache.cap = cdCap;
                  cap.textContent = cdCap;
                }
                if (mirrorA2HoldSec >= spec.META.a2SurviveHoldSec) {
                  mirrorA2Active = false;
                  mirrorA2ElapsedSec = 0;
                  mirrorA2Resolved = true;
                  dState._pendingA2 = false;
                  dState.a2MirrorTriggered = true;
                  if (a2Chin) a2Chin.hidden = true;
                  if (cap) cap.classList.remove("danger");
                  mirrorUiCache.cap = null;
                  updateAutopsyCrimsonVisuals();
                  showSubtitle("身后响起两声缓缓退向门外的湿赤足声……你熬过了口咽镜惊魂。", 4200, "relief");
                  callCb("onA2Survived", activeDrawerId);
                }
              }
            } else {
              if (mirrorA2Active) {
                mirrorA2ElapsedSec += safeDt;
                if (mirrorA2ElapsedSec >= 0.75) {
                  resetMirrorVisuals();
                  showSubtitle("你惊慌松开屏息爆出剧烈喘气！肩后湿影瞬间逼近！", 4000, "danger");
                  callCb("onA2Failed", activeDrawerId);
                } else if (cap) {
                  var urgentCap = "肩后惨白下巴！立刻死按 [Space] 屏住呼吸！";
                  if (mirrorUiCache.cap !== urgentCap) {
                    mirrorUiCache.cap = urgentCap;
                    cap.textContent = urgentCap;
                  }
                }
              } else {
                if (mirrorHoldSec > 0) {
                  mirrorHoldSec = Math.max(0, mirrorHoldSec - safeDt * 1.6);
                }
                var decFog = (1 - (mirrorHoldSec / spec.META.a2MirrorClearSec) * 0.92).toFixed(2);
                if (veil && mirrorUiCache.fog !== decFog) {
                  mirrorUiCache.fog = decFog;
                  veil.style.setProperty("--mirror-fog", decFog);
                }
                var idleCap = "长按 [Space] 屏息 2.5s 散去镜面热雾";
                if (cap && !dState.checkedMirror && mirrorUiCache.cap !== idleCap) {
                  mirrorUiCache.cap = idleCap;
                  cap.textContent = idleCap;
                }
              }
            }
          }

          if (auscRunning) {
            auscElapsed += safeDt;
            auscWavePhase += safeDt * 7.5;
            var dur = spec.META.auscultationDurationSec;
            var ratio = clamp(auscElapsed / dur, 0, 1);
            var isSpike = Boolean(dState.forensics.inhaleOnly13s) && auscElapsed >= 12.1;
            var auscTimer = cachedEl("autopsy-ausc-timer");
            var auscBar = cachedEl("autopsy-ausc-bar");
            var timerStr = Math.min(dur, auscElapsed).toFixed(1) + "s / 13.0s";
            if (auscTimer && auscUiCache.timerStr !== timerStr) {
              auscUiCache.timerStr = timerStr;
              auscTimer.textContent = timerStr;
            }
            var barQuant = Math.round(ratio * 200);
            if (auscBar && (auscUiCache.barQuant !== barQuant || auscUiCache.isSpike !== isSpike)) {
              auscUiCache.barQuant = barQuant;
              auscUiCache.isSpike = isSpike;
              setBarScale(auscBar, ratio);
              auscBar.classList.toggle("spike", isSpike);
            }
            auscUiCache.waveAccum = (auscUiCache.waveAccum || 0) + safeDt;
            if (auscUiCache.waveAccum >= 0.032 || auscElapsed >= dur) {
              auscUiCache.waveAccum = 0;
              drawAuscultationWave(dState, ratio, isSpike);
            }

            if (auscElapsed >= auscNextPulseAt && auscElapsed < dur - 0.5) {
              auscNextPulseAt += 1.7;
              var auscKind = dState.forensics.auscultationType;
              if (auscKind === "water_bubbles") {
                safeAudio("playAuscultationPulse", "water_bubble");
              } else if (auscKind === "tick_reverse") {
                safeAudio("playWatchReverseTick", null, 2);
              } else {
                safeAudio("playAuscultationPulse", "ambient_chest");
              }
            }

            if (auscElapsed >= dur) {
              stopAuscultation();
              dState.checkedAuscultation = true;
              var auscReadout = cachedEl("autopsy-ausc-readout");
              if (auscReadout) {
                auscReadout.textContent = dState.forensics.auscultationNote;
                auscReadout.className = "tool-readout " + (dState.forensics.inhaleOnly13s ? "positive" : "negative");
              }
              if (dState.forensics.inhaleOnly13s) {
                safeAudio("playAuscultationPulse", "host_inhale");
                showSubtitle("第 13 秒！听诊器里传来一声绵长刺骨的单向深吸气——永远没有呼气！", 4800, "danger");
              } else if (dState.forensics.auscultationType === "water_bubbles") {
                safeAudio("playAuscultationPulse", "water_bubble");
              } else {
                safeAudio("playUiSound", "confirm");
              }
              callCb("onForensicEvidenceLogged", activeDrawerId, "auscultation", Boolean(dState.forensics.inhaleOnly13s));
              updateAutopsyEvidencePills();
            }
          }
        }
      }

      if (openMap.cctv) {
        updateCCTVMagLockUI();
        var cctvInst = ctx.cctv || root.CCTV;
        if (cctvInst && typeof cctvInst.isDeadFrameActive === "function") {
          var deadNow = activeCctvChannel === "QUAD"
            ? Boolean(cctvInst.isDeadFrameActive())
            : Boolean(cctvInst.isDeadFrameActive(activeCctvChannel));
          if (!deadNow) {
            if (activeCctvChannel === "QUAD") cctvDeadFrames = {};
            else if (cctvDeadFrames[activeCctvChannel]) cctvDeadFrames[activeCctvChannel] = false;
          }
          var warnHidden = !deadNow;
          if (cctvUiCache.deadWarnHidden !== warnHidden) {
            cctvUiCache.deadWarnHidden = warnHidden;
            var deadWarn = cachedEl("cctv-deadframe-warn");
            if (deadWarn) deadWarn.hidden = warnHidden;
          }
        }
        if (cctvD1Active) {
          var d1Bar = cachedEl("cctv-d1-progress");
          if (isHoldingBreath) {
            cctvD1HoldSec += safeDt;
            var d1Ratio = clamp(cctvD1HoldSec / spec.META.d1SurviveHoldSec, 0, 1);
            var d1Quant = Math.round(d1Ratio * 200);
            if (d1Bar && cctvUiCache.d1Scale !== d1Quant) {
              cctvUiCache.d1Scale = d1Quant;
              setBarScale(d1Bar, d1Ratio);
            }
            if (cctvD1HoldSec >= spec.META.d1SurviveHoldSec) {
              setCCTVBetrayalD1(false);
              state.flags.d1BetrayalActive = false;
              state.flags.d1Survived = true;
              showSubtitle("CAM-04 里的湿白身影缓缓直起身，短暂雪花闪过，画面恢复为空荡的值班室俯拍……你死里逃生。", 4600, "relief");
              callCb("onD1Survived");
            }
          } else {
            if (cctvD1HoldSec > 0) {
              cctvD1HoldSec = Math.max(0, cctvD1HoldSec - safeDt * 0.8);
            }
            var d1Dec = clamp(cctvD1HoldSec / spec.META.d1SurviveHoldSec, 0, 1);
            var d1DecQuant = Math.round(d1Dec * 200);
            if (d1Bar && cctvUiCache.d1Scale !== d1DecQuant) {
              cctvUiCache.d1Scale = d1DecQuant;
              setBarScale(d1Bar, d1Dec);
            }
          }
        }
      }

      if (openMap.ledger && state.currentRoom !== "guard_booth") {
        ledgerOpenElapsedSec += safeDt;
        if (ledgerOpenElapsedSec >= 8.0 && !ledgerD3Warned) {
          ledgerD3Warned = true;
          callCb("onLedgerLongReadOutsideBooth");
        }
      }
    }

    function isTextInputElement(el) {
      if (!el || !el.tagName) return false;
      var tag = el.tagName.toUpperCase();
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    }

    function normalizeKeyCode(event) {
      if (!event) return "";
      var code = event.code || "";
      var key = event.key || "";
      if (code) {
        if (/^Numpad([0-9])$/.test(code)) return "Digit" + code.charAt(6);
        if (code === "NumpadEnter") return "Enter";
        return code;
      }
      if (key === " " || key === "Spacebar") return "Space";
      if (key === "Escape" || key === "Esc") return "Escape";
      if (key === "Tab") return "Tab";
      if (key === "Enter") return "Enter";
      if (key === "Backspace") return "Backspace";
      if (key === "Delete" || key === "Del") return "Delete";
      if (key === "ArrowUp" || key === "ArrowDown" || key === "ArrowLeft" || key === "ArrowRight") return key;
      if (/^[0-9]$/.test(key)) return "Digit" + key;
      if (/^[a-zA-Z]$/.test(key)) return "Key" + key.toUpperCase();
      return "";
    }

    function handleKeyDown(event) {
      if (!event) return false;
      if (event.ctrlKey || event.metaKey || event.altKey) return false;
      var code = normalizeKeyCode(event);
      var key = event.key || "";

      if (code === "Escape" || key === "Escape") {
        event.preventDefault();
        if (event.repeat) return true;
        var top = getTopModal();
        if (top === "title") {
          if (titleDrawerTab) closeTitleDrawer();
          return true;
        }
        if (top === "lethal" || top === "choice") {
          return true;
        }
        if (top) {
          closeTopModal();
          return true;
        }
        openPauseMenu();
        return true;
      }

      if (openMap.codex || openMap.title || openMap.lethal || openMap.pause) {
        return false;
      }

      if (openMap.choice) {
        if (code === "Tab") {
          event.preventDefault();
          return true;
        }
        if (code === "Digit1") {
          event.preventDefault();
          if (!event.repeat) resolveChoiceOption("A");
          return true;
        }
        if (code === "Digit2") {
          event.preventDefault();
          if (!event.repeat) resolveChoiceOption("B");
          return true;
        }
        if (code === "ArrowLeft" || code === "ArrowUp") {
          event.preventDefault();
          focusElSafe(cachedEl("btn-choice-a"));
          return true;
        }
        if (code === "ArrowRight" || code === "ArrowDown") {
          event.preventDefault();
          focusElSafe(cachedEl("btn-choice-b"));
          return true;
        }
        if (code === "Enter") {
          event.preventDefault();
          if (!event.repeat) {
            var activeBtn = document.activeElement;
            if (activeBtn === cachedEl("btn-choice-a")) resolveChoiceOption("A");
            else if (activeBtn === cachedEl("btn-choice-b")) resolveChoiceOption("B");
          }
          return true;
        }
        if (code === "Space") {
          event.preventDefault();
          return true;
        }
        return true;
      }

      if (code === "Space") {
        if (isTextInputElement(document.activeElement)) {
          return false;
        }
        breathKeyHeld = true;
        if (openMap.forensic && activeForensicMode === "autopsy") {
          event.preventDefault();
          var holdBtn = cachedEl("btn-autopsy-breath-hold");
          if (holdBtn) holdBtn.classList.add("holding");
          if (!event.repeat && !autopsyMirrorOpen && !mirrorA2Active) {
            updateAutopsyBreathHint();
          }
          return true;
        }
        if (openMap.cctv && cctvD1Active) {
          event.preventDefault();
          var d1Btn = cachedEl("btn-cctv-d1-hold");
          if (d1Btn) d1Btn.classList.add("holding");
          return true;
        }
        if (openMap.forensic || openMap.cctv || openMap.ledger || openMap.hint) {
          event.preventDefault();
          return true;
        }
        return false;
      }

      if (code === "KeyH") {
        if (!mirrorA2Active && !cctvD1Active) {
          event.preventDefault();
          if (!event.repeat) toggleHintDrawer();
          return true;
        }
        event.preventDefault();
        if (!event.repeat) {
          showSubtitle("险情未退！切勿分心翻看提示，死死按住 [Space] 屏息！", 2000, "danger");
        }
        return true;
      }

      if (code === "Tab" || code === "KeyJ") {
        if (!mirrorA2Active && !cctvD1Active) {
          event.preventDefault();
          if (!event.repeat) toggleLedger();
          return true;
        }
        event.preventDefault();
        if (!event.repeat) {
          showSubtitle("险情未退！切勿翻开台账，死死按住 [Space] 屏息！", 2000, "danger");
        }
        return true;
      }

      if (openMap.hint) {
        return false;
      }

      if (openMap.ledger) {
        if (code === "Digit1") { event.preventDefault(); if (!event.repeat) setLedgerTab("matrix"); return true; }
        if (code === "Digit2") { event.preventDefault(); if (!event.repeat) setLedgerTab("inventory"); return true; }
        if (code === "Digit3") { event.preventDefault(); if (!event.repeat) setLedgerTab("rules"); return true; }
        if (code === "Digit4") { event.preventDefault(); if (!event.repeat) setLedgerTab("codex"); return true; }
        if (activeLedgerTab === "matrix") {
          var drawerOrder = ["#01", "#02", "#03", "#04", "#05", "#06"];
          var curIdx = drawerOrder.indexOf(selectedLedgerDrawer);
          if (curIdx === -1) curIdx = 0;
          if (code === "ArrowDown") {
            event.preventDefault();
            selectedLedgerDrawer = drawerOrder[(curIdx + 1) % drawerOrder.length];
            renderLedgerMatrix();
            return true;
          }
          if (code === "ArrowUp") {
            event.preventDefault();
            selectedLedgerDrawer = drawerOrder[(curIdx - 1 + drawerOrder.length) % drawerOrder.length];
            renderLedgerMatrix();
            return true;
          }
          if (code === "KeyE" && !event.repeat) {
            event.preventDefault();
            var stMark = getState();
            if (stMark && stMark.drawers && stMark.drawers[selectedLedgerDrawer]) {
              var mOrder = ["unmarked", "suspected", "ruled-out"];
              var mCur = stMark.drawers[selectedLedgerDrawer].playerMarks.status || "unmarked";
              var mNext = mOrder[(mOrder.indexOf(mCur) + 1) % mOrder.length];
              stMark.drawers[selectedLedgerDrawer].playerMarks.status = mNext;
              if (mNext === "ruled-out") {
                callCb("onDrawerRuledOut", selectedLedgerDrawer);
              }
              safeAudio("playUiSound", "click");
              renderLedgerMatrix();
            }
            return true;
          }
        }
        return false;
      }

      if (openMap.cctv) {
        if (cctvD1Active) {
          if (code === "Digit1" || code === "Digit2" || code === "Digit3" || code === "Digit4" || code === "KeyQ" || code === "KeyC") {
            event.preventDefault();
            return true;
          }
          return false;
        }
        if (code === "Digit1") { event.preventDefault(); if (!event.repeat) selectCCTVChannel("CAM-01"); return true; }
        if (code === "Digit2") { event.preventDefault(); if (!event.repeat) selectCCTVChannel("CAM-02"); return true; }
        if (code === "Digit3") { event.preventDefault(); if (!event.repeat) selectCCTVChannel("CAM-03"); return true; }
        if (code === "Digit4") { event.preventDefault(); if (!event.repeat) selectCCTVChannel("CAM-04"); return true; }
        if (code === "KeyQ") { event.preventDefault(); if (!event.repeat) selectCCTVChannel("QUAD"); return true; }
        if (code === "KeyC") { event.preventDefault(); if (!event.repeat) closeModal("cctv"); return true; }
        return false;
      }

      if (openMap.forensic) {
        if (activeForensicMode === "autopsy") {
          if (code === "KeyE") {
            event.preventDefault();
            if (!event.repeat) handleAutopsyActionE();
            return true;
          }
          if (code === "ArrowDown") {
            event.preventDefault();
            if (!event.repeat && !mirrorA2Active) {
              if (activeAutopsyView !== "head") setAutopsyView("head");
              advanceShroudStage();
            }
            return true;
          }
          if (code === "ArrowUp") {
            event.preventDefault();
            if (!event.repeat && !mirrorA2Active) {
              if (activeAutopsyView !== "head") setAutopsyView("head");
              retreatShroudStage();
            }
            return true;
          }
          if (code === "Digit1") {
            event.preventDefault();
            if (!event.repeat) setAutopsyView("head");
            return true;
          }
          if (code === "Digit2") {
            event.preventDefault();
            if (!event.repeat) setAutopsyView("ankle");
            return true;
          }
          if (code === "KeyF") {
            event.preventDefault();
            if (!event.repeat) toggleAutopsyHalogen();
            return true;
          }
          if (code === "KeyU") {
            event.preventDefault();
            if (!event.repeat) toggleAutopsyUv();
            return true;
          }
        } else if (activeForensicMode === "keypad") {
          var kpState = getState();
          if (kpState && kpState.flags && kpState.flags.cabinetOpened) {
            return false;
          }
          var digitMatch = /^(?:Digit|Numpad)([0-9])$/.exec(code);
          if (digitMatch) {
            event.preventDefault();
            keypadDigits.shift();
            keypadDigits.push(parseInt(digitMatch[1], 10));
            renderKeypadDigits();
            safeAudio("playUiSound", "click");
            return true;
          }
          if (code === "Backspace" || key === "Backspace") {
            event.preventDefault();
            keypadDigits.pop();
            keypadDigits.unshift(0);
            renderKeypadDigits();
            safeAudio("playUiSound", "click");
            return true;
          }
          if (code === "Delete") {
            event.preventDefault();
            keypadDigits = [0, 0, 0, 0];
            renderKeypadDigits();
            safeAudio("playUiSound", "click");
            return true;
          }
          if (code === "Enter" || key === "Enter") {
            event.preventDefault();
            if (!event.repeat) submitKeypadCode();
            return true;
          }
        } else if (activeForensicMode === "breaker") {
          if (code === "Digit1") { event.preventDefault(); if (!event.repeat) toggleBreakerBranch("booth_lock_cctv"); return true; }
          if (code === "Digit2") { event.preventDefault(); if (!event.repeat) toggleBreakerBranch("cold_compressor"); return true; }
          if (code === "Digit3") { event.preventDefault(); if (!event.repeat) toggleBreakerBranch("aux_uv_furnace"); return true; }
          if (code === "Digit4") { event.preventDefault(); if (!event.repeat) toggleBreakerBranch("corridor_lighting"); return true; }
        } else if (activeForensicMode === "valve") {
          if (code === "Digit1") {
            event.preventDefault();
            if (!event.repeat) {
              var va = cachedEl("btn-turn-valve-a");
              if (va && !va.disabled) va.click();
            }
            return true;
          }
          if (code === "Digit2") {
            event.preventDefault();
            if (!event.repeat) {
              var vb = cachedEl("btn-turn-valve-b");
              if (vb && !vb.disabled) vb.click();
            }
            return true;
          }
        } else if (activeForensicMode === "brazier") {
          var brDigit = /^Digit([1-6])$/.exec(code);
          if (brDigit && !event.repeat) {
            var brStK = getState();
            if (!brStK || (!brStK.gurneyInFurnace && !brStK.cremationCompleted)) {
              event.preventDefault();
              brazierSelectedDrawer = "#0" + brDigit[1];
              safeAudio("playUiSound", "click");
              renderBrazierUI();
            }
            return true;
          }
          if (code === "KeyE" && !event.repeat) {
            var lightBtnK = cachedEl("btn-light-brazier");
            if (lightBtnK && !lightBtnK.disabled) {
              event.preventDefault();
              lightBtnK.click();
              return true;
            }
          }
          if (code === "Enter" && !event.repeat) {
            var stampBtnK = cachedEl("btn-stamp-seal");
            if (stampBtnK && !stampBtnK.disabled) {
              event.preventDefault();
              stampBtnK.click();
              return true;
            }
          }
        } else if (activeForensicMode === "peepslot" || activeForensicMode === "note") {
          if (code === "KeyE") {
            event.preventDefault();
            if (!event.repeat) closeModal("forensic");
            return true;
          }
        }
      }

      return false;
    }

    function handleKeyUp(event) {
      if (!event) return;
      if (normalizeKeyCode(event) === "Space") {
        breathKeyHeld = false;
        if (!pointerBreathHeld) {
          clearBreathHoldButtons();
        }
      }
    }

    function toggleAutopsyUv() {
      if (mirrorA2Active) {
        safeAudio("playUiSound", "keypad_err");
        showSubtitle("肩后异影未退！切勿切换紫光灯，死死按住 [Space] 屏息！", 2200, "danger");
        return;
      }
      var spec = getSpec();
      var state = getState();
      if (!spec || !state) return;
      var readoutEl = cachedEl("autopsy-uv-readout");
      if (!spec.hasItem(state, "item_uv_lamp")) {
        var missingMsg = "尚未取得【365nm 法医紫外勘验灯】（位于解剖洗消间充电座）。";
        safeAudio("playUiSound", "keypad_err");
        showSubtitle(missingMsg, 3400, "uv");
        if (readoutEl) {
          readoutEl.textContent = missingMsg;
          readoutEl.className = "tool-readout warn";
        }
        syncAutopsyToolLockStates();
        return;
      }
      if (getLiveUvCharge(state) < 1) {
        var lowMsg = "365nm 紫外灯电量耗尽（0%，请前往解剖洗消间充电座补电）。";
        safeAudio("playUiSound", "keypad_err");
        showSubtitle(lowMsg, 3400, "uv");
        if (readoutEl) {
          readoutEl.textContent = lowMsg;
          readoutEl.className = "tool-readout warn";
        }
        syncAutopsyToolLockStates();
        return;
      }
      autopsyUvOn = !autopsyUvOn;
      if (autopsyUvOn) {
        autopsyHalogenOn = false;
        if (activeAutopsyView !== "head" && !mirrorA2Active) {
          setAutopsyView("head");
        }
      }
      safeAudio("playFlashlightClick", autopsyUvOn);
      updateAutopsyLightingVisuals();
      syncAutopsyLightToWorld();
    }

    function bindDomEvents() {
      document.addEventListener("click", function (ev) {
        var target = ev.target;
        if (!target) return;

        if (target.classList && target.classList.contains("modal-backdrop")) {
          var backdropId = target.dataset.modalId;
          if (backdropId && backdropId !== "title" && backdropId !== "lethal" && backdropId !== "choice") {
            if ((backdropId === "forensic" && mirrorA2Active) || (backdropId === "cctv" && cctvD1Active)) {
              return;
            }
            closeModal(backdropId);
          }
          return;
        }

        var closeBtn = target.closest("[data-close-modal]");
        if (closeBtn) {
          closeModal(closeBtn.dataset.closeModal);
          return;
        }

        var actionBtn = target.closest("[data-action]");
        if (actionBtn) {
          var act = actionBtn.dataset.action;
          if ((act === "open-ledger" || act === "open-hint") && (mirrorA2Active || cctvD1Active)) {
            return;
          }
          if (act === "open-ledger") openLedger();
          else if (act === "open-hint") openHintDrawer();
          else if (act === "open-pause") openPauseMenu();
          else if (act === "toggle-mute") {
            audioMuted = !audioMuted;
            hudCache.muted = audioMuted;
            safeAudio("setMuted", audioMuted);
            safeAudio("setVolume", audioVolume);
            callCb("onSettingsChanged", { volume: audioVolume, muted: audioMuted, sensitivity: mouseSensitivity });
            syncSettingsInputs();
            showSubtitle(audioMuted ? "音频已静音 [M]" : "音频已恢复 [M]", 1800);
          }
          return;
        }

        var viewBtn = target.closest("[data-autopsy-view]");
        if (viewBtn) {
          setAutopsyView(viewBtn.dataset.autopsyView);
          return;
        }

        var branchBtn = target.closest("[data-toggle-branch]");
        if (branchBtn) {
          toggleBreakerBranch(branchBtn.dataset.toggleBranch);
          return;
        }

        var wheelBtn = target.closest("[data-wheel-step]");
        if (wheelBtn) {
          var kpSt = getState();
          if (kpSt && kpSt.flags && kpSt.flags.cabinetOpened) return;
          var idx = parseInt(wheelBtn.dataset.idx, 10);
          var step = parseInt(wheelBtn.dataset.wheelStep, 10);
          keypadDigits[idx] = (keypadDigits[idx] + step + 10) % 10;
          renderKeypadDigits();
          safeAudio("playUiSound", "click");
          return;
        }

        var brazierCard = target.closest("[data-brazier-drawer]");
        if (brazierCard) {
          var brSt = getState();
          if (brSt && (brSt.gurneyInFurnace || brSt.cremationCompleted)) return;
          brazierSelectedDrawer = brazierCard.dataset.brazierDrawer;
          renderBrazierUI();
          return;
        }

        var camBtn = target.closest(".cam-btn");
        if (camBtn) {
          if (cctvD1Active) return;
          selectCCTVChannel(camBtn.dataset.cam);
          return;
        }

        var tabBtn = target.closest(".ledger-tab");
        if (tabBtn) {
          setLedgerTab(tabBtn.dataset.ledgerTab || tabBtn.dataset.tab);
          return;
        }

        var markBtn = target.closest("[data-cycle-mark]");
        if (markBtn) {
          ev.stopPropagation();
          var mId = markBtn.dataset.cycleMark;
          var st = getState();
          if (st && st.drawers && st.drawers[mId]) {
            var order = ["unmarked", "suspected", "ruled-out"];
            var cur = st.drawers[mId].playerMarks.status || "unmarked";
            var next = order[(order.indexOf(cur) + 1) % order.length];
            st.drawers[mId].playerMarks.status = next;
            if (next === "ruled-out") {
              callCb("onDrawerRuledOut", mId);
            }
            renderLedgerMatrix();
          }
          return;
        }

        var ledgerRow = target.closest("tr[data-ledger-drawer]");
        if (ledgerRow) {
          selectedLedgerDrawer = ledgerRow.dataset.ledgerDrawer;
          renderLedgerMatrix();
          return;
        }

        var modeBtn = target.closest("[data-mode]");
        if (modeBtn) {
          titleMode = modeBtn.dataset.mode;
          var modeIds = ["canonical", "seeded", "nightmare", "forensic"];
          for (var mi = 0; mi < modeIds.length; mi++) {
            var mBtn = byId("btn-mode-" + modeIds[mi]);
            if (mBtn) mBtn.classList.toggle("active", titleMode === modeIds[mi]);
          }
          var seedRow = byId("title-seed-row");
          if (seedRow) seedRow.hidden = titleMode !== "seeded";
          syncTitleModeDisplay();
          safeAudio("playUiSound", "title_drawer");
          return;
        }

        var drawerBtn = target.closest("[data-title-drawer]");
        if (drawerBtn) {
          openTitleDrawer(drawerBtn.dataset.titleDrawer);
          return;
        }

        var drawerTabBtn = target.closest("[data-title-drawer-tab]");
        if (drawerTabBtn) {
          var nextTab = drawerTabBtn.dataset.titleDrawerTab;
          if (titleDrawerTab !== nextTab) {
            titleDrawerTab = null;
            openTitleDrawer(nextTab);
          }
          return;
        }

        if (target.closest("#btn-title-drawer-close")) {
          closeTitleDrawer();
          safeAudio("playUiSound", "title_drawer");
          return;
        }

        if (openMap.title && titleDrawerTab && !target.closest("#title-side-drawer") && !target.closest("[data-title-drawer]") && !target.closest("#codex-overlay")) {
          closeTitleDrawer();
        }
      });

      var titleOverlayEl = byId("title-overlay");
      if (titleOverlayEl) {
        titleOverlayEl.addEventListener("pointerdown", function () {
          ensureTitleAudioAwake();
        });
        titleOverlayEl.addEventListener("pointerover", function (ev) {
          var menuBtn = ev.target && ev.target.closest ? ev.target.closest(".title-menu-btn") : null;
          if (!menuBtn || menuBtn === titleOverlayEl._lastHoverBtn) return;
          titleOverlayEl._lastHoverBtn = menuBtn;
          if (titleAudioUnlocked && titleAudioWanted && !audioMuted) {
            safeAudio("playUiSound", "title_hover");
          }
          callCb("onTitleHover", menuBtn.dataset.titleCam || "idle");
        });
        titleOverlayEl.addEventListener("pointerout", function (ev) {
          var menuBtn = ev.target && ev.target.closest ? ev.target.closest(".title-menu-btn") : null;
          if (!menuBtn) return;
          var rel = ev.relatedTarget;
          if (!rel || !menuBtn.contains(rel)) {
            if (titleOverlayEl._lastHoverBtn === menuBtn) {
              titleOverlayEl._lastHoverBtn = null;
              callCb("onTitleHover", "idle");
            }
          }
        });
      }

      var titleAudioBtn = byId("btn-title-audio-toggle");
      if (titleAudioBtn) {
        titleAudioBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (!titleAudioUnlocked) {
            titleAudioWanted = true;
            if (audioMuted) {
              audioMuted = false;
              safeAudio("setMuted", false);
              syncSettingsInputs();
            }
            ensureTitleAudioAwake();
            return;
          }
          titleAudioWanted = !titleAudioWanted;
          if (titleAudioWanted && !audioMuted) {
            safeAudio("setTitleAmbience", true);
          } else {
            safeAudio("setTitleAmbience", false);
          }
          syncTitleAudioPill();
        });
      }

      var stageEl = cachedEl("autopsy-stage");
      if (stageEl) {
        stageEl.addEventListener("pointerenter", function () {
          stageRectCache = stageEl.getBoundingClientRect();
        });
        stageEl.addEventListener("pointermove", function (ev) {
          var rect = stageRectCache;
          if (!rect || rect.width <= 0 || rect.height <= 0) {
            rect = stageEl.getBoundingClientRect();
            stageRectCache = rect;
          }
          if (rect.width <= 0 || rect.height <= 0) return;
          uvPointerX = clamp((ev.clientX - rect.left) / rect.width, 0.04, 0.96);
          uvPointerY = clamp((ev.clientY - rect.top) / rect.height, 0.04, 0.96);
          if (autopsyUvOn && !uvRafPending) {
            uvRafPending = true;
            global.requestAnimationFrame(updateUvPointerDom);
          }
          if (shroudDragging) {
            var dy = ev.clientY - shroudDragStartY;
            shroudMovedPx = Math.max(shroudMovedPx, Math.abs(dy));
            var deltaPct = (dy / rect.height) * 100;
            applyShroudPercent(shroudStartPct + deltaPct, true);
            if (Math.abs(dy) > 4) {
              safeAudio("updateShroudPeel", clamp(Math.abs(dy) / 160, 0.1, 1.0));
            }
          }
        });
        stageEl.addEventListener("wheel", function (ev) {
          if (!openMap.forensic || activeForensicMode !== "autopsy") return;
          if (activeAutopsyView !== "head") return;
          if (Math.abs(ev.deltaY) < 2) return;
          ev.preventDefault();
          stepShroudByWheel(ev.deltaY);
        }, { passive: false });
      }

      var curtainEl = cachedEl("autopsy-shroud-curtain");
      function finishShroudDrag(cancelled) {
        if (!shroudDragging) return;
        shroudDragging = false;
        safeAudio("stopShroudPeel");
        if (!cancelled && shroudMovedPx < 10) {
          advanceShroudStage();
        } else {
          var snapStage = shroudCurrentPct < 18 ? 0 : shroudCurrentPct < 52 ? 1 : shroudCurrentPct < 86 ? 2 : 3;
          applyShroudPercent(stageToPercent(snapStage), false);
          var state = getState();
          var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
          callCb("onShroudPeeled", activeDrawerId, snapStage, dState);
        }
      }
      if (curtainEl) {
        curtainEl.addEventListener("pointerdown", function (ev) {
          if (mirrorA2Active) return;
          ev.preventDefault();
          if (stageEl) stageRectCache = stageEl.getBoundingClientRect();
          shroudDragging = true;
          shroudDragStartY = ev.clientY;
          shroudStartPct = shroudCurrentPct;
          shroudMovedPx = 0;
          if (curtainEl.setPointerCapture) {
            try { curtainEl.setPointerCapture(ev.pointerId); } catch (err) { void err; }
          }
        });
        curtainEl.addEventListener("pointerup", function () {
          finishShroudDrag(false);
        });
        curtainEl.addEventListener("pointercancel", function () {
          finishShroudDrag(true);
        });
      }
      var shroudHandle = cachedEl("autopsy-shroud-handle");
      if (shroudHandle) {
        shroudHandle.addEventListener("keydown", function (ev) {
          if (mirrorA2Active) return;
          var hCode = normalizeKeyCode(ev);
          if (hCode === "Enter") {
            ev.preventDefault();
            ev.stopPropagation();
            advanceShroudStage();
          }
        });
      }
      window.addEventListener("resize", function () {
        stageRectCache = null;
      });
      window.addEventListener("pointercancel", function () {
        finishShroudDrag(true);
        pointerBreathHeld = false;
        if (!breathKeyHeld) clearBreathHoldButtons();
      });
      window.addEventListener("pointerup", function () {
        finishShroudDrag(false);
        pointerBreathHeld = false;
        if (!breathKeyHeld) clearBreathHoldButtons();
      });
      window.addEventListener("blur", function () {
        clearBreathHold();
        finishShroudDrag(true);
      });
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
          clearBreathHold();
          finishShroudDrag(true);
        }
      });

      var stepShroudBtn = byId("btn-shroud-step");
      if (stepShroudBtn) stepShroudBtn.addEventListener("click", handleAutopsyActionE);

      var ankleBtn = byId("btn-inspect-ankle");
      if (ankleBtn) {
        ankleBtn.addEventListener("click", inspectCurrentAnkle);
      }

      var btnHal = byId("btn-autopsy-halogen");
      if (btnHal) {
        btnHal.addEventListener("click", toggleAutopsyHalogen);
      }

      var btnUv = byId("btn-autopsy-uv");
      if (btnUv) btnUv.addEventListener("click", toggleAutopsyUv);

      var btnMirror = cachedEl("btn-autopsy-mirror");
      if (btnMirror) {
        btnMirror.addEventListener("click", function () {
          if (mirrorA2Active) {
            safeAudio("playUiSound", "keypad_err");
            showSubtitle("肩后异影未退！切勿收镜，死死按住 [Space] 屏息！", 2200, "danger");
            return;
          }
          var spec = getSpec();
          var state = getState();
          var dState = state && state.drawers ? state.drawers[activeDrawerId] : null;
          var mirrorRd = cachedEl("autopsy-mirror-readout");
          if (!spec.hasItem(state, "item_laryngeal_mirror")) {
            var noMirMsg = "尚未拾取【不锈钢口咽反光小圆镜】（位于解剖洗消间洗手槽消毒盘）。";
            safeAudio("playUiSound", "keypad_err");
            showSubtitle(noMirMsg, 3400);
            if (mirrorRd && (!dState || !dState.checkedMirror)) {
              mirrorRd.textContent = noMirMsg;
              mirrorRd.className = "tool-readout warn";
            }
            return;
          }
          if (shroudCurrentPct < 52) {
            var peelMsg = "请先向下掀开湿白尸单露出面部与双唇（第 2 段以上）。";
            safeAudio("playUiSound", "keypad_err");
            showSubtitle(peelMsg, 3000);
            if (mirrorRd && (!dState || !dState.checkedMirror)) {
              mirrorRd.textContent = peelMsg;
              mirrorRd.className = "tool-readout warn";
            }
            return;
          }
          setAutopsyView("head");
          autopsyMirrorOpen = !autopsyMirrorOpen;
          mirrorHoldSec = 0;
          mirrorUiCache = {};
          var disc = cachedEl("laryngeal-mirror-disc");
          var res = cachedEl("mirror-result-visual");
          var veil = cachedEl("mirror-frost-veil");
          if (disc) disc.hidden = !autopsyMirrorOpen;
          if (res) {
            res.classList.remove("revealed", "host-frost", "normal-clear");
            res.textContent = "";
          }
          if (veil) veil.style.setProperty("--mirror-fog", "0.94");
          btnMirror.classList.toggle("active", autopsyMirrorOpen);
          if (autopsyMirrorOpen && mirrorRd && (!dState || !dState.checkedMirror)) {
            mirrorRd.textContent = "已凑近唇缝：请长按 [Space] 或按住右侧按钮屏息 2.5s 散去镜面热雾。";
            mirrorRd.className = "tool-readout";
          }
          safeAudio("playUiSound", "click");
        });
      }

      var holdBreathBtn = cachedEl("btn-autopsy-breath-hold");
      if (holdBreathBtn) {
        holdBreathBtn.addEventListener("pointerdown", function (ev) {
          ev.preventDefault();
          pointerBreathHeld = true;
          holdBreathBtn.classList.add("holding");
          if (!autopsyMirrorOpen && !mirrorA2Active) {
            updateAutopsyBreathHint();
          }
        });
      }

      var d1HoldBtn = cachedEl("btn-cctv-d1-hold");
      if (d1HoldBtn) {
        d1HoldBtn.addEventListener("pointerdown", function (ev) {
          ev.preventDefault();
          pointerBreathHeld = true;
          d1HoldBtn.classList.add("holding");
        });
      }

      var thermalBtn = byId("btn-autopsy-thermal");
      if (thermalBtn) {
        thermalBtn.addEventListener("click", function () {
          if (mirrorA2Active) {
            safeAudio("playUiSound", "keypad_err");
            showSubtitle("肩后异影未退！切勿挪动手臂测温，死死按住 [Space] 屏息！", 2200, "danger");
            return;
          }
          var spec = getSpec();
          var state = getState();
          var ds = state.drawers[activeDrawerId];
          if (!spec.hasItem(state, "item_thermometer_stetho")) {
            var noProbeMsg = "尚未拾取【刺入式测温探针与听诊器】（位于冷库中央接尸推车器械盘）。";
            safeAudio("playUiSound", "keypad_err");
            showSubtitle(noProbeMsg, 3400);
            var rdT = cachedEl("autopsy-ausc-readout");
            if (rdT && (!ds || !ds.checkedAuscultation)) {
              rdT.textContent = noProbeMsg;
              rdT.className = "tool-readout warn";
            }
            return;
          }
          ds.checkedTemp = true;
          ds.measuredTempC = ds.forensics.tempC;
          var lcd = byId("autopsy-temp-lcd");
          if (lcd) {
            lcd.textContent = (ds.forensics.tempC >= 0 ? "+" : "") + ds.forensics.tempC.toFixed(1) + "°C";
            lcd.classList.toggle("temp-hot", ds.forensics.tempC >= 9.5);
          }
          safeAudio("playUiSound", "beep");
          updateAutopsyEvidencePills();
          callCb("onForensicEvidenceLogged", activeDrawerId, "temp", ds.forensics.tempC >= 9.5);
        });
      }

      var auscBtn = byId("btn-autopsy-ausc");
      if (auscBtn) {
        auscBtn.addEventListener("click", function () {
          if (mirrorA2Active) {
            safeAudio("playUiSound", "keypad_err");
            showSubtitle("肩后异影未退！切勿操作听诊器，死死按住 [Space] 屏息！", 2200, "danger");
            return;
          }
          var spec = getSpec();
          var state = getState();
          var dsA = state.drawers[activeDrawerId];
          var rd = byId("autopsy-ausc-readout");
          if (!spec.hasItem(state, "item_thermometer_stetho")) {
            var noStethoMsg = "尚未拾取【刺入式测温探针与听诊器】（位于冷库中央接尸推车器械盘）。";
            safeAudio("playUiSound", "keypad_err");
            showSubtitle(noStethoMsg, 3400);
            if (rd && (!dsA || !dsA.checkedAuscultation)) {
              rd.textContent = noStethoMsg;
              rd.className = "tool-readout warn";
            }
            return;
          }
          if (shroudCurrentPct < 52) {
            var peelAuscMsg = "请先掀开尸单至少至第 2 段再贴胸听诊。";
            safeAudio("playUiSound", "keypad_err");
            showSubtitle(peelAuscMsg, 3000);
            if (rd && (!dsA || !dsA.checkedAuscultation)) {
              rd.textContent = peelAuscMsg;
              rd.className = "tool-readout warn";
            }
            return;
          }
          if (auscRunning) {
            stopAuscultation();
          } else {
            auscRunning = true;
            auscElapsed = 0;
            auscNextPulseAt = 0.4;
            auscBtn.classList.add("active");
            if (rd) {
              rd.textContent = "正在放大监听胸腔内部声波，保持贴合至 13.0 秒……";
              rd.className = "tool-readout";
            }
          }
        });
      }

      var gurneyBtn = byId("btn-load-gurney");
      if (gurneyBtn) {
        gurneyBtn.addEventListener("click", function () {
          if (mirrorA2Active) {
            safeAudio("playUiSound", "keypad_err");
            showSubtitle("肩后异影未退！切勿离开尸检台，死死按住 [Space] 屏息！", 2200, "danger");
            return;
          }
          var drawerToLoad = activeDrawerId;
          closeModal("forensic");
          callCb("onLoadCorpseOntoGurney", drawerToLoad);
        });
      }

      var pushBtn = byId("btn-push-drawer-shut");
      if (pushBtn) {
        pushBtn.addEventListener("click", function () {
          if (mirrorA2Active) {
            safeAudio("playUiSound", "keypad_err");
            showSubtitle("肩后异影未退！切勿推柜惊动背后实体，死死按住 [Space] 屏息！", 2200, "danger");
            return;
          }
          var idToShut = activeDrawerId;
          closeModal("forensic");
          callCb("onPushDrawerShut", idToShut);
        });
      }

      var kpClear = cachedEl("btn-keypad-clear");
      if (kpClear) {
        kpClear.addEventListener("click", function () {
          var kpSt = getState();
          if (kpSt && kpSt.flags && kpSt.flags.cabinetOpened) return;
          keypadDigits = [0, 0, 0, 0];
          renderKeypadDigits();
          safeAudio("playUiSound", "click");
        });
      }
      var kpSubmit = cachedEl("btn-keypad-submit");
      if (kpSubmit) kpSubmit.addEventListener("click", submitKeypadCode);

      var lightBrazierBtn = cachedEl("btn-light-brazier");
      if (lightBrazierBtn) {
        lightBrazierBtn.addEventListener("click", function () {
          var spec = getSpec();
          var state = getState();
          if (!spec || !state || state.flags.brazierLit || !spec.hasItem(state, "item_matches")) return;
          state.flags.brazierLit = true;
          state.flags.furnaceKeyTaken = true;
          if (state.inventory.indexOf("item_furnace_key") === -1) {
            state.inventory.push("item_furnace_key");
          }
          if (state.inventory.indexOf("item_old_morgue_key") === -1) {
            state.inventory.push("item_old_morgue_key");
          }
          safeAudio("playUiSound", "brazier_light");
          showSubtitle("黄铜镇魂火盆燃起暖焰，盆底封蜡融化——取得【丙号焚化炉重型钥】与【B3 1996旧冷库铜钥】！", 4800);
          renderBrazierUI();
          callCb("onBrazierLit");
        });
      }

      var stampBtn = cachedEl("btn-stamp-seal");
      if (stampBtn) {
        stampBtn.addEventListener("click", function () {
          if (!brazierSelectedDrawer) return;
          var state = getState();
          if (!state || state.gurneyInFurnace || state.cremationCompleted) return;
          state.boundSealDrawerId = brazierSelectedDrawer;
          state.flags.sealStamped = true;
          var blankIdx = state.inventory.indexOf("item_blank_seal");
          if (blankIdx !== -1) state.inventory.splice(blankIdx, 1);
          if (state.inventory.indexOf("item_bound_seal") === -1) {
            state.inventory.push("item_bound_seal");
          }
          safeAudio("playUiSound", "stamp");
          showSubtitle("沉重铜印蘸香灰朱砂落纸！已生成绑定【" + brazierSelectedDrawer + "】的镇煞封炉符！", 4600);
          renderBrazierUI();
          callCb("onSealStamped", brazierSelectedDrawer);
        });
      }

      var peepClose = byId("btn-peepslot-close");
      if (peepClose) {
        peepClose.addEventListener("click", function () {
          closeModal("forensic");
        });
      }

      var valveABtn = byId("btn-turn-valve-a");
      if (valveABtn) {
        valveABtn.addEventListener("click", function () {
          var spec = getSpec();
          var state = getState();
          state.flags.valveASteps += 1;
          state.flags.furnacePressureMPa = Number(clamp((state.flags.furnacePressureMPa || 0) + spec.META.furnaceValveAStep, 0, 0.80).toFixed(2));
          safeAudio("playFurnace", "valve_turn");
          renderValveUI();
          callCb("onValveAdjusted", "A", state.flags.furnacePressureMPa);
        });
      }

      var valveBBtn = byId("btn-turn-valve-b");
      if (valveBBtn) {
        valveBBtn.addEventListener("click", function () {
          var spec = getSpec();
          var state = getState();
          state.flags.valveBSteps += 1;
          state.flags.furnacePressureMPa = Number(clamp((state.flags.furnacePressureMPa || 0) + spec.META.furnaceValveBStep, 0, 0.80).toFixed(2));
          safeAudio("playFurnace", "gas_hiss");
          renderValveUI();
          callCb("onValveAdjusted", "B", state.flags.furnacePressureMPa);
        });
      }

      var cctvMagBtn = byId("btn-cctv-maglock");
      if (cctvMagBtn) {
        cctvMagBtn.addEventListener("click", function () {
          callCb("onTriggerMagLock");
          updateCCTVMagLockUI();
        });
      }

      var tier2Btn = byId("btn-unlock-tier-2");
      if (tier2Btn) {
        tier2Btn.addEventListener("click", function () {
          unlockedHintTier = Math.max(unlockedHintTier, 2);
          renderHintDrawer();
        });
      }

      var tier3Btn = byId("btn-unlock-tier-3");
      if (tier3Btn) {
        tier3Btn.addEventListener("click", function () {
          if (unlockedHintTier >= 2) {
            unlockedHintTier = 3;
            renderHintDrawer();
          }
        });
      }

      var randomSeedBtn = byId("btn-random-seed");
      if (randomSeedBtn) {
        randomSeedBtn.addEventListener("click", function () {
          var inp = byId("title-seed-input");
          if (inp) inp.value = String(19990000 + Math.floor(Math.random() * 899999) + 1);
        });
      }

      var startBtn = byId("btn-start-shift");
      if (startBtn) {
        startBtn.addEventListener("click", function () {
          var spec = getSpec();
          var seedInp = byId("title-seed-input");
          var defaultSeed = spec ? spec.META.defaultSeed : 19990822;
          var chosenSeed = titleMode === "seeded"
            ? Math.max(1, parseInt(seedInp ? seedInp.value : "19990823", 10) || 19990823)
            : (titleMode === "nightmare" ? (19990823 + Math.floor(Math.random() * 899999)) : defaultSeed);
          playTitleEntryFade();
          hideTitleScreen();
          callCb("onStartShift", {
            mode: titleMode,
            seededRandom: titleMode === "seeded" || titleMode === "nightmare",
            seed: chosenSeed,
            volume: audioVolume,
            sensitivity: mouseSensitivity
          });
        });
      }

      var openCodexBtn = byId("btn-open-codex");
      if (openCodexBtn) {
        openCodexBtn.addEventListener("click", function () {
          openCodexModal();
        });
      }

      var choiceBtnA = byId("btn-choice-a");
      if (choiceBtnA) {
        choiceBtnA.addEventListener("click", function () {
          resolveChoiceOption("A");
        });
      }
      var choiceBtnB = byId("btn-choice-b");
      if (choiceBtnB) {
        choiceBtnB.addEventListener("click", function () {
          resolveChoiceOption("B");
        });
      }

      var contBtn = byId("btn-continue-shift");
      if (contBtn) {
        contBtn.addEventListener("click", function () {
          playTitleEntryFade();
          hideTitleScreen();
          callCb("onContinueShift");
        });
      }

      var pauseResume = byId("btn-pause-resume");
      if (pauseResume) {
        pauseResume.addEventListener("click", function () {
          closePauseMenu();
        });
      }

      var pauseRetry = cachedEl("btn-pause-retry");
      if (pauseRetry) {
        pauseRetry.addEventListener("click", function () {
          closePauseMenu();
          resetTransientState();
          callCb("onRetryCheckpoint");
        });
      }

      var pauseTitle = cachedEl("btn-pause-title");
      if (pauseTitle) {
        pauseTitle.addEventListener("click", function () {
          showTitleScreen({ hasSave: Boolean(callCb("onCheckHasSave")) });
          callCb("onReturnToTitle");
        });
      }

      var lethalRetry = cachedEl("btn-lethal-retry");
      if (lethalRetry) {
        lethalRetry.addEventListener("click", function () {
          resetTransientState();
          setModalOpen("lethal", false);
          callCb("onRetryCheckpoint");
        });
      }

      var lethalScareView = cachedEl("lethal-scare-view");
      if (lethalScareView) {
        lethalScareView.addEventListener("click", function () {
          var cardEl = cachedEl("lethal-aftermath-card");
          if (cardEl && cardEl.hidden && openMap.lethal) {
            if (lethalCardTimeout) {
              clearTimeout(lethalCardTimeout);
              lethalCardTimeout = null;
            }
            cardEl.hidden = false;
          }
        });
      }

      var lethalTitle = cachedEl("btn-lethal-title");
      if (lethalTitle) {
        lethalTitle.addEventListener("click", function () {
          showTitleScreen({ hasSave: Boolean(callCb("onCheckHasSave")) });
          callCb("onReturnToTitle");
        });
      }

      var endSeeded = cachedEl("btn-ending-seeded");
      if (endSeeded) {
        endSeeded.addEventListener("click", function () {
          resetTransientState();
          setModalOpen("lethal", false);
          var nextSeed = 19990823 + Math.floor(Math.random() * 90000);
          callCb("onStartShift", { mode: "seeded", seededRandom: true, seed: nextSeed, volume: audioVolume, sensitivity: mouseSensitivity });
        });
      }

      var endCanon = cachedEl("btn-ending-canonical");
      if (endCanon) {
        endCanon.addEventListener("click", function () {
          var spec = getSpec();
          resetTransientState();
          setModalOpen("lethal", false);
          callCb("onStartShift", { mode: "canonical", seededRandom: false, seed: spec ? spec.META.defaultSeed : 19990822, volume: audioVolume, sensitivity: mouseSensitivity });
        });
      }

      var endTitle = cachedEl("btn-ending-title");
      if (endTitle) {
        endTitle.addEventListener("click", function () {
          resetTransientState();
          setModalOpen("lethal", false);
          showTitleScreen({ hasSave: Boolean(callCb("onCheckHasSave")) });
          callCb("onReturnToTitle");
        });
      }

      function bindSlider(id, kind) {
        var el = byId(id);
        if (!el) return;
        el.addEventListener("input", function () {
          var v = Number(el.value);
          if (kind === "vol") {
            audioVolume = clamp(v / 100, 0, 1);
            audioMuted = audioVolume <= 0.001;
            hudCache.muted = audioMuted;
            safeAudio("setVolume", audioVolume);
            safeAudio("setMuted", audioMuted);
            callCb("onSettingsChanged", { volume: audioVolume, muted: audioMuted, sensitivity: mouseSensitivity });
          } else {
            mouseSensitivity = clamp(v / 100, 0.3, 2.0);
            callCb("onSettingsChanged", { volume: audioVolume, muted: audioMuted, sensitivity: mouseSensitivity });
          }
          syncSettingsInputs();
        });
      }

      bindSlider("title-volume", "vol");
      bindSlider("pause-volume", "vol");
      bindSlider("title-sensitivity", "sens");
      bindSlider("pause-sensitivity", "sens");

      var muteBtn = byId("pause-mute");
      if (muteBtn) {
        muteBtn.addEventListener("click", function () {
          audioMuted = !audioMuted;
          hudCache.muted = audioMuted;
          safeAudio("setMuted", audioMuted);
          safeAudio("setVolume", audioVolume);
          callCb("onSettingsChanged", { volume: audioVolume, muted: audioMuted, sensitivity: mouseSensitivity });
          syncSettingsInputs();
        });
      }
    }

    function triggerAutopsyEyeOpen() {
      var spec = getSpec();
      var state = getState();
      if (state && state.drawers && state.drawers[activeDrawerId]) {
        state.drawers[activeDrawerId].awakeEyeTriggered = true;
      }
      var baseImg = byId("autopsy-base-img");
      if (baseImg && spec) baseImg.src = spec.ASSETS.faceHostWatching;
      safeAudio("playEyeOpenWetClick", "left");
      updateAutopsyCrimsonVisuals();
    }

    function triggerMirrorChinScare(active) {
      mirrorA2Active = Boolean(active);
      mirrorA2HoldSec = 0;
      mirrorA2ElapsedSec = 0;
      mirrorUiCache.cap = null;
      var a2Chin = cachedEl("mirror-a2-chin");
      var cap = cachedEl("mirror-status-caption");
      if (a2Chin) a2Chin.hidden = !mirrorA2Active;
      if (mirrorA2Active) {
        autopsyMirrorOpen = true;
        var resVis = cachedEl("mirror-result-visual");
        if (resVis) {
          resVis.classList.remove("revealed", "host-frost", "normal-clear");
          resVis.textContent = "";
        }
        var btnMirror = cachedEl("btn-autopsy-mirror");
        if (btnMirror) btnMirror.classList.add("active");
        var disc = cachedEl("laryngeal-mirror-disc");
        if (disc) disc.hidden = false;
        if (cap) {
          cap.textContent = "肩后半米浮现湿黑长发与惨白下巴！死按 [Space] 屏息 4 秒别动！";
          cap.classList.add("danger");
        }
        safeAudio("playSharedBreathNearEar", "right");
      } else {
        mirrorA2Resolved = true;
        var st = getState();
        if (st && st.drawers && st.drawers[activeDrawerId]) {
          st.drawers[activeDrawerId]._pendingA2 = false;
        }
        if (cap) {
          cap.classList.remove("danger");
        }
      }
      updateAutopsyCrimsonVisuals();
    }

    function triggerPeepSlotEyeSlam() {
      openPeepSlotModal({ threatAtDoor: true });
    }

    function showLethalSequence(scareId, meta) {
      var info = meta || {};
      var isBooth = scareId === "E3" || info.variant === "booth";
      triggerLethalScare({
        variant: isBooth ? "booth" : "drawer",
        title: info.title || (isBooth ? "监控室电磁锁烧毁破门" : "冷柜零距离借气索命"),
        cause: info.cause || (isBooth ? "门锁失效期间暴露高噪与灯光，黑暗中的湿影破门而入。" : "Stage 3 破防窗未能释放紫光爆闪弹反，冷柜前的潮湿尸单瞬间吞没视野。"),
        counterTip: info.counterTip,
        skipShriek: Boolean(info.skipShriek)
      });
    }

    function init(context) {
      if (context) {
        ctx.getState = context.getState || ctx.getState;
        ctx.audio = context.audio || ctx.audio;
        ctx.fear = context.fear || ctx.fear;
        ctx.cctv = context.cctv || ctx.cctv;
        ctx.rig = context.rig || ctx.rig;
        ctx.world = context.world || ctx.world;
        ctx.callbacks = Object.assign({}, ctx.callbacks, context.callbacks || {});
      }
      if (ctx.cctv && ctx.world && typeof ctx.cctv.setWorld === "function") {
        ctx.cctv.setWorld(ctx.world);
      }
      if (!initialized) {
        initialized = true;
        bindDomEvents();
        syncSettingsInputs();
        refreshGhostCodex();
        scheduleIdleAssetPreload();
      }
      return api;
    }

    function setMutedState(muted) {
      audioMuted = Boolean(muted);
      hudCache.muted = audioMuted;
      syncSettingsInputs();
      syncTitleAudioPill();
    }

    function onGhostEncounter(info) {
      refreshGhostCodex();
      if (!info || !info.newlyUnlocked) return;
      var ledgerBtn = cachedEl("hud-btn-ledger");
      if (ledgerBtn && !openMap.title && !openMap.lethal) {
        ledgerBtn.classList.add("codex-ping");
        if (ledgerPingTimeout) clearTimeout(ledgerPingTimeout);
        ledgerPingTimeout = setTimeout(function () {
          ledgerBtn.classList.remove("codex-ping");
          ledgerPingTimeout = null;
        }, 2400);
      }
      if (!info.toastText) return;
      if (codexEncounterTimeout) {
        clearTimeout(codexEncounterTimeout);
        codexEncounterTimeout = null;
      }
      var toastMsg = info.toastText;
      codexEncounterTimeout = setTimeout(function () {
        codexEncounterTimeout = null;
        if (openMap.title || openMap.pause || openMap.lethal) return;
        if (ctx.fear && (ctx.fear.dead || ctx.fear.ended || ctx.fear.activeSequence || (ctx.fear.furnaceRevolt && ctx.fear.furnaceRevolt.active))) {
          return;
        }
        showSubtitle(toastMsg, 3200, "uv");
      }, 2900);
    }

    var api = {
      STACK_PRIORITY: STACK_PRIORITY,
      init: init,
      tick: tick,
      anyOpen: anyOpen,
      isOpen: isOpen,
      isBreathHeld: isBreathHeld,
      clearBreathHold: clearBreathHold,
      syncToastLayerState: syncToastLayerState,
      setMutedState: setMutedState,
      onGhostEncounter: onGhostEncounter,
      getTopModal: getTopModal,
      getOpenStack: getOpenStack,
      getOpenStackSnapshot: getOpenStackSnapshot,
      closeModal: closeModal,
      closeTopModal: closeTopModal,
      closeAllGameplayModals: closeAllGameplayModals,
      resetTransientState: resetTransientState,
      handleKeyDown: handleKeyDown,
      handleKeyUp: handleKeyUp,
      openDrawerAutopsy: openDrawerAutopsy,
      openBreakerPanel: openBreakerPanel,
      openKeypadModal: openKeypadModal,
      openBrazierModal: openBrazierModal,
      openPeepSlotModal: openPeepSlotModal,
      openValveModal: openValveModal,
      openNoteModal: openNoteModal,
      openChoiceModal: openChoiceModal,
      closeChoiceModal: closeChoiceModal,
      resolveChoiceOption: resolveChoiceOption,
      showRadioCallout: showRadioCallout,
      openCCTV: openCCTV,
      getCCTVCanvas: getCCTVCanvas,
      selectCCTVChannel: selectCCTVChannel,
      setCCTVBetrayalD1: setCCTVBetrayalD1,
      setCCTVDeadFrame: setCCTVDeadFrame,
      openLedger: openLedger,
      toggleLedger: toggleLedger,
      refreshGhostCodex: refreshGhostCodex,
      openCodexModal: openCodexModal,
      closeCodexModal: closeCodexModal,
      triggerLedgerCorruptionD3: triggerLedgerCorruptionD3,
      triggerLedgerBleedLine07: triggerLedgerCorruptionD3,
      triggerAutopsyEyeOpen: triggerAutopsyEyeOpen,
      triggerMirrorChinScare: triggerMirrorChinScare,
      triggerPeepSlotEyeSlam: triggerPeepSlotEyeSlam,
      showLethalSequence: showLethalSequence,
      openHintDrawer: openHintDrawer,
      toggleHintDrawer: toggleHintDrawer,
      openPauseMenu: openPauseMenu,
      closePauseMenu: closePauseMenu,
      showTitleScreen: showTitleScreen,
      hideTitleScreen: hideTitleScreen,
      tickTitleAtmosphere: tickTitleAtmosphere,
      triggerTitleHaunt: triggerTitleHaunt,
      tickHudAtmosphere: tickHudAtmosphere,
      tickEndingAtmosphere: tickEndingAtmosphere,
      playTitleEntryFade: playTitleEntryFade,
      setContinueAvailable: setContinueAvailable,
      triggerLethalScare: triggerLethalScare,
      triggerFlashScare: triggerFlashScare,
      triggerAutopsyHandGrab: triggerAutopsyHandGrab,
      showEnding: showEnding,
      updateHud: updateHud,
      showSubtitle: showSubtitle,
      triggerUvFlashVisual: triggerUvFlashVisual,
      setBlackoutCurtain: setBlackoutCurtain
    };

    return api;
  }

  root.createModalsController = createModalsController;
  root.Modals = createModalsController();
})(window);
