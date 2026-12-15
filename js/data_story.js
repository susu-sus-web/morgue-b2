(function (global) {
  "use strict";

  var root = global.MorgueB2 = global.MorgueB2 || {};

  function mulberry32(seed) {
    var t = (seed >>> 0) || 19990822;
    return function () {
      t += 0x6d2b79f5;
      var x = t;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  var META = {
    title: "第四殡仪馆：子夜 B2",
    englishTitle: "MORGUE B2",
    dateStr: "1999-08-22",
    lunarDateStr: "己卯年七月十二",
    defaultSeed: 19990822,
    defaultHostId: "#04",
    ceilingHeight: 3.10,
    wallThickness: 0.24,
    slabInset: 0.05,
    decalOffsetMin: 0.016,
    maxSightDistance: 21.2,
    cameraNear: 0.12,
    cameraFar: 36.0,
    raycastMaxDist: 2.35,
    breathSafeSec: 5.5,
    breathMaxSec: 8.0,
    magLockDurationSec: 18.0,
    magLockCooldownSec: 30.0,
    uvTrickleFloor: 50,
    uvTrickleRate: 4.5,
    uvFlashCost: 50,
    uvChargeDurationSec: 6.0,
    stage3ParryWindowSec: 0.85,
    furnaceRevoltWindowSec: 6.0,
    furnaceTargetMinMPa: 0.40,
    furnaceTargetMaxMPa: 0.48,
    furnaceValveAStep: 0.18,
    furnaceValveBStep: -0.07,
    furnaceIgnitionHoldSec: 1.8,
    furnaceTargetTempC: 820,
    act4DeadlineSec: 360,
    d1SurviveHoldSec: 4.5,
    a2MirrorClearSec: 2.5,
    a2SurviveHoldSec: 4.0,
    auscultationDurationSec: 13.0,
    audioConstants: {
      breathLowpassHz: 380,
      breathLowpassQ: 1.4,
      ballastDipMs: 380,
      tinnitusLeftHz: 7840,
      tinnitusRightHz: 7846,
      tinnitusSubHz: 3800,
      halogenDistance: 16.5,
      halogenAiRevealDistance: 14.0,
      uvDistance: 7.5,
      uvDecalRadius: 6.5,
      uvForensicRadius: 3.2
    }
  };

  var Z_INDEX = {
    CANVAS: 0,
    DIEGETIC: 10,
    HUD: 20,
    FORENSIC: 120,
    CCTV: 130,
    LEDGER: 145,
    HINT: 160,
    BLUEPRINT: 165,
    CHOICE: 170,
    PAUSE: 180,
    TITLE: 190,
    CODEX: 192,
    LETHAL: 200
  };

  var ASSETS = {
    title: "assets/title_morgue_b2.jpg",
    tileWet: "assets/tex_morgue_tile_wet.jpg",
    stainless: "assets/tex_stainless_brushed.jpg",
    shroudCloseup: "assets/corpse_sheet_shroud_closeup.jpg",
    faceDormant: "assets/corpse_face_dormant_pale.jpg",
    faceHostWatching: "assets/corpse_face_host_watching.jpg",
    uvSutureSigil: "assets/uv_reveal_suture_sigil.png",
    peepslotEye: "assets/peepslot_eye_wet.jpg",
    corridorSilhouette: "assets/corridor_silhouette_shroud.png",
    b3StokerEntity: "assets/b3_stoker_entity.png",
    cctvColdroom: "assets/cctv_anomaly_coldroom.png",
    cctvBetrayal: "assets/cctv_betrayal_behind_player.png",
    farewellPortrait: "assets/farewell_portrait_mutate.jpg",
    lethalDrawerGrab: "assets/scare_lethal_drawer_grab.jpg",
    lethalBoothBreach: "assets/scare_lethal_booth_breach.jpg",
    endingTrue: "assets/ending_true_dawn_stairwell.jpg",
    endingTruePurge: "assets/ending_true_purge.jpg",
    endingTruthSacrifice: "assets/ending_truth_sacrifice.jpg",
    endingDespair: "assets/ending_despair_drawer_seven.jpg",
    choice01PumpZhou: "assets/choice_01_pump_zhou.jpg",
    choice02Dossier: "assets/choice_02_1996_dossier.jpg",
    choice03OriginUrn: "assets/choice_03_origin_urn.jpg",
    fpHandFlashlight: "assets/fp_hand_flashlight.png",
    fpHandUvLamp: "assets/fp_hand_uv_lamp.png",
    fpHandBreathLeft: "assets/fp_hand_breath_left.png",
    scareCorridorFaceFlash: "assets/scare_corridor_face_flash.jpg",
    scareAutopsyHandGrab: "assets/scare_autopsy_hand_grab.png",
    frostedGlassSlam: "assets/frosted_glass_slam.png",
    mirrorA2Chin: "assets/mirror_a2_chin_reflection.jpg",
    mirrorHostFrost: "assets/mirror_host_black_frost.jpg",
    uvFootprintBare: "assets/uv_footprint_bare.png",
    forensicAnklesNormal: "assets/forensic_ankles_normal.jpg",
    forensicAnklesStanding: "assets/forensic_ankles_standing.jpg"
  };

  var ROOMS = [
    "guard_booth",
    "corridor_b2",
    "cold_storage",
    "autopsy_wash",
    "farewell_hall",
    "furnace_room",
    "archive_room",
    "b2_b3_stairwell",
    "b2_b3_elevator",
    "b3_corridor",
    "b3_pump_room",
    "b3_old_morgue",
    "b3_ash_vault"
  ];

  var ROOM_META = {
    guard_booth: {
      id: "guard_booth",
      name: "值班监控室",
      code: "B2-01",
      ambientTempC: 16.5,
      coldBreath: false,
      safeRecoveryBpmPerSec: 3.5,
      desc: "四路黑白 CRT 监控台、32A 四分路配电副箱与 18 秒限时电磁钢门。"
    },
    corridor_b2: {
      id: "corridor_b2",
      name: "B2 环形冷廊",
      code: "B2-02",
      ambientTempC: 9.0,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "潮湿瓷砖回环通道，随子夜时辰推移发生渐进式空间异变。"
    },
    cold_storage: {
      id: "cold_storage",
      name: "一号冷藏停尸库",
      code: "B2-03",
      ambientTempC: -4.0,
      coldBreath: true,
      safeRecoveryBpmPerSec: 0,
      desc: "西墙内嵌 #01—#06 双层不锈钢抽拉冷柜与液压升降接尸推车。"
    },
    autopsy_wash: {
      id: "autopsy_wash",
      name: "解剖洗消间",
      code: "B2-04",
      ambientTempC: 11.2,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "北侧紧贴压花磨砂玻璃隔断，设 365nm 紫外快充座、四轮密码药柜与排污地漏。"
    },
    farewell_hall: {
      id: "farewell_hall",
      name: "旧告别厅",
      code: "B2-05",
      ambientTempC: 10.4,
      coldBreath: false,
      safeRecoveryBpmPerSec: 4.5,
      desc: "白纸花圈夹道、黑纱遗像灵台、红色磁石内线分机与黄铜镇魂火盆。"
    },
    furnace_room: {
      id: "furnace_room",
      name: "丙号焚化炉室",
      code: "B2-06",
      floor: 0,
      ambientTempC: 18.0,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "铸铁进尸导轨、东西双燃气排烟稳压阀、点火台与防汛排烟逃生步梯门。"
    },
    archive_room: {
      id: "archive_room",
      name: "东翼旧档证物室",
      code: "B2-07",
      floor: 0,
      ambientTempC: 13.2,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "存放 1996 封井旧案密封卷宗、磁带录音机与老周手写备忘的铁皮档案室。"
    },
    b2_b3_stairwell: {
      id: "b2_b3_stairwell",
      name: "B2—B3 折返步梯井",
      code: "B2/B3",
      floor: 0,
      ambientTempC: 10.5,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "直通地下三层深井排污区的潮湿混凝土折返步梯，可用于跨层奔跑逃亡。"
    },
    b2_b3_elevator: {
      id: "b2_b3_elevator",
      name: "重型运尸货梯井",
      code: "B2/B3",
      floor: 0,
      ambientTempC: 11.0,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "连通 B2 东南廊与 B3 东南廊的重型铁栅货梯，须在 B3 排涝泵房启动备用柴油机并合闸供电。"
    },
    b3_corridor: {
      id: "b3_corridor",
      name: "B3 深层排污管廊",
      code: "B3-01",
      floor: 1,
      ambientTempC: 7.5,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "渗满台风黑水与蒸汽管线的地下三层环形主廊，设有多道追逐防火卷帘。"
    },
    b3_pump_room: {
      id: "b3_pump_room",
      name: "B3 深井排涝泵房",
      code: "B3-02",
      floor: 1,
      ambientTempC: 14.5,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "积水没踝的柴油发电机组、货梯供电闸盒与困住老周的水密隔栅暗门。"
    },
    b3_old_morgue: {
      id: "b3_old_morgue",
      name: "B3 1996 封存旧冷库",
      code: "B3-03",
      floor: 1,
      ambientTempC: -2.5,
      coldBreath: true,
      safeRecoveryBpmPerSec: 0,
      desc: "三年前焊封停用的老式停尸间，藏着第七格禁区 #07 与老周忏悔磁带。"
    },
    b3_ash_vault: {
      id: "b3_ash_vault",
      name: "B3 通风暗道与骨灰窖",
      code: "B3-04",
      floor: 1,
      ambientTempC: 6.8,
      coldBreath: false,
      safeRecoveryBpmPerSec: 0,
      desc: "狭长压抑的砖砌骨灰架与检修暗道，尽头镇压着 1996 源头怨匣。"
    }
  };

  var ROOM_BOUNDS = [
    {
      id: "booth_main",
      zoneId: "guard_booth",
      name: "值班监控室",
      xMin: -3.20,
      xMax: 3.20,
      zMin: 7.80,
      zMax: 11.80,
      openEdges: [],
      slabBounds: { xMin: -3.03, xMax: 3.03, zMin: 7.97, zMax: 11.63 },
      wetFloor: false,
      noiseMultiplier: 1.0,
      pointLightDefs: [
        { id: "L_BOOTH_DESK", pos: [-1.6, 1.65, 8.5], color: 0xffd28a, intensity: 1.45, distance: 7.5 },
        { id: "L_BOOTH_CEIL", pos: [0.0, 2.95, 9.8], color: 0xb9d6dc, intensity: 1.1, distance: 8.5 }
      ]
    },
    {
      id: "C_SOUTH",
      zoneId: "corridor_b2",
      name: "南段主冷廊",
      xMin: -6.80,
      xMax: 6.80,
      zMin: 5.00,
      zMax: 7.80,
      openEdges: ["north_west_junction", "north_east_junction"],
      slabBounds: { xMin: -6.63, xMax: 6.63, zMin: 5.05, zMax: 7.63 },
      wetFloor: false,
      noiseMultiplier: 1.0,
      pointLightDefs: [
        { id: "L_COR_S1", pos: [-0.5, 2.95, 6.4], color: 0x9ec5c8, intensity: 1.05, distance: 9.0 },
        { id: "L_COR_SW", pos: [-5.4, 2.95, 6.4], color: 0x8eb8bc, intensity: 0.95, distance: 8.5 }
      ]
    },
    {
      id: "C_WEST",
      zoneId: "corridor_b2",
      name: "西段推车廊",
      xMin: -6.80,
      xMax: -4.00,
      zMin: -5.00,
      zMax: 5.00,
      openEdges: ["south", "north"],
      slabBounds: { xMin: -6.63, xMax: -4.17, zMin: -4.95, zMax: 4.95 },
      wetFloor: false,
      noiseMultiplier: 1.0,
      pointLightDefs: [
        { id: "L_COR_W1", pos: [-5.4, 2.95, 1.5], color: 0x92bab8, intensity: 0.95, distance: 8.5 },
        { id: "L_COR_W2", pos: [-5.4, 2.95, -2.5], color: 0x89b3b5, intensity: 0.9, distance: 8.5 }
      ]
    },
    {
      id: "C_NORTH",
      zoneId: "corridor_b2",
      name: "北段焚化岔廊",
      xMin: -6.80,
      xMax: 6.80,
      zMin: -7.80,
      zMax: -5.00,
      openEdges: ["south_west_junction", "south_east_junction"],
      slabBounds: { xMin: -6.63, xMax: 6.63, zMin: -7.63, zMax: -5.05 },
      wetFloor: false,
      noiseMultiplier: 1.0,
      pointLightDefs: [
        { id: "L_COR_NW", pos: [-5.4, 2.95, -6.4], color: 0x8bb6ba, intensity: 1.0, distance: 9.0 },
        { id: "L_COR_NE", pos: [2.3, 2.95, -6.4], color: 0x94bec2, intensity: 1.0, distance: 9.0 }
      ]
    },
    {
      id: "C_EAST",
      zoneId: "corridor_b2",
      name: "东段排污返廊",
      xMin: 4.00,
      xMax: 6.80,
      zMin: -5.00,
      zMax: 5.00,
      openEdges: ["south", "north"],
      slabBounds: { xMin: 4.17, xMax: 6.63, zMin: -4.95, zMax: 4.95 },
      wetFloor: true,
      noiseMultiplier: 1.35,
      pointLightDefs: [
        { id: "L_COR_E1", pos: [5.4, 2.95, 0.0], color: 0xd98a3b, intensity: 0.95, distance: 9.0 }
      ]
    },
    {
      id: "cold_main",
      zoneId: "cold_storage",
      name: "一号冷藏停尸库",
      xMin: -4.00,
      xMax: 4.00,
      zMin: -5.00,
      zMax: 0.50,
      openEdges: [],
      slabBounds: { xMin: -3.83, xMax: 3.83, zMin: -4.83, zMax: 0.33 },
      wetFloor: false,
      noiseMultiplier: 1.05,
      pointLightDefs: [
        { id: "L_COLD_MAIN", pos: [0.4, 2.95, -2.4], color: 0x8be2ec, intensity: 1.25, distance: 10.5 },
        { id: "L_COLD_WARN", pos: [2.3, 2.65, -4.7], color: 0xff3b2f, intensity: 0.85, distance: 5.5 }
      ]
    },
    {
      id: "wash_main",
      zoneId: "autopsy_wash",
      name: "解剖洗消间",
      xMin: -4.00,
      xMax: 4.00,
      zMin: 0.50,
      zMax: 5.00,
      openEdges: [],
      slabBounds: { xMin: -3.83, xMax: 3.83, zMin: 0.67, zMax: 4.83 },
      wetFloor: true,
      noiseMultiplier: 1.15,
      pointLightDefs: [
        { id: "L_WASH_SINK", pos: [-1.2, 2.85, 1.2], color: 0xc2e6ec, intensity: 1.15, distance: 8.0 },
        { id: "L_WASH_CAB", pos: [-3.2, 2.60, 3.4], color: 0x8bb8c4, intensity: 0.75, distance: 6.5 }
      ]
    },
    {
      id: "farewell_main",
      zoneId: "farewell_hall",
      name: "旧告别厅",
      xMin: -12.80,
      xMax: -6.80,
      zMin: -4.50,
      zMax: 4.50,
      openEdges: [],
      slabBounds: { xMin: -12.63, xMax: -6.97, zMin: -4.33, zMax: 4.33 },
      wetFloor: false,
      noiseMultiplier: 0.95,
      pointLightDefs: [
        { id: "L_FARE_BIER", pos: [-10.2, 2.90, 0.0], color: 0xc6d4d8, intensity: 0.95, distance: 9.5 },
        { id: "L_FARE_BRAZIER", pos: [-8.8, 0.85, 0.0], color: 0xff8c32, intensity: 0.0, distance: 7.0 }
      ]
    },
    {
      id: "furnace_main",
      zoneId: "furnace_room",
      name: "丙号焚化炉室",
      xMin: -9.60,
      xMax: 0.80,
      zMin: -13.40,
      zMax: -7.80,
      openEdges: [],
      slabBounds: { xMin: -9.43, xMax: 0.63, zMin: -13.23, zMax: -7.97 },
      wetFloor: false,
      noiseMultiplier: 1.1,
      pointLightDefs: [
        { id: "L_FURN_MOUTH", pos: [-5.2, 1.55, -11.5], color: 0xff6e24, intensity: 1.25, distance: 9.5 },
        { id: "L_FURN_EXIT", pos: [-0.2, 2.75, -12.8], color: 0x38d876, intensity: 0.65, distance: 6.0 }
      ]
    }
  ];

  var PARTITION_WALLS = [
    {
      id: "W_BOOTH_NORTH",
      axis: "z",
      coord: 7.80,
      span: [-3.20, 3.20],
      thickness: 0.24,
      height: 3.10,
      southZone: "guard_booth",
      northZone: "corridor_b2",
      openings: [
        { type: "door", id: "D_BOOTH", min: -0.60, max: 0.60, yMin: 0.0, yMax: 2.15 },
        { type: "window", id: "WIN_BOOTH", min: -2.50, max: -1.00, yMin: 1.15, yMax: 2.10 }
      ]
    },
    {
      id: "W_CORE_SOUTH",
      axis: "z",
      coord: 5.00,
      span: [-4.00, 4.00],
      thickness: 0.24,
      height: 3.10,
      southZone: "corridor_b2",
      northZone: "autopsy_wash",
      openings: [
        { type: "door", id: "D_WASH_SOUTH", min: -2.80, max: -1.60, yMin: 0.0, yMax: 2.15 }
      ]
    },
    {
      id: "W_CORE_MID_FROSTED",
      axis: "z",
      coord: 0.50,
      span: [-4.00, 4.00],
      thickness: 0.24,
      height: 3.10,
      southZone: "autopsy_wash",
      northZone: "cold_storage",
      openings: [
        { type: "frosted_glass", id: "GLASS_COLD_WASH", min: -2.40, max: 1.20, yMin: 1.05, yMax: 2.55 },
        { type: "door", id: "D_COLD_WASH", min: 1.60, max: 2.80, yMin: 0.0, yMax: 2.15 }
      ]
    },
    {
      id: "W_CORE_NORTH",
      axis: "z",
      coord: -5.00,
      span: [-4.00, 4.00],
      thickness: 0.24,
      height: 3.10,
      southZone: "cold_storage",
      northZone: "corridor_b2",
      openings: [
        { type: "door", id: "D_COLD_MAIN", min: 1.40, max: 3.20, yMin: 0.0, yMax: 2.25 }
      ]
    },
    {
      id: "W_CORE_WEST",
      axis: "x",
      coord: -4.00,
      span: [-5.00, 5.00],
      thickness: 0.24,
      height: 3.10,
      westZone: "corridor_b2",
      eastZone: "cold_storage",
      openings: []
    },
    {
      id: "W_CORE_EAST",
      axis: "x",
      coord: 4.00,
      span: [-5.00, 5.00],
      thickness: 0.24,
      height: 3.10,
      westZone: "autopsy_wash",
      eastZone: "corridor_b2",
      openings: [
        { type: "door", id: "D_WASH_EAST", min: 2.20, max: 3.40, yMin: 0.0, yMax: 2.15 }
      ]
    },
    {
      id: "W_FAREWELL_EAST",
      axis: "x",
      coord: -6.80,
      span: [-4.50, 4.50],
      thickness: 0.24,
      height: 3.10,
      westZone: "farewell_hall",
      eastZone: "corridor_b2",
      openings: [
        { type: "door", id: "D_FAREWELL_SOUTH", min: 1.60, max: 3.20, yMin: 0.0, yMax: 2.30 },
        { type: "door", id: "D_FAREWELL_NORTH", min: -3.40, max: -2.20, yMin: 0.0, yMax: 2.15 }
      ]
    },
    {
      id: "W_FURNACE_SOUTH",
      axis: "z",
      coord: -7.80,
      span: [-6.80, 0.80],
      thickness: 0.24,
      height: 3.10,
      southZone: "corridor_b2",
      northZone: "furnace_room",
      openings: [
        { type: "door", id: "D_FURNACE_MAIN", min: -6.20, max: -4.20, yMin: 0.0, yMax: 2.35 }
      ]
    }
  ];

  var DOORWAYS = [
    {
      id: "D_BOOTH",
      name: "值班室防爆钢门",
      zones: ["guard_booth", "corridor_b2"],
      axis: "z",
      coord: 7.80,
      span: [-0.60, 0.60],
      width: 1.20,
      height: 2.15,
      type: "steel_maglock",
      initialLocked: false,
      hasPeepSlot: true,
      peepSlotY: 1.52,
      hasMagLock: true,
      ignoreColliderIds: ["col_booth_door_frame"],
      unlockDesc: "自带 18 秒限时电磁锁与窥视槽"
    },
    {
      id: "D_COLD_MAIN",
      name: "一号冷库双开保温门",
      zones: ["corridor_b2", "cold_storage"],
      axis: "z",
      coord: -5.00,
      span: [1.40, 3.20],
      width: 1.80,
      height: 2.25,
      type: "double_insulated",
      initialLocked: true,
      requiredItem: "item_cold_key",
      hasInsideBolt: true,
      ignoreColliderIds: ["col_cold_main_frame"],
      unlockDesc: "需使用值班室钥匙盒中的一号冷库铜钥解锁"
    },
    {
      id: "D_WASH_SOUTH",
      name: "解剖洗消间南门",
      zones: ["corridor_b2", "autopsy_wash"],
      axis: "z",
      coord: 5.00,
      span: [-2.80, -1.60],
      width: 1.20,
      height: 2.15,
      type: "single_glass_top",
      initialLocked: true,
      requiredItem: "item_wash_key",
      ignoreColliderIds: ["col_wash_south_frame"],
      unlockDesc: "需在冷库取得老周遗落的洗消间门禁钥"
    },
    {
      id: "D_COLD_WASH",
      name: "冷库—洗消间连通门",
      zones: ["cold_storage", "autopsy_wash"],
      axis: "z",
      coord: 0.50,
      span: [1.60, 2.80],
      width: 1.20,
      height: 2.15,
      type: "single_latch_south",
      initialLocked: true,
      unlatchFromZone: "autopsy_wash",
      ignoreColliderIds: ["col_cold_wash_frame"],
      unlockDesc: "由解剖洗消间南侧拨开不锈钢暗闩打通内环"
    },
    {
      id: "D_SHUTTER_SE",
      name: "东南防火防烟卷帘",
      zones: ["corridor_b2", "corridor_b2"],
      axis: "x",
      coord: 3.88,
      span: [5.00, 7.80],
      width: 2.60,
      height: 2.45,
      type: "fire_shutter",
      initialLocked: true,
      opensInAct: 2,
      ignoreColliderIds: ["col_shutter_se_frame"],
      unlockDesc: "01:00 台风污水触发分路跳闸后释放检修高度"
    },
    {
      id: "D_WASH_EAST",
      name: "洗消间东侧排污门",
      zones: ["autopsy_wash", "corridor_b2"],
      axis: "x",
      coord: 4.00,
      span: [2.20, 3.40],
      width: 1.20,
      height: 2.15,
      type: "single_latch_west",
      initialLocked: true,
      unlatchFromZone: "autopsy_wash",
      ignoreColliderIds: ["col_wash_east_frame"],
      unlockDesc: "清理地漏后于洗消间内侧拉起铁插销打通东返廊"
    },
    {
      id: "D_FAREWELL_SOUTH",
      name: "旧告别厅南正门",
      zones: ["corridor_b2", "farewell_hall"],
      axis: "x",
      coord: -6.80,
      span: [1.60, 3.20],
      width: 1.60,
      height: 2.30,
      type: "double_wood_padlock",
      initialLocked: true,
      requiredItem: "item_farewell_key",
      ignoreColliderIds: ["col_farewell_south_frame"],
      unlockDesc: "需完成东翼旧档与 B3 泵房调查，并完成至少 3 格尸检后以黄铜挂锁钥开启"
    },
    {
      id: "D_FAREWELL_NORTH",
      name: "旧告别厅北花圈暗门",
      zones: ["farewell_hall", "corridor_b2"],
      axis: "x",
      coord: -6.80,
      span: [-3.40, -2.20],
      width: 1.20,
      height: 2.15,
      type: "single_bolt_west",
      initialLocked: true,
      unlatchFromZone: "farewell_hall",
      ignoreColliderIds: ["col_farewell_north_frame"],
      unlockDesc: "接听灵堂内线电话后于灵堂北侧拔开木闩打通"
    },
    {
      id: "D_SHUTTER_NE",
      name: "东北防火防烟卷帘",
      zones: ["corridor_b2", "corridor_b2"],
      axis: "x",
      coord: 3.88,
      span: [-7.80, -5.00],
      width: 2.60,
      height: 2.45,
      type: "fire_shutter",
      initialLocked: true,
      opensInAct: 3,
      ignoreColliderIds: ["col_shutter_ne_frame"],
      unlockDesc: "完成东翼证物室追逐战（第三幕 01:45）后自动升起，彻底贯通 360° 环形冷廊"
    },
    {
      id: "D_FURNACE_MAIN",
      name: "丙号焚化炉防爆双开门",
      zones: ["corridor_b2", "furnace_room"],
      axis: "z",
      coord: -7.80,
      span: [-6.20, -4.20],
      width: 2.00,
      height: 2.35,
      type: "blast_double",
      initialLocked: true,
      requiredItem: "item_furnace_key",
      requiresFurnacePower: true,
      ignoreColliderIds: ["col_furnace_main_frame"],
      unlockDesc: "需探明 B3 第七格真相、完成火盆盖印、持司炉铁钥并切通值班室 BR-C 排风电源"
    },
    {
      id: "D_STAIR_HATCH",
      name: "B2 应急排烟逃生步梯门",
      zones: ["furnace_room", "surface_dawn"],
      axis: "z",
      coord: -13.40,
      span: [-0.80, 0.50],
      width: 1.30,
      height: 2.10,
      type: "escape_hatch",
      initialLocked: true,
      requiresCremation: true,
      ignoreColliderIds: ["col_stair_hatch_frame"],
      unlockDesc: "完成丙号炉稳压点火升温至 820°C 后负压泄栓自动弹开"
    },
    {
      id: "D_ARCHIVE_DOOR",
      name: "东翼旧档证物室铁门",
      zones: ["corridor_b2", "archive_room"],
      axis: "x",
      coord: 6.80,
      span: [0.60, 1.80],
      width: 1.20,
      height: 2.15,
      type: "single_steel",
      initialLocked: true,
      requiredItem: "item_archive_key",
      ignoreColliderIds: ["col_archive_door_frame"],
      unlockDesc: "解开洗消间四轮密码药柜后取得东翼证物室铁钥开启"
    },
    {
      id: "D_B2_STAIR",
      name: "B2—B3 检修步梯防火门",
      zones: ["corridor_b2", "b2_b3_stairwell"],
      axis: "x",
      coord: 6.80,
      span: [-7.50, -6.30],
      width: 1.20,
      height: 2.15,
      type: "single_steel",
      initialLocked: true,
      requiredItem: "item_b3_stair_key",
      ignoreColliderIds: ["col_b2_stair_frame"],
      unlockDesc: "完成东翼证物室跳闸夺档追逐战后解锁通往地下三层的混凝土步梯井"
    },
    {
      id: "D_B2_ELEVATOR",
      name: "B2 重型运尸货梯铁栅门",
      zones: ["corridor_b2", "b2_b3_elevator"],
      axis: "x",
      coord: 6.80,
      span: [5.60, 7.20],
      width: 1.60,
      height: 2.25,
      type: "elevator_gate",
      initialLocked: true,
      ignoreColliderIds: ["col_b2_elev_frame"],
      unlockDesc: "于 B3 泵房启动柴油机并合上货梯供电闸后自动解锁"
    },
    {
      id: "D_B3_ELEVATOR",
      name: "B3 重型运尸货梯铁栅门",
      zones: ["b3_corridor", "b2_b3_elevator"],
      axis: "x",
      coord: 6.80,
      span: [5.60, 7.20],
      width: 1.60,
      height: 2.25,
      type: "elevator_gate",
      initialLocked: true,
      ignoreColliderIds: ["col_b3_elev_frame"],
      unlockDesc: "B3 柴油机与货梯闸合闸后开启，入梯关闸可强行升回 B2 甩脱追兵"
    },
    {
      id: "D_B3_PUMP",
      name: "B3 排涝泵房水密钢门",
      zones: ["b3_corridor", "b3_pump_room"],
      axis: "z",
      coord: 5.00,
      span: [-0.65, 0.65],
      width: 1.30,
      height: 2.15,
      type: "single_steel",
      initialLocked: false,
      ignoreColliderIds: ["col_b3_pump_frame"],
      unlockDesc: "可随时摔门反锁拖延黑水司炉怨煞追击"
    },
    {
      id: "D_B3_OLD_MORGUE",
      name: "1996 封存旧冷库铁门",
      zones: ["b3_corridor", "b3_old_morgue"],
      axis: "z",
      coord: -5.00,
      span: [-0.70, 0.70],
      width: 1.40,
      height: 2.20,
      type: "double_insulated",
      initialLocked: true,
      requiredItem: "item_old_morgue_key",
      ignoreColliderIds: ["col_b3_oldmorgue_frame"],
      unlockDesc: "于旧告别厅点亮火盆融蜡取得旧冷库焊封铜钥后开启"
    },
    {
      id: "D_B3_ASH_VAULT",
      name: "B3 骨灰窖南入口铁门",
      zones: ["b3_corridor", "b3_ash_vault"],
      axis: "x",
      coord: -6.80,
      span: [1.00, 2.20],
      width: 1.20,
      height: 2.15,
      type: "single_steel",
      initialLocked: false,
      ignoreColliderIds: ["col_b3_ash_s_frame"],
      unlockDesc: "通往地下骨灰窖与 1996 源头怨匣的砖砌通道"
    },
    {
      id: "D_B3_TUNNEL_EXIT",
      name: "B3 骨灰窖北暗道逃生门",
      zones: ["b3_ash_vault", "b3_corridor"],
      axis: "x",
      coord: -6.80,
      span: [-4.00, -2.80],
      width: 1.20,
      height: 2.15,
      type: "single_steel",
      initialLocked: false,
      ignoreColliderIds: ["col_b3_ash_n_frame"],
      unlockDesc: "连接骨灰窖北端与 B3 西北廊的突围捷径"
    },
    {
      id: "D_B3_SHUTTER",
      name: "B3 西管廊应急防火卷帘",
      zones: ["b3_corridor", "b3_corridor"],
      axis: "z",
      coord: -1.00,
      span: [-6.70, -4.10],
      width: 2.50,
      height: 2.45,
      type: "fire_shutter",
      initialLocked: false,
      ignoreColliderIds: ["col_b3_shutter_frame"],
      unlockDesc: "追逐战中按 [E] 猛拉下落可阻隔黑水司炉怨煞 4 秒"
    }
  ];

  var CCTV_CAMERAS = [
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

  var HIDE_SPOTS = [
    { id: "HIDE_BOOTH_DESK", zoneId: "guard_booth", pos: [-2.1, 0.0, 8.7], label: "监控台钢板桌肚阴影" },
    { id: "HIDE_COLD_GURNEY", zoneId: "cold_storage", pos: [1.2, 0.0, -0.6], label: "器械折叠帘后死角" },
    { id: "HIDE_WASH_PARTITION", zoneId: "autopsy_wash", pos: [-3.4, 0.0, 1.1], label: "冲洗槽与药柜夹缝暗角" },
    { id: "HIDE_FAREWELL_WREATH", zoneId: "farewell_hall", pos: [-7.6, 0.0, -1.4], label: "白纸花圈挽联阴影槽" },
    { id: "HIDE_EAST_PIPES", zoneId: "corridor_b2", pos: [6.2, 0.0, -1.8], label: "铸铁排污立管凹龛" },
    { id: "HIDE_FURNACE_BOILER", zoneId: "furnace_room", pos: [-8.8, 0.0, -9.0], label: "余热锅炉侧后暗角" }
  ];

  var ACTS = [
    {
      act: 1,
      clock: "00:00",
      title: "子正封闸 · 冷库初检",
      gateFlag: "washDoorUnlocked",
      basePressureRate: 2.6,
      summary: "查台账巡监控取冷库铜钥，复位冷库氟利昂阀并初检异响冷柜，取洗消间钥匙。"
    },
    {
      act: 2,
      clock: "01:00",
      title: "丑初尸变 · 旧档惊变",
      gateFlag: "chase1Done",
      basePressureRate: 3.6,
      summary: "清地漏给紫外灯充电并开药柜取东翼铁钥，潜入旧档证物室揭开 1996 封井录音，在全馆跳闸追逐战中冲回值班室！"
    },
    {
      act: 3,
      clock: "01:45",
      title: "深井涉水 · 老周求救",
      gateFlag: "chase2Done",
      basePressureRate: 4.5,
      summary: "沿折返步梯下潜 B3 深井排涝泵房，面对被困暗门后的活老周作出抉择，启动柴油机唤醒黑水司炉并乘重型货梯突围！"
    },
    {
      act: 4,
      clock: "02:15",
      title: "封存旧库 · 七格真相",
      gateFlag: "chase3Done",
      basePressureRate: 5.4,
      summary: "核查三具冷柜进旧告别厅点盆取钥，下潜 B3 1996 封存旧冷库打开第七格禁区、抉择罪证去留，经骨灰窖暗道突围！"
    },
    {
      act: 5,
      clock: "03:00",
      title: "寅时封炉 · 破单决死",
      deadlineSec: 360,
      basePressureRate: 6.4,
      summary: "完成六格三联铁证终判并盖印绑签，将锁定主煞推入丙号炉稳压轰燃 820°C，抉择直奔出口或下 B3 销毁源头怨匣！"
    },
    {
      act: 6,
      clock: "03:40",
      title: "双层红警 · 亡命破晓",
      deadlineSec: 180,
      basePressureRate: 7.5,
      summary: "全馆红警封井倒计时！跨层拉卷帘、摔门与紫光爆闪甩脱双煞夹击，冲破东北防汛逃生梯迎接黎明！"
    }
  ];

  var BREAKER_BUDGET = {
    maxAmps: 32,
    totalDemandAmps: 44,
    branches: {
      booth_lock_cctv: {
        id: "booth_lock_cctv",
        code: "BR-A",
        name: "值班监控与电磁门锁",
        shortName: "监控 / 电磁锁",
        amps: 10,
        desc: "维持四路 CRT 显像管监视器及 18 秒限时防爆电磁门锁。"
      },
      cold_compressor: {
        id: "cold_compressor",
        code: "BR-B",
        name: "一号冷库氟利昂压缩机",
        shortName: "冷库制冷",
        amps: 14,
        desc: "维持 -4.0°C 冷库深冷；拉闸将致库温回升并加快尸气共振。"
      },
      aux_uv_furnace: {
        id: "aux_uv_furnace",
        code: "BR-C",
        name: "冷廊紫光快充 / 丙炉排风联锁",
        shortName: "紫光 / 炉排风",
        amps: 12,
        desc: "为解剖洗消间 365nm 快充座与丙号焚化炉高压排风联锁供电。"
      },
      corridor_lighting: {
        id: "corridor_lighting",
        code: "BR-D",
        name: "廊道主照明与血雾排烟",
        shortName: "廊道主照明",
        amps: 8,
        desc: "维持地下二层走廊与告别厅主照明；拉闸后全廊陷入深红应急微光并提升压迫感，可腾出母线负荷。"
      }
    }
  };

  var DRAWERS = [
    {
      id: "#01",
      meshId: "drawer_01",
      row: "upper",
      col: 0,
      pos: [-3.76, 1.32, -3.80],
      pullAxis: "+X",
      pullDistance: 1.38,
      name: "赵德海",
      sex: "男",
      age: 58,
      occupation: "纺织三厂退休司炉工",
      causeOfDeath: "急性心肌梗死",
      intakeTime: "21:10",
      intakePosture: "仰卧入库",
      canonicalSealed: true,
      intakeNote: "老周已完成防腐封口，压口棉妥善置位。",
      appearance: "体型敦实，左胸留有起搏器摘除缝合线，右侧门牙镶有一颗黄铜假牙。",
      redHerringTitle: "咬线露齿与叩指",
      redHerringDesc: "01:00 第二幕起下颌缝线崩断一根，嘴角歪斜露出反光铜牙；背身检视相邻冷柜时，右食指轻叩不锈钢托盘。",
      redHerringTrap: "左胸缝合处在 365nm 紫光下泛淡蓝医用消毒水荧光，极易误判为煞脉。",
      normalForensics: {
        livorLocation: "尸斑正常沉积于颈背与肩胛后侧（仰卧静态）",
        livorIsStanding: false,
        uvNote: "左胸缝线仅见淡蓝色消毒水残留，锁骨至下颌无皮下逆生黑脉。",
        uvHasBlackMeridians: false,
        mirrorNote: "唇缝闭合，口咽反光镜屏息 2.5s 后镜面清亮无黑霜。",
        mirrorHasBlackFrost: false,
        tempC: -3.9,
        auscultationType: "silent",
        auscultationNote: "胸腔听诊 13 秒全程死寂，仅有微弱钢板冷缩声。",
        inhaleOnly13s: false
      },
      hostForensics: {
        livorLocation: "颈背尸斑褪净，双足脚踝与十指末梢满布暗紫直立坠积尸斑！",
        livorIsStanding: true,
        uvNote: "365nm 紫光下，浓重蛛网状紫黑煞脉自锁骨逆向爬满下颌与耳后！",
        uvHasBlackMeridians: true,
        mirrorNote: "压口棉已被顶落托盘旁；屏息探入小圆镜，镜面骤结五指抓握状乌黑冰霜印！",
        mirrorHasBlackFrost: true,
        tempC: 10.6,
        auscultationType: "inhale_only_13s",
        auscultationNote: "第 13 秒胸腔发出风箱般绵长冰冷的单向深吸气——永远没有呼气！",
        inhaleOnly13s: true,
        hostExtraManifestation: "原本封死的压口棉从喉咙深处被硬生生顶出滚落在不锈钢托盘边沿。"
      }
    },
    {
      id: "#02",
      meshId: "drawer_02",
      row: "upper",
      col: 1,
      pos: [-3.76, 1.32, -2.50],
      pullAxis: "+X",
      pullDistance: 1.38,
      name: "许晓芸",
      sex: "女",
      age: 22,
      occupation: "市卫校夜班实习护生",
      causeOfDeath: "高坠颅底骨折",
      intakeTime: "22:05",
      intakePosture: "仰卧入库",
      canonicalSealed: true,
      intakeNote: "右太阳穴已做尸蜡修补，脚踝系白护士袜与牛皮纸脚牌。",
      appearance: "身形瘦削，乌黑麻花辫垂落右肩，右太阳穴有肤色入殓尸蜡。",
      redHerringTitle: "隔单偏头与微颤追光",
      redHerringDesc: "每当你低头查阅夹板再抬眼，湿白尸单下的头颅轮廓便向你偏转 15°；近检左眼皮微颤露出一线眼白追随手电光斑。",
      redHerringTrap: "尸蜡受潮引起表层微温 +0.4°C，且偏头视觉污染极强，专门诱骗惊慌玩家误烧。",
      normalForensics: {
        livorLocation: "尸斑正常沉积于腰背与后脑枕部（仰卧未动）",
        livorIsStanding: false,
        uvNote: "右太阳穴尸蜡在紫光下呈乳白色反光，颈部无蛛网黑煞脉。",
        uvHasBlackMeridians: false,
        mirrorNote: "口咽压口棉完好，屏息探镜未见黑霜指纹。",
        mirrorHasBlackFrost: false,
        tempC: 0.4,
        auscultationType: "silent",
        auscultationNote: "胸腔听诊 13 秒无任何呼吸气流，仅偶闻微弱冰碴脆响。",
        inhaleOnly13s: false
      },
      hostForensics: {
        livorLocation: "白护士袜上方双踝浮现清晰直立坠积暗紫尸斑，颈背苍白无斑！",
        livorIsStanding: true,
        uvNote: "麻花辫渗出河泥腥黑水，紫光下锁骨至耳后密布逆生紫黑蛛网煞脉！",
        uvHasBlackMeridians: true,
        mirrorNote: "屏息探入小圆镜 2.5s 后，镜面瞬间结出狰狞五指乌黑冰霜印！",
        mirrorHasBlackFrost: true,
        tempC: 11.2,
        auscultationType: "inhale_only_13s",
        auscultationNote: "第 13 秒胸腔深处响起令人毛骨悚然的单向冰冷倒吸气，绝无呼出！",
        inhaleOnly13s: true,
        hostExtraManifestation: "麻花辫末梢持续滴落带腥臭河泥的黑水，将不锈钢托盘染出湿暗拖痕。"
      }
    },
    {
      id: "#03",
      meshId: "drawer_03",
      row: "upper",
      col: 2,
      pos: [-3.76, 1.32, -1.20],
      pullAxis: "+X",
      pullDistance: 1.38,
      name: "周庆国",
      sex: "男",
      age: 64,
      occupation: "运河清淤驳船老船工",
      causeOfDeath: "溺水肺水肿",
      intakeTime: "22:40",
      intakePosture: "仰卧入库",
      canonicalSealed: true,
      intakeNote: "法医解剖后已粗黑棉线缝合 Y 字切口，喉头已塞压口棉。",
      appearance: "皮肤呈典型溺亡青紫浮肿，十指指甲缝嵌满运河黑泥，胸前有 Y 字缝合口。",
      redHerringTitle: "尸单洇手印与支气管返泡",
      redHerringDesc: "暗褐渠水顺领口洇透白棉单晕出五指湿黑手印；听诊时肺叶死水发出咕噜咕噜的被动气泡声。",
      redHerringTrap: "最强法医混淆项——同样死于溺水且听诊有水声！但三项铁证全为阴性。",
      normalForensics: {
        livorLocation: "尸斑正常沉积于背部与臀后侧（仰卧未移动）",
        livorIsStanding: false,
        uvNote: "Y 字缝合线渗出暗褐渠水，紫光下无皮下逆生紫黑煞脉。",
        uvHasBlackMeridians: false,
        mirrorNote: "屏息探入小圆镜仅见极少水汽，绝无五指乌黑冰霜印。",
        mirrorHasBlackFrost: false,
        tempC: -3.8,
        auscultationType: "water_bubbles",
        auscultationNote: "肺叶死水发出无规律的被动气泡咕噜声（非 13 秒单向倒吸气）。",
        inhaleOnly13s: false
      },
      hostForensics: {
        livorLocation: "仰卧入库却满布双足脚踝直立暗紫坠积尸斑，背部尸斑完全褪去！",
        livorIsStanding: true,
        uvNote: "Y 字缝合线逆向撑开却不流血，365nm 紫光显影紫黑逆脉直通耳后！",
        uvHasBlackMeridians: true,
        mirrorNote: "屏息 2.5s 散雾瞬间，小圆镜凝结乌黑五指抓握冰霜印！",
        mirrorHasBlackFrost: true,
        tempC: 12.1,
        auscultationType: "inhale_only_13s",
        auscultationNote: "水泡音戛然而止，第 13 秒转为绵长冰冷的单向倒吸气，只吸不呼！",
        inhaleOnly13s: true,
        hostExtraManifestation: "胸口 Y 字粗黑棉线仿佛被体腔阴气逆向撑裂，却没有流出一滴血液。"
      }
    },
    {
      id: "#04",
      meshId: "drawer_04",
      row: "lower",
      col: 0,
      pos: [-3.76, 0.58, -3.80],
      pullAxis: "+X",
      pullDistance: 1.38,
      name: "林素梅",
      sex: "女",
      age: 29,
      occupation: "红星影剧院检票员",
      causeOfDeath: "台风夜涵洞积水溺亡",
      intakeTime: "23:35",
      intakePosture: "仰卧入库",
      canonicalSealed: false,
      intakeNote: "23:35 警方暴雨急送，老周刚登记脚牌便被急召上楼，未及塞压口棉封七窍！",
      appearance: "湿透的暗红旗袍领角露出白单边缘，长发如水草贴满苍白面颊，双唇微启。",
      redHerringTitle: "四号柜内侧抓门惨剧",
      redHerringDesc: "冷柜紧闭时内部骤然爆出三记重锤砸门与十指刮钢板声；拉开后遗体静躺不动，指尖却满是崭新卷刃钢屑与翻裂指甲。",
      redHerringTrap: "标准叙事局默认真凶；随机排班局中她同样会触发四号柜抓门异响，切勿仅凭此剧目盲猜！",
      normalForensics: {
        livorLocation: "尸斑正常沉积于颈肩背侧（仰卧未直立）",
        livorIsStanding: false,
        uvNote: "暗红旗袍染料在紫光下微泛暗褐，颈锁骨皮下无逆生紫黑煞脉。",
        uvHasBlackMeridians: false,
        mirrorNote: "口咽虽潮湿微启，屏息探镜 2.5s 后镜面并无五指黑霜印。",
        mirrorHasBlackFrost: false,
        tempC: -3.6,
        auscultationType: "silent",
        auscultationNote: "胸腔听诊 13 秒无单向抽气声，仅闻微弱导轨冷气回响。",
        inhaleOnly13s: false
      },
      hostForensics: {
        livorLocation: "脚牌记仰卧入库，实测颈背尸斑褪尽、双足脚踝爬满直立暗紫坠积尸斑！",
        livorIsStanding: true,
        uvNote: "365nm 紫光直照锁骨至下颌，狰狞紫黑蛛网逆生煞脉正向上蔓延！",
        uvHasBlackMeridians: true,
        mirrorNote: "咽喉未塞压口棉；屏息 2.5s 后小圆镜骤然凝出五指抓握状乌黑冰霜印！",
        mirrorHasBlackFrost: true,
        tempC: 12.4,
        auscultationType: "inhale_only_13s",
        auscultationNote: "柜温反常回煞至 +12.4°C，第 13 秒胸腔响起冰冷绵长的单向深吸气——绝无呼气！",
        inhaleOnly13s: true,
        hostExtraManifestation: "十根青紫指尖嵌着刚从冷柜门板内侧抓刮下来的崭新不锈钢卷屑。"
      }
    },
    {
      id: "#05",
      meshId: "drawer_05",
      row: "lower",
      col: 1,
      pos: [-3.76, 0.58, -2.50],
      pullAxis: "+X",
      pullDistance: 1.38,
      name: "郑浩然",
      sex: "男",
      age: 34,
      occupation: "省际长途货运司机",
      causeOfDeath: "雨夜追尾胸廓挤压伤",
      intakeTime: "19:50",
      intakePosture: "仰卧入库",
      canonicalSealed: true,
      intakeNote: "胸廓缠固定白绷带，脚牌麻绳拴着一块停在 19:14 的碎面上海牌机械表。",
      appearance: "肩宽体阔，胸腹缠绕厚实白绷带，脚腕麻绳悬着碎玻璃老式机械表。",
      redHerringTitle: "假坐起剪影与倒走怀表",
      redHerringDesc: "远望半拉出的推床时，白尸单会支起成 90° 端坐剪影，手电扫过骤然塌陷；近检时碎裂上海表突然咔哒倒走四秒。",
      redHerringTrap: "纯光影与声学心理恐吓，三项法医检测均为阴性。",
      normalForensics: {
        livorLocation: "尸斑正常分布于背部挤压创口周围（仰卧静态）",
        livorIsStanding: false,
        uvNote: "白绷带在紫光下微泛增白剂冷白光，皮肤无任何紫黑逆生脉络。",
        uvHasBlackMeridians: false,
        mirrorNote: "口唇闭合封口完好，屏息探镜洁净无霜印。",
        mirrorHasBlackFrost: false,
        tempC: -4.0,
        auscultationType: "tick_reverse",
        auscultationNote: "听诊偶闻脚牌机械表停顿倒走声，胸腔无呼吸借气。",
        inhaleOnly13s: false
      },
      hostForensics: {
        livorLocation: "碎表麻绳上方双踝密布直立坠积暗紫尸斑，与仰卧入库档案完全矛盾！",
        livorIsStanding: true,
        uvNote: "绷带缝隙下浮现清晰紫黑逆生蛛网煞脉，一路攀上颈侧！",
        uvHasBlackMeridians: true,
        mirrorNote: "屏息 2.5s 后口咽反光镜骤凝五指抓握状乌黑冰霜印！",
        mirrorHasBlackFrost: true,
        tempC: 10.9,
        auscultationType: "inhale_only_13s",
        auscultationNote: "碎表玻璃内凝满黑血雾，第 13 秒胸廓深处传来沉重单向深吸气！",
        inhaleOnly13s: true,
        hostExtraManifestation: "卡死在 19:14 的碎裂机械表蒙内侧渗满粘稠暗黑水雾。"
      }
    },
    {
      id: "#06",
      meshId: "drawer_06",
      row: "lower",
      col: 2,
      pos: [-3.76, 0.58, -1.20],
      pullAxis: "+X",
      pullDistance: 1.38,
      name: "无名氏·99-0819",
      sex: "男",
      age: 42,
      occupation: "旧仓库火场待认领遗体",
      causeOfDeath: "吸入性窒息伴重度灼伤",
      intakeTime: "前日暂存",
      intakePosture: "仰卧入库",
      canonicalSealed: true,
      intakeNote: "全身浸碘伏与樟脑生石灰敷料纱布厚裹，暂存待刑侦核验。",
      appearance: "厚重碘伏药粉医用纱布缠满头颈与四肢，外覆湿冷白棉单，弥漫焦木药味。",
      redHerringTitle: "负压拽轨与纱布耳语",
      redHerringDesc: "拉开把手时冷柜深处仿佛有只手往里回拽；掀单近检时口鼻焦黑纱布随负压微陷，白噪音边缘掠过干涩气音。",
      redHerringTrap: "生石灰/防腐敷料放热造成 +1.8°C 化学余温，远低于 +9.5°C 逆温回煞阈值！",
      normalForensics: {
        livorLocation: "足踝纱布缝隙可见皮肤焦褐干缩，无直立坠积暗紫尸斑",
        livorIsStanding: false,
        uvNote: "碘伏与樟脑药粉泛暗橙黄杂斑，无紫黑蛛网逆生煞脉。",
        uvHasBlackMeridians: false,
        mirrorNote: "屏息探镜 2.5s 仅沾微末药粉，无五指乌黑冰霜印。",
        mirrorHasBlackFrost: false,
        tempC: 1.8,
        auscultationType: "cloth_whisper",
        auscultationNote: "纱布空隙有干涩负压摩擦声，绝无 13 秒周期单向倒吸气。",
        inhaleOnly13s: false
      },
      hostForensics: {
        livorLocation: "足踝焦纱布下透出浓重直立坠积暗紫尸斑，确曾下床赤足直立！",
        livorIsStanding: true,
        uvNote: "焦黑纱布纤维下透出刺目紫黑逆生煞脉，直贯喉结与耳根！",
        uvHasBlackMeridians: true,
        mirrorNote: "屏息探入小圆镜 2.5s，口鼻焦纱布瞬间映出五指乌黑冰霜印！",
        mirrorHasBlackFrost: true,
        tempC: 13.6,
        auscultationType: "inhale_only_13s",
        auscultationNote: "异常高温飙至 +13.6°C，第 13 秒焦纱布深深向内塌陷发出一声漫长单向倒吸气！",
        inhaleOnly13s: true,
        hostExtraManifestation: "口鼻处焦黑厚纱布每隔十三秒向内深深塌陷一次，仿佛正疯狂吞吸冷库空气。"
      }
    }
  ];

  var ITEMS = {
    item_flashlight: {
      id: "item_flashlight",
      name: "老式防潮卤素手电",
      shortName: "卤素手电",
      room: "guard_booth",
      pos: [0, 0, 0],
      icon: "🔦",
      consumable: false,
      desc: "[F] 开关 16.5m 暖白卤素光束；Stage 2 迫近时直照实体超过 1.8s 会瞬间激怒破防。"
    },
    item_clipboard: {
      id: "item_clipboard",
      name: "《B2 夜班法医勘验夹板》",
      shortName: "勘验夹板",
      room: "guard_booth",
      pos: [-1.35, 0.82, 8.55],
      icon: "📋",
      consumable: false,
      desc: "[Tab / J] 随时叠开查阅 #01—#06 档案、核对三联法医铁证并标记排除从尸。"
    },
    item_cold_key: {
      id: "item_cold_key",
      name: "一号冷藏库值班铜钥",
      shortName: "冷库铜钥",
      room: "guard_booth",
      pos: [-2.85, 1.48, 8.05],
      icon: "🗝",
      consumable: false,
      desc: "解锁北廊 D_COLD_MAIN 双开保温门进入一号冷藏停尸库。"
    },
    item_thermometer_stetho: {
      id: "item_thermometer_stetho",
      name: "刺入式测温探针与听诊器",
      shortName: "探针/听诊器",
      room: "cold_storage",
      pos: [0.35, 0.88, -2.20],
      icon: "🩺",
      consumable: false,
      desc: "执行铁证三：测定冷柜核心逆温（+9.5°C+）并监听 13 秒周期单向倒吸气。"
    },
    item_wash_key: {
      id: "item_wash_key",
      name: "解剖洗消间门禁钥匙",
      shortName: "洗消间钥",
      room: "cold_storage",
      pos: [-1.95, 0.42, -3.80],
      icon: "🔑",
      consumable: false,
      desc: "老周遗落在 #04 滑轨检视架旁的铜钥匙，可解锁南廊 D_WASH_SOUTH。"
    },
    item_farewell_key: {
      id: "item_farewell_key",
      name: "旧告别厅黄铜挂锁钥",
      shortName: "告别厅钥",
      room: "autopsy_wash",
      pos: [1.80, 0.02, 3.60],
      icon: "🗝",
      consumable: false,
      desc: "从堵塞的排污地漏黑发团下摸出的沉重铜钥，可打开西廊旧告别厅双门。"
    },
    item_uv_lamp: {
      id: "item_uv_lamp",
      name: "365nm 法医紫外勘验灯",
      shortName: "365nm 紫光灯",
      room: "autopsy_wash",
      pos: [-0.65, 0.96, 0.78],
      icon: "🟣",
      consumable: false,
      desc: "尸检时按 [U] 切换紫光常亮，显影皮下黑脉。探索时按 [U] 或右键释放一次爆闪，耗电 50%，可照出暗码或击退主煞。"
    },
    item_laryngeal_mirror: {
      id: "item_laryngeal_mirror",
      name: "不锈钢口咽反光小圆镜",
      shortName: "口咽反光镜",
      room: "autopsy_wash",
      pos: [-1.45, 0.92, 0.78],
      icon: "🪞",
      consumable: false,
      desc: "验尸时按住 [Space] 屏息 2.5s 散去镜雾，查验咽喉五指乌黑冰霜印。"
    },
    item_blank_seal: {
      id: "item_blank_seal",
      name: "空白朱砂镇煞封炉符",
      shortName: "空白封炉符",
      room: "autopsy_wash",
      pos: [-3.75, 1.42, 3.20],
      icon: "📜",
      consumable: true,
      desc: "尚未烙印冷柜编号的黄麻朱砂镇煞符，需至旧告别厅黄铜火盆前蘸香灰盖印。"
    },
    item_matches: {
      id: "item_matches",
      name: "防潮红头火柴盒",
      shortName: "防潮火柴",
      room: "autopsy_wash",
      pos: [-3.75, 1.12, 3.20],
      icon: "🔥",
      consumable: false,
      desc: "可点燃旧告别厅黄铜镇魂火盆，压制尸气共振并融化盆底封蜡。"
    },
    item_brass_stamp: {
      id: "item_brass_stamp",
      name: "丙炉司炉镇煞铜印",
      shortName: "镇煞铜印",
      room: "farewell_hall",
      pos: [-10.10, 0.55, 0.00],
      icon: "印",
      consumable: false,
      desc: "取自白布灵台底盘暗屉的沉重篆刻铜印，用于在空白封炉符上绑定主煞柜号。"
    },
    item_bound_seal: {
      id: "item_bound_seal",
      name: "已开印镇煞封炉符",
      shortName: "已开印封符",
      room: "farewell_hall",
      pos: [-8.80, 0.78, 0.00],
      icon: "🧧",
      consumable: true,
      desc: "蘸镇魂香灰朱砂盖印完毕的镇煞符，第五幕（03:00）装车贴附于选定遗体额头方可启动丙号炉。"
    },
    item_furnace_key: {
      id: "item_furnace_key",
      name: "丙号焚化炉室重型机械钥",
      shortName: "丙号炉铁钥",
      room: "farewell_hall",
      pos: [-8.80, 0.45, 0.00],
      icon: "⚙",
      consumable: false,
      desc: "火盆融蜡后取出的重型铁钥，配合值班室丙炉排风联锁电源打开防爆双开门。"
    },
    item_archive_key: {
      id: "item_archive_key",
      name: "东翼旧档证物室铁钥",
      shortName: "证物室铁钥",
      room: "autopsy_wash",
      pos: [-3.75, 1.32, 3.20],
      icon: "🗝",
      consumable: false,
      desc: "随空白封炉符一起锁在洗消间密码药柜内的旧档证物室铜铁钥匙。"
    },
    item_1996_dossier: {
      id: "item_1996_dossier",
      name: "《1996 封井替命原始血卷》",
      shortName: "1996 血卷",
      room: "archive_room",
      pos: [10.60, 1.05, 1.40],
      icon: "📁",
      consumable: false,
      desc: "用麻绳捆扎、浸满暗红污渍的 1996 年地下三层封井事故原始勘验与替命隐瞒记录。"
    },
    item_b3_stair_key: {
      id: "item_b3_stair_key",
      name: "B3 检修步梯防火门钥",
      shortName: "B3 步梯钥",
      room: "archive_room",
      pos: [9.80, 0.96, 3.20],
      icon: "🔑",
      consumable: false,
      desc: "可打开东北冷廊通往 B3 深井排涝泵房混凝土折返步梯的重型防潮铁钥。"
    },
    item_old_morgue_key: {
      id: "item_old_morgue_key",
      name: "1996 旧冷库焊封铜钥",
      shortName: "旧冷库铜钥",
      room: "farewell_hall",
      pos: [-8.80, 0.48, 0.00],
      icon: "🗝",
      consumable: false,
      desc: "与丙号炉铁钥一同封蜡在火盆底部的老式沉铜钥匙，可解锁 B3 1996 封存旧冷库。"
    },
    item_purge_ember: {
      id: "item_purge_ember",
      name: "丙炉阳火镇源铜印",
      shortName: "阳火镇源印",
      room: "furnace_room",
      pos: [-2.85, 1.25, -10.90],
      icon: "🔥",
      consumable: false,
      desc: "蘸取 820°C 丙号炉初燃阳火余烬的司炉镇煞铜印，专用于 B3 骨灰窖彻底销毁 1996 源头怨匣。"
    }
  };

  var NOTES = {
    note_handover: {
      id: "note_handover",
      title: "老周夜班交接字条（1999.08.22 23:42）",
      stamp: "市属第四殡仪馆 · 急件留执",
      body: [
        "小陈：暴雨暗渠倒灌，局里催我上去签防汛责任状，刚走两步液压闸怕是要落锁。",
        "23:35 警方暴雨急送进库一具溺亡急件，我刚登记完脚牌就被喊走，还没来得及塞压口棉、封七窍！",
        "记住咱们行里的老规矩：中元前两夜阴水封井，一口殃气不散便成【子时借窍主煞】，还会沿不锈钢导轨向其余五具遗体散播【尸气共振】——别的冷柜哪怕闹动静、偏头、渗黑水，全是受染假象！",
        "丙号焚化炉稳压罐余气今晚只够高温焚烧一次。没核清【三联法医铁证】之前，绝不准被假象吓得乱烧替身！先看四路 CRT，冷库温控好像报警了，铜钥匙就在北墙钥匙盒里。"
      ]
    },
    note_forensic_protocol: {
      id: "note_forensic_protocol",
      title: "B2 子夜尸检《三联法医铁证》辨煞规程",
      stamp: "法医科内部密执 · 严防误焚",
      body: [
        "【铁证一 · 脚踝直立尸斑】：全部遗体均登记仰卧入库。唯独借窍主煞在无人看管时赤足下床直立行走，导致颈背尸斑褪去、双足脚踝浮现暗紫直立坠积尸斑。",
        "【铁证二 · 365nm 紫光黑脉与口咽黑霜】：关掉卤素强光 [F]，开 [U] 紫外灯扫查锁骨至下颌，主煞必现蛛网状向上蔓延的紫黑逆生煞脉（区别于蓝色消毒水、尸蜡或碘伏荧光）；且按住 [Space] 屏息 2.5 秒探入口咽反光镜时，镜面骤结五指抓握状乌黑冰霜印。",
        "【铁证三 · 阴火逆温与 13 秒单向借气】：主煞冷柜呈诡异回煞高温（+9.5°C 至 +13.8°C，远高于普通受染或敷料余温 +1.8°C），且胸腔听诊每隔 13 秒发出一声绵长冰冷的深吸气——永远没有呼气！"
      ]
    },
    note_cabinet_clue: {
      id: "note_cabinet_clue",
      title: "药柜四轮机械锁便签（老周笔迹）",
      stamp: "解剖洗消间 · 防腐药柜",
      body: [
        "空白朱砂镇煞封炉符、防潮火柴和紫外备用聚能电容都锁在西墙四轮密码药柜里。",
        "密码规则没改：以今晚急送入库日期四位数字（0822），加上不锈钢冲洗槽上方瓷砖上用荧光防伪笔写的四位耗材修正值。",
        "普通白光看不见那行荧光字——充好 365nm 紫外灯后关掉手电 [F]，按 [U] 照水池正上方墙面就能看清。"
      ]
    },
    note_intercom_call: {
      id: "note_intercom_call",
      title: "02:15 磁石内线通话记录（失真磁带）",
      stamp: "B1—B2 内部专线 · 强干扰",
      body: [
        "【老周（断续电流声）】：小陈！听得见吗？！外面水位还没退，四点钟排涝泵才能拉闸！丙号炉稳压罐压力我刚看表，余气只够烧一具……",
        "【老周】：灵台底盘暗屉里藏着【司炉镇煞铜印】，火盆底座封蜡里冻着【丙号炉重型铁钥】！用防潮火柴点亮火盆，把查准的主煞柜号盖在空白封炉符上……千万别信……",
        "【滋啦——声道畸变】：听筒里突然回放出十秒前你自己急促压抑的喘息声；紧接着一个灌满黑水的沙哑女声贴着听筒与右后方白挽联同时响起：『……你在听谁说话……我就站在帘子后头呀……』"
      ]
    },
    note_portrait_verse: {
      id: "note_portrait_verse",
      title: "旧告别厅黑纱遗像背面炭笔口诀",
      stamp: "丙号司炉班遗训",
      body: [
        "『阴水封地井，一煞带五惊；偏头叩盘非真凶，逆斑黑脉寒霜凭。』",
        "『香灰朱砂定铁号，推车过廊切莫明；西开燃阀东泄压，零点四五绿灯停。』",
        "『若遇炉口破单起，紫光一闪压回床；百斤铁门砸落闩，八百度火见天光。』"
      ]
    },
    note_1996_dossier: {
      id: "note_1996_dossier",
      title: "《1996.08.14 地下三层封井事故密档》（残卷）",
      stamp: "市属第四殡仪馆 · 永久封存",
      body: [
        "1996 年中元夜暴雨倒灌地下三层，值班老司炉工赵铁柱下井抢修排污泵时被困旧冷库第七格通道。为防 B2/B1 供电全毁，馆方连夜指令老周与值班班长强行焊死 B3 第七格与排污暗阀，对外伪报为『退休失联』。",
        "事后第七格铁板内侧连续三夜传出铁链刮门声，直至司炉班请人以朱砂黄符与铁链封死一尊黑釉镇源骨灰匣埋入 B3 骨灰窖，异响才暂时平息。",
        "页尾老周颤抖手写批注：『每逢台风阴水倒灌，B3 那口怨井就会往 B2 泛黑水，借刚入库未封口的尸身还魂……今晚我根本没上楼签字，我必须下去亲手把闸死死顶住！』"
      ]
    },
    note_side_corpse06: {
      id: "note_side_corpse06",
      title: "证物袋 #99-0819 附笺（无名氏与 1996 关联）",
      stamp: "东翼旧档证物室 · 刑侦暂存",
      body: [
        "从 B2 六号冷柜无名氏焦黑衣袋中取出的半枚黄铜工作牌，残存编号『司炉-96-07』——他竟是当年逃出火场的 B3 维修学徒，临终前执意赶回第四殡仪馆翻查旧案卷宗。"
      ]
    },
    note_b3_drawer07: {
      id: "note_b3_drawer07",
      title: "B3 第七格内壁刻痕拓片",
      stamp: "1996 封存旧冷库 · 禁区 #07",
      body: [
        "撬开焊死的第七格冷柜，里面空无一具遗体，唯独顶部不锈钢板布满带煤灰与黑血的指甲刻字：『老周，你在外面听见我敲门了吗？今年水又漫上来了，我要上去换一件干衣服。』",
        "抽屉深处压着一张泛黄照片：1996 年的年轻老周正勾着老司炉工赵铁柱的肩膀站在丙号炉前微笑，背面写着『源头未断，年年借窍』。"
      ]
    }
  };

  var TAPES = {
    tape_1996_well: {
      id: "tape_1996_well",
      title: "磁带 #01 · 1996.08.14 B3 封井录音",
      room: "archive_room",
      lines: [
        "【磁带嘶嘶转动】……周国强！外头门怎么锁死了？！水已经淹到胸口了！",
        "【铁链猛砸钢门声】……老周你说话啊！馆长让你封闸是不是？！别焊死七号门！",
        "【老周崩溃哭腔】……柱子哥对不住！全楼高压电就在隔壁，开闸全馆都要炸！我求你别怨我……",
        "【电流尖啸截断】……滋啦——（录音末尾突然插进今晚的实时杂音：『小陈！我困在 B3 泵房水密门后面！千万别拉错闸——』）"
      ]
    },
    tape_zhou_confession: {
      id: "tape_zhou_confession",
      title: "磁带 #02 · 老周留给陈默的忏悔带",
      room: "b3_old_morgue",
      lines: [
        "【磁带沙哑独白】小陈，如果你听到这盘带子，说明你已经下到 1996 旧冷库了。",
        "当年我没敢开闸救柱子哥，三年来我每天守夜都听见 B3 传出铁链拖地声。今晚暴雨压井，我骗你说去签防汛状，其实是想一个人下来把源头骨灰匣毁掉……",
        "别学我当懦夫。若你手头还攥着 1996 原始血卷，烧掉它能保我名声、压低怨气；留着它、拿丙号炉阳火再下 B3 骨灰窖毁掉怨匣，才能彻底断了这栋楼的借窍死循环！"
      ]
    }
  };

  var CHOICES = {
    CHOICE_PUMP_ZHOU: {
      id: "CHOICE_PUMP_ZHOU",
      act: 3,
      kicker: "命运抉择 I · B3 深井排涝泵房",
      title: "黑水漫门：保 B2 满电，还是救活老周？",
      image: ASSETS.choice01PumpZhou,
      body: "水密隔栅后，浑身湿透的老周正死死拍打铁栏呼救，刺骨黑水已漫过他胸口；右侧配电主阀电火花四溅——蓄水池容量只够执行一种泄压路径：抽干主配电井可立刻让 B2 照明与货梯恢复满压，但隔栅后的老周将在十秒内彻底没顶；反拉防汛泄压阀能冲开暗门救出活老周，却会导致 B2 电压骤降、全馆陷入低压暗红应急光！",
      options: [
        {
          id: "drain_power",
          label: "优先抽干配电井 · 保 B2 全馆稳定供电",
          tag: "冷酷求生路线",
          tone: "clinical",
          consequence: "B2 照明与运尸货梯满压稳定、探索视野更安全；但老周被黑水吞没失联，终局无人无线电协助。"
        },
        {
          id: "save_zhou",
          label: "反拉泄压阀 · 拼死救出暗门后的活老周",
          tag: "救人义举路线",
          tone: "crimson",
          consequence: "老周脱险撤入安全暗格，后续通过无线电实时报点怨煞动向并在终局远程为你开闸；但 B2 陷入红光低压。"
        }
      ]
    },
    CHOICE_1996_EVIDENCE: {
      id: "CHOICE_1996_EVIDENCE",
      act: 4,
      kicker: "命运抉择 II · 1996 封井旧案真伪",
      title: "血卷与火盆：焚毁旧罪，还是带出真相？",
      image: ASSETS.choice02Dossier,
      body: "你刚刚在 B3 第七格亲眼见到了老司炉工赵铁柱刻在钢顶上的血字，手里攥着沉甸甸的《1996 封井替命原始血卷》。若将它丢入火盆烧成灰烬，可以替老周与馆方彻底掩盖这桩惨案，并借阳火暂时安抚两具怨煞的狂躁；若执意贴身封存带出地表公之于众，双煞的追猎将骤然升级，但你也将握住彻底终结轮回的最后拼图。",
      options: [
        {
          id: "burn_dossier",
          label: "投入火盆烧毁血卷 · 换取怨气缓和",
          tag: "掩埋真相路线",
          tone: "clinical",
          consequence: "后续追逐战追兵移动稍缓、压迫微降；但 1996 惨案永无天日，无法达成『彻底断根』真结局。"
        },
        {
          id: "keep_dossier",
          label: "贴身封存原始血卷 · 誓把真相带出地下",
          tag: "揭秘破晓路线",
          tone: "crimson",
          consequence: "两具怨煞进入震怒追猎状态；保留全部原始血证，解锁终局下 B3 骨灰窖斩断源头的最高真结局资格！"
        }
      ]
    },
    CHOICE_FINAL_PURGE: {
      id: "CHOICE_FINAL_PURGE",
      act: 5,
      kicker: "命运抉择 III · 03:40 终局决断",
      title: "丙炉已燃：立刻逃出生天，还是再下 B3 斩尽怨源？",
      image: ASSETS.choice03OriginUrn,
      body: "丙号焚化炉已爆燃 820°C 烈焰，东北应急逃生步梯门绿灯亮起，你随时可以奔向黎明活下来——但脚下楼板突然传来整栋建筑的沉闷共振，B3 骨灰窖深处的『1996 源头怨匣』正在黑水中剧烈颤动。若此刻离开，明年暴雨借窍还会重演；若攥紧蘸满丙炉阳火的镇煞铜印再杀回 B3 骨灰窖彻底销毁源头，你必须在全馆红警倒计时中从双煞夹击里杀出一条血路！",
      options: [
        {
          id: "escape_now",
          label: "直接冲向 B2 东北逃生步梯 · 保命迎接破晓",
          tag: "直奔撤离路线",
          tone: "clinical",
          consequence: "直接开启第 6 幕 B2 最终冲刺逃生，达成《封炉破晓 · 独活余生》结局。"
        },
        {
          id: "purge_b3_urn",
          label: "携阳火铜印再下 B3 骨灰窖 · 彻底销毁源头怨匣",
          tag: "终极断根路线",
          tone: "crimson",
          consequence: "顶着红警倒计时下 B3 砸碎镇压源头怨匣，触发最惨烈的双层双煞终极追逐，达成最高评价真结局！"
        }
      ]
    }
  };

  var CHASES = {
    CHASE_1_ARCHIVE: {
      id: "CHASE_1_ARCHIVE",
      act: 2,
      entity: "host",
      floor: 0,
      title: "【追逐战 I】全馆跳闸 · 夺档回防值班室",
      subtitle: "全馆跳闸漆黑！主煞已堵在东廊外——狂奔按 [E] 摔门拖延，冲回【值班监控室】拍下电磁锁！",
      safeZoneId: "guard_booth",
      safeInteractId: "booth_mag_lock",
      pursuerSpeed: 2.72,
      durationLimitSec: 65,
      spawnPos: { x: 5.4, y: 0, z: -2.2 }
    },
    CHASE_2_PUMP_LIFT: {
      id: "CHASE_2_PUMP_LIFT",
      act: 3,
      entity: "stoker",
      floor: 1,
      title: "【追逐战 II】黑水司炉苏醒 · 乘重型货梯逃回 B2",
      subtitle: "柴油机轰鸣唤醒了 1996 黑水司炉怨煞！拉起货梯供电闸，冲进东南【重型运尸货梯】关栅升回 B2！",
      safeZoneId: "b2_b3_elevator",
      safeInteractId: "elevator_controls",
      pursuerSpeed: 2.78,
      durationLimitSec: 75,
      spawnPos: { x: -5.4, y: -4.2, z: 3.5 }
    },
    CHASE_3_OLD_MORGUE: {
      id: "CHASE_3_OLD_MORGUE",
      act: 4,
      entity: "stoker",
      floor: 1,
      title: "【追逐战 III】七格封门 · 骨灰窖暗道突围上 B2",
      subtitle: "旧冷库外铁链拖响逼近！经西廊进【骨灰窖通风暗道】拉落卷帘拖延，冲上东北混凝土步梯逃回 B2！",
      safeZoneId: "corridor_b2",
      safeInteractId: "D_B2_STAIR",
      pursuerSpeed: 2.88,
      durationLimitSec: 80,
      spawnPos: { x: 2.6, y: -4.2, z: -6.4 }
    },
    CHASE_4_FINAL_ESCAPE: {
      id: "CHASE_4_FINAL_ESCAPE",
      act: 6,
      entity: "both",
      floor: 0,
      title: "【终局追逐战 IV】双层红警封井 · 亡命冲向破晓步梯",
      subtitle: "整栋地下馆进入红警封井！沿暗红地面逃生箭头全速狂奔，摔门拉卷帘甩开追兵，冲出【B2 应急逃生步梯】！",
      safeZoneId: "surface_dawn",
      safeInteractId: "stair_exit",
      pursuerSpeed: 2.94,
      durationLimitSec: 95,
      spawnPos: { x: -5.2, y: 0, z: -6.4 }
    }
  };

  var SCARES = [
    { id: "A1", category: "A", title: "寸寸掀单：闭眼变死盯", room: "cold_storage", minAct: 1, maxAct: 5, oncePerRun: true, bpmDelta: 22, subtitleText: "紫光扫回额头的刹那，那只浑浊灰白的眼球不知何时已彻底睁开，死死钉在你身上。" },
    { id: "A2", category: "A", title: "口咽反光镜里的身后人", room: "cold_storage", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 28, subtitleText: "小圆镜里没有映出咽喉——它映出你肩膀后方半米处，一截垂着湿黑长发的惨白下巴！死死按住 [Space] 别动！" },
    { id: "A3", category: "A", title: "湿白单下的九十度折颈", room: "cold_storage", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 20, subtitleText: "放下夹板的同一毫秒，耳畔传来颈椎错位的潮湿脆响——白单下的头颅已硬生生拧转 90° 正对着你。" },
    { id: "A4", category: "A", title: "冷柜钢沿的青紫四指", room: "cold_storage", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 24, subtitleText: "抽屉卡死在十厘米缝隙——四根翻裂青紫手指正从漆黑柜内抠死黑色密封条，停顿半秒才缓缓缩回。" },
    { id: "B1", category: "B", title: "门缝半寸惨白竖视", room: "corridor_b2", minAct: 1, maxAct: 5, oncePerRun: true, bpmDelta: 22, subtitleText: "虚掩六厘米的门缝离地一米八八处，一只布满血丝的惨白单眼在余光里一闪，随即无声落锁。" },
    { id: "B2", category: "B", title: "环形冷廊湿白尸影与空间异变", room: "corridor_b2", minAct: 1, maxAct: 5, oncePerRun: true, bpmDelta: 26, subtitleText: "冷廊尽头立着一具歪颈披湿白单的高挑身影——每次移开视线再回头，它又无声挪近了一段距离。" },
    { id: "B3", category: "B", title: "磨砂玻璃后的贴脸湿掌", room: "autopsy_wash", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 30, subtitleText: "两只惨白手掌与额头猛地贴死在四十厘米外的磨砂玻璃背面，水汽让掌纹瞬间清晰透亮！" },
    { id: "B4", category: "B", title: "紫光赤足印止于脚后跟", room: "corridor_b2", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 20, subtitleText: "365nm 紫光下，一串荧光湿赤足印顺着冷廊一路走到你脚后跟正后方 15 厘米处并排停住……" },
    { id: "C1", category: "C", title: "贴颈赤足的多出两步", room: "corridor_b2", minAct: 1, maxAct: 5, oncePerRun: true, bpmDelta: 26, subtitleText: "你停下脚步——可身后那串湿漉漉的赤足却又往前迈了两步，直停在你右耳后方三十五厘米！" },
    { id: "C2", category: "C", title: "内线分机里的十秒前呼吸", room: "farewell_hall", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 24, subtitleText: "听筒里响起十秒前你自己压抑的喘息，右后方白挽联后同时传来湿冷耳语：『我就站在帘子后头呀……』" },
    { id: "C3", category: "C", title: "冷柜内侧的指甲抓挠与闷锤", room: "cold_storage", minAct: 1, maxAct: 3, oncePerRun: true, bpmDelta: 24, subtitleText: "紧闭的不锈钢冷柜内爆出三记重锤砸门与十指刮擦钢板声，走近握住把手的刹那却陷入死寂。" },
    { id: "C4", category: "C", title: "真空死寂与耳畔借气", room: "any", minAct: 1, maxAct: 5, oncePerRun: true, bpmDelta: 22, subtitleText: "环境音骤然抽成真空死寂——耳后紧贴着传来另一道冰冷缓慢的倒吸气，撑住别松手！" },
    { id: "D1", category: "D", title: "四号内线画面里的自己背后", room: "guard_booth", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 32, subtitleText: "CAM-04 内线画面骤然劫持异变——湿白尸影正弯腰把下巴搭在你椅背上方！保持盯着屏幕按住 [Space] 屏息！" },
    { id: "D2", category: "D", title: "五秒假死帧监控画面劫持", room: "guard_booth", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 24, subtitleText: "监视器右上角时间戳停顿了整整五秒——画面定格在空无一人的假象里，而真正的那东西已挪进盲区。" },
    { id: "D3", category: "D", title: "交接台账上的湿墨第七格与六柜齐开", room: "any", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 26, subtitleText: "台账底栏渗出未干钢笔字：『#07 陈默｜04:00 寅初｜尚有体温，勿封口』，冷库六格柜门齐刷刷滑开！" },
    { id: "D4", category: "D", title: "告别厅黑纱遗像的跟随凝视", room: "farewell_hall", minAct: 2, maxAct: 5, oncePerRun: true, bpmDelta: 20, subtitleText: "灵台黑纱遗像深陷的双眼正一寸寸跟随你的脚步转动。" },
    { id: "E1", category: "E", title: "丙号焚化炉轨上的破单暴起", room: "furnace_room", minAct: 5, maxAct: 5, oncePerRun: false, bpmDelta: 35, subtitleText: "炉轨铁链绷断！湿白尸单从内撕裂暴起！三连反击：[U]/右键紫光爆闪压制 → [E] 推入炉膛砸门 → 奔向右前方点火台按 [E] 轰燃！" },
    { id: "E2", category: "E", title: "冷柜零距离借气索命", room: "cold_storage", minAct: 1, maxAct: 6, oncePerRun: false, bpmDelta: 40, subtitleText: "防线崩塌——冰冷的湿白尸单扑面而来，窒息的倒吸气声彻底吞没耳膜。" },
    { id: "E3", category: "E", title: "监控室电磁锁烧毁破门", room: "guard_booth", minAct: 2, maxAct: 6, oncePerRun: false, bpmDelta: 40, subtitleText: "配电电弧炸灭顶灯，钢门撞开后的绝对死寂里，冰冷水滴落在你脚边……" },
    { id: "E4", category: "E", title: "四点钟声：第七格冷柜内侧活埋", room: "cold_storage", minAct: 5, maxAct: 6, oncePerRun: false, bpmDelta: 40, subtitleText: "04:00 报时拉成绝望长音。再睁眼时，鼻尖上方二十厘米是布满旧抓痕的冰冷不锈钢顶壁。" }
  ];

  var ENDINGS = {
    ENDING_TRUE_PURGE: {
      id: "ENDING_TRUE_PURGE",
      badge: "真·断根结局 · TRUE PURGE ENDING",
      title: "《焚源破晓 · 彻底断根》",
      subtitle: "Purge the Origin, Break the 1996 Cycle",
      image: ASSETS.endingTruePurge,
      tone: "dawn",
      paragraphs: [
        "随着蘸满丙号炉 820°C 阳火余烬的镇煞铜印狠狠砸碎 B3 骨灰窖深处的黑釉怨匣，粘稠黑泥与撕裂耳膜的铁链嘶鸣瞬间蒸腾成惨白蒸汽。三年来盘踞在地下三层排污井底的阴寒煞源，连同借窍主煞的最后一缕执念，在轰鸣声中彻底归于寂灭。",
        "你迎着双层红警的余震冲上东北角应急步梯井。沉重的防汛铁门在清冷的 04:00 晨雨中轰然顶开——救护车的暖黄车灯穿透台风过境后的薄雾，浸满冷汗的掌心里，那册捆扎严实的《1996 封井替命原始血卷》完好无损。",
        "次日清晨，市局刑侦与安监部门全面查封了第四殡仪馆 B3 封存区，1996 年那桩被强行焊死在第七格里的冤案终于重见天日。地底再无十三秒一次的倒吸气，也再无铁链拖地的回响。"
      ],
      epilogue: "你不仅用三联铁证焚死了借窍主煞，更顶住双层追猎彻底销毁 1996 怨源并将真相带出地表——这是最完美的彻底断根真结局。"
    },
    ENDING_TRUE: {
      id: "ENDING_TRUE",
      badge: "真结局 · TRUE ENDING",
      title: "《封炉破晓 · 独活余生》",
      subtitle: "Seal the Furnace, Break the Dawn",
      image: ASSETS.endingTrue,
      tone: "dawn",
      paragraphs: [
        "丙号焚化炉百斤铸铁门轰然落闩，压电打火引爆的深琥珀色烈焰瞬间吞没炉膛。观察孔后最后一声凄厉的不甘嘶鸣在 820°C 的高温风啸中化作灰烬，纠缠整夜的 19Hz 胸腔压迫与冷柜共振敲击在同一秒彻底沉寂。",
        "东北角 B2 应急排烟步梯井铁门的绿色泄压灯清脆亮起。你用尽最后一丝力气冲破最后一道红警追截，顶开沉重的防汛封门——1999 年 8 月 22 日凌晨四点，台风过境后清冷灰蓝的晨光顺着湿漉漉的水泥台阶倾泻而下。",
        "你回头望向静默如铁的地下二层走廊，深知自己今夜活了下来；可地下三层那口被封死的旧井，似乎仍在极深处隐隐回荡着潮水拍岸的低鸣。"
      ],
      epilogue: "你以绝对冷静识破全部假象并封死了今夜借窍主煞，在子夜四点前活着走出地下二层。"
    },
    ENDING_TRUTH_SACRIFICE: {
      id: "ENDING_TRUTH_SACRIFICE",
      badge: "悲壮结局 · SACRIFICE ENDING",
      title: "《七格封井 · 以身镇煞》",
      subtitle: "Seal the Bulkhead, Hold the Abyss",
      image: ASSETS.endingTruthSacrifice,
      tone: "crimson",
      paragraphs: [
        "虽然你亲手砸碎了 B3 骨灰窖中的 1996 源头怨匣，但此前投入火盆烧毁旧案卷宗所激起的反噬黑水，已彻底淹没了通往地表的回程步梯。沉重的铁链拖行声与黑潮从四面八方合拢。",
        "在最后一秒，你顶住扑面而来的黑潮，用尽全力扳下 B3 主水密隔舱内侧的生锈铁轮——随着百斤闸门轰然扣死，整栋地下三层的阴水与怨气连同你的归途，一起被永久锁死在这片漆黑深井之中。",
        "手电微弱的暖黄光束静静躺在浸水地砖上，照亮了残存的半页纸角。清晨四点，B2 恢复了死一般的平静，再也没有任何东西能从水密门下爬出。"
      ],
      epilogue: "你终结了 1996 年的怨源循环，却因掩埋罪证的代价亲手从内侧反锁了深井水密门，用自己的值班夜换来地上黎明。"
    },
    ENDING_BAD_WRONG_BODY: {
      id: "ENDING_BAD_WRONG_BODY",
      badge: "恶结局 · BAD ENDING",
      title: "《焚错替身 · 借躯出井》",
      subtitle: "Wrong Corpse Burned: The Borrowed Vessel",
      image: ASSETS.lethalDrawerGrab,
      tone: "crimson",
      paragraphs: [
        "丙号焚化炉明明已经轰鸣起火，步梯井铁门的绿灯也随之弹开；可就在你松了一口气迈向台阶的瞬间，冷库方向非但没有回暖，反而卷来一股直刺骨髓的寒气。",
        "正后方十厘米，一道冰冷湿润的轻笑贴着你的后颈响起：『……多谢你亲手把唯一一把阳火烧给了别人呀……』",
        "凌晨 04:05，防汛液压闸轰隆升起。早班值守在 B1 走廊迎面撞见浑身湿透走出步梯井的『陈默』，刚要递上热毛巾却惊恐地僵在原地——积水倒影里，你穿着深蓝夜班工装，双脚却赤裸踩在冰水中，脚踝爬满暗紫直立尸斑；而你的胸膛，每过十三秒才会发出一声只吸不呼的深长抽气。"
      ],
      epilogue: "你被受染从尸的骇人假象蒙蔽，耗尽了稳压罐唯一一次焚化机会。查阅下方尸检复盘，查清被漏掉的那一项铁证。"
    },
    ENDING_DESPAIR_0400: {
      id: "ENDING_DESPAIR_0400",
      badge: "绝望结局 · DESPAIR ENDING",
      title: "《四点钟声 · 第七格冷柜》",
      subtitle: "04:00 Toll: The Seventh Morgue Drawer",
      image: ASSETS.endingDespair,
      tone: "despair",
      paragraphs: [
        "凌晨四点整，地下二层防汛报时蜂鸣拉成一条绝望长音。所有应急照明在同一瞬间骤灭，潮湿冰冷的双手从绝对黑暗中攥住了你的双踝。",
        "当微弱的青白冷光再次映入眼帘，你发现自己正仰面平躺在一格狭长刺骨的不锈钢冷柜内部：鼻尖上方仅仅二十厘米，便是结满白霜与新旧指甲抓痕的金属顶壁，四肢像灌了铅般无法动弹。",
        "厚重的钢门外隐约传来早班接班同事发颤的交谈声：『邪门了，交接台账第七行怎么凭空多出小陈的名字……快来搭把手，这格冷柜今天怎么重得像塞了两个人似的推不动！』滑轨锁舌咔嚓扣死，最后一线冷青光彻底熄灭，世界沉入永恒的 -4.0°C。"
      ],
      epilogue: "子夜四点前未能完成封炉焚化。地下二层从未缺少第七具登记在册的躯壳。"
    }
  };

  var HINT_GATES = {
    G01: {
      gate: "G01",
      act: 1,
      title: "值班室接班与冷库报警",
      tier1: "桌上的《B2 夜班交接台账》和四路黑白 CRT 监控都在闪烁警报，先确认到底出了什么事。",
      tier2: "在值班室按 [E] 查阅桌面交接台账，再按 [C]（或点监控台）轮巡查看四路 CRT 画面，北墙钥匙盒电磁扣才会弹开。",
      tier3: "① 交互监控台桌面拾取台账与夹板 → ② 打开 CRT 切看 CAM-01 至 CAM-04（发现冷库升温报警）→ ③ 到北墙钥匙盒取走【一号冷藏库值班铜钥】。"
    },
    G02: {
      gate: "G02",
      act: 1,
      title: "前往一号冷藏停尸库",
      tier1: "你已拿到冷库铜钥，顺着冰冷的环形冷廊向北拐，就能找到一号冷藏停尸库双开保温门。",
      tier2: "走出值班室钢门进入南廊，左拐沿西段冷廊一路向北，再右拐进入北廊东侧即可看到 D_COLD_MAIN 冷库大门。",
      tier3: "路线：出值班室 → 左转进西廊直行至西北凸面镜 → 右转进北廊 → 用【冷库铜钥】按 [E] 打开右侧一号冷库双开门。"
    },
    G03: {
      gate: "G03",
      act: 1,
      title: "冷库除霜与四号异响取钥",
      tier1: "冷库北墙的氟利昂阀门正在漏气升温，中央推车上放着法医听诊测温工具；抽查冷柜时注意身后异常动静。",
      tier2: "先拧紧北墙氟利昂膨胀阀恢复 -4.0°C 制冷，拾取推车上的测温探针与听诊器，然后拉出冷柜核查至少 2 具遗体脚牌。",
      tier3: "① 交互北墙氟利昂阀复位 → ② 拾取推车上的探针/听诊器 → ③ 检查 #01/#02 并触发 #04 抓门异响后，检查 #04 并在其滑轨旁拾取老周遗落的【洗消间门禁钥匙】，再回南廊打开洗消间南门。"
    },
    G04: {
      gate: "G04",
      act: 2,
      title: "排污疏通与 32A 四分路负荷博弈",
      tier1: "洗消间污水倒灌造成了浮球短路跳闸，现在直接去合电闸还会弹跳；先把水排出去。",
      tier2: "蹲到解剖洗消间东南角清理堵塞的排污地漏铁篦（还能摸出一把铜钥匙），顺手拨开北侧与东侧两扇门的插销；再回值班室 32A 四分路配电箱调配开关——四路全开 44A 会过载跳闸，必须合理分配开关使总电流不超过 32A 才能给洗消间紫光快充供电！",
      tier3: "① 在洗消间东南角清理地漏拿【旧告别厅铜钥】并拨开 D_COLD_WASH / D_WASH_EAST 插销 → ② 回值班室 32A 配电箱，拉掉一路大负荷（如冷库制冷 14A）后合上【BR-C 紫光/炉排风 12A】（总电流 <= 32A）。"
    },
    G05: {
      gate: "G05",
      act: 2,
      title: "365nm 紫外灯充电与四轮密码药柜",
      tier1: "洗消间洗手槽旁有法医紫外灯与口咽反光镜；老周习惯把药柜密码的荧光修正值写在瓷砖上，普通白光看不见。",
      tier2: "先拾取洗手槽的【口咽反光镜】和【365nm 紫外灯】，把紫光灯插上通电的充电座等待 6 秒（期间紧盯磨砂玻璃，保持 [Space] 屏息别开强光！）；充好后关手电 [F] 开紫光 [U] 照水池上方瓷砖读出修正算式，打开西墙四轮密码药柜。",
      tier3: "公式：入库急送日期 0822 + 水池上方 365nm 紫外荧光修正值 = 药柜四位密码（当前当局可通过 [U] 照射水池墙面直接显影），开柜取【空白朱砂封炉符】、【防潮火柴】与【东翼旧档证物室铁钥】。"
    },
    G06: {
      gate: "G06",
      act: 3,
      title: "冷库三联铁证排查与开启旧告别厅",
      tier1: "拿到紫外灯、口咽镜与测温听诊工具后，回冷库排查可疑遗体，再用刚摸出的铜钥去西廊推开旧告别厅。",
      tier2: "回冷库拉开冷柜进入近景验尸：查足踝脚牌尸斑（铁证一）、关手电 [F] 开紫光 [U] 扫黑脉并按住 [Space] 屏息探口咽镜（铁证二）、测温并坚持 13 秒听诊（铁证三）。完成至少 3 格核验后即可到西廊用铜钥打开旧告别厅南正门。",
      tier3: "在冷库完成至少 3 具遗体的详细勘验记录（记得随手关严冷柜），随后持【旧告别厅铜钥】前往西段冷廊南侧打开 D_FAREWELL_SOUTH。"
    },
    G07: {
      gate: "G07",
      act: 4,
      title: "旧告别厅鬼电与黄铜火盆融蜡",
      tier1: "告别厅里的红色内线电话正在凄厉响铃；灵台暗屉和黄铜火盆里藏着开启旧冷库与焚化炉的关键器物。",
      tier2: "接听东墙红色磁石内线电话获知老周提示；绕过白布灵台拔开北侧木闩打通逃生暗门，从灵台底盘暗屉取出【镇煞铜印】，用【防潮火柴】点燃黄铜火盆融化盆底封蜡取出【丙号炉重型铁钥】与【1996 旧冷库焊封铜钥】。",
      tier3: "① 接听旧告别厅内线电话 → ② 拔开北侧 D_FAREWELL_NORTH 木闩 → ③ 从白布灵台暗屉取【司炉镇煞铜印】 → ④ 用火柴点燃黄铜火盆自动取得【丙号焚化炉重型机械钥】与【1996 旧冷库焊封铜钥】。"
    },
    G08: {
      gate: "G08",
      act: 4,
      title: "三联铁证终判与火盆盖印绑定",
      tier1: "千万别被某一具遗体的偏头、水泡声或抓门假象唬住！对照 [Tab] 夹板，把所有疑点查实后再到火盆盖印。",
      tier2: "唯一主煞必然同时满足全部三项铁证：① 仰卧入库却现【双足脚踝直立暗紫尸斑】；② 365nm 紫光显【皮下逆生紫黑煞脉】+ 屏息口咽镜现【五指乌黑冰霜印】；③ 柜温反常高达【+9.5°C ~ +13.8°C】且 13 秒听诊有【单向只吸不呼借气声】。",
      tier3: "回到旧告别厅已点燃的黄铜火盆交互，选中同时满足全部三项铁证的唯一冷柜编号，蘸香灰朱砂盖下铜印生成【已开印镇煞封炉符】。"
    },
    G09: {
      gate: "G09",
      act: 4,
      title: "切通丙炉排风联锁并开启防爆门",
      tier1: "封签和炉门重钥匙都已到手，但丙号焚化炉防爆门还需要值班室配电箱送出排风联锁电源。",
      tier2: "返回值班室 32A 四分路配电箱，确保第三路【BR-C 紫光快充 / 丙炉排风联锁 (12A)】合闸供电且总电流不超过 32A（若此时 CAM-04 异变切出自己椅背，务必死按 [Space] 屏息 4.5 秒切勿回头！），随后赴北廊打开丙号炉防爆门。",
      tier3: "① 在值班室配电箱打开【BR-C 紫光/炉排风 12A】且总电流 <= 32A → ② 持【丙号炉重型机械钥】与【已开印封炉符】前往北廊西端打开 D_FURNACE_MAIN 防爆双开门（进入 03:00 终局决死）。"
    },
    G10: {
      gate: "G10",
      act: 5,
      title: "将锁定主煞装车贴符推入丙号炉室",
      tier1: "时间所剩无几！立即冲回一号冷库，将已绑定封签的那具遗体移上中央接尸推车，沿北廊推进丙号焚化炉室。",
      tier2: "在冷库拉开你盖印选定的冷柜进入近景点击【移上推车并贴封签】，随后按住 [E] 推着运尸车出冷库沿北廊直奔丙号焚化炉室；若半路遭截击，果断松车关灯屏息或右键/[U] 紫光爆闪震退！",
      tier3: "① 冷库打开绑定编号冷柜装车贴符 → ② 推运尸车经北廊进入丙号焚化炉室并卡入中央铸铁滑轨。"
    },
    G11: {
      gate: "G11",
      act: 5,
      title: "东西双阀稳压至 0.45 MPa",
      tier1: "遗体已卡入炉轨，现在需要把丙号焚化炉气压稳在绿色联锁区间（0.40 – 0.48 MPa）才能点火。",
      tier2: "西墙燃气主阀 A 每次加压 +0.18 MPa，东墙排烟风门阀 B 每次泄压 -0.07 MPa；在东西管廊间配平压力表，警惕背后推车异响！",
      tier3: "推荐配平法：西墙拧燃气主阀 A 三次（0.54 MPa）→ 奔向东墙拧排烟阀 B 两次（降至 0.40 MPa）或 A 四次 + B 四次（0.44 MPa），精准落入 0.40–0.48 MPa 绿窗。"
    },
    G12: {
      gate: "G12",
      act: 5,
      title: "炉口破单暴起决死三连与逃生",
      tier1: "气压归位瞬间主煞破单暴起！保持镇定，紫光应急电容已自动涓流回充至 50% 以上！",
      tier2: "迅速完成三连动作：① 右键或长按 [U] 轰出紫光爆闪将其压回推床 → ② 对准丙号炉口按 [E] 推入炉膛砸下铸铁门 → ③ 奔向右前方发光的【双联锁点火控制台】按 [E] 引爆 820°C 烈焰。",
      tier3: "点火升温破 820°C 后作出终局抉择：选择直奔撤离则冲向炉室东北角绿灯 D_STAIR_HATCH 逃生；选择彻底断根则再下 B3 骨灰窖销毁 1996 源头怨匣！"
    },
    G13: {
      gate: "G13",
      act: 2,
      title: "东翼旧档证物室与 1996 录音惊变",
      tier1: "刚从药柜里拿到了【东翼旧档证物室铁钥】，走东段涉水廊打开东侧铁门查清 1996 旧案。",
      tier2: "进入东翼证物室先播放桌上磁带 #01，再拆封东桌《1996 封井原始血卷》与 B3 步梯钥——合上卷宗瞬间全馆跳闸触发追逐，沿暗红箭头边摔门边冲回值班室拍电磁锁！",
      tier3: "① 东廊开门进入东翼旧档室 → ② 按 [E] 播放磁带 #01 并拆封东桌《1996 血卷》取步梯钥 → ③ 合卷触发跳闸追逐战，沿红箭头狂奔回值班室拍下电磁门锁甩脱主煞！"
    },
    G14: {
      gate: "G14",
      act: 3,
      title: "下潜 B3 深井排涝泵房与老周求救抉择",
      tier1: "东北冷廊通往地下三层的混凝土步梯门已可解锁，磁带末尾老周的声音似乎来自 B3 泵房！",
      tier2: "沿北廊东端打开 D_B2_STAIR 下折返楼梯直达 B3，进南侧【B3 排涝泵房】查看水密门后的活老周并作出抉择，随后拉响备用柴油机供电！",
      tier3: "① 走东北楼梯下 B3 → ② 进入南侧排涝泵房交互水密隔栅完成抉择一 → ③ 启动柴油机并拉下货梯供电闸 → ④ 追逐战 II 中冲进东南重型货梯关闸升回 B2！"
    },
    G15: {
      gate: "G15",
      act: 4,
      title: "B3 1996 封存旧冷库第七格真相与暗道突围",
      tier1: "火盆融蜡除了丙号炉铁钥，还炼出了【1996 旧冷库焊封铜钥】——回 B3 北侧撬开第七格禁区！",
      tier2: "下 B3 打开北侧【1996 封存旧冷库】，听完老周忏悔磁带 #02 并撬开第七格 #07 完成罪证抉择，随后借西侧【骨灰窖通风暗道】绕回楼梯逃上 B2。",
      tier3: "① 下 B3 开启 D_B3_OLD_MORGUE → ② 播放磁带 #02 并交互 #07 完成抉择二 → ③ 追逐战 III 中穿过西侧骨灰窖暗道、拉落卷帘拖延黑水司炉并冲上步梯回 B2！"
    },
    G16: {
      gate: "G16",
      act: 6,
      title: "B3 骨灰窖销毁 1996 源头怨匣与终局双层撤离",
      tier1: "你选择了彻底断根！携带阳火镇源铜印速下 B3 西翼【骨灰窖】砸碎 1996 源头怨匣，再冲回 B2 东北步梯出口！",
      tier2: "乘货梯或跑楼梯速下 B3 进西侧骨灰窖对【1996 源头怨匣】按 [E] 镇毁，随后紧跟暗红逃生箭头、善用摔门/卷帘与紫光爆闪跨层冲出 B2 逃生门！",
      tier3: "① 下 B3 西翼骨灰窖销毁源头怨匣（如已选择直接撤离则直奔出口）→ ② 终局追逐战 IV 沿暗红箭头一路奔回 B2 丙号炉室东北角 D_STAIR_HATCH 登阶脱险！"
    }
  };

  var MODES = {
    canonical: {
      id: "canonical",
      label: "标准叙事排班",
      shortLabel: "标准排班",
      badge: "CANONICAL",
      directorStyle: "choreographed",
      directorStyleLabel: "导演编排模式",
      randomized: false,
      nonLethal: false,
      nightmare: false,
      crimsonBaseline: 0.06,
      pressureMult: 1.0,
      stalkSpeedMult: 1.0,
      breathRecoveryMult: 1.0,
      anomalyFreqMult: 1.0,
      act4DeadlineSec: 360,
      scoreBonus: 0
    },
    seeded: {
      id: "seeded",
      label: "随机排班重玩",
      shortLabel: "随机排班",
      badge: "SEEDED",
      directorStyle: "chaotic",
      directorStyleLabel: "混沌高密模式",
      randomized: true,
      nonLethal: false,
      nightmare: false,
      crimsonBaseline: 0.12,
      pressureMult: 1.05,
      stalkSpeedMult: 1.04,
      breathRecoveryMult: 1.0,
      anomalyFreqMult: 1.15,
      act4DeadlineSec: 180,
      scoreBonus: 12
    },
    nightmare: {
      id: "nightmare",
      label: "血夜噩梦模式",
      shortLabel: "血夜噩梦",
      badge: "NIGHTMARE",
      directorStyle: "chaotic",
      directorStyleLabel: "混沌高密模式",
      randomized: true,
      nonLethal: false,
      nightmare: true,
      crimsonBaseline: 0.38,
      pressureMult: 1.28,
      stalkSpeedMult: 1.28,
      breathRecoveryMult: 0.68,
      anomalyFreqMult: 1.85,
      act4DeadlineSec: 120,
      scoreBonus: 25
    },
    forensic: {
      id: "forensic",
      label: "无杀勘验模式",
      shortLabel: "无杀勘验",
      badge: "FORENSIC",
      directorStyle: "choreographed",
      directorStyleLabel: "导演编排模式",
      randomized: false,
      nonLethal: true,
      nightmare: false,
      crimsonBaseline: 0.14,
      pressureMult: 0.85,
      stalkSpeedMult: 0.90,
      breathRecoveryMult: 1.25,
      anomalyFreqMult: 1.05,
      act4DeadlineSec: 360,
      scoreBonus: 0
    }
  };

  var GHOST_CODEX_KEY = "morgue_b2_ghost_codex_v1";

  var GHOST_CODEX = [
    {
      id: "A1",
      name: "寸寸掀单 · 闭眼变死盯",
      category: "A",
      categoryLabel: "冷柜尸检",
      actHint: "第一幕起 · 00:00+",
      roomHint: "一号冷藏停尸库",
      desc: "俯身寸寸掀开湿白棉单查验头颈时，浑浊灰白的尸眼不知何时已然睁开，死死钉在你身上。",
      image: ASSETS.faceHostWatching
    },
    {
      id: "A2",
      name: "口咽镜里的身后人",
      category: "A",
      categoryLabel: "冷柜尸检",
      actHint: "第二幕起 · 01:00+",
      roomHint: "一号冷藏停尸库",
      desc: "屏息探入不锈钢口咽反光镜时，镜面未见喉部，却清晰映出你肩后半米处垂着湿黑长发的惨白下巴。",
      image: ASSETS.mirrorA2Chin
    },
    {
      id: "A3",
      name: "湿白单下九十度折颈",
      category: "A",
      categoryLabel: "冷柜尸检",
      actHint: "第二幕起 · 01:00+",
      roomHint: "一号冷藏停尸库",
      desc: "拉出不锈钢冷柜或翻看台账抬眼的刹那，颈椎爆出潮湿脆响，白单下的头颅拧转九十度正对着你。",
      image: ASSETS.shroudCloseup
    },
    {
      id: "A4",
      name: "冷柜钢沿的青紫四指",
      category: "A",
      categoryLabel: "冷柜尸检",
      actHint: "第一幕起 · 00:00+",
      roomHint: "一号冷藏停尸库",
      desc: "推合冷柜时滑轨骤然卡死在十厘米缝隙，四根翻裂指甲的青紫手指从漆黑柜内抠死密封胶条。",
      image: ASSETS.scareAutopsyHandGrab
    },
    {
      id: "B1",
      name: "门缝半寸惨白竖视",
      category: "B",
      categoryLabel: "空间潜影",
      actHint: "第一幕起 · 00:00+",
      roomHint: "B2 环形冷廊 · 旧告别厅门",
      desc: "虚掩六厘米的门缝离地一米八八处，半张惨白面孔与充血竖眼贴缝窥视，遭手电照定后尖啸抽退砸门。",
      image: ASSETS.peepslotEye
    },
    {
      id: "B2",
      name: "冷廊湿白尸影跃迁",
      category: "B",
      categoryLabel: "空间潜影",
      actHint: "第一幕起 · 00:00+",
      roomHint: "B2 环形冷廊",
      desc: "冷廊尽头立着歪颈披湿白单的高挑尸影，直视之下伴随骨裂与灯管闪灭骤然折半跃迁并近距扑袭。",
      image: ASSETS.corridorSilhouette
    },
    {
      id: "B3",
      name: "磨砂玻璃后的贴脸湿掌",
      category: "B",
      categoryLabel: "空间潜影",
      actHint: "第二幕起 · 01:00+",
      roomHint: "解剖洗消间",
      desc: "两只惨白手掌与沾血额头猛然砸贴在磨砂玻璃背面并缓缓下滑，暗红血雾与湿掌纹在四十厘米外凝实。",
      image: ASSETS.frostedGlassSlam
    },
    {
      id: "B4",
      name: "紫光赤足印止于脚跟",
      category: "B",
      categoryLabel: "空间潜影",
      actHint: "第二幕起 · 01:00+",
      roomHint: "B2 环形冷廊",
      desc: "开启 365nm 紫外勘验灯扫过冷廊地砖，一串荧光湿血赤足印一路尾随，并排停在你脚后跟后方十五厘米处。",
      image: ASSETS.uvFootprintBare
    },
    {
      id: "C1",
      name: "贴颈赤足的多出两步",
      category: "C",
      categoryLabel: "声学异响",
      actHint: "第一幕起 · 00:00+",
      roomHint: "B2 环形冷廊",
      desc: "你在冷廊里骤然停步，可身后那串湿漉漉的赤足却又多迈了两步，直停在右耳后三十五厘米处低声吐息。",
      image: ASSETS.scareCorridorFaceFlash
    },
    {
      id: "C2",
      name: "内线分机十秒前喘息",
      category: "C",
      categoryLabel: "声学异响",
      actHint: "第四幕 · 02:15",
      roomHint: "旧告别厅",
      desc: "接起红色磁石内线分机，听筒里先回放出十秒前你自己的压抑喘息，随即右后方白挽联背后贴耳低语。",
      image: ASSETS.farewellPortrait
    },
    {
      id: "C3",
      name: "主煞冷柜内侧砸门抓挠",
      category: "C",
      categoryLabel: "声学异响",
      actHint: "第一幕起 · 00:00+",
      roomHint: "一号冷藏停尸库",
      desc: "紧闭的不锈钢冷柜内骤然爆出三记重锤砸门与十指刮擦钢板锐响，走近握住把手的半秒内却归于死寂。",
      image: ASSETS.lethalDrawerGrab
    },
    {
      id: "C4",
      name: "真空死寂与耳畔借气",
      category: "C",
      categoryLabel: "声学异响",
      actHint: "第一幕起 · 00:00+",
      roomHint: "全馆任意区域",
      desc: "压缩机与电流底噪被生生抽成两秒半的绝对真空死寂，唯有另一道冰冷绵长的单向倒吸气贴在耳畔。",
      image: ASSETS.uvSutureSigil
    },
    {
      id: "D1",
      name: "CAM-04 椅背贴肩背叛",
      category: "D",
      categoryLabel: "媒介异变",
      actHint: "第二至三幕 · 01:00–02:15",
      roomHint: "值班监控室",
      desc: "四号内线监视画面突然遭到劫持，拍到你背后湿白尸影正弯腰将下巴搭在椅背上方——绝不可回头。",
      image: ASSETS.cctvBetrayal
    },
    {
      id: "D2",
      name: "五秒假死帧监控骗局",
      category: "D",
      categoryLabel: "媒介异变",
      actHint: "第二幕起 · 01:00+",
      roomHint: "值班监控室",
      desc: "黑白 CRT 画面右上角时间戳停顿整整五秒，屏幕维持空无一人的假象，而主煞已悄然溜入盲区。",
      image: ASSETS.cctvColdroom
    },
    {
      id: "D3",
      name: "台账湿墨第七格与黑影",
      category: "D",
      categoryLabel: "媒介异变",
      actHint: "第二至四幕 · 01:00+",
      roomHint: "值班室外翻阅 [Tab] 台账",
      desc: "台账底栏渗出未干血墨『#07 陈默｜04:00 尚有体温』，同时夹板顶部边缘压下一道挡住微光的湿冷黑影。",
      image: ASSETS.endingDespair
    },
    {
      id: "D4",
      name: "黑纱遗像泣血随目凝视",
      category: "D",
      categoryLabel: "媒介异变",
      actHint: "第四幕 · 02:15",
      roomHint: "旧告别厅",
      desc: "灵台黑纱遗像深陷的眼眶缓缓渗出暗红血泪，浑浊双瞳随着你在告别厅里的脚步一寸寸转动追视。",
      image: ASSETS.farewellPortrait
    },
    {
      id: "F1",
      name: "全馆跳闸东廊血影截杀",
      category: "F",
      categoryLabel: "深井追猎",
      actHint: "第二幕 · 01:00",
      roomHint: "B2 东翼旧档证物室",
      desc: "拆封 1996 封井密档的瞬间全馆电力骤降，主煞沿湿冷瓷砖东廊疾走堵截，唯靠摔门与值班室电磁锁生还。",
      image: ASSETS.choice01PumpZhou
    },
    {
      id: "F2",
      name: "1996 黑水司炉怨煞",
      category: "F",
      categoryLabel: "深井追猎",
      actHint: "第三幕起 · B3 深层",
      roomHint: "B3 排涝泵房 / 旧冷库",
      desc: "三年前被活活焊死在地下三层第七格的老司炉工怨魂，裹满黑油煤灰与锈蚀铁链，涉水拖链狂追一切活人。",
      image: ASSETS.b3StokerEntity
    },
    {
      id: "F3",
      name: "第七格焊封活尸抓痕",
      category: "F",
      categoryLabel: "深井追猎",
      actHint: "第四幕 · 02:15",
      roomHint: "B3 1996 封存旧冷库",
      desc: "撬开尘封三年的 B3 第七格不锈钢柜，空荡柜顶密布带煤灰黑血的求救刻字，触发骨灰窖暗道亡命突围。",
      image: ASSETS.choice02Dossier
    },
    {
      id: "F4",
      name: "骨灰窖镇源黑泥怨匣",
      category: "F",
      categoryLabel: "深井追猎",
      actHint: "第六幕 · 03:40",
      roomHint: "B3 地下骨灰窖",
      desc: "铁链与朱砂湿符捆死的 1996 黑釉骨灰怨匣，裂缝中不断渗出滚烫阴黑尸油，是全馆年年借窍的万恶之源。",
      image: ASSETS.choice03OriginUrn
    }
  ];

  var GHOST_CODEX_MAP = {};
  for (var gci = 0; gci < GHOST_CODEX.length; gci++) {
    GHOST_CODEX_MAP[GHOST_CODEX[gci].id] = GHOST_CODEX[gci];
  }
  var memoryGhostCodex = [];
  var lastRawGhostCodexStr = null;

  function sanitizeGhostCodexList(rawList) {
    var clean = [];
    var seen = {};
    if (!Array.isArray(rawList)) return clean;
    for (var i = 0; i < rawList.length; i++) {
      var id = typeof rawList[i] === "string" ? rawList[i].trim().toUpperCase() : "";
      if (id && GHOST_CODEX_MAP[id] && !seen[id]) {
        seen[id] = true;
        clean.push(id);
      }
    }
    return clean;
  }

  function loadGhostCodex() {
    try {
      if (global.localStorage && typeof global.localStorage.getItem === "function") {
        var raw = global.localStorage.getItem(GHOST_CODEX_KEY);
        if (raw === null || raw === undefined || raw === "") {
          lastRawGhostCodexStr = "";
          memoryGhostCodex = [];
          return [];
        }
        if (raw === lastRawGhostCodexStr) {
          return memoryGhostCodex.slice();
        }
        var parsed = JSON.parse(raw);
        var clean = sanitizeGhostCodexList(parsed);
        lastRawGhostCodexStr = raw;
        memoryGhostCodex = clean.slice();
        return clean;
      }
    } catch (err) {
      void err;
    }
    return memoryGhostCodex.slice();
  }

  function getGhostCodexCount() {
    try {
      if (global.localStorage && typeof global.localStorage.getItem === "function") {
        var raw = global.localStorage.getItem(GHOST_CODEX_KEY);
        if (raw === null || raw === undefined || raw === "") {
          lastRawGhostCodexStr = "";
          memoryGhostCodex = [];
          return 0;
        }
        if (raw === lastRawGhostCodexStr) {
          return memoryGhostCodex.length;
        }
        var parsed = JSON.parse(raw);
        var clean = sanitizeGhostCodexList(parsed);
        lastRawGhostCodexStr = raw;
        memoryGhostCodex = clean;
        return clean.length;
      }
    } catch (err) {
      void err;
    }
    return memoryGhostCodex.length;
  }

  function recordGhostEncounter(scareId) {
    var norm = typeof scareId === "string" ? scareId.trim().toUpperCase() : "";
    var entry = GHOST_CODEX_MAP[norm] || null;
    var list = loadGhostCodex();
    if (!entry) {
      return {
        id: norm,
        entry: null,
        newlyUnlocked: false,
        count: list.length,
        total: GHOST_CODEX.length,
        list: list.slice()
      };
    }
    var newlyUnlocked = list.indexOf(norm) === -1;
    if (newlyUnlocked) {
      list.push(norm);
      memoryGhostCodex = list.slice();
      var serialized = JSON.stringify(list);
      lastRawGhostCodexStr = serialized;
      try {
        if (global.localStorage && typeof global.localStorage.setItem === "function") {
          global.localStorage.setItem(GHOST_CODEX_KEY, serialized);
        }
      } catch (err) {
        void err;
      }
    }
    return {
      id: norm,
      entry: entry,
      newlyUnlocked: newlyUnlocked,
      count: list.length,
      total: GHOST_CODEX.length,
      list: list.slice()
    };
  }

  function getGhostCodex() {
    var list = loadGhostCodex();
    return {
      count: list.length,
      total: GHOST_CODEX.length,
      list: list.slice(),
      entries: GHOST_CODEX
    };
  }

  var CRIMSON_CLUE_ORDER = [
    "blood_drag_trail",
    "autopsy_drain_blood",
    "wall_scratch_marks",
    "farewell_blood_altar"
  ];

  var CRIMSON_CLUES = {
    blood_drag_trail: {
      id: "blood_drag_trail",
      title: "冷廊北西岔口湿血拖痕",
      room: "corridor_b2",
      roomLabel: "B2 环形冷廊 · 北西岔口",
      location: "B2 环形冷廊 · 北西岔口",
      landmark: "丙号焚化炉防爆双开门外侧地面（西廊北拐角）",
      clueTag: "血证一 · 拖行掌印",
      sfx: "playBloodDrip",
      dreadBump: 0.16,
      subtitle: "冷廊北西拐角地砖上凝结着半干暗红血泥与五道指尖拖痕——有什么东西曾在昨夜自己拖行穿过走廊。",
      lore: "丙号焚化炉防爆门南侧外廊地砖上留有大片暗红湿血拖痕与血掌印，混杂冷霜碎屑与断片尸布，表明主煞在负四度深冷中仍维持着未凝固的渗血体液。"
    },
    autopsy_drain_blood: {
      id: "autopsy_drain_blood",
      title: "解剖排污口暗血倒灌",
      room: "autopsy_wash",
      roomLabel: "解剖洗消间",
      location: "解剖洗消间",
      landmark: "不锈钢解剖台旁地面排污地漏",
      clueTag: "血证二 · 逆流血水",
      sfx: "playBloodDrip",
      dreadBump: 0.18,
      subtitle: "铁篦下涌出的并非台风雨水——浓稠暗红血水顺着地漏逆向渗出，表面浮着几根湿冷长发。",
      lore: "解剖台旁地面不锈钢排污地漏缓慢泛起暗红泡沫，水温却低于冰点；老周旧录称阴水封井之夜，排污管会倒吐不肯入炉的煞血。"
    },
    wall_scratch_marks: {
      id: "wall_scratch_marks",
      title: "冷廊墙砖血腥指甲抓槽",
      room: "corridor_b2",
      roomLabel: "B2 环形冷廊 · 西廊中段",
      location: "B2 环形冷廊 · 西廊中段",
      landmark: "旧告别厅北侧暗门对面瓷砖墙面（齐眼高 1.5m）",
      clueTag: "血证三 · 齐高指痕",
      sfx: "playNailScrape",
      dreadBump: 0.20,
      subtitle: "湿冷瓷砖上刻着五道深至水泥层的染血指痕，断落的发黑指甲片仍死死嵌在砖缝里！",
      lore: "距地约一米五高的西廊中段内墙瓷砖被生生挠出五道平行血槽，墙根滴满暗红血渍，刮痕方向反复折返指向值班室钢门，像是某种巡猎前的记号。"
    },
    farewell_blood_altar: {
      id: "farewell_blood_altar",
      title: "旧告别厅红烛血渍供台",
      room: "farewell_hall",
      roomLabel: "旧告别厅 · 西南角",
      location: "旧告别厅 · 西南角",
      landmark: "灵台左侧靠西墙红烛血渍供桌",
      clueTag: "血证四 · 朱砂血蜡",
      sfx: "playBloodDrip",
      dreadBump: 0.18,
      subtitle: "白布供桌浸满融化的暗红蜡泪与疑似血迹的朱砂残印，烛火在无风处诡异倒伏。",
      lore: "旧告别厅西南角靠西墙的红烛供桌白布边缘渗出大片凝结的赤红蜡油与暗褐血渍，压着半张撕毁的丙炉旧录：逢血夜借窍，必验三铁证、焚真煞。"
    }
  };

  function normalizeModeId(rawMode) {
    if (typeof rawMode === "string") {
      var key = rawMode.trim().toLowerCase();
      if (Object.prototype.hasOwnProperty.call(MODES, key)) {
        return key;
      }
    }
    return "canonical";
  }

  function getModeSpec(modeId) {
    return MODES[normalizeModeId(modeId)] || MODES.canonical;
  }

  function countCrimsonClues(state) {
    if (!state || !state.flags || !state.flags.crimsonClues) return 0;
    var map = state.flags.crimsonClues;
    var n = 0;
    for (var i = 0; i < CRIMSON_CLUE_ORDER.length; i++) {
      if (map[CRIMSON_CLUE_ORDER[i]]) n += 1;
    }
    return n;
  }

  function normalizeDrawerId(rawId) {
    if (!rawId) return "#01";
    var str = String(rawId).trim();
    if (/^#0[1-6]$/.test(str)) return str;
    var m = str.match(/(\d)/);
    if (m) {
      var n = parseInt(m[1], 10);
      if (n >= 1 && n <= 6) return "#0" + n;
    }
    return "#01";
  }

  function getDrawerSpec(drawerId) {
    var norm = normalizeDrawerId(drawerId);
    for (var i = 0; i < DRAWERS.length; i++) {
      if (DRAWERS[i].id === norm) return DRAWERS[i];
    }
    return DRAWERS[0];
  }

  function getBreakerAmps(breaker) {
    if (!breaker) return 0;
    var total = 0;
    if (breaker.booth_lock_cctv) total += BREAKER_BUDGET.branches.booth_lock_cctv.amps;
    if (breaker.cold_compressor) total += BREAKER_BUDGET.branches.cold_compressor.amps;
    if (breaker.aux_uv_furnace) total += BREAKER_BUDGET.branches.aux_uv_furnace.amps;
    if (breaker.corridor_lighting) total += BREAKER_BUDGET.branches.corridor_lighting.amps;
    return total;
  }

  function createRunState(seedInput, options) {
    var opts = options || {};
    var modeId = normalizeModeId(
      opts.mode || (opts.seededRandom === true ? "seeded" : (opts.forceCanonical === true ? "canonical" : "canonical"))
    );
    var modeSpec = getModeSpec(modeId);
    var numericSeed = Number(seedInput);
    if (!Number.isFinite(numericSeed) || numericSeed <= 0) {
      numericSeed = META.defaultSeed;
    }
    numericSeed = Math.floor(numericSeed) >>> 0;

    var isCanonical = modeId === "canonical" || (modeId === "forensic" && opts.seededRandom !== true && numericSeed === META.defaultSeed);
    if (opts.forceCanonical === true && modeId !== "nightmare") {
      isCanonical = true;
    }
    var rngSeed = modeId === "nightmare" ? ((numericSeed ^ 0x517cc1b7) >>> 0) : numericSeed;
    var rng = mulberry32(rngSeed || META.defaultSeed);

    var hostDrawerId = META.defaultHostId;
    var uvOffset = 2372;
    var cabinetCode = "3194";

    if (!isCanonical) {
      var hostIdx = Math.floor(rng() * DRAWERS.length);
      hostDrawerId = DRAWERS[hostIdx].id;
      uvOffset = 1000 + Math.floor(rng() * 7900);
      cabinetCode = String(822 + uvOffset).padStart(4, "0");
    }

    var doorsState = {};
    for (var d = 0; d < DOORWAYS.length; d++) {
      var dw = DOORWAYS[d];
      var initOpen = Boolean(dw.initialOpen || dw.id === "D_B3_SHUTTER");
      doorsState[dw.id] = {
        id: dw.id,
        locked: Boolean(dw.initialLocked),
        open: initOpen,
        openProgress: initOpen ? 1 : 0,
        magLockRemaining: 0,
        magLockCooldown: 0,
        insideBolted: false
      };
    }

    var drawersState = {};
    for (var i = 0; i < DRAWERS.length; i++) {
      var dr = DRAWERS[i];
      var isHost = dr.id === hostDrawerId;
      var forensics = isHost ? dr.hostForensics : dr.normalForensics;
      drawersState[dr.id] = {
        id: dr.id,
        meshId: dr.meshId,
        isHost: isHost,
        pulled: false,
        pullProgress: 0,
        shroudStage: 0,
        inspectedHead: false,
        checkedAnkle: false,
        checkedUv: false,
        checkedMirror: false,
        checkedTemp: false,
        checkedAuscultation: false,
        measuredTempC: null,
        awakeEyeTriggered: false,
        a2MirrorTriggered: false,
        a3NeckSnapped: false,
        playerMarks: {
          livor: null,
          uvMirror: null,
          tempAudio: null,
          status: "unmarked"
        },
        intakeNoteResolved: isCanonical
          ? dr.intakeNote
          : (dr.id === "#04" ? "23:35 暴雨急送入库，本局主煞已轮换，封口与三联铁证须逐格亲检核验。" : dr.intakeNote),
        forensics: {
          livorLocation: forensics.livorLocation,
          livorIsStanding: forensics.livorIsStanding,
          uvNote: forensics.uvNote,
          uvHasBlackMeridians: forensics.uvHasBlackMeridians,
          mirrorNote: forensics.mirrorNote,
          mirrorHasBlackFrost: forensics.mirrorHasBlackFrost,
          tempC: forensics.tempC,
          auscultationType: forensics.auscultationType,
          auscultationNote: forensics.auscultationNote,
          inhaleOnly13s: forensics.inhaleOnly13s
        }
      };
    }

    return {
      version: 1,
      seed: numericSeed,
      mode: modeId,
      modeLabel: modeSpec.label,
      isCanonical: isCanonical,
      hostDrawerId: hostDrawerId,
      uvBaseCode: "0822",
      uvOffset: uvOffset,
      cabinetCode: cabinetCode,
      uvFormulaText: "0822 + " + String(uvOffset) + " = " + cabinetCode,
      act: 1,
      hour: 0,
      floor: 0,
      stamina: 100,
      clockStr: "00:00",
      elapsedSec: 0,
      act4DeadlineSec: modeSpec.act4DeadlineSec,
      act4RemainingSec: modeSpec.act4DeadlineSec,
      currentRoom: "guard_booth",
      inventory: ["item_flashlight"],
      boundSealDrawerId: null,
      gurneyDrawerId: null,
      gurneyInFurnace: false,
      crematedDrawerId: null,
      cremationCompleted: false,
      endingId: null,
      scaresTriggered: [],
      deathsCount: 0,
      uvParriesCount: 0,
      forensicShocksCount: 0,
      uvCharge: 0,
      hasUvCapacitorUpgrade: false,
      choices: {
        pumpZhou: null,
        dossier1996: null,
        finalPurge: null
      },
      chasesCompleted: {},
      breaker: {
        maxAmps: BREAKER_BUDGET.maxAmps,
        booth_lock_cctv: true,
        cold_compressor: true,
        aux_uv_furnace: false,
        corridor_lighting: true,
        overloaded: false
      },
      flags: {
        logbookRead: false,
        crtCheckedCams: [],
        coldKeyTaken: false,
        freonValveReset: false,
        checkedDrawers: [],
        crimsonClues: {},
        sideClues: {},
        drawer4Banged: false,
        washKeyTaken: false,
        washDoorUnlocked: false,
        drainCleared: false,
        farewellKeyTaken: false,
        coldWashUnlatched: false,
        washEastUnlatched: false,
        uvLampTaken: false,
        uvFirstCharged: false,
        mirrorTaken: false,
        cabinetOpened: false,
        archiveKeyTaken: false,
        archiveDoorUnlocked: false,
        dossier1996Taken: false,
        dossier1996Burned: false,
        tape01Played: false,
        b3StairKeyTaken: false,
        chase1Done: false,
        b3StairUnlocked: false,
        zhouFound: false,
        zhouSaved: false,
        b3DieselRunning: false,
        elevatorPowered: false,
        elevatorFloor: 1,
        chase2Done: false,
        farewellDoorUnlocked: false,
        intercomAnswered: false,
        farewellNorthUnlatched: false,
        brazierLit: false,
        brassStampTaken: false,
        furnaceKeyTaken: false,
        oldMorgueKeyTaken: false,
        oldMorgueUnlocked: false,
        tape02Played: false,
        drawer07Opened: false,
        chase3Done: false,
        sealStamped: false,
        furnacePowerInterlock: false,
        furnaceDoorUnlocked: false,
        valveASteps: 0,
        valveBSteps: 0,
        furnacePressureMPa: 0.0,
        furnaceRevoltActive: false,
        furnaceRevoltSuppressed: false,
        furnaceDoorSlammed: false,
        furnaceTempC: 24,
        stairHatchUnlocked: false,
        originUrnPurged: false,
        chase4Done: false,
        d1BetrayalActive: false,
        d1Survived: false,
        d3LedgerCorrupted: false,
        sixDrawersGaped: false
      },
      doors: doorsState,
      drawers: drawersState
    };
  }

  function hasItem(state, itemId) {
    return Boolean(state && Array.isArray(state.inventory) && state.inventory.indexOf(itemId) !== -1);
  }

  function countInspectedDrawers(state) {
    if (!state || !state.drawers) return 0;
    var n = 0;
    for (var i = 0; i < DRAWERS.length; i++) {
      var st = state.drawers[DRAWERS[i].id];
      if (st && (st.checkedAnkle || st.checkedUv || st.checkedMirror || st.checkedTemp || st.checkedAuscultation)) {
        n += 1;
      }
    }
    return n;
  }

  function countFullyVerifiedDrawers(state) {
    if (!state || !state.drawers) return 0;
    var n = 0;
    for (var i = 0; i < DRAWERS.length; i++) {
      var st = state.drawers[DRAWERS[i].id];
      if (st && st.checkedAnkle && (st.checkedUv || st.checkedMirror) && (st.checkedTemp || st.checkedAuscultation)) {
        n += 1;
      }
    }
    return n;
  }

  function getIncompleteDrawerIds(state) {
    var list = [];
    if (!state || !state.drawers) return list;
    for (var i = 0; i < DRAWERS.length; i++) {
      var id = DRAWERS[i].id;
      var st = state.drawers[id];
      if (!st || !st.checkedAnkle || !st.checkedUv || !st.checkedMirror || !st.checkedTemp || !st.checkedAuscultation) {
        list.push(id);
      }
    }
    return list;
  }

  function evaluateHintGate(state) {
    if (!state) return { gate: "G01", spec: HINT_GATES.G01, dynamicTier3: HINT_GATES.G01.tier3 };
    var f = state.flags || {};
    var gateId = "G01";
    if (!hasItem(state, "item_cold_key")) {
      gateId = "G01";
    } else if (state.doors && state.doors.D_COLD_MAIN && state.doors.D_COLD_MAIN.locked) {
      gateId = "G02";
    } else if (!f.washDoorUnlocked) {
      gateId = "G03";
    } else if (!f.drainCleared || (!f.uvFirstCharged && !(state.breaker && state.breaker.aux_uv_furnace && !state.breaker.overloaded))) {
      gateId = "G04";
    } else if (!f.cabinetOpened) {
      gateId = "G05";
    } else if (!f.chase1Done) {
      gateId = "G13";
    } else if (!f.chase2Done) {
      gateId = "G14";
    } else if (!f.farewellDoorUnlocked) {
      gateId = "G06";
    } else if (!f.brazierLit || !hasItem(state, "item_brass_stamp") || !hasItem(state, "item_furnace_key")) {
      gateId = "G07";
    } else if (!f.chase3Done) {
      gateId = "G15";
    } else if (!f.sealStamped || !state.boundSealDrawerId) {
      gateId = "G08";
    } else if (!f.furnaceDoorUnlocked) {
      gateId = "G09";
    } else if (!state.gurneyInFurnace) {
      gateId = "G10";
    } else if (state.cremationCompleted) {
      gateId = "G16";
    } else if (f.furnacePressureMPa < META.furnaceTargetMinMPa || f.furnacePressureMPa > META.furnaceTargetMaxMPa) {
      gateId = "G11";
    } else {
      gateId = "G12";
    }

    var spec = HINT_GATES[gateId];
    var dynamicTier3 = spec.tier3;

    if (gateId === "G05") {
      dynamicTier3 = "当前洗消间药柜修正算式（紫光照射水池瓷砖可显影）：基准 0822 + 修正 " + String(state.uvOffset) + " = 四位密码 " + String(state.cabinetCode) + "。拨好四轮打开药柜取空白封炉符、防潮火柴与东翼旧档证物室铁钥。";
    } else if (gateId === "G13") {
      if (f.dossier1996Taken) {
        dynamicTier3 = "已取得《1996 原始血卷》与 B3 步梯钥！立即沿暗红地面逃生箭头狂奔回南侧【值班监控室】按 [E] 拍下防爆电磁门锁甩脱追兵！";
      } else if (f.archiveDoorUnlocked && f.tape01Played) {
        dynamicTier3 = "已听完 1996 封井录音！拆封东桌《1996 封井原始血卷》取走 B3 步梯钥，并立刻做好向值班室冲刺逃亡的准备！";
      } else if (f.archiveDoorUnlocked) {
        dynamicTier3 = "已进入东翼旧档证物室！先按 [E] 播放桌上磁带 #01，再拆封东桌《1996 血卷》取走 B3 步梯钥并冲回值班室拍下电磁门锁！";
      }
    } else if (gateId === "G14") {
      if (!state.choices || !state.choices.pumpZhou) {
        dynamicTier3 = "① 沿北东廊打开 D_B2_STAIR 下折返步梯到达 B3 → ② 进南侧排涝泵房查看西墙【水密隔栅】后的活老周并完成泄压抉择 → ③ 拉响备用柴油机并合上货梯供电闸乘货梯升回 B2！";
      } else if (!f.b3DieselRunning) {
        dynamicTier3 = "已完成泵房泄压抉择！拉动泵房中央绿色【备用柴油发电机】启动供电，随后立刻合上东南墙货梯主闸并冲进东南重型货梯逃回 B2！";
      } else if (!f.elevatorPowered) {
        dynamicTier3 = "黑水司炉已苏醒！冲向泵房东南墙合上【重型货梯主供电闸】，随后沿 B3 南廊冲进东南角重型货梯升回 B2！";
      } else {
        dynamicTier3 = "重型运尸货梯已通电！沿 B3 南廊冲进东南角货梯轿厢按 [E] 强行升回 B2（也可经东北折返步梯逃上 B2）！";
      }
    } else if (gateId === "G06") {
      var inspectedNow = countInspectedDrawers(state);
      if (inspectedNow < 3) {
        dynamicTier3 = "回 B2 一号冷库完成至少 3 具冷柜的法医查验（当前已完成 " + String(inspectedNow) + " / 3，查完请顺手关严柜门），达标后即可持【旧告别厅黄铜挂锁钥】去西廊开启 D_FAREWELL_SOUTH。";
      } else {
        dynamicTier3 = "已完成 " + String(inspectedNow) + " 具遗体查验！立即持【旧告别厅黄铜挂锁钥】前往 B2 西段冷廊南侧开启 D_FAREWELL_SOUTH！";
      }
    } else if (gateId === "G15") {
      if (f.drawer07Opened) {
        dynamicTier3 = "第七格禁区真相已揭晓！立即钻入西侧【骨灰窖通风暗道】、经过西廊时按 [E] 猛拉防火卷帘阻敌 4 秒，随后冲上东北折返步梯（或乘重型货梯）逃回 B2！";
      } else if (f.oldMorgueUnlocked) {
        dynamicTier3 = "已进入 1996 封存旧冷库！先播放老周忏悔磁带 #02，再撬开最里侧焊封的【第七格冷柜 #07】并做好向西侧骨灰窖暗道突围的准备！";
      }
    } else if (gateId === "G08") {
      var missing = getIncompleteDrawerIds(state);
      if (missing.length > 0) {
        dynamicTier3 = spec.tier3 + " 当前尚未做满全部三联检查的冷柜：" + missing.join("、") + "（切勿盲猜，唯有同时满足直立脚踝尸斑 + 紫光黑脉/口咽黑霜 + 逆温超 +9.5°C 且 13 秒单向吸气的才是唯一主煞）。";
      } else {
        dynamicTier3 = "六格冷柜已全部核验完毕！翻开 [Tab] 法医勘验夹板对照三项阳性记录，前往旧告别厅火盆盖印绑定唯一主煞编号。";
      }
    } else if (gateId === "G09") {
      var furnacePowered = Boolean(state.breaker && state.breaker.aux_uv_furnace && !state.breaker.overloaded);
      dynamicTier3 = furnacePowered
        ? "丙炉排风联锁已通电！立即持【丙号炉重型机械钥】与【已开印封炉符】前往北廊西端打开 D_FURNACE_MAIN 防爆双开门（进入 03:00 终局决死）。"
        : spec.tier3;
    } else if (gateId === "G16") {
      if (state.choices && state.choices.finalPurge === "purge_b3_urn" && !f.originUrnPurged) {
        dynamicTier3 = "携蘸满丙炉阳火的镇煞铜印下 B3 西翼【骨灰窖】对【1996 源头怨匣】按 [E] 砸碎销毁，随后沿暗红逃生箭头冲回 B2 丙号炉室东北角 D_STAIR_HATCH 登阶脱险！";
      } else {
        dynamicTier3 = "丙号炉室东北角 D_STAIR_HATCH 绿灯已亮！沿暗红地面逃生箭头全速狂奔冲出【B2 应急排烟逃生步梯】迎接破晓！";
      }
    }

    return {
      gate: gateId,
      spec: spec,
      dynamicTier3: dynamicTier3
    };
  }

  function formatActClock(state) {
    if (!state) return "00:00";
    var actNum = Number(state.act) || 1;
    if (actNum >= 5) {
      var deadline = typeof state.act4DeadlineSec === "number" && state.act4DeadlineSec > 0
        ? state.act4DeadlineSec
        : META.act4DeadlineSec;
      var rem = Math.max(0, Math.min(deadline, state.act4RemainingSec));
      var elapsedLate = deadline - rem;
      var baseMins = actNum >= 6 ? 40 : 0;
      var spanMins = actNum >= 6 ? 19 : 39;
      var mins = Math.min(59, baseMins + Math.floor((elapsedLate / Math.max(1, deadline)) * spanMins));
      return "03:" + String(mins).padStart(2, "0");
    }
    var clocks = ["00:00", "01:00", "01:45", "02:15", "03:00", "03:40"];
    return clocks[Math.max(0, Math.min(clocks.length - 1, actNum - 1))] || "00:00";
  }

  function computeDebriefSummary(state, opts) {
    var info = opts || {};
    var st = state || {};
    var modeId = normalizeModeId(info.mode || st.mode || (st.isCanonical === false ? "seeded" : "canonical"));
    var modeSpec = getModeSpec(modeId);
    var endingId = info.endingId || st.endingId || "ENDING_DESPAIR_0400";
    var hostId = info.hostDrawerId || st.hostDrawerId || META.defaultHostId;
    var cremId = info.crematedDrawerId !== undefined ? info.crematedDrawerId : (st.crematedDrawerId || null);
    var verifiedCount = countFullyVerifiedDrawers(st);
    var cluesCount = countCrimsonClues(st);
    var deaths = Math.max(0, Number(st.deathsCount) || 0);
    var shocks = Math.max(0, Number(st.forensicShocksCount) || 0);
    var uvParries = Math.max(0, Number(st.uvParriesCount) || 0);
    var elapsed = Math.max(0, Number(st.elapsedSec) || 0);

    var score = 0;
    var rank = "C";
    var isGoodEnd = endingId === "ENDING_TRUE" || endingId === "ENDING_TRUE_PURGE" || endingId === "ENDING_TRUTH_SACRIFICE";
    if (isGoodEnd) {
      score = (endingId === "ENDING_TRUE_PURGE" ? 78 : (endingId === "ENDING_TRUE" ? 68 : 64)) + modeSpec.scoreBonus + verifiedCount * 4 + cluesCount * 4;
      if (st.flags && st.flags.zhouSaved) score += 6;
      if (st.flags && st.flags.originUrnPurged) score += 10;
      if (deaths === 0 && shocks === 0) {
        score += 14;
      } else {
        score -= deaths * 12 + shocks * 5;
      }
      if (uvParries > 0) score += 6;
      if (elapsed > 0 && elapsed <= 1800) score += 6;
      if (score >= 96) rank = "S";
      else if (score >= 80) rank = "A";
      else if (score >= 64) rank = "B";
      else rank = "C";
    } else if (endingId === "ENDING_BAD_WRONG_BODY") {
      score = Math.min(45, 22 + verifiedCount * 3 + cluesCount * 2);
      rank = "C";
    } else {
      score = Math.min(38, 14 + verifiedCount * 3 + cluesCount * 2);
      rank = "C";
    }

    var badges = [];
    if (endingId === "ENDING_TRUE_PURGE") {
      badges.push("彻底断根");
    }
    if (st.flags && st.flags.zhouSaved && isGoodEnd) {
      badges.push("老周生还");
    }
    if (isGoodEnd && deaths === 0 && shocks === 0) {
      badges.push("零死亡生还");
    }
    if (isGoodEnd && modeId === "nightmare") {
      badges.push("血夜破晓");
    }
    if (verifiedCount >= DRAWERS.length && cluesCount >= CRIMSON_CLUE_ORDER.length) {
      badges.push("全物证勘验");
    } else if (cluesCount >= CRIMSON_CLUE_ORDER.length) {
      badges.push("血证全收");
    }
    if (uvParries >= 1) {
      badges.push("紫光镇煞");
    }
    if (st.chasesCompleted && Object.keys(st.chasesCompleted).length >= 4) {
      badges.push("绝境逃亡者");
    }
    if (isGoodEnd && deaths === 0 && modeId === "nightmare") {
      badges.push("铁胆无伤");
    }
    if (isGoodEnd && modeId === "forensic" && verifiedCount >= DRAWERS.length) {
      badges.push("首席法医");
    }

    return {
      endingId: endingId,
      hostDrawerId: hostId,
      crematedDrawerId: cremId,
      mode: modeId,
      modeLabel: modeSpec.label,
      rank: rank,
      score: Math.max(0, Math.round(score)),
      badges: badges,
      verifiedDrawers: verifiedCount,
      crimsonCluesCount: cluesCount,
      deathsCount: deaths,
      elapsedSec: Math.round(elapsed)
    };
  }

  var StorySpec = {
    META: META,
    Z_INDEX: Z_INDEX,
    ASSETS: ASSETS,
    MODES: MODES,
    GHOST_CODEX_KEY: GHOST_CODEX_KEY,
    GHOST_CODEX: GHOST_CODEX,
    CRIMSON_CLUES: CRIMSON_CLUES,
    CRIMSON_CLUE_ORDER: CRIMSON_CLUE_ORDER,
    ROOMS: ROOMS,
    ROOM_META: ROOM_META,
    ROOM_BOUNDS: ROOM_BOUNDS,
    PARTITION_WALLS: PARTITION_WALLS,
    DOORWAYS: DOORWAYS,
    CCTV_CAMERAS: CCTV_CAMERAS,
    HIDE_SPOTS: HIDE_SPOTS,
    ACTS: ACTS,
    BREAKER_BUDGET: BREAKER_BUDGET,
    DRAWERS: DRAWERS,
    ITEMS: ITEMS,
    NOTES: NOTES,
    TAPES: TAPES,
    CHOICES: CHOICES,
    CHASES: CHASES,
    SCARES: SCARES,
    ENDINGS: ENDINGS,
    HINT_GATES: HINT_GATES,
    HINTS: HINT_GATES,
    mulberry32: mulberry32,
    normalizeModeId: normalizeModeId,
    getModeSpec: getModeSpec,
    countCrimsonClues: countCrimsonClues,
    normalizeDrawerId: normalizeDrawerId,
    getDrawerSpec: getDrawerSpec,
    getBreakerAmps: getBreakerAmps,
    createRunState: createRunState,
    hasItem: hasItem,
    countInspectedDrawers: countInspectedDrawers,
    countFullyVerifiedDrawers: countFullyVerifiedDrawers,
    getIncompleteDrawerIds: getIncompleteDrawerIds,
    evaluateHintGate: evaluateHintGate,
    formatActClock: formatActClock,
    computeDebriefSummary: computeDebriefSummary,
    loadGhostCodex: loadGhostCodex,
    getGhostCodexCount: getGhostCodexCount,
    recordGhostEncounter: recordGhostEncounter,
    getGhostCodex: getGhostCodex
  };

  root.StorySpec = StorySpec;
  root.Data = StorySpec;
})(typeof window !== "undefined" ? window : globalThis);
