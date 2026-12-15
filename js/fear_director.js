(function (global) {
  "use strict";

  var NS = global.MorgueB2 = global.MorgueB2 || {};

  var FIXED_DT = 0.1;

  var MODE_FALLBACKS = {
    canonical: { id: "canonical", directorStyle: "choreographed", nightmare: false, nonLethal: false, crimsonBaseline: 0.06, pressureMult: 1.0, stalkSpeedMult: 1.0, breathRecoveryMult: 1.0, anomalyFreqMult: 1.0 },
    seeded: { id: "seeded", directorStyle: "chaotic", nightmare: false, nonLethal: false, crimsonBaseline: 0.12, pressureMult: 1.05, stalkSpeedMult: 1.04, breathRecoveryMult: 1.0, anomalyFreqMult: 1.15 },
    nightmare: { id: "nightmare", directorStyle: "chaotic", nightmare: true, nonLethal: false, crimsonBaseline: 0.38, pressureMult: 1.28, stalkSpeedMult: 1.28, breathRecoveryMult: 0.68, anomalyFreqMult: 1.85 },
    forensic: { id: "forensic", directorStyle: "choreographed", nightmare: false, nonLethal: true, crimsonBaseline: 0.14, pressureMult: 0.85, stalkSpeedMult: 0.90, breathRecoveryMult: 1.25, anomalyFreqMult: 1.05 }
  };

  function resolveModeConfig(rawMode) {
    var key = typeof rawMode === "string" ? rawMode.trim().toLowerCase() : "canonical";
    if (NS.StorySpec && NS.StorySpec.MODES && NS.StorySpec.MODES[key]) {
      return NS.StorySpec.MODES[key];
    }
    return MODE_FALLBACKS[key] || MODE_FALLBACKS.canonical;
  }

  var STAGE_NAMES = [
    "Stage0_Dormant",
    "Stage1_Tell",
    "Stage2_Stalking",
    "Stage3_Breach"
  ];

  var ACT_PRESSURE_RATES = {
    1: 2.6,
    2: 3.6,
    3: 4.4,
    4: 5.2,
    5: 6.4,
    6: 7.4
  };

  var ROOM_NODES = {
    guard_booth: {
      id: "guard_booth",
      center: { x: 0.0, y: 0.0, z: 9.8 },
      neighbors: ["corridor_b2"]
    },
    corridor_b2: {
      id: "corridor_b2",
      center: { x: -5.4, y: 0.0, z: 1.2 },
      neighbors: ["guard_booth", "cold_storage", "autopsy_wash", "farewell_hall", "furnace_room", "archive_room", "b2_b3_stairwell", "b2_b3_elevator"]
    },
    cold_storage: {
      id: "cold_storage",
      center: { x: 0.0, y: 0.0, z: -2.2 },
      neighbors: ["corridor_b2", "autopsy_wash"]
    },
    autopsy_wash: {
      id: "autopsy_wash",
      center: { x: 0.0, y: 0.0, z: 2.75 },
      neighbors: ["corridor_b2", "cold_storage"]
    },
    farewell_hall: {
      id: "farewell_hall",
      center: { x: -9.8, y: 0.0, z: 0.0 },
      neighbors: ["corridor_b2"]
    },
    furnace_room: {
      id: "furnace_room",
      center: { x: -4.4, y: 0.0, z: -10.6 },
      neighbors: ["corridor_b2"]
    },
    archive_room: {
      id: "archive_room",
      center: { x: 9.7, y: 0.0, z: 1.5 },
      neighbors: ["corridor_b2"]
    },
    b2_b3_stairwell: {
      id: "b2_b3_stairwell",
      center: { x: 8.7, y: -2.1, z: -4.8 },
      neighbors: ["corridor_b2", "b3_corridor"]
    },
    b2_b3_elevator: {
      id: "b2_b3_elevator",
      center: { x: 8.2, y: -4.2, z: 6.4 },
      neighbors: ["corridor_b2", "b3_corridor"]
    },
    b3_corridor: {
      id: "b3_corridor",
      center: { x: 0.0, y: -4.2, z: 6.4 },
      neighbors: ["b2_b3_stairwell", "b2_b3_elevator", "b3_pump_room", "b3_old_morgue", "b3_ash_vault"]
    },
    b3_pump_room: {
      id: "b3_pump_room",
      center: { x: 0.0, y: -4.2, z: 2.7 },
      neighbors: ["b3_corridor"]
    },
    b3_old_morgue: {
      id: "b3_old_morgue",
      center: { x: 0.0, y: -4.2, z: -2.3 },
      neighbors: ["b3_corridor"]
    },
    b3_ash_vault: {
      id: "b3_ash_vault",
      center: { x: -9.3, y: -4.2, z: -0.6 },
      neighbors: ["b3_corridor"]
    }
  };

  var DOOR_ANCHORS = {
    "guard_booth|corridor_b2": { x: 0.0, y: 0.0, z: 7.45 },
    "corridor_b2|cold_storage": { x: 2.3, y: 0.0, z: -5.0 },
    "corridor_b2|autopsy_wash": { x: -2.2, y: 0.0, z: 5.0 },
    "cold_storage|autopsy_wash": { x: 2.2, y: 0.0, z: 0.5 },
    "corridor_b2|farewell_hall": { x: -6.8, y: 0.0, z: 2.4 },
    "corridor_b2|furnace_room": { x: -5.2, y: 0.0, z: -7.8 }
  };

  var DRAWER_WORLD_POS = {
    "#01": { x: -1.78, y: 1.32, z: -3.80 },
    "#02": { x: -1.78, y: 1.32, z: -2.50 },
    "#03": { x: -1.78, y: 1.32, z: -1.20 },
    "#04": { x: -1.78, y: 0.58, z: -3.80 },
    "#05": { x: -1.78, y: 0.58, z: -2.50 },
    "#06": { x: -1.78, y: 0.58, z: -1.20 }
  };
  var DRAWER_04_POS = DRAWER_WORLD_POS["#04"];
  var COLD_SAFE_SPAWNS = [
    { x: 2.30, y: 0.0, z: -4.40 },
    { x: 2.60, y: 0.0, z: -0.40 },
    { x: -1.18, y: 0.0, z: -3.80 },
    { x: -1.18, y: 0.0, z: -1.20 }
  ];
  var CORRIDOR_CORNER_SPAWNS = [
    { x: -5.4, y: 0.0, z: -6.4 },
    { x: 5.4, y: 0.0, z: -6.4 },
    { x: -5.4, y: 0.0, z: 6.4 },
    { x: 5.4, y: 0.0, z: 6.4 }
  ];
  var FAREWELL_PORTRAIT_POS = { x: -12.5, y: 1.65, z: 0.0 };
  var FROSTED_GLASS_POS = { x: -0.6, y: 1.75, z: 0.5 };
  var WASH_DRAIN_POS = { x: 1.8, y: 0.02, z: 3.6 };
  var FAREWELL_SOUTH_DOOR_POS = { x: -6.8, y: 1.88, z: 2.4 };
  var DOOR_SLIVER_POS = {
    D_FAREWELL_SOUTH: { x: -6.66, y: 1.88, z: 2.40 },
    D_FAREWELL_NORTH: { x: -6.66, y: 1.88, z: -2.80 },
    D_COLD_MAIN: { x: 2.30, y: 1.88, z: -4.86 },
    D_COLD_WASH: { x: 2.20, y: 1.88, z: 0.64 },
    D_WASH_SOUTH: { x: -2.20, y: 1.88, z: 5.14 },
    D_WASH_EAST: { x: 3.86, y: 1.88, z: 2.80 },
    D_BOOTH: { x: 0.0, y: 1.88, z: 7.66 }
  };
  var CORRIDOR_SILHOUETTE_HOPS = [
    { x: -5.4, y: 0.0, z: 0.8 },
    { x: -5.4, y: 0.0, z: -3.8 },
    { x: -5.4, y: 0.0, z: 4.2 },
    { x: -2.2, y: 0.0, z: 6.4 }
  ];
  var B2_CORRIDOR_CANDIDATES = [
    { x: -5.4, y: 0.0, z: 6.4 },
    { x: -5.4, y: 0.0, z: 2.2 },
    { x: -5.4, y: 0.0, z: -2.6 },
    { x: -5.4, y: 0.0, z: -6.4 },
    { x: 0.0, y: 0.0, z: -6.4 },
    { x: 5.4, y: 0.0, z: -2.2 },
    { x: 5.4, y: 0.0, z: 3.0 },
    { x: 3.2, y: 0.0, z: 6.4 }
  ];

  var SCARE_CATALOG = {
    A1: { id: "A1", category: "A", name: "Peel Gaze", oncePerRun: true, minAct: 1, bpmSpike: 24, room: "cold_storage" },
    A2: { id: "A2", category: "A", name: "Laryngeal Mirror Chin", oncePerRun: true, minAct: 2, bpmSpike: 28, room: "cold_storage" },
    A3: { id: "A3", category: "A", name: "Under-Sheet Cervical Snap", oncePerRun: true, minAct: 1, bpmSpike: 22, room: "cold_storage" },
    A4: { id: "A4", category: "A", name: "Gasket Rim Fingers", oncePerRun: true, minAct: 1, bpmSpike: 22, room: "cold_storage" },
    B1: { id: "B1", category: "B", name: "Door-Sliver Eye 1.88m", oncePerRun: true, minAct: 1, bpmSpike: 22, room: "corridor_b2" },
    B2: { id: "B2", category: "B", name: "Corridor Shroud Teleport", oncePerRun: true, minAct: 1, bpmSpike: 26, room: "corridor_b2" },
    B3: { id: "B3", category: "B", name: "Frosted-Glass Wet Palms", oncePerRun: true, minAct: 2, bpmSpike: 30, room: "autopsy_wash" },
    B4: { id: "B4", category: "B", name: "UV Barefoot Trail 15cm", oncePerRun: true, minAct: 2, bpmSpike: 20, room: "corridor_b2" },
    C1: { id: "C1", category: "C", name: "Extra Two Barefoot Steps", oncePerRun: true, minAct: 1, bpmSpike: 26, room: "corridor_b2" },
    C2: { id: "C2", category: "C", name: "Intercom Delayed Breath", oncePerRun: true, minAct: 2, bpmSpike: 24, room: "farewell_hall" },
    C3: { id: "C3", category: "C", name: "Cold-Drawer 04 Bang & Scrape", oncePerRun: true, minAct: 1, bpmSpike: 24, room: "cold_storage" },
    C4: { id: "C4", category: "C", name: "Vacuum 2.5s Dead-Air Drop", oncePerRun: true, minAct: 1, bpmSpike: 22, room: "any" },
    D1: { id: "D1", category: "D", name: "CAM-04 Behind-Chair Betrayal", oncePerRun: true, minAct: 2, bpmSpike: 32, room: "guard_booth" },
    D2: { id: "D2", category: "D", name: "5s Dead-Frame CCTV Lie", oncePerRun: true, minAct: 2, bpmSpike: 24, room: "guard_booth" },
    D3: { id: "D3", category: "D", name: "Ledger Line 07 Bleed", oncePerRun: true, minAct: 2, bpmSpike: 26, room: "any" },
    D4: { id: "D4", category: "D", name: "Farewell Portrait Gaze", oncePerRun: true, minAct: 2, bpmSpike: 20, room: "farewell_hall" },
    E1: { id: "E1", category: "E", name: "Act 5 Furnace Rail Revolt", oncePerRun: false, minAct: 5, bpmSpike: 38, room: "furnace_room" },
    E2: { id: "E2", category: "E", name: "Stage 3 Drawer/Corridor Breach", oncePerRun: false, minAct: 1, bpmSpike: 45, room: "any" },
    E3: { id: "E3", category: "E", name: "Stage 3 Booth Overload Breach", oncePerRun: false, minAct: 2, bpmSpike: 45, room: "guard_booth" },
    E4: { id: "E4", category: "E", name: "04:00 Seventh Drawer Burial", oncePerRun: false, minAct: 1, bpmSpike: 40, room: "any" },
    F1: { id: "F1", category: "F", name: "Archive Blackout Chase", oncePerRun: true, minAct: 2, bpmSpike: 34, room: "archive_room" },
    F2: { id: "F2", category: "F", name: "B3 Black-Water Stoker Rise", oncePerRun: true, minAct: 3, bpmSpike: 36, room: "b3_pump_room" },
    F3: { id: "F3", category: "F", name: "1996 Old Morgue Tunnel Chase", oncePerRun: true, minAct: 4, bpmSpike: 36, room: "b3_old_morgue" },
    F4: { id: "F4", category: "F", name: "Dual-Floor Final Pursuit", oncePerRun: true, minAct: 6, bpmSpike: 40, room: "b3_ash_vault" }
  };
  var TOTAL_SCARES_COUNT = Object.keys(SCARE_CATALOG).length;

  var CHASE_B3_Y = -4.20;
  var CHASE_SHUTTER_DOORS = { D_SHUTTER_SE: true, D_SHUTTER_NE: true, D_B3_SHUTTER: true };
  var CHASE_ELEV_DOORS = { D_B2_ELEVATOR: true, D_B3_ELEVATOR: true };

  var CHASE_DOOR_CENTERS = {
    D_BOOTH: { x: 0.00, y: 0, z: 7.80 },
    D_COLD_MAIN: { x: 2.30, y: 0, z: -5.00 },
    D_WASH_SOUTH: { x: -2.20, y: 0, z: 5.00 },
    D_COLD_WASH: { x: 2.20, y: 0, z: 0.50 },
    D_SHUTTER_SE: { x: 3.88, y: 0, z: 6.40 },
    D_WASH_EAST: { x: 4.00, y: 0, z: 2.80 },
    D_FAREWELL_SOUTH: { x: -6.80, y: 0, z: 2.40 },
    D_FAREWELL_NORTH: { x: -6.80, y: 0, z: -2.80 },
    D_SHUTTER_NE: { x: 3.88, y: 0, z: -6.40 },
    D_FURNACE_MAIN: { x: -5.20, y: 0, z: -7.80 },
    D_ARCHIVE_DOOR: { x: 6.80, y: 0, z: 1.20 },
    D_B2_STAIR: { x: 6.80, y: 0, z: -6.90 },
    D_B3_PUMP: { x: 0.00, y: CHASE_B3_Y, z: 5.00 },
    D_B3_OLD_MORGUE: { x: 0.00, y: CHASE_B3_Y, z: -5.00 },
    D_B3_ASH_VAULT: { x: -6.80, y: CHASE_B3_Y, z: 1.60 },
    D_B3_TUNNEL_EXIT: { x: -6.80, y: CHASE_B3_Y, z: -3.40 },
    D_B3_SHUTTER: { x: -5.40, y: CHASE_B3_Y, z: -1.00 }
  };

  var CHASE_REGIONS = [
    { id: "guard_booth", sub: "guard_booth", floor: 0, xMin: -3.20, xMax: 3.20, zMin: 7.80, zMax: 11.80 },
    { id: "corridor_b2", sub: "C_SOUTH_W", floor: 0, xMin: -6.80, xMax: 3.88, zMin: 5.00, zMax: 7.80 },
    { id: "corridor_b2", sub: "C_SOUTH_E", floor: 0, xMin: 3.88, xMax: 6.80, zMin: 5.00, zMax: 7.80 },
    { id: "corridor_b2", sub: "C_WEST", floor: 0, xMin: -6.80, xMax: -4.00, zMin: -5.00, zMax: 5.00 },
    { id: "corridor_b2", sub: "C_NORTH_W", floor: 0, xMin: -6.80, xMax: 3.88, zMin: -7.80, zMax: -5.00 },
    { id: "corridor_b2", sub: "C_NORTH_E", floor: 0, xMin: 3.88, xMax: 6.80, zMin: -7.80, zMax: -5.00 },
    { id: "corridor_b2", sub: "C_EAST", floor: 0, xMin: 4.00, xMax: 6.80, zMin: -5.00, zMax: 5.00 },
    { id: "cold_storage", sub: "cold_storage", floor: 0, xMin: -4.00, xMax: 4.00, zMin: -5.00, zMax: 0.50 },
    { id: "autopsy_wash", sub: "autopsy_wash", floor: 0, xMin: -4.00, xMax: 4.00, zMin: 0.50, zMax: 5.00 },
    { id: "farewell_hall", sub: "farewell_hall", floor: 0, xMin: -12.80, xMax: -6.80, zMin: -4.50, zMax: 4.50 },
    { id: "furnace_room", sub: "furnace_room", floor: 0, xMin: -9.60, xMax: 0.80, zMin: -14.80, zMax: -7.80 },
    { id: "archive_room", sub: "archive_room", floor: 0, xMin: 6.80, xMax: 12.60, zMin: -1.60, zMax: 4.60 },
    { id: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 0, xMin: 6.80, xMax: 10.60, zMin: -7.80, zMax: -2.00 },
    { id: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 1, xMin: 6.80, xMax: 10.60, zMin: -7.80, zMax: -2.00 },
    { id: "b3_corridor", sub: "B3_SOUTH", floor: 1, xMin: -6.80, xMax: 6.80, zMin: 5.00, zMax: 7.80 },
    { id: "b3_corridor", sub: "B3_WEST_N", floor: 1, xMin: -6.80, xMax: -4.00, zMin: -5.00, zMax: -1.00 },
    { id: "b3_corridor", sub: "B3_WEST_S", floor: 1, xMin: -6.80, xMax: -4.00, zMin: -1.00, zMax: 5.00 },
    { id: "b3_corridor", sub: "B3_NORTH", floor: 1, xMin: -6.80, xMax: 6.80, zMin: -7.80, zMax: -5.00 },
    { id: "b3_corridor", sub: "B3_EAST", floor: 1, xMin: 4.00, xMax: 6.80, zMin: -5.00, zMax: 5.00 },
    { id: "b3_pump_room", sub: "b3_pump_room", floor: 1, xMin: -4.00, xMax: 4.00, zMin: 0.40, zMax: 5.00 },
    { id: "b3_old_morgue", sub: "b3_old_morgue", floor: 1, xMin: -4.00, xMax: 4.00, zMin: -5.00, zMax: 0.40 },
    { id: "b3_ash_vault", sub: "b3_ash_vault", floor: 1, xMin: -11.80, xMax: -6.80, zMin: -4.80, zMax: 3.60 }
  ];

  var CHASE_NAV_NODES = {
    booth_center: { id: "booth_center", zone: "guard_booth", sub: "guard_booth", floor: 0, x: 0.00, y: 0, z: 9.75 },
    booth_door_in: { id: "booth_door_in", zone: "guard_booth", sub: "guard_booth", floor: 0, x: 0.00, y: 0, z: 8.55 },
    cor_s_booth: { id: "cor_s_booth", zone: "corridor_b2", sub: "C_SOUTH_W", floor: 0, x: 0.00, y: 0, z: 6.45 },
    cor_s_wash: { id: "cor_s_wash", zone: "corridor_b2", sub: "C_SOUTH_W", floor: 0, x: -2.20, y: 0, z: 6.35 },
    cor_s_sw: { id: "cor_s_sw", zone: "corridor_b2", sub: "C_SOUTH_W", floor: 0, x: -5.40, y: 0, z: 6.35 },
    cor_s_se_w: { id: "cor_s_se_w", zone: "corridor_b2", sub: "C_SOUTH_W", floor: 0, x: 2.90, y: 0, z: 6.40 },
    cor_s_se_e: { id: "cor_s_se_e", zone: "corridor_b2", sub: "C_SOUTH_E", floor: 0, x: 5.40, y: 0, z: 6.40 },
    cor_w_fare_s: { id: "cor_w_fare_s", zone: "corridor_b2", sub: "C_WEST", floor: 0, x: -5.40, y: 0, z: 2.40 },
    cor_w_mid: { id: "cor_w_mid", zone: "corridor_b2", sub: "C_WEST", floor: 0, x: -5.40, y: 0, z: 0.00 },
    cor_w_fare_n: { id: "cor_w_fare_n", zone: "corridor_b2", sub: "C_WEST", floor: 0, x: -5.40, y: 0, z: -2.80 },
    cor_n_nw: { id: "cor_n_nw", zone: "corridor_b2", sub: "C_NORTH_W", floor: 0, x: -5.20, y: 0, z: -6.40 },
    cor_n_mid: { id: "cor_n_mid", zone: "corridor_b2", sub: "C_NORTH_W", floor: 0, x: -1.40, y: 0, z: -6.40 },
    cor_n_cold: { id: "cor_n_cold", zone: "corridor_b2", sub: "C_NORTH_W", floor: 0, x: 2.30, y: 0, z: -6.35 },
    cor_n_ne_e: { id: "cor_n_ne_e", zone: "corridor_b2", sub: "C_NORTH_E", floor: 0, x: 5.40, y: 0, z: -6.75 },
    cor_e_wash: { id: "cor_e_wash", zone: "corridor_b2", sub: "C_EAST", floor: 0, x: 5.40, y: 0, z: 2.80 },
    cor_e_arch: { id: "cor_e_arch", zone: "corridor_b2", sub: "C_EAST", floor: 0, x: 5.40, y: 0, z: 1.20 },
    cor_e_mid: { id: "cor_e_mid", zone: "corridor_b2", sub: "C_EAST", floor: 0, x: 5.40, y: 0, z: -2.20 },
    cold_door_in: { id: "cold_door_in", zone: "cold_storage", sub: "cold_storage", floor: 0, x: 2.30, y: 0, z: -4.15 },
    cold_center: { id: "cold_center", zone: "cold_storage", sub: "cold_storage", floor: 0, x: 1.50, y: 0, z: -2.20 },
    cold_west: { id: "cold_west", zone: "cold_storage", sub: "cold_storage", floor: 0, x: -0.45, y: 0, z: -2.20 },
    cold_south_door: { id: "cold_south_door", zone: "cold_storage", sub: "cold_storage", floor: 0, x: 2.20, y: 0, z: -0.25 },
    wash_south_in: { id: "wash_south_in", zone: "autopsy_wash", sub: "autopsy_wash", floor: 0, x: -2.20, y: 0, z: 4.10 },
    wash_center: { id: "wash_center", zone: "autopsy_wash", sub: "autopsy_wash", floor: 0, x: -0.60, y: 0, z: 2.55 },
    wash_north_door: { id: "wash_north_door", zone: "autopsy_wash", sub: "autopsy_wash", floor: 0, x: 2.20, y: 0, z: 1.35 },
    wash_east_in: { id: "wash_east_in", zone: "autopsy_wash", sub: "autopsy_wash", floor: 0, x: 3.15, y: 0, z: 2.80 },
    fare_south_in: { id: "fare_south_in", zone: "farewell_hall", sub: "farewell_hall", floor: 0, x: -7.75, y: 0, z: 2.40 },
    fare_center: { id: "fare_center", zone: "farewell_hall", sub: "farewell_hall", floor: 0, x: -8.10, y: 0, z: 0.00 },
    fare_north_in: { id: "fare_north_in", zone: "farewell_hall", sub: "farewell_hall", floor: 0, x: -7.75, y: 0, z: -2.80 },
    furn_door_in: { id: "furn_door_in", zone: "furnace_room", sub: "furnace_room", floor: 0, x: -5.20, y: 0, z: -8.65 },
    furn_center: { id: "furn_center", zone: "furnace_room", sub: "furnace_room", floor: 0, x: -4.40, y: 0, z: -10.35 },
    furn_east: { id: "furn_east", zone: "furnace_room", sub: "furnace_room", floor: 0, x: -0.65, y: 0, z: -11.35 },
    archive_in: { id: "archive_in", zone: "archive_room", sub: "archive_room", floor: 0, x: 7.80, y: 0, z: 1.20 },
    archive_center: { id: "archive_center", zone: "archive_room", sub: "archive_room", floor: 0, x: 9.85, y: 0, z: 1.50 },
    stair_b2_top: { id: "stair_b2_top", zone: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 0, x: 7.75, y: 0, z: -6.90 },
    stair_f1_mid: { id: "stair_f1_mid", zone: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 0, x: 7.75, y: -1.05, z: -4.65 },
    stair_mid_w: { id: "stair_mid_w", zone: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 0, x: 7.75, y: -2.10, z: -2.65 },
    stair_mid_e: { id: "stair_mid_e", zone: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 1, x: 9.65, y: -2.10, z: -2.65 },
    stair_f2_mid: { id: "stair_f2_mid", zone: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 1, x: 9.65, y: -3.15, z: -4.65 },
    stair_b3_bot_e: { id: "stair_b3_bot_e", zone: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 1, x: 9.65, y: CHASE_B3_Y, z: -6.90 },
    stair_b3_bot_w: { id: "stair_b3_bot_w", zone: "b2_b3_stairwell", sub: "b2_b3_stairwell", floor: 1, x: 7.75, y: CHASE_B3_Y, z: -6.90 },
    b3_cor_ne: { id: "b3_cor_ne", zone: "b3_corridor", sub: "B3_NORTH", floor: 1, x: 5.40, y: CHASE_B3_Y, z: -6.75 },
    b3_cor_n_mid: { id: "b3_cor_n_mid", zone: "b3_corridor", sub: "B3_NORTH", floor: 1, x: 0.00, y: CHASE_B3_Y, z: -6.40 },
    b3_cor_nw: { id: "b3_cor_nw", zone: "b3_corridor", sub: "B3_NORTH", floor: 1, x: -5.40, y: CHASE_B3_Y, z: -6.40 },
    b3_cor_w_n: { id: "b3_cor_w_n", zone: "b3_corridor", sub: "B3_WEST_N", floor: 1, x: -5.40, y: CHASE_B3_Y, z: -3.40 },
    b3_cor_w_s: { id: "b3_cor_w_s", zone: "b3_corridor", sub: "B3_WEST_S", floor: 1, x: -5.40, y: CHASE_B3_Y, z: 1.60 },
    b3_cor_sw: { id: "b3_cor_sw", zone: "b3_corridor", sub: "B3_SOUTH", floor: 1, x: -5.40, y: CHASE_B3_Y, z: 6.40 },
    b3_cor_s_pump: { id: "b3_cor_s_pump", zone: "b3_corridor", sub: "B3_SOUTH", floor: 1, x: 0.00, y: CHASE_B3_Y, z: 6.40 },
    b3_cor_se: { id: "b3_cor_se", zone: "b3_corridor", sub: "B3_SOUTH", floor: 1, x: 5.40, y: CHASE_B3_Y, z: 6.40 },
    b3_cor_e_mid: { id: "b3_cor_e_mid", zone: "b3_corridor", sub: "B3_EAST", floor: 1, x: 5.40, y: CHASE_B3_Y, z: 0.00 },
    b3_pump_in: { id: "b3_pump_in", zone: "b3_pump_room", sub: "b3_pump_room", floor: 1, x: 0.00, y: CHASE_B3_Y, z: 4.10 },
    b3_pump_center: { id: "b3_pump_center", zone: "b3_pump_room", sub: "b3_pump_room", floor: 1, x: 0.00, y: CHASE_B3_Y, z: 2.50 },
    b3_pump_zhou: { id: "b3_pump_zhou", zone: "b3_pump_room", sub: "b3_pump_room", floor: 1, x: -2.50, y: CHASE_B3_Y, z: 2.05 },
    b3_pump_east: { id: "b3_pump_east", zone: "b3_pump_room", sub: "b3_pump_room", floor: 1, x: 2.60, y: CHASE_B3_Y, z: 3.85 },
    b3_old_in: { id: "b3_old_in", zone: "b3_old_morgue", sub: "b3_old_morgue", floor: 1, x: 0.00, y: CHASE_B3_Y, z: -4.10 },
    b3_old_center: { id: "b3_old_center", zone: "b3_old_morgue", sub: "b3_old_morgue", floor: 1, x: 0.00, y: CHASE_B3_Y, z: -2.30 },
    b3_ash_s_in: { id: "b3_ash_s_in", zone: "b3_ash_vault", sub: "b3_ash_vault", floor: 1, x: -8.10, y: CHASE_B3_Y, z: 1.60 },
    b3_ash_center: { id: "b3_ash_center", zone: "b3_ash_vault", sub: "b3_ash_vault", floor: 1, x: -8.80, y: CHASE_B3_Y, z: -0.60 },
    b3_ash_n_in: { id: "b3_ash_n_in", zone: "b3_ash_vault", sub: "b3_ash_vault", floor: 1, x: -8.10, y: CHASE_B3_Y, z: -3.40 }
  };

  var CHASE_NAV_EDGES = [
    { a: "booth_center", b: "booth_door_in" },
    { a: "booth_door_in", b: "cor_s_booth", doorId: "D_BOOTH" },
    { a: "cor_s_booth", b: "cor_s_wash" },
    { a: "cor_s_wash", b: "cor_s_sw" },
    { a: "cor_s_booth", b: "cor_s_se_w" },
    { a: "cor_s_se_w", b: "cor_s_se_e", doorId: "D_SHUTTER_SE" },
    { a: "cor_s_sw", b: "cor_w_fare_s" },
    { a: "cor_w_fare_s", b: "cor_w_mid" },
    { a: "cor_w_mid", b: "cor_w_fare_n" },
    { a: "cor_w_fare_n", b: "cor_n_nw" },
    { a: "cor_n_nw", b: "cor_n_mid" },
    { a: "cor_n_mid", b: "cor_n_cold" },
    { a: "cor_n_cold", b: "cor_n_ne_e", doorId: "D_SHUTTER_NE" },
    { a: "cor_s_se_e", b: "cor_e_wash" },
    { a: "cor_e_wash", b: "cor_e_arch" },
    { a: "cor_e_arch", b: "cor_e_mid" },
    { a: "cor_e_mid", b: "cor_n_ne_e" },
    { a: "cor_e_arch", b: "archive_in", doorId: "D_ARCHIVE_DOOR" },
    { a: "archive_in", b: "archive_center" },
    { a: "cor_n_ne_e", b: "stair_b2_top", doorId: "D_B2_STAIR" },
    { a: "stair_b2_top", b: "stair_f1_mid" },
    { a: "stair_f1_mid", b: "stair_mid_w" },
    { a: "stair_mid_w", b: "stair_mid_e" },
    { a: "stair_mid_e", b: "stair_f2_mid" },
    { a: "stair_f2_mid", b: "stair_b3_bot_e" },
    { a: "stair_b3_bot_e", b: "stair_b3_bot_w" },
    { a: "stair_b3_bot_w", b: "b3_cor_ne" },
    { a: "cor_n_cold", b: "cold_door_in", doorId: "D_COLD_MAIN" },
    { a: "cold_door_in", b: "cold_center" },
    { a: "cold_center", b: "cold_west" },
    { a: "cold_center", b: "cold_south_door" },
    { a: "cold_south_door", b: "wash_north_door", doorId: "D_COLD_WASH" },
    { a: "cor_s_wash", b: "wash_south_in", doorId: "D_WASH_SOUTH" },
    { a: "wash_south_in", b: "wash_center" },
    { a: "wash_center", b: "wash_north_door" },
    { a: "wash_center", b: "wash_east_in" },
    { a: "wash_north_door", b: "wash_east_in" },
    { a: "wash_east_in", b: "cor_e_wash", doorId: "D_WASH_EAST" },
    { a: "cor_w_fare_s", b: "fare_south_in", doorId: "D_FAREWELL_SOUTH" },
    { a: "fare_south_in", b: "fare_center" },
    { a: "fare_center", b: "fare_north_in" },
    { a: "fare_north_in", b: "cor_w_fare_n", doorId: "D_FAREWELL_NORTH" },
    { a: "cor_n_nw", b: "furn_door_in", doorId: "D_FURNACE_MAIN" },
    { a: "furn_door_in", b: "furn_center" },
    { a: "furn_center", b: "furn_east" },
    { a: "b3_cor_ne", b: "b3_cor_n_mid" },
    { a: "b3_cor_n_mid", b: "b3_cor_nw" },
    { a: "b3_cor_nw", b: "b3_cor_w_n" },
    { a: "b3_cor_w_n", b: "b3_cor_w_s", doorId: "D_B3_SHUTTER" },
    { a: "b3_cor_w_s", b: "b3_cor_sw" },
    { a: "b3_cor_sw", b: "b3_cor_s_pump" },
    { a: "b3_cor_s_pump", b: "b3_cor_se" },
    { a: "b3_cor_se", b: "b3_cor_e_mid" },
    { a: "b3_cor_e_mid", b: "b3_cor_ne" },
    { a: "b3_cor_s_pump", b: "b3_pump_in", doorId: "D_B3_PUMP" },
    { a: "b3_pump_in", b: "b3_pump_center" },
    { a: "b3_pump_center", b: "b3_pump_zhou" },
    { a: "b3_pump_in", b: "b3_pump_east" },
    { a: "b3_cor_n_mid", b: "b3_old_in", doorId: "D_B3_OLD_MORGUE" },
    { a: "b3_old_in", b: "b3_old_center" },
    { a: "b3_cor_w_s", b: "b3_ash_s_in", doorId: "D_B3_ASH_VAULT" },
    { a: "b3_ash_s_in", b: "b3_ash_center" },
    { a: "b3_ash_center", b: "b3_ash_n_in" },
    { a: "b3_ash_n_in", b: "b3_cor_w_n", doorId: "D_B3_TUNNEL_EXIT" }
  ];

  var B2_CHASE_FALLBACK_SPAWNS = [
    { x: -5.40, y: 0, z: -6.40 },
    { x: 5.40, y: 0, z: -6.40 },
    { x: -5.40, y: 0, z: 6.40 },
    { x: 5.40, y: 0, z: 6.40 },
    { x: 5.40, y: 0, z: -2.20 },
    { x: -5.40, y: 0, z: 0.00 }
  ];
  var B3_CHASE_FALLBACK_SPAWNS = [
    { x: -5.40, y: CHASE_B3_Y, z: 3.50 },
    { x: 2.60, y: CHASE_B3_Y, z: -6.40 },
    { x: -5.40, y: CHASE_B3_Y, z: -6.40 },
    { x: 5.40, y: CHASE_B3_Y, z: 6.40 },
    { x: 5.40, y: CHASE_B3_Y, z: 0.00 },
    { x: -5.40, y: CHASE_B3_Y, z: 6.40 }
  ];

  var CHASE_NODE_IDS = Object.keys(CHASE_NAV_NODES);
  var CHASE_NODE_COUNT = CHASE_NODE_IDS.length;
  var CHASE_NODE_ARRAY = new Array(CHASE_NODE_COUNT);
  var CHASE_NODE_INDEX = {};
  var CHASE_SUB_NODES = {};
  var CHASE_STAIR_NODES = [];
  var CHASE_FLOOR_NODES = [[], []];
  var CHASE_STATIC_ADJ = new Array(CHASE_NODE_COUNT);
  var CHASE_TRACKED_DOORS = [];
  var CHASE_DOOR_SLOT = {};

  (function buildChaseNavTables() {
    for (var i = 0; i < CHASE_NODE_COUNT; i++) {
      var id = CHASE_NODE_IDS[i];
      var node = CHASE_NAV_NODES[id];
      CHASE_NODE_ARRAY[i] = node;
      CHASE_NODE_INDEX[id] = i;
      CHASE_STATIC_ADJ[i] = [];
      if (node.zone === "b2_b3_stairwell") {
        CHASE_STAIR_NODES.push(i);
      }
      var flIdx = node.floor === 1 ? 1 : 0;
      CHASE_FLOOR_NODES[flIdx].push(i);
      var subKey = flIdx + "|" + node.sub;
      if (!CHASE_SUB_NODES[subKey]) {
        CHASE_SUB_NODES[subKey] = [];
      }
      CHASE_SUB_NODES[subKey].push(i);
    }
    for (var e = 0; e < CHASE_NAV_EDGES.length; e++) {
      var ed = CHASE_NAV_EDGES[e];
      var idxA = CHASE_NODE_INDEX[ed.a];
      var idxB = CHASE_NODE_INDEX[ed.b];
      if (typeof idxA !== "number" || typeof idxB !== "number") continue;
      var na = CHASE_NODE_ARRAY[idxA];
      var nb = CHASE_NODE_ARRAY[idxB];
      var baseW = Math.hypot(nb.x - na.x, nb.z - na.z, (nb.y - na.y) * 0.8);
      var dId = ed.doorId || null;
      var slot = -1;
      if (dId) {
        if (typeof CHASE_DOOR_SLOT[dId] !== "number") {
          CHASE_DOOR_SLOT[dId] = CHASE_TRACKED_DOORS.length;
          CHASE_TRACKED_DOORS.push(dId);
        }
        slot = CHASE_DOOR_SLOT[dId];
      }
      CHASE_STATIC_ADJ[idxA].push({ to: idxB, baseW: baseW, doorId: dId, doorSlot: slot });
      CHASE_STATIC_ADJ[idxB].push({ to: idxA, baseW: baseW, doorId: dId, doorSlot: slot });
    }
  })();

  var CHASE_DIJK_START = CHASE_NODE_COUNT;
  var CHASE_DIJK_GOAL = CHASE_NODE_COUNT + 1;
  var CHASE_DIJK_SIZE = CHASE_NODE_COUNT + 2;
  var chaseDistArr = new Float64Array(CHASE_DIJK_SIZE);
  var chasePrevArr = new Int16Array(CHASE_DIJK_SIZE);
  var chaseVisArr = new Uint8Array(CHASE_DIJK_SIZE);
  var chasePrevDoorArr = new Array(CHASE_DIJK_SIZE);
  var chaseDoorStateArr = new Uint8Array(Math.max(1, CHASE_TRACKED_DOORS.length));
  var chaseStartHookIds = [-1, -1];
  var chaseStartHookDists = [0, 0];
  var chaseGoalHookIds = [-1, -1];
  var chaseGoalHookDists = [0, 0];
  var chaseRevIds = [];
  var chaseRevDoors = [];

  function detectChaseRegion(x, y, z) {
    var fl = y < -2.10 ? 1 : 0;
    for (var i = 0; i < CHASE_REGIONS.length; i++) {
      var r = CHASE_REGIONS[i];
      if (r.floor !== fl) continue;
      if (x >= r.xMin - 0.14 && x <= r.xMax + 0.14 && z >= r.zMin - 0.14 && z <= r.zMax + 0.14) {
        return r;
      }
    }
    return null;
  }

  function findChaseHookIndices(x, y, z, reg, outIds, outDists) {
    var fl = y < -2.10 ? 1 : 0;
    var onStairs = Boolean(reg && reg.id === "b2_b3_stairwell");
    var best1Idx = -1;
    var best1D = Infinity;
    var best2Idx = -1;
    var best2D = Infinity;
    var candidates;
    var mode;
    if (onStairs) {
      candidates = CHASE_STAIR_NODES;
      mode = 1;
    } else if (reg) {
      candidates = CHASE_SUB_NODES[fl + "|" + reg.sub] || null;
      mode = 2;
    } else {
      candidates = CHASE_FLOOR_NODES[fl];
      mode = 3;
    }
    if (candidates && candidates.length > 0) {
      for (var i = 0; i < candidates.length; i++) {
        var idx = candidates[i];
        var n = CHASE_NODE_ARRAY[idx];
        var d;
        if (mode === 1) {
          if (z >= -6.10 && z <= -3.25) {
            if (x <= 8.70 && n.x > 8.70) continue;
            if (x > 8.70 && n.x <= 8.70) continue;
          }
          d = Math.hypot(x - n.x, z - n.z, (y - n.y) * 2.2);
        } else if (mode === 2) {
          d = Math.hypot(x - n.x, z - n.z);
        } else {
          d = Math.hypot(x - n.x, z - n.z, (y - n.y) * 1.5);
        }
        if (d < best1D) {
          best2Idx = best1Idx;
          best2D = best1D;
          best1Idx = idx;
          best1D = d;
        } else if (d < best2D) {
          best2Idx = idx;
          best2D = d;
        }
      }
    }
    if (best1Idx === -1) {
      var flList = CHASE_FLOOR_NODES[fl];
      for (var j = 0; j < flList.length; j++) {
        var idx2 = flList[j];
        var n2 = CHASE_NODE_ARRAY[idx2];
        var d2 = Math.hypot(x - n2.x, z - n2.z, (y - n2.y) * 1.5);
        if (d2 < best1D) {
          best2Idx = best1Idx;
          best2D = best1D;
          best1Idx = idx2;
          best1D = d2;
        } else if (d2 < best2D) {
          best2Idx = idx2;
          best2D = d2;
        }
      }
    }
    var count = 0;
    if (best1Idx !== -1) {
      outIds[0] = best1Idx;
      outDists[0] = best1D;
      count = 1;
      if (best2Idx !== -1) {
        outIds[1] = best2Idx;
        outDists[1] = best2D;
        count = 2;
      }
    }
    return count;
  }

  function normalizeAngleDelta(target, current) {
    var d = target - current;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function createMulberry32(seed) {
    var a = (Number(seed) >>> 0) || 19990822;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function distXZ(a, b) {
    var dx = (a.x || 0) - (b.x || 0);
    var dz = (a.z || 0) - (b.z || 0);
    return Math.sqrt(dx * dx + dz * dz);
  }

  function getDoorAnchor(roomA, roomB) {
    return DOOR_ANCHORS[roomA + "|" + roomB] || DOOR_ANCHORS[roomB + "|" + roomA] || null;
  }

  function callSafe(obj, method, a, b, c, d) {
    if (!obj || typeof obj[method] !== "function") return undefined;
    var len = arguments.length;
    if (len <= 2) return obj[method]();
    if (len === 3) return obj[method](a);
    if (len === 4) return obj[method](a, b);
    if (len === 5) return obj[method](a, b, c);
    return obj[method](a, b, c, d);
  }

  function clampCorridorPoint(x, z) {
    var cx = clamp(x, -6.35, 6.35);
    var cz = clamp(z, -7.35, 7.35);
    if (cx > -4.15 && cx < 4.15 && cz > -5.15 && cz < 5.15) {
      var dWest = Math.abs(cx - (-4.15));
      var dEast = Math.abs(4.15 - cx);
      var dNorth = Math.abs(cz - (-5.15));
      var dSouth = Math.abs(5.15 - cz);
      var m = Math.min(dWest, dEast, dNorth, dSouth);
      if (m === dWest) cx = -5.4;
      else if (m === dEast) cx = 5.4;
      else if (m === dNorth) cz = -6.4;
      else cz = 6.4;
    }
    return { x: cx, y: 0, z: cz };
  }

  function FearDirector(opts) {
    opts = opts || {};
    this.seed = typeof opts.seed === "number" ? opts.seed : 19990822;
    this.hostDrawerId = opts.hostDrawerId || "#04";
    this.mode = typeof opts.mode === "string" ? opts.mode : "canonical";
    this.adapters = {};
    this.setAdapters(opts.adapters || opts.callbacks || opts);
    this.reset({
      seed: this.seed,
      hostDrawerId: this.hostDrawerId,
      act: opts.act || 1,
      mode: this.mode
    });
    FearDirector.instance = this;
  }

  FearDirector.create = function (opts) {
    return new FearDirector(opts);
  };

  FearDirector.instance = null;
  FearDirector.SCARE_CATALOG = SCARE_CATALOG;

  FearDirector.prototype.setAdapters = function (adapters) {
    if (!adapters) return;
    this.adapters = {
      world: adapters.world || this.adapters.world || null,
      audio: adapters.audio || this.adapters.audio || null,
      cctv: adapters.cctv || this.adapters.cctv || null,
      rig: adapters.rig || this.adapters.rig || null,
      modals: adapters.modals || this.adapters.modals || null,
      onSubtitle: typeof adapters.onSubtitle === "function" ? adapters.onSubtitle : (this.adapters.onSubtitle || null),
      onScare: typeof adapters.onScare === "function" ? adapters.onScare : (this.adapters.onScare || null),
      onStageChange: typeof adapters.onStageChange === "function" ? adapters.onStageChange : (this.adapters.onStageChange || null),
      onD1Survived: typeof adapters.onD1Survived === "function" ? adapters.onD1Survived : (this.adapters.onD1Survived || null),
      isBlueprintOpen: typeof adapters.isBlueprintOpen === "function" ? adapters.isBlueprintOpen : (this.adapters.isBlueprintOpen || null),
      onMagLockDrain: typeof adapters.onMagLockDrain === "function" ? adapters.onMagLockDrain : (this.adapters.onMagLockDrain || null),
      onStateChange: typeof adapters.onStateChange === "function" ? adapters.onStateChange : (this.adapters.onStateChange || null),
      onEnding: typeof adapters.onEnding === "function" ? adapters.onEnding : (this.adapters.onEnding || null),
      onNonLethalShock: typeof adapters.onNonLethalShock === "function" ? adapters.onNonLethalShock : (this.adapters.onNonLethalShock || null),
      getDebriefSummary: typeof adapters.getDebriefSummary === "function" ? adapters.getDebriefSummary : (this.adapters.getDebriefSummary || null),
      getState: typeof adapters.getState === "function" ? adapters.getState : (this.adapters.getState || null),
      onChaseStart: typeof adapters.onChaseStart === "function" ? adapters.onChaseStart : (this.adapters.onChaseStart || null),
      onChaseEnd: typeof adapters.onChaseEnd === "function" ? adapters.onChaseEnd : (this.adapters.onChaseEnd || null),
      onCameraShake: typeof adapters.onCameraShake === "function"
        ? adapters.onCameraShake
        : (typeof adapters.addCameraShake === "function" ? adapters.addCameraShake : (this.adapters.onCameraShake || null)),
      onCameraFovShock: typeof adapters.onCameraFovShock === "function"
        ? adapters.onCameraFovShock
        : (typeof adapters.triggerCameraFovShock === "function" ? adapters.triggerCameraFovShock : (this.adapters.onCameraFovShock || null))
    };
  };

  FearDirector.prototype.setMode = function (modeId) {
    var cfg = resolveModeConfig(modeId);
    this.mode = cfg.id || "canonical";
    this.modeConfig = cfg;
    this.directorStyle = cfg.directorStyle || (this.mode === "seeded" || this.mode === "nightmare" ? "chaotic" : "choreographed");
    this.isChaoticDirector = this.directorStyle === "chaotic";
    this.minScareGapSec = this.isChaoticDirector ? 3.3 : 6.0;
    this.perScareCooldownSec = this.isChaoticDirector ? 9.9 : 18.0;
    this.ambientIntervalMin = this.isChaoticDirector ? 6.6 : 12.0;
    this.ambientIntervalMax = this.isChaoticDirector ? 11.55 : 21.0;
    this.microIntervalMin = this.isChaoticDirector ? 6.6 : 12.0;
    this.microIntervalMax = this.isChaoticDirector ? 11.55 : 21.0;
    this.nightmareMode = Boolean(cfg.nightmare);
    this.nonLethal = Boolean(cfg.nonLethal);
    this.crimsonBaseline = typeof cfg.crimsonBaseline === "number" ? cfg.crimsonBaseline : 0.06;
    this.pressureMult = typeof cfg.pressureMult === "number" ? cfg.pressureMult : 1.0;
    this.stalkSpeedMult = typeof cfg.stalkSpeedMult === "number" ? cfg.stalkSpeedMult : 1.0;
    this.breathRecoveryMult = typeof cfg.breathRecoveryMult === "number" ? cfg.breathRecoveryMult : 1.0;
    this.anomalyFreqMult = typeof cfg.anomalyFreqMult === "number" ? cfg.anomalyFreqMult : 1.0;
    if (typeof this.crimsonLevel !== "number" || this.crimsonLevel < this.crimsonBaseline) {
      this.crimsonLevel = this.crimsonBaseline;
    }
  };

  FearDirector.prototype.bumpCrimsonPulse = function (amount) {
    var delta = clamp(Number(amount) || 0.2, 0, 1);
    this.crimsonShockPulse = clamp((this.crimsonShockPulse || 0) + delta, 0, 1);
  };

  FearDirector.prototype.reset = function (opts) {
    opts = opts || {};
    if (typeof opts.seed === "number") this.seed = opts.seed;
    if (typeof opts.hostDrawerId === "string") this.hostDrawerId = opts.hostDrawerId;
    this.setMode(typeof opts.mode === "string" ? opts.mode : (this.mode || "canonical"));
    this.rng = createMulberry32(this.seed);

    this.act = clamp(Number(opts.act) || 1, 1, 6);
    this.actHour = Math.min(3, this.act - 1);
    this.stage = 0;
    this.stage2Unlocked = this.act >= 2;

    this.activeChase = {
      active: false,
      id: null,
      pursuer: "b2_stalker",
      title: "",
      hint: "",
      pos: { x: 0, y: 0, z: 0 },
      speed: 2.75,
      stallTimer: 0,
      stunTimer: 0,
      bashAudioTimer: 0,
      bashingDoorId: null,
      slammedDoors: {},
      stuckTimer: 0,
      grabArmed: false,
      grabTimer: 0,
      grabMaxSec: 0.72,
      elapsed: 0,
      stepAudioTimer: 0,
      pulseAudioTimer: 0,
      distToPlayer: 12.0,
      doorsSlammed: 0,
      pathCache: [],
      pathIdx: 1,
      pathTimer: 0,
      facingYaw: 0,
      stridePhase: 0,
      turnVelocity: 0,
      bashPulse: 0,
      wasStalledBySlam: false,
      stallRecoverWarned: false,
      stunRecoverWarned: false,
      bashSubtitleCooldown: 0,
      lastDoorSigLo: -1,
      lastDoorSigHi: -1,
      lastGoalX: 0,
      lastGoalY: 0,
      lastGoalZ: 0,
      startOpts: null
    };
    this._doorSigLo = 0;
    this._doorSigHi = 0;
    this._chaseGoalPos = { x: 0, y: 0, z: 0 };
    this._chaseLosFrom = { x: 0, y: 0, z: 0 };
    this._chaseLosTo = { x: 0, y: 0, z: 0 };
    this._chaseLookAtPos = { x: 0, y: 1.55, z: 0 };
    this._chaseStokerPayload = {
      visible: true,
      x: 0,
      y: 0,
      z: 0,
      lookAtPos: this._chaseLookAtPos,
      opacity: 0.99,
      lunge: 0.25,
      tiltRad: 0.16,
      instant: false
    };
    this._chaseStalkerPayload = {
      visible: true,
      x: 0,
      y: 0,
      z: 0,
      lookAtLock: true,
      lookAtPos: this._chaseLookAtPos,
      opacity: 0.99,
      tiltRad: 0.42,
      lungeScale: 1.06,
      lunge: 0.25,
      form: "standing",
      twitch: 0.65,
      crouch: 0.22,
      flicker: 0,
      instant: false
    };
    this._hideStokerPayload = { visible: false, opacity: 0, instant: true };
    this._hideApparitionPayload = {
      visible: false,
      opacity: 0,
      lookAtLock: false,
      form: "standing",
      twitch: 0,
      crouch: 0,
      flicker: 0,
      lunge: 0,
      lungeScale: 1.0,
      instant: true
    };

    this.pressure = this.nightmareMode ? 24 : 12;
    this.pulseBPM = this.nightmareMode ? 82 : 74;
    this.noiseLevel = 0.08;
    this.noiseImpulse = 0;
    this.dreadLevel = this.nightmareMode ? 0.34 : 0.16;
    this.crimsonLevel = this.crimsonBaseline;
    this.crimsonShockPulse = 0;
    this.crimsonMicroTimer = this.isChaoticDirector ? (this.nightmareMode ? 5.5 : 8.0) : 14.0;
    this._forensicTimeoutWarned = false;
    this._microPos = { x: 0, y: 1.2, z: 0 };
    this.contagionLevel = Math.max(1, this.act);

    this.silenceTimer = 0;
    this.antiTurtlingTimer = 0;
    this.antiTurtlingTriggered = false;
    this.act1BoothKnockDone = false;
    this.outsideBoothResetTimer = 0;

    this.stage1Timer = 0;
    this.stage1Duration = 14;
    this.stage2Timer = 0;
    this.stage3ParryTimer = 0;
    this.stealthHoldTimer = 0;
    this.breathHoldElapsed = 0;
    this.breathExhaustedCooldown = 0;
    this.halogenGlareTimer = 0;
    this.highNoiseStage1Timer = 0;

    this.entityRoom = "cold_storage";
    var hostInitPos = DRAWER_WORLD_POS[this.hostDrawerId] || DRAWER_04_POS;
    this.entityPos = { x: hostInitPos.x, y: 0.0, z: hostInitPos.z };
    this.entityDistance = 14.0;
    this.entityVisible3D = false;
    this.threatOrigin = "cold_storage";
    this.entityStepTimer = 0;
    this.entityAudioStepTimer = 0;
    this.uvReady = false;
    this._halogenWarned = false;
    this._stealthHintShown = false;
    this.entityOutsideBoothBlindSpot = false;
    this.boothMagLockBlockTimer = 0;
    this.flashAmbushCooldown = 0;
    this.hallucinationCooldownSec = 0;
    this._cctvChannelFlips = 0;
    this._cctvSessionOpen = false;
    this._act23CctvCheckCount = 0;
    this._cctvStalkerHauntActive = false;
    this.clipboardShadowActive = false;
    this.clipboardShadowTimer = 0;

    this.stalkerAnim = {
      strideTimer: 0.32,
      burstActive: false,
      burstTimer: 0,
      twitch: 0.25,
      crouch: 0.12,
      flicker: 0.18,
      form: "standing",
      prevDirX: 0,
      prevDirZ: -1,
      closeLungeTriggered: false,
      boneCrackCooldown: 0,
      wetRattleCooldown: 0,
      tiltSign: 1,
      stage1GlareSec: 0,
      stage1FlickerHideTimer: 0
    };

    this._silhouettePayload = {
      visible: false,
      position: this.entityPos,
      lookAtPos: null,
      opacity: 0,
      tiltRad: 0.38,
      lungeScale: 1.0,
      lunge: 0,
      teleportCount: 0,
      form: "standing",
      twitch: 0,
      crouch: 0,
      flicker: 0
    };
    this._hideSilhouettePayload = {
      visible: false,
      opacity: 0,
      form: "standing",
      twitch: 0,
      crouch: 0,
      flicker: 0,
      lunge: 0,
      lungeScale: 1.0
    };
    this._portraitPayload = { level: 1, intensity: 0.5, gazeYaw: 0, gazePitch: 0 };

    this.playerRoom = "guard_booth";
    this.playerPos = { x: 0.0, y: 1.62, z: 9.8 };
    this.playerFeetY = 0.0;
    this.playerForward = { x: 0.0, y: 0.0, z: -1.0 };
    this.lightState = "HALOGEN_ON";
    this.wasSprinting = false;
    this.wasMoving = false;
    this.moveStreakSec = 0;
    this.lastInputs = {};

    this.corridorVisitSec = 0;
    this.corridorWalkSec = 0;
    this.coldVisitSec = 0;
    this.washVisitSec = 0;
    this.farewellVisitSec = 0;
    this.outsideBoothTotalSec = 0;
    this.coldDrawerPushCount = 0;
    this.ambientScareTimer = this.isChaoticDirector ? 6.2 : 11.0;
    this.chaoticAmbushTimer = this.isChaoticDirector ? (this.nightmareMode ? 6.5 : 9.5) : 9999;
    this.chaoticAmbushCount = 0;

    this.openDrawers = {};
    this.openDrawerCount = 0;
    this.brazierLit = false;
    this.powerOutage = false;
    this.coldCompressorOn = true;
    this.corridorLightingOn = true;
    this.boothMagLockActive = false;
    this.coldInnerBoltLocked = false;
    this.unlockedDoors = {
      coldWash: false,
      washSouth: false,
      farewellSouth: false,
      furnaceMain: false
    };

    this.oneShotPlayed = {};
    this.scareCooldowns = {};
    this.recentScareLog = [];
    this.globalScareCooldown = 0;

    this.activeSequence = null;
    this.vacuumTimer = 0;
    this.deadFrameTimer = 0;
    this.deadFrameChannel = null;
    this.doorSliverState = {
      active: false,
      doorId: null,
      pos: null,
      timer: 0,
      litSec: 0,
      retracting: false,
      retractTimer: 0
    };
    this.corridorSilhouette = {
      active: false,
      hopIndex: 0,
      pos: { x: -5.4, y: 0.0, z: 0.8 },
      lookTime: 0,
      wasLookedAt: false,
      stareShockFired: false,
      rushActive: false,
      rushTimer: 0,
      rushMaxSec: 0.65,
      form: "standing",
      twitch: 0.28,
      crouch: 0.08,
      flicker: 0.22,
      opacity: 0,
      tiltRad: 0.61,
      idleLifeTimer: 0
    };
    this.uvFootprintState = { active: false, timer: 0, points: [], evaporating: false };
    this.boothBreachStaging = { active: false, phase: "IDLE", timer: 0 };
    this.drawer04BangState = { active: false, remaining: 0, timer: 0, cutSilent: false };
    this.clipboardOpenSec = 0;
    this.clipboardDropGrace = 0;
    this.portraitGazeActive = false;

    this.furnaceRevolt = {
      active: false,
      phase: "IDLE",
      timer: 0,
      maxTimer: 6.0,
      uvSuppressed: false,
      doorSlammed: false,
      ignited: false
    };

    this.cremationCompleted = false;
    this.crematedDrawerId = null;
    this.pendingEndingId = null;
    this.dead = false;
    this.ended = false;
    this.endingId = null;

    this._acc = 0;
    this.fixedSteps = 0;
    this.elapsedSec = 0;
    callSafe(this.adapters.rig, "setParryUrgency", false, 0);
    this._hideChaseEntities();
  };

  FearDirector.prototype._hideChaseEntities = function () {
    callSafe(this.adapters.world, "setB3StokerState", this._hideStokerPayload);
    if (this.adapters.world && typeof this.adapters.world.setApparitionState === "function") {
      this.adapters.world.setApparitionState(this._hideApparitionPayload);
    } else {
      callSafe(this.adapters.world, "setCorridorSilhouette", this._hideSilhouettePayload);
    }
  };

  FearDirector.prototype._getHostDrawerPos = function () {
    return DRAWER_WORLD_POS[this.hostDrawerId] || DRAWER_04_POS;
  };

  FearDirector.prototype._randRange = function (lo, hi) {
    return lo + this.rng() * (hi - lo);
  };

  FearDirector.prototype._shake = function (amp, dur) {
    if (this.adapters.onCameraShake) {
      this.adapters.onCameraShake(amp, dur);
    } else {
      callSafe(this.adapters.rig, "triggerFlinch", clamp(amp * 7.5, 0.35, 1.35));
    }
  };

  FearDirector.prototype._fovShock = function (targetFov, durSec) {
    if (this.adapters.onCameraFovShock) {
      this.adapters.onCameraFovShock(targetFov || 61, durSec || 0.58);
    }
  };

  FearDirector.prototype._emitDoorSliverEye = function (visible, doorId, retract, twitch) {
    var dId = doorId || (this.doorSliverState && this.doorSliverState.doorId) || "D_FAREWELL_SOUTH";
    if (this.adapters.world && typeof this.adapters.world.setDoorSliverEye === "function") {
      this.adapters.world.setDoorSliverEye({
        visible: Boolean(visible),
        doorId: dId,
        retract: Boolean(retract),
        twitch: clamp(Number(twitch) || 0, 0, 1)
      });
    } else {
      callSafe(this.adapters.world, "setDoorSliver", {
        active: Boolean(visible),
        visible: Boolean(visible),
        doorId: dId,
        retract: Boolean(retract),
        twitch: clamp(Number(twitch) || 0, 0, 1),
        eyeHeight: 1.88,
        openWidth: 0.06
      });
    }
  };

  FearDirector.prototype._pickB2SpawnPos = function () {
    var projected = clampCorridorPoint(
      this.playerPos.x + this.playerForward.x * 8.0,
      this.playerPos.z + this.playerForward.z * 8.0
    );
    var pDist = distXZ(this.playerPos, projected);
    if (pDist >= 5.2 && pDist <= 12.5) {
      return projected;
    }
    var best = null;
    var bestScore = -1e9;
    for (var i = 0; i < B2_CORRIDOR_CANDIDATES.length; i++) {
      var c = B2_CORRIDOR_CANDIDATES[i];
      var d = distXZ(this.playerPos, c);
      if (d < 4.8 || d > 13.5) continue;
      var vx = (c.x - this.playerPos.x) / d;
      var vz = (c.z - this.playerPos.z) / d;
      var dot = vx * this.playerForward.x + vz * this.playerForward.z;
      var score = dot * 10.0 - Math.abs(d - 8.2) * 0.65;
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    if (best) {
      return { x: best.x, y: 0, z: best.z };
    }
    var fallback = this.playerPos.z > 4.0 ? { x: -5.4, y: 0, z: 2.2 } : CORRIDOR_SILHOUETTE_HOPS[0];
    return { x: fallback.x, y: 0, z: fallback.z };
  };

  FearDirector.prototype._computeHalfCloserCorridorPos = function (fromPos, toPos, minDist) {
    var floorDist = typeof minDist === "number" ? minDist : 2.1;
    var dx = fromPos.x - toPos.x;
    var dz = fromPos.z - toPos.z;
    var curDist = Math.sqrt(dx * dx + dz * dz) || 1;
    var targetScale = Math.max(floorDist / curDist, 0.5);
    var cand = clampCorridorPoint(toPos.x + dx * targetScale, toPos.z + dz * targetScale);
    var candDist = distXZ(toPos, cand);
    if (candDist < curDist * 0.85 && candDist >= 1.5) {
      return cand;
    }
    var axisX = clampCorridorPoint(toPos.x + dx * targetScale, fromPos.z);
    var axisZ = clampCorridorPoint(fromPos.x, toPos.z + dz * targetScale);
    var dX = distXZ(toPos, axisX);
    var dZ = distXZ(toPos, axisZ);
    if (dX <= dZ && dX < curDist * 0.92 && dX >= 1.5) return axisX;
    if (dZ < curDist * 0.92 && dZ >= 1.5) return axisZ;
    return {
      x: toPos.x + (dx / curDist) * Math.max(1.8, curDist * 0.5),
      y: 0,
      z: toPos.z + (dz / curDist) * Math.max(1.8, curDist * 0.5)
    };
  };

  FearDirector.prototype._spawnWetFootprintsTrail = function (fromPos, towardPos) {
    var dx = towardPos.x - fromPos.x;
    var dz = towardPos.z - fromPos.z;
    var len = Math.sqrt(dx * dx + dz * dz) || 1;
    var dirX = dx / len;
    var dirZ = dz / len;
    var rightX = -dirZ;
    var rightZ = dirX;
    var yaw = Math.atan2(dirX, dirZ);
    var pts = [];
    for (var i = 0; i < 4; i++) {
      var sideSign = i % 2 === 0 ? -1 : 1;
      var stepDist = i * 0.46;
      pts.push({
        x: fromPos.x + dirX * stepDist + rightX * (sideSign * 0.11),
        y: 0.018,
        z: fromPos.z + dirZ * stepDist + rightZ * (sideSign * 0.11),
        yaw: yaw,
        side: sideSign
      });
    }
    this.uvFootprintState = { active: true, timer: 10.0, points: pts, evaporating: true };
    callSafe(this.adapters.world, "spawnUvFootprints", {
      active: true,
      points: pts,
      stopDistanceCm: 25,
      fadeRate: 0.12
    });
  };

  FearDirector.prototype._activateClipboardShadow = function () {
    this.oneShotPlayed.D3_CLIPBOARD_SHADOW = true;
    this.clipboardDropGrace = 1.5;
    this.clipboardShadowActive = true;
    this.clipboardShadowTimer = 2.6;
    this.entityVisible3D = true;
    var shadowPos = {
      x: this.playerPos.x + this.playerForward.x * 2.1,
      y: 0,
      z: this.playerPos.z + this.playerForward.z * 2.1
    };
    callSafe(this.adapters.world, "setCorridorSilhouette", {
      visible: true,
      position: shadowPos,
      lookAtPos: this.playerPos,
      opacity: 0.94,
      tiltRad: 0.54,
      lungeScale: 1.06,
      lunge: 0.34,
      teleportCount: 0,
      form: "standing",
      twitch: 0.85,
      crouch: 0.28,
      flicker: 0
    });
    callSafe(this.adapters.audio, "playBoneCrack", shadowPos, 0.85);
    callSafe(this.adapters.rig, "triggerBloodSplatter", 0.34, 2.0);
  };

  FearDirector.prototype._isBlockingModalOpen = function () {
    var modalsOpen = Boolean(this.adapters.modals && typeof this.adapters.modals.anyOpen === "function" && this.adapters.modals.anyOpen());
    var bpOpen = Boolean(this.adapters.isBlueprintOpen && this.adapters.isBlueprintOpen());
    return modalsOpen || bpOpen;
  };

  FearDirector.prototype._triggerFlashScare = function (imgSrc, ms, opts) {
    var cfg = Object.assign({}, opts || {}, { anticipationMs: 0 });
    var isLethal = Boolean(cfg.isLethal);
    if (!isLethal && !cfg.force && this.hallucinationCooldownSec > 0) {
      return false;
    }
    if (!isLethal) {
      this.hallucinationCooldownSec = 50.0;
    }
    var dur = isLethal
      ? Math.max(1850, Number(ms) || 2150)
      : clamp(Number(ms) || 900, 720, 1000);
    var resolvedImg = imgSrc || "assets/scare_corridor_face_flash.jpg";
    callSafe(this.adapters.world, "triggerStalkerLunge", 1.25);
    callSafe(this.adapters.rig, "triggerBloodSplatter", isLethal ? 0.85 : 0.56, isLethal ? 3.8 : 1.5);
    this._fovShock(58, isLethal ? 0.72 : 0.45);
    if (this.adapters.modals && typeof this.adapters.modals.triggerFlashScare === "function") {
      this.adapters.modals.triggerFlashScare(resolvedImg, dur, cfg);
    } else if (this.adapters.audio && typeof this.adapters.audio.playJumpscareShriek === "function") {
      this.adapters.audio.playJumpscareShriek({ duration: Math.min(isLethal ? 2.4 : 1.0, dur / 1000), intensity: isLethal ? 1.0 : 0.90 });
    } else {
      callSafe(this.adapters.audio, "playPeakStinger", "corridor_flash");
    }
    this._shake(isLethal ? 0.22 : 0.16, Math.min(isLethal ? 1.6 : 0.85, dur / 1000));
    return true;
  };

  FearDirector.prototype._triggerAutopsyHandGrab = function (durationMs, opts) {
    var cfg = Object.assign({}, opts || {}, { anticipationMs: 0 });
    var isLethal = Boolean(cfg.isLethal);
    if (!isLethal && !cfg.force && this.hallucinationCooldownSec > 0) {
      return false;
    }
    if (!isLethal) {
      this.hallucinationCooldownSec = 50.0;
    }
    var dur = isLethal
      ? Math.max(1850, Number(durationMs) || 2050)
      : clamp(Number(durationMs) || 920, 740, 1000);
    callSafe(this.adapters.modals, "triggerAutopsyEyeOpen");
    callSafe(this.adapters.rig, "triggerBloodSplatter", isLethal ? 0.80 : 0.52, isLethal ? 3.6 : 1.4);
    if (this.adapters.modals && typeof this.adapters.modals.triggerAutopsyHandGrab === "function") {
      this.adapters.modals.triggerAutopsyHandGrab(dur, cfg);
    } else if (this.adapters.audio && typeof this.adapters.audio.playJumpscareShriek === "function") {
      this.adapters.audio.playJumpscareShriek({ duration: Math.min(isLethal ? 2.2 : 1.0, dur / 1000), intensity: isLethal ? 1.0 : 0.88 });
    } else {
      callSafe(this.adapters.audio, "playPeakStinger", "autopsy_grab");
    }
    this._shake(isLethal ? 0.20 : 0.15, Math.min(isLethal ? 1.4 : 0.82, dur / 1000));
    return true;
  };

  FearDirector.prototype._sync3DStalker = function (forceHide) {
    if (forceHide || this.dead || this.ended || this.furnaceRevolt.active) {
      if (this.entityVisible3D && !this.corridorSilhouette.active) {
        this.entityVisible3D = false;
        this.clipboardShadowActive = false;
        this.clipboardShadowTimer = 0;
        callSafe(this.adapters.world, "setCorridorSilhouette", this._hideSilhouettePayload);
      }
      return;
    }

    if (this.corridorSilhouette.active || this.clipboardShadowActive) {
      this.entityVisible3D = true;
      return;
    }

    var pFeetCheck = typeof this.playerFeetY === "number" ? this.playerFeetY : 0;
    if (Math.abs((this.entityPos.y || 0) - pFeetCheck) > 2.5) {
      if (this.entityVisible3D) {
        this.entityVisible3D = false;
        if (this.adapters.world && typeof this.adapters.world.setApparitionState === "function") {
          this.adapters.world.setApparitionState(this._hideApparitionPayload);
        } else {
          callSafe(this.adapters.world, "setCorridorSilhouette", this._hideSilhouettePayload);
        }
      }
      return;
    }

    var sa = this.stalkerAnim;
    var sameRoom = this.entityRoom === this.playerRoom;
    var inVisibleAdjacent = (this.entityRoom === "corridor_b2" && this.playerRoom !== "guard_booth") ||
      (this.playerRoom === "corridor_b2" && this.entityRoom !== "guard_booth");

    if (this.stage === 1 && (sameRoom || inVisibleAdjacent) && this.playerRoom !== "guard_booth" && sa.stage1FlickerHideTimer <= 0) {
      var s1Dist = distXZ(this.playerPos, this.entityPos);
      if (s1Dist >= 4.8 && s1Dist <= 15.0) {
        var s1Wave = Math.abs(Math.sin(this.elapsedSec * 13.0));
        this.entityVisible3D = true;
        var sp1 = this._silhouettePayload;
        sp1.visible = true;
        sp1.position = this.entityPos;
        sp1.lookAtPos = this.playerPos;
        sp1.opacity = clamp(0.50 + s1Wave * 0.22, 0.42, 0.74);
        sp1.tiltRad = sa.tiltSign * (0.48 + Math.sin(this.elapsedSec * 6.5) * 0.14);
        sp1.lungeScale = 1.0;
        sp1.lunge = 0.08;
        sp1.teleportCount = 0;
        sp1.form = "standing";
        sp1.twitch = clamp(0.54 + s1Wave * 0.34, 0, 1);
        sp1.crouch = 0.18;
        sp1.flicker = 0;
        callSafe(this.adapters.world, "setCorridorSilhouette", sp1);
        return;
      }
    }

    if (this.stage >= 2) {
      if (sameRoom || inVisibleAdjacent) {
        var dist = distXZ(this.playerPos, this.entityPos);
        var ex = this.entityPos.x - this.playerPos.x;
        var ez = this.entityPos.z - this.playerPos.z;
        var eDot = dist > 0.001 ? (ex * this.playerForward.x + ez * this.playerForward.z) / dist : 0;
        var litLook = (this.lightState === "HALOGEN_ON" || this.lightState === "UV_BEAM") && eDot > 0.68 && dist < 14.0;
        var pulse = Math.abs(Math.sin(this.elapsedSec * (sa.burstActive ? 24.0 : 12.0)));
        var opacity = this.stage === 3 ? 1.0 : clamp(0.96 - Math.max(0, dist - 7.5) * 0.045, 0.58, 0.99);
        var formNow = "standing";
        var crouchNow = 0.22;
        var twitchNow = clamp((sa.burstActive ? 0.74 : 0.36) + pulse * 0.26, 0, 1);
        var flickerNow = sa.burstActive ? 0.64 : 0.32;
        var lungeScale = 1.0;
        var lungeFactor = 0;

        if (this.stage === 3) {
          formNow = "lunge";
          crouchNow = 0.50;
          twitchNow = 1.0;
          flickerNow = 0.96;
          lungeScale = 1.14;
          lungeFactor = 1.0;
        } else if (dist < 3.4) {
          formNow = "lunge";
          crouchNow = 0.45;
          twitchNow = clamp(0.90 + Math.sin(this.elapsedSec * 30.0) * 0.10, 0.85, 1.0);
          flickerNow = clamp(0.78 + pulse * 0.20, 0, 1);
          lungeScale = dist < 2.6 ? 1.10 : 1.05;
          lungeFactor = clamp((3.6 - dist) / 2.2, 0.40, 0.96);
        } else if (dist < 8.5) {
          formNow = "standing";
          crouchNow = 0.35;
          twitchNow = clamp((sa.burstActive ? 0.78 : 0.42) + pulse * 0.22, 0, 1);
          flickerNow = sa.burstActive ? 0.62 : 0.34;
          lungeScale = sa.burstActive ? 1.03 : 1.0;
          lungeFactor = sa.burstActive ? 0.22 : 0.08;
        }
        if (litLook) {
          twitchNow = Math.max(twitchNow, 0.76);
          flickerNow = Math.max(flickerNow, 0.58);
        }
        sa.form = formNow;
        sa.crouch = crouchNow;
        sa.twitch = twitchNow;
        sa.flicker = 0;
        this.entityVisible3D = true;
        var sp = this._silhouettePayload;
        sp.visible = true;
        sp.position = this.entityPos;
        sp.lookAtPos = this.playerPos;
        sp.opacity = opacity;
        sp.tiltRad = sa.tiltSign * (this.stage === 3 ? 0.52 : (dist < 3.4 ? 0.48 : (0.36 + (sa.burstActive ? 0.16 : 0))));
        sp.lungeScale = lungeScale;
        sp.lunge = lungeFactor;
        sp.teleportCount = 0;
        sp.form = formNow;
        sp.twitch = twitchNow;
        sp.crouch = crouchNow;
        sp.flicker = 0;
        callSafe(this.adapters.world, "setCorridorSilhouette", sp);
        return;
      }
    }

    if (this.entityVisible3D) {
      this.entityVisible3D = false;
      callSafe(this.adapters.world, "setCorridorSilhouette", this._hideSilhouettePayload);
    }
  };

  FearDirector.prototype.setAct = function (act) {
    var next = clamp(Number(act) || 1, 1, 6);
    this.act = next;
    this.actHour = Math.min(3, next - 1);
    if (next >= 2) {
      this.stage2Unlocked = true;
    }
    this.contagionLevel = Math.max(this.contagionLevel, next);
    if (next === 2) {
      callSafe(this.adapters.world, "setCorridorMutation", 1);
    } else if (next === 3 || next === 4) {
      callSafe(this.adapters.world, "setCorridorMutation", 2);
      this.portraitGazeActive = true;
    } else if (next >= 5) {
      callSafe(this.adapters.world, "setCorridorMutation", 3);
      if (this.silenceTimer > 8) {
        this.silenceTimer = 8;
      }
    }
  };

  FearDirector.prototype._getChaseDoorStatusCode = function (doorId) {
    if (!doorId) return 1;
    if (CHASE_ELEV_DOORS[doorId]) return 0;
    var world = this.adapters.world;
    var st = this.adapters.getState ? this.adapters.getState() : null;
    var wDoor = world && world.doors ? world.doors[doorId] : null;
    var sDoor = st && st.doors ? st.doors[doorId] : null;
    var isOpen = wDoor ? Boolean(wDoor.open) : (sDoor ? Boolean(sDoor.open) : false);
    var isLocked = wDoor ? Boolean(wDoor.locked) : (sDoor ? Boolean(sDoor.locked) : true);
    var isBolted = wDoor ? Boolean(wDoor.bolted) : (sDoor ? Boolean(sDoor.insideBolted) : false);
    if (doorId === "D_BOOTH" && this.boothMagLockActive) return 0;
    if (CHASE_SHUTTER_DOORS[doorId]) {
      return (isOpen && !isLocked) ? 1 : 0;
    }
    if (isLocked || isBolted) return 0;
    return isOpen ? 1 : 2;
  };

  FearDirector.prototype._getChaseDoorStatus = function (doorId) {
    var code = this._getChaseDoorStatusCode(doorId);
    return {
      passable: code !== 0,
      closedUnlocked: code === 2
    };
  };

  FearDirector.prototype._sampleChaseDoorStates = function () {
    var lo = 0;
    var hi = 0;
    for (var i = 0; i < CHASE_TRACKED_DOORS.length; i++) {
      var code = this._getChaseDoorStatusCode(CHASE_TRACKED_DOORS[i]);
      chaseDoorStateArr[i] = code;
      if (i < 15) {
        lo |= (code << (i * 2));
      } else {
        hi |= (code << ((i - 15) * 2));
      }
    }
    this._doorSigLo = lo;
    this._doorSigHi = hi;
  };

  FearDirector.prototype._bashOpenChaseDoor = function (doorId) {
    if (!doorId || CHASE_SHUTTER_DOORS[doorId] || CHASE_ELEV_DOORS[doorId]) return false;
    var code = this._getChaseDoorStatusCode(doorId);
    if (code !== 2) return false;
    var st = this.adapters.getState ? this.adapters.getState() : null;
    if (st && st.doors && st.doors[doorId]) {
      st.doors[doorId].open = true;
    }
    callSafe(this.adapters.world, "setDoorState", doorId, { open: true });
    var dCenter = CHASE_DOOR_CENTERS[doorId] || this.activeChase.pos;
    callSafe(this.adapters.audio, "playDoorBash", dCenter, 1.12);
    callSafe(this.adapters.audio, "playDoorSound", "open", dCenter);
    this._shake(0.09, 0.28);
    this._emitSubtitle("后方房门被追兵狠狠撞开！继续全速狂奔！", 2.4, "danger");
    return true;
  };

  FearDirector.prototype._computeChasePath = function (fromPos, toPos) {
    var fx = fromPos.x;
    var fy = fromPos.y;
    var fz = fromPos.z;
    var tx = toPos.x;
    var ty = toPos.y;
    var tz = toPos.z;
    var fReg = detectChaseRegion(fx, fy, fz);
    var tReg = detectChaseRegion(tx, ty, tz);
    var world = this.adapters.world;

    if (fReg && tReg && fReg.sub === tReg.sub && fReg.floor === tReg.floor && fReg.id !== "b2_b3_stairwell") {
      var directD = Math.hypot(tx - fx, tz - fz);
      var hasLos = true;
      if (world && typeof world.hasLineOfSight === "function") {
        this._chaseLosFrom.x = fx;
        this._chaseLosFrom.y = fy + 1.0;
        this._chaseLosFrom.z = fz;
        this._chaseLosTo.x = tx;
        this._chaseLosTo.y = ty + 1.0;
        this._chaseLosTo.z = tz;
        hasLos = world.hasLineOfSight(this._chaseLosFrom, this._chaseLosTo);
      }
      if (directD <= 5.5 && hasLos) {
        return {
          reachable: true,
          points: [
            { x: fx, y: fy, z: fz, doorId: null },
            { x: tx, y: ty, z: tz, doorId: null }
          ]
        };
      }
    }

    this._sampleChaseDoorStates();

    var startHookCount = findChaseHookIndices(fx, fy, fz, fReg, chaseStartHookIds, chaseStartHookDists);
    var goalHookCount = findChaseHookIndices(tx, ty, tz, tReg, chaseGoalHookIds, chaseGoalHookDists);
    if (startHookCount === 0 || goalHookCount === 0) {
      return { reachable: false, points: [] };
    }

    for (var i = 0; i < CHASE_DIJK_SIZE; i++) {
      chaseDistArr[i] = Infinity;
      chasePrevArr[i] = -1;
      chaseVisArr[i] = 0;
      chasePrevDoorArr[i] = null;
    }

    chaseDistArr[CHASE_DIJK_START] = 0;
    chaseVisArr[CHASE_DIJK_START] = 1;
    for (var sh = 0; sh < startHookCount; sh++) {
      var sIdx = chaseStartHookIds[sh];
      var sDist = chaseStartHookDists[sh];
      if (sDist < chaseDistArr[sIdx]) {
        chaseDistArr[sIdx] = sDist;
        chasePrevArr[sIdx] = CHASE_DIJK_START;
        chasePrevDoorArr[sIdx] = null;
      }
    }

    var g0 = goalHookCount > 0 ? chaseGoalHookIds[0] : -1;
    var g0D = goalHookCount > 0 ? chaseGoalHookDists[0] : Infinity;
    var g1 = goalHookCount > 1 ? chaseGoalHookIds[1] : -1;
    var g1D = goalHookCount > 1 ? chaseGoalHookDists[1] : Infinity;

    for (var iter = 0; iter < CHASE_DIJK_SIZE; iter++) {
      var bestIdx = -1;
      var bestD = Infinity;
      for (var q = 0; q < CHASE_DIJK_SIZE; q++) {
        if (chaseVisArr[q]) continue;
        var cd = chaseDistArr[q];
        if (cd < bestD) {
          bestD = cd;
          bestIdx = q;
        }
      }
      if (bestIdx === -1 || bestIdx === CHASE_DIJK_GOAL) break;
      chaseVisArr[bestIdx] = 1;

      if (bestIdx === g0) {
        var ndG0 = bestD + g0D;
        if (ndG0 < chaseDistArr[CHASE_DIJK_GOAL]) {
          chaseDistArr[CHASE_DIJK_GOAL] = ndG0;
          chasePrevArr[CHASE_DIJK_GOAL] = bestIdx;
          chasePrevDoorArr[CHASE_DIJK_GOAL] = null;
        }
      } else if (bestIdx === g1) {
        var ndG1 = bestD + g1D;
        if (ndG1 < chaseDistArr[CHASE_DIJK_GOAL]) {
          chaseDistArr[CHASE_DIJK_GOAL] = ndG1;
          chasePrevArr[CHASE_DIJK_GOAL] = bestIdx;
          chasePrevDoorArr[CHASE_DIJK_GOAL] = null;
        }
      }

      var nbrs = CHASE_STATIC_ADJ[bestIdx];
      for (var ni = 0; ni < nbrs.length; ni++) {
        var edge = nbrs[ni];
        if (chaseVisArr[edge.to]) continue;
        var w = edge.baseW;
        if (edge.doorSlot >= 0) {
          var dCode = chaseDoorStateArr[edge.doorSlot];
          if (dCode === 0) continue;
          if (dCode === 2) w += 4.5;
        }
        var nd = bestD + w;
        if (nd < chaseDistArr[edge.to]) {
          chaseDistArr[edge.to] = nd;
          chasePrevArr[edge.to] = bestIdx;
          chasePrevDoorArr[edge.to] = edge.doorId;
        }
      }
    }

    if (!isFinite(chaseDistArr[CHASE_DIJK_GOAL])) {
      return { reachable: false, points: [] };
    }

    chaseRevIds.length = 0;
    chaseRevDoors.length = 0;
    var cur = CHASE_DIJK_GOAL;
    while (cur !== -1) {
      chaseRevIds.push(cur);
      chaseRevDoors.push(chasePrevDoorArr[cur]);
      if (cur === CHASE_DIJK_START) break;
      cur = chasePrevArr[cur];
    }

    var pts = [];
    for (var r = chaseRevIds.length - 1; r >= 0; r--) {
      var rIdx = chaseRevIds[r];
      var rDoor = chaseRevDoors[r];
      if (rIdx === CHASE_DIJK_START) {
        pts.push({ x: fx, y: fy, z: fz, doorId: null });
      } else if (rIdx === CHASE_DIJK_GOAL) {
        pts.push({ x: tx, y: ty, z: tz, doorId: null });
      } else {
        var ndObj = CHASE_NODE_ARRAY[rIdx];
        if (rDoor && CHASE_DOOR_CENTERS[rDoor]) {
          var dc = CHASE_DOOR_CENTERS[rDoor];
          pts.push({ x: dc.x, y: dc.y, z: dc.z, doorId: rDoor });
        }
        pts.push({ x: ndObj.x, y: ndObj.y, z: ndObj.z, doorId: null });
      }
    }

    while (pts.length >= 3 && !pts[1].doorId) {
      var p0 = pts[0];
      var p1 = pts[1];
      var p2 = pts[2];
      var d01 = Math.hypot(p1.x - p0.x, p1.z - p0.z, (p1.y - p0.y) * 1.4);
      if (d01 <= 0.36) {
        pts.splice(1, 1);
        continue;
      }
      var sx = p2.x - p1.x;
      var sz = p2.z - p1.z;
      var sLenSq = sx * sx + sz * sz;
      if (sLenSq > 0.04) {
        var projT = ((p0.x - p1.x) * sx + (p0.z - p1.z) * sz) / sLenSq;
        if (projT > 0.04 && projT < 1.0) {
          var cx = p1.x + projT * sx;
          var cz = p1.z + projT * sz;
          var cy = p1.y + projT * (p2.y - p1.y);
          var perp = Math.hypot(p0.x - cx, p0.z - cz);
          if (perp < 0.55 && Math.abs(p0.y - cy) < 0.75) {
            pts.splice(1, 1);
            continue;
          }
        }
      }
      break;
    }
    return { reachable: true, points: pts };
  };

  FearDirector.prototype._pickSafeFallbackChaseSpawn = function (spawnY, pFeetY) {
    var pool = spawnY < -2.10 ? B3_CHASE_FALLBACK_SPAWNS : B2_CHASE_FALLBACK_SPAWNS;
    var best = null;
    var bestScore = Infinity;
    for (var i = 0; i < pool.length; i++) {
      var cand = pool[i];
      var d = Math.hypot(this.playerPos.x - cand.x, pFeetY - cand.y, this.playerPos.z - cand.z);
      if (d < 5.2) continue;
      var score = Math.abs(d - 8.5);
      if (score < bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    return best;
  };

  FearDirector.prototype._syncChasePursuerVisual = function (dt, dist3D, pFeetY, movedStep, stepDirX, stepDirZ) {
    var ac = this.activeChase;
    if (!ac || !ac.active) return;

    var dxP = this.playerPos.x - ac.pos.x;
    var dzP = this.playerPos.z - ac.pos.z;
    var playerYaw = Math.atan2(dxP, dzP);
    var targetYaw = playerYaw;
    var turnRate = 8.5;

    if (ac.grabArmed) {
      targetYaw = playerYaw;
      turnRate = 18.0;
    } else if (ac.bashingDoorId && CHASE_DOOR_CENTERS[ac.bashingDoorId]) {
      var bdc = CHASE_DOOR_CENTERS[ac.bashingDoorId];
      targetYaw = Math.atan2(bdc.x - ac.pos.x, bdc.z - ac.pos.z);
      turnRate = 12.0;
    } else if (ac.stunTimer > 0) {
      targetYaw = ac.facingYaw + Math.sin(ac.elapsed * 3.4) * 0.16;
      turnRate = 3.5;
    } else if (movedStep > 0.002) {
      var moveYaw = Math.atan2(stepDirX, stepDirZ);
      var closeBlend = Math.abs(pFeetY - ac.pos.y) < 1.2 ? clamp((3.4 - dist3D) / 2.0, 0, 1) : 0;
      targetYaw = moveYaw + normalizeAngleDelta(playerYaw, moveYaw) * closeBlend;
      turnRate = 8.5 + closeBlend * 4.0;
    } else {
      turnRate = 5.5;
    }

    var yawDelta = normalizeAngleDelta(targetYaw, ac.facingYaw);
    var yawStep = yawDelta * (1.0 - Math.exp(-turnRate * dt));
    ac.facingYaw += yawStep;
    var rawTurnVel = clamp(yawStep / Math.max(dt, 0.004), -6.0, 6.0);
    ac.turnVelocity += (rawTurnVel - ac.turnVelocity) * (1.0 - Math.exp(-10.0 * dt));

    if (ac.bashPulse > 0) {
      ac.bashPulse = Math.max(0, ac.bashPulse - dt * 2.8);
    }

    this._chaseLookAtPos.x = ac.pos.x + Math.sin(ac.facingYaw) * 3.0;
    this._chaseLookAtPos.y = ac.pos.y + 1.55;
    this._chaseLookAtPos.z = ac.pos.z + Math.cos(ac.facingYaw) * 3.0;

    var strideSway = Math.sin(ac.stridePhase);
    var lungeAmt = clamp((4.5 - dist3D) / 3.2, 0.15, 1.0);
    var isStunned = ac.stunTimer > 0;
    var isBashing = Boolean(ac.bashingDoorId && ac.stallTimer > 0);

    if (ac.pursuer === "b3_stoker") {
      var sp = this._chaseStokerPayload;
      sp.visible = true;
      sp.x = ac.pos.x;
      sp.y = ac.pos.y;
      sp.z = ac.pos.z;
      sp.instant = false;
      sp.opacity = isStunned ? 0.64 : 0.99;
      if (ac.grabArmed) {
        sp.lunge = 1.12;
        sp.tiltRad = 0.24;
      } else if (isStunned) {
        sp.lunge = 0.02;
        sp.tiltRad = -0.36 + Math.sin(ac.elapsed * 4.2) * 0.05;
      } else if (isBashing) {
        sp.lunge = clamp(0.32 + ac.bashPulse * 0.68, 0.2, 1.05);
        sp.tiltRad = clamp(0.16 + ac.bashPulse * 0.22, -0.42, 0.42);
      } else {
        sp.lunge = lungeAmt;
        sp.tiltRad = clamp(0.10 + strideSway * 0.09 - ac.turnVelocity * 0.045, -0.42, 0.42);
      }
      callSafe(this.adapters.world, "setB3StokerState", sp);
    } else {
      var ap = this._chaseStalkerPayload;
      ap.visible = true;
      ap.x = ac.pos.x;
      ap.y = ac.pos.y;
      ap.z = ac.pos.z;
      ap.instant = false;
      ap.lookAtLock = true;
      ap.opacity = isStunned ? 0.60 : 0.99;
      ap.flicker = 0;
      if (ac.grabArmed) {
        ap.lunge = 1.10;
        ap.lungeScale = 1.18;
        ap.tiltRad = 0.48;
        ap.form = "lunge";
        ap.twitch = 0.94;
        ap.crouch = 0.42;
      } else if (isStunned) {
        ap.lunge = 0.0;
        ap.lungeScale = 0.98;
        ap.tiltRad = -0.46 + Math.sin(ac.elapsed * 4.6) * 0.06;
        ap.form = "standing";
        ap.twitch = 0.92;
        ap.crouch = 0.50;
      } else if (isBashing) {
        ap.lunge = clamp(0.38 + ac.bashPulse * 0.62, 0.25, 1.05);
        ap.lungeScale = 1.06 + ac.bashPulse * 0.10;
        ap.tiltRad = clamp(0.38 + ac.bashPulse * 0.14, -0.56, 0.56);
        ap.form = "lunge";
        ap.twitch = 0.84;
        ap.crouch = 0.30;
      } else {
        ap.lunge = lungeAmt;
        ap.lungeScale = 1.05 + lungeAmt * 0.12;
        ap.tiltRad = clamp(0.36 + strideSway * 0.08 - ac.turnVelocity * 0.055, -0.56, 0.56);
        ap.form = dist3D < 4.8 ? "lunge" : "standing";
        ap.twitch = 0.64;
        ap.crouch = dist3D < 4.8 ? 0.30 : 0.20;
      }
      if (this.adapters.world && typeof this.adapters.world.setApparitionState === "function") {
        this.adapters.world.setApparitionState(ap);
      } else {
        callSafe(this.adapters.world, "setCorridorSilhouette", ap);
      }
    }
  };

  FearDirector.prototype._knockbackChasePursuer = function (awayDirX, awayDirZ, distM) {
    var ac = this.activeChase;
    if (!ac) return;
    var world = this.adapters.world;
    var steps = 10;
    var stepDist = distM / steps;
    for (var s = 0; s < steps; s++) {
      var stepX = awayDirX * stepDist;
      var stepZ = awayDirZ * stepDist;
      if (world && typeof world.resolveMove === "function") {
        var res = world.resolveMove(ac.pos.x, ac.pos.z, stepX, stepZ, 0.26, ac.pos.y);
        var moved = Math.hypot(res.x - ac.pos.x, res.z - ac.pos.z);
        ac.pos.x = res.x;
        ac.pos.z = res.z;
        if (typeof world.getFloorHeightAt === "function") {
          ac.pos.y = world.getFloorHeightAt(ac.pos.x, ac.pos.z, ac.pos.y);
        }
        if (moved < stepDist * 0.25) break;
      } else {
        ac.pos.x += stepX;
        ac.pos.z += stepZ;
      }
    }
  };

  FearDirector.prototype.startChase = function (chaseId, opts) {
    opts = opts || {};
    var specChases = NS.StorySpec && NS.StorySpec.CHASES ? NS.StorySpec.CHASES : {};
    var def = specChases[chaseId] || {};
    var pFeetNow = typeof this.playerFeetY === "number" ? this.playerFeetY : (this.playerPos.y - 1.62);
    var pOnB3 = pFeetNow < -2.10;
    var defaults = {
      CHASE_1_ARCHIVE: {
        pursuer: "b2_stalker",
        title: "东翼跳闸夺档追逐",
        hint: "按 [Shift] 狂奔冲回值班室拍下电磁锁 · 按 [E] 摔门阻敌",
        spawn: { x: 5.40, y: 0.0, z: -2.20 },
        speed: 2.72,
        codexId: "F1"
      },
      CHASE_2_PUMP_LIFT: {
        pursuer: "b3_stoker",
        title: "B3 黑水司炉怨煞苏醒",
        hint: "合上东南墙货梯闸并冲进货梯强升 B2 · 摔门拖延追兵",
        spawn: { x: -5.40, y: CHASE_B3_Y, z: 3.50 },
        speed: 2.78,
        codexId: "F2"
      },
      CHASE_3_OLD_MORGUE: {
        pursuer: "b3_stoker",
        title: "1996 旧冷库暗道逃亡",
        hint: "穿过西侧骨灰窖暗道并可猛拉防火卷帘阻敌 4 秒",
        spawn: { x: 2.60, y: CHASE_B3_Y, z: -6.40 },
        speed: 2.88,
        codexId: "F3"
      },
      CHASE_4_FINAL_ESCAPE: {
        pursuer: pOnB3 ? "b3_stoker" : "b2_stalker",
        title: "双层终局破晓大逃亡",
        hint: "冲上 B3→B2 折返步梯直奔丙号焚化炉破晓出口！",
        spawn: pOnB3 ? { x: -5.40, y: CHASE_B3_Y, z: 4.20 } : { x: -5.20, y: 0.0, z: -6.40 },
        speed: 2.94,
        codexId: "F4"
      }
    };
    var fb = defaults[chaseId] || defaults.CHASE_1_ARCHIVE;
    var sp = opts.spawn || (chaseId === "CHASE_4_FINAL_ESCAPE" ? fb.spawn : (def.spawnPos || fb.spawn));
    var specSpeed = typeof def.pursuerSpeed === "number" ? def.pursuerSpeed : (typeof def.speed === "number" ? def.speed : fb.speed);
    var resolvedPursuer = opts.pursuer || (chaseId === "CHASE_4_FINAL_ESCAPE" ? fb.pursuer : (def.entity === "stoker" || def.entity === "both" ? "b3_stoker" : (def.entity === "host" ? "b2_stalker" : fb.pursuer)));
    var spawnX = sp.x;
    var spawnY = sp.y;
    var spawnZ = sp.z;
    if (!opts.spawn) {
      var initDist = Math.hypot(this.playerPos.x - spawnX, pFeetNow - spawnY, this.playerPos.z - spawnZ);
      if (initDist < 5.0) {
        var safeAlt = this._pickSafeFallbackChaseSpawn(spawnY, pFeetNow);
        if (safeAlt) {
          spawnX = safeAlt.x;
          spawnY = safeAlt.y;
          spawnZ = safeAlt.z;
        }
      }
    }
    if (this.adapters.world && typeof this.adapters.world.resolveMove === "function") {
      var safeSp = this.adapters.world.resolveMove(spawnX, spawnZ, 0, 0, 0.26, spawnY);
      spawnX = safeSp.x;
      spawnZ = safeSp.z;
    }

    this._setStage(0, "chase_start_" + chaseId);
    this.corridorSilhouette.active = false;
    this.corridorSilhouette.rushActive = false;

    var ac = this.activeChase;
    ac.active = true;
    ac.id = chaseId;
    ac.pursuer = resolvedPursuer;
    ac.title = def.title || fb.title;
    ac.hint = def.subtitle || def.hint || fb.hint;
    ac.pos = { x: spawnX, y: spawnY, z: spawnZ };
    ac.speed = typeof opts.speed === "number" ? opts.speed : specSpeed;
    ac.stallTimer = typeof opts.initialDelay === "number" ? opts.initialDelay : 1.3;
    ac.stunTimer = 0;
    ac.bashAudioTimer = 0;
    ac.bashingDoorId = null;
    ac.slammedDoors = {};
    ac.stuckTimer = 0;
    ac.grabArmed = false;
    ac.grabTimer = 0;
    ac.grabMaxSec = 0.72;
    ac.elapsed = 0;
    ac.stepAudioTimer = 0.25;
    ac.pulseAudioTimer = 0.1;
    ac.distToPlayer = Math.hypot(this.playerPos.x - spawnX, pFeetNow - spawnY, this.playerPos.z - spawnZ);
    ac.doorsSlammed = 0;
    ac.pathCache = [];
    ac.pathIdx = 1;
    ac.pathTimer = 0;
    ac.facingYaw = Math.atan2(this.playerPos.x - spawnX, this.playerPos.z - spawnZ);
    ac.stridePhase = 0;
    ac.turnVelocity = 0;
    ac.bashPulse = 0;
    ac.wasStalledBySlam = false;
    ac.stallRecoverWarned = false;
    ac.stunRecoverWarned = false;
    ac.bashSubtitleCooldown = 0;
    ac.lastDoorSigLo = -1;
    ac.lastDoorSigHi = -1;
    ac.lastGoalX = this.playerPos.x;
    ac.lastGoalY = pFeetNow;
    ac.lastGoalZ = this.playerPos.z;
    ac.startOpts = {
      pursuer: resolvedPursuer,
      spawn: { x: spawnX, y: spawnY, z: spawnZ },
      speed: ac.speed,
      initialDelay: ac.stallTimer
    };

    this.pulseBPM = clamp(Math.max(this.pulseBPM, 138), 62, 165);
    this.bumpCrimsonPulse(0.65);
    callSafe(this.adapters.audio, "playChasePulse", 0.85);
    callSafe(this.adapters.audio, "setBreathMuffle", false);
    this._shake(0.14, 0.45);
    if (fb.codexId) {
      this._recordScare(fb.codexId, { chaseId: chaseId });
    }
    this._chaseLookAtPos.x = spawnX + Math.sin(ac.facingYaw) * 3.0;
    this._chaseLookAtPos.y = spawnY + 1.55;
    this._chaseLookAtPos.z = spawnZ + Math.cos(ac.facingYaw) * 3.0;
    if (ac.pursuer === "b3_stoker") {
      if (this.adapters.world && typeof this.adapters.world.setApparitionState === "function") {
        this.adapters.world.setApparitionState(this._hideApparitionPayload);
      } else {
        callSafe(this.adapters.world, "setCorridorSilhouette", this._hideSilhouettePayload);
      }
      var initStoker = this._chaseStokerPayload;
      initStoker.visible = true;
      initStoker.x = ac.pos.x;
      initStoker.y = ac.pos.y;
      initStoker.z = ac.pos.z;
      initStoker.opacity = 0.98;
      initStoker.lunge = 0.25;
      initStoker.tiltRad = 0.14;
      initStoker.instant = true;
      callSafe(this.adapters.world, "setB3StokerState", initStoker);
      initStoker.instant = false;
    } else {
      callSafe(this.adapters.world, "setB3StokerState", this._hideStokerPayload);
      var initStalker = this._chaseStalkerPayload;
      initStalker.visible = true;
      initStalker.x = ac.pos.x;
      initStalker.y = ac.pos.y;
      initStalker.z = ac.pos.z;
      initStalker.lookAtLock = true;
      initStalker.opacity = 0.98;
      initStalker.tiltRad = 0.42;
      initStalker.lungeScale = 1.08;
      initStalker.lunge = 0.55;
      initStalker.form = "lunge";
      initStalker.twitch = 0.72;
      initStalker.crouch = 0.22;
      initStalker.flicker = 0;
      initStalker.instant = true;
      if (this.adapters.world && typeof this.adapters.world.setApparitionState === "function") {
        this.adapters.world.setApparitionState(initStalker);
      } else {
        callSafe(this.adapters.world, "setCorridorSilhouette", initStalker);
      }
      initStalker.instant = false;
    }
    if (this.adapters.onChaseStart) {
      this.adapters.onChaseStart(chaseId, this.getActiveChaseSnapshot());
    }
    return this.getActiveChaseSnapshot();
  };

  FearDirector.prototype.stopChase = function (escaped, reason) {
    var ac = this.activeChase;
    if (!ac || !ac.active) return;
    var endedId = ac.id;
    ac.active = false;
    ac.grabArmed = false;
    ac.grabTimer = 0;
    ac.stallTimer = 0;
    ac.stunTimer = 0;
    ac.bashingDoorId = null;
    ac.slammedDoors = {};
    ac.stuckTimer = 0;
    ac.bashPulse = 0;
    ac.turnVelocity = 0;
    ac.wasStalledBySlam = false;
    ac.stallRecoverWarned = false;
    ac.stunRecoverWarned = false;
    ac.pathCache = [];
    this._hideChaseEntities();
    callSafe(this.adapters.rig, "setParryUrgency", false, 0);
    if (escaped) {
      this.grantGraceSilence(18.0, "chase_escaped_" + endedId);
      this.pulseBPM = clamp(this.pulseBPM - 22, 68, 165);
    }
    if (this.adapters.onChaseEnd) {
      this.adapters.onChaseEnd(endedId, Boolean(escaped), reason || "cleared");
    }
  };

  FearDirector.prototype.notifyChaseDoorSlammed = function (doorId, stallSec) {
    var ac = this.activeChase;
    if (!ac || !ac.active) return false;
    var addSec = typeof stallSec === "number" ? stallSec : (doorId === "D_B3_SHUTTER" ? 4.0 : 2.8);
    var lastAt = ac.slammedDoors && typeof ac.slammedDoors[doorId] === "number" ? ac.slammedDoors[doorId] : -99;
    var isFresh = (ac.elapsed - lastAt) >= 5.0;
    ac.slammedDoors = ac.slammedDoors || {};
    ac.slammedDoors[doorId] = ac.elapsed;
    var appliedSec = isFresh ? addSec : Math.min(1.1, addSec * 0.4);
    ac.stallTimer = Math.max(ac.stallTimer, appliedSec);
    ac.wasStalledBySlam = true;
    ac.stallRecoverWarned = false;
    ac.bashAudioTimer = 0.32;
    ac.bashPulse = 1.0;
    ac.pathTimer = 0;
    ac.lastDoorSigLo = -1;
    if (!CHASE_SHUTTER_DOORS[doorId] && !CHASE_ELEV_DOORS[doorId]) {
      var dc = CHASE_DOOR_CENTERS[doorId];
      if (dc && Math.hypot(ac.pos.x - dc.x, ac.pos.z - dc.z) < 4.5 && Math.abs(ac.pos.y - dc.y) < 2.2) {
        ac.bashingDoorId = doorId;
      }
    }
    ac.doorsSlammed += 1;
    callSafe(this.adapters.audio, "playDoorBash", CHASE_DOOR_CENTERS[doorId] || ac.pos);
    this._shake(0.08, 0.25);
    this._emitSubtitle(
      doorId === "D_B3_SHUTTER"
        ? "应急防火卷帘轰然砸落！成功封堵西管廊并阻挡追兵 " + appliedSec.toFixed(1) + " 秒！"
        : "重门轰然砸合！后方爆出狂暴撞门声，成功拖延追兵 " + appliedSec.toFixed(1) + " 秒！",
      2.8,
      "relief"
    );
    return true;
  };

  FearDirector.prototype.getActiveChaseSnapshot = function () {
    var ac = this.activeChase;
    if (!ac) return { active: false };
    return {
      active: Boolean(ac.active),
      id: ac.id,
      pursuer: ac.pursuer,
      title: ac.title,
      hint: ac.hint,
      pos: { x: ac.pos.x, y: ac.pos.y, z: ac.pos.z },
      dist: Math.round((ac.distToPlayer || 0) * 10) / 10,
      stalled: ac.stallTimer > 0,
      stunned: ac.stunTimer > 0,
      bashingDoorId: ac.bashingDoorId || null,
      grabArmed: Boolean(ac.grabArmed),
      grabTimer: ac.grabTimer,
      grabRatio: ac.grabMaxSec > 0 ? clamp(ac.grabTimer / ac.grabMaxSec, 0, 1) : 0,
      doorsSlammed: ac.doorsSlammed,
      startOpts: ac.startOpts ? {
        pursuer: ac.startOpts.pursuer,
        spawn: { x: ac.startOpts.spawn.x, y: ac.startOpts.spawn.y, z: ac.startOpts.spawn.z },
        speed: ac.startOpts.speed,
        initialDelay: ac.startOpts.initialDelay
      } : null
    };
  };

  FearDirector.prototype._stepActiveChase = function (dt, inputs) {
    var ac = this.activeChase;
    if (!ac || !ac.active || this.dead || this.ended) return;
    if (this._isBlockingModalOpen()) return;

    ac.elapsed += dt;
    if (ac.bashSubtitleCooldown > 0) {
      ac.bashSubtitleCooldown = Math.max(0, ac.bashSubtitleCooldown - dt);
    }
    var pFeetY = typeof this.playerFeetY === "number"
      ? this.playerFeetY
      : (typeof this.playerPos.y === "number" ? this.playerPos.y - 1.62 : 0);

    var dxP = this.playerPos.x - ac.pos.x;
    var dyP = pFeetY - ac.pos.y;
    var dzP = this.playerPos.z - ac.pos.z;
    var dist3D = Math.sqrt(dxP * dxP + dyP * dyP + dzP * dzP);
    ac.distToPlayer = dist3D;
    this.entityDistance = dist3D;

    this.pulseBPM = clamp(Math.max(this.pulseBPM, 134 + clamp((10 - dist3D) * 3.0, 0, 30)), 62, 165);
    this.dreadLevel = clamp(Math.max(this.dreadLevel, 0.72 + clamp((8 - dist3D) * 0.035, 0, 0.28)), 0, 1);

    ac.pulseAudioTimer -= dt;
    if (ac.pulseAudioTimer <= 0) {
      var closeness = clamp(1.0 - dist3D / 14.0, 0.25, 1.0);
      ac.pulseAudioTimer = clamp(0.95 - closeness * 0.48, 0.42, 0.95);
      callSafe(this.adapters.audio, "playChasePulse", closeness);
    }

    if (ac.grabArmed) {
      ac.grabTimer -= dt;
      callSafe(this.adapters.rig, "setParryUrgency", true, clamp(ac.grabTimer / Math.max(0.05, ac.grabMaxSec), 0, 1));
      this._syncChasePursuerVisual(dt, dist3D, pFeetY, 0, 0, 0);
      if (ac.grabTimer <= 0) {
        ac.grabArmed = false;
        callSafe(this.adapters.rig, "setParryUrgency", false, 0);
        var chaseIdEnded = ac.id;
        this.stopChase(false, "caught");
        if (this.nonLethal) {
          this._triggerForensicNonLethalShock("E2", { reason: "chase_caught_" + chaseIdEnded });
        } else {
          this.triggerScare("E2", {
            force: true,
            reason: "chase_caught_" + chaseIdEnded,
            title: "追逐失守 · 遭怨煞截杀",
            cause: "在高速追逐中被追兵贴身拦截，未能在 0.72 秒挣脱窗内释放紫光爆闪。",
            counterTip: "追逐生存要点：按住 [Shift] 冲刺并沿地面暗红逃生箭头奔逃；经过房门或防火卷帘后回身按 [E] 摔门可阻敌 2.8–4.0 秒；被贴身扼住时 0.72 秒内按右键 / [U] 轰出紫光爆闪硬直追兵！"
          });
        }
      }
      return;
    }

    var movedStep = 0;
    var stepDirX = 0;
    var stepDirZ = 0;

    if (ac.stallTimer > 0) {
      ac.stallTimer = Math.max(0, ac.stallTimer - dt);
      ac.bashAudioTimer -= dt;
      if (ac.bashAudioTimer <= 0 && ac.stallTimer > 0.2) {
        ac.bashAudioTimer = 0.92;
        ac.bashPulse = 1.0;
        var bashPos = (ac.bashingDoorId && CHASE_DOOR_CENTERS[ac.bashingDoorId]) ? CHASE_DOOR_CENTERS[ac.bashingDoorId] : ac.pos;
        callSafe(this.adapters.audio, "playDoorBash", bashPos, ac.bashingDoorId ? 1.05 : 0.88);
        this._shake(ac.bashingDoorId ? 0.055 : 0.04, 0.16);
      }
      if (ac.stallTimer <= 0.45 && ac.stallTimer > 0 && !ac.stallRecoverWarned && (ac.bashingDoorId || ac.wasStalledBySlam)) {
        ac.stallRecoverWarned = true;
        if (ac.pursuer === "b3_stoker") {
          callSafe(this.adapters.audio, "playChainDragStep", ac.pos, 0.92);
        } else {
          callSafe(this.adapters.audio, "playWetRattle", ac.pos, 0.88);
        }
      }
      if (ac.stallTimer <= 0) {
        if (ac.bashingDoorId) {
          var bDoor = ac.bashingDoorId;
          ac.bashingDoorId = null;
          ac.wasStalledBySlam = false;
          ac.bashPulse = 1.0;
          this._bashOpenChaseDoor(bDoor);
          ac.pathTimer = 0;
          ac.lastDoorSigLo = -1;
        } else if (ac.wasStalledBySlam) {
          ac.wasStalledBySlam = false;
          ac.pathTimer = 0;
          if (ac.pursuer === "b3_stoker") {
            callSafe(this.adapters.audio, "playChainDragStep", ac.pos, 0.95);
          } else {
            callSafe(this.adapters.audio, "playWetRattle", ac.pos, 0.90);
          }
          this._emitSubtitle("追兵绕开阻挡重整追击——全速保持奔跑！", 2.2, "warning");
        }
      }
    } else if (ac.stunTimer > 0) {
      ac.stunTimer = Math.max(0, ac.stunTimer - dt);
      if (ac.stunTimer <= 0.45 && ac.stunTimer > 0 && !ac.stunRecoverWarned) {
        ac.stunRecoverWarned = true;
        callSafe(this.adapters.audio, "playWetRattle", ac.pos, 0.85);
      }
      if (ac.stunTimer <= 0) {
        ac.stunRecoverWarned = false;
        ac.pathTimer = 0;
      }
    } else {
      this._sampleChaseDoorStates();
      var doorStateChanged = this._doorSigLo !== ac.lastDoorSigLo || this._doorSigHi !== ac.lastDoorSigHi;
      var goalShift = Math.hypot(this.playerPos.x - ac.lastGoalX, this.playerPos.z - ac.lastGoalZ, (pFeetY - ac.lastGoalY) * 1.5);
      ac.pathTimer -= dt;
      var needRecalc = doorStateChanged ||
        !ac.pathCache ||
        ac.pathCache.length < 2 ||
        ac.pathTimer <= 0 ||
        (goalShift >= 0.72 && ac.pathTimer <= 0.16);
      if (needRecalc) {
        ac.pathTimer = dist3D < 5.0 ? 0.26 : 0.42;
        ac.lastDoorSigLo = this._doorSigLo;
        ac.lastDoorSigHi = this._doorSigHi;
        ac.lastGoalX = this.playerPos.x;
        ac.lastGoalY = pFeetY;
        ac.lastGoalZ = this.playerPos.z;
        this._chaseGoalPos.x = this.playerPos.x;
        this._chaseGoalPos.y = pFeetY;
        this._chaseGoalPos.z = this.playerPos.z;
        var pathRes = this._computeChasePath(ac.pos, this._chaseGoalPos);
        ac.pathCache = pathRes.reachable ? pathRes.points : [];
        ac.pathIdx = 1;
      }

      if (ac.pathCache && ac.pathCache.length >= 2) {
        if (typeof ac.pathIdx !== "number" || ac.pathIdx < 1) {
          ac.pathIdx = 1;
        }
        while (ac.pathIdx < ac.pathCache.length - 1) {
          var advWp = ac.pathCache[ac.pathIdx];
          if (advWp.doorId) {
            var advCode = this._getChaseDoorStatusCode(advWp.doorId);
            if (advCode !== 1) {
              break;
            }
          }
          var advD = Math.hypot(advWp.x - ac.pos.x, advWp.z - ac.pos.z, (advWp.y - ac.pos.y) * 1.4);
          if (advD <= 0.42) {
            ac.pathIdx += 1;
          } else {
            break;
          }
        }
        var targetPt = ac.pathCache[Math.min(ac.pathIdx, ac.pathCache.length - 1)];
        var maxCheckIdx = Math.min(ac.pathCache.length - 1, ac.pathIdx + 1);
        for (var ci = ac.pathIdx; ci <= maxCheckIdx; ci++) {
          var cwp = ac.pathCache[ci];
          if (!cwp || !cwp.doorId) continue;
          var cDoorCode = this._getChaseDoorStatusCode(cwp.doorId);
          var cWd = Math.hypot(cwp.x - ac.pos.x, cwp.z - ac.pos.z, (cwp.y - ac.pos.y) * 1.4);
          if (cDoorCode === 0) {
            ac.pathTimer = 0;
            targetPt = null;
            break;
          }
          if (cDoorCode === 2 && cWd <= 1.35) {
            ac.bashingDoorId = cwp.doorId;
            ac.stallTimer = 1.35;
            ac.stallRecoverWarned = false;
            ac.bashAudioTimer = 0.72;
            ac.bashPulse = 1.0;
            var hitDoorPos = CHASE_DOOR_CENTERS[cwp.doorId] || ac.pos;
            callSafe(this.adapters.audio, "playDoorBash", hitDoorPos, 1.0);
            this._shake(0.06, 0.20);
            if (ac.bashSubtitleCooldown <= 0) {
              ac.bashSubtitleCooldown = 4.0;
              this._emitSubtitle("追兵正在后方狂暴撞门！趁破门前全速拉开距离！", 2.4, "warning");
            }
            targetPt = null;
            break;
          }
        }

        if (targetPt) {
          var stepSpeed = ac.speed * (this.nightmareMode ? 1.08 : 1.0);
          if (dist3D > 12.0) {
            stepSpeed *= 1.18;
          }
          var mdx = targetPt.x - ac.pos.x;
          var mdy = (typeof targetPt.y === "number" ? targetPt.y : ac.pos.y) - ac.pos.y;
          var mdz = targetPt.z - ac.pos.z;
          var hLen = Math.hypot(mdx, mdz);
          var mLen = Math.sqrt(mdx * mdx + mdy * mdy + mdz * mdz) || 1e-4;
          var moveAmt = Math.min(mLen, stepSpeed * dt);
          var stepX = (mdx / mLen) * moveAmt;
          var stepZ = (mdz / mLen) * moveAmt;
          var world = this.adapters.world;

          if (world && typeof world.resolveMove === "function") {
            var prevX = ac.pos.x;
            var prevZ = ac.pos.z;
            var res = world.resolveMove(prevX, prevZ, stepX, stepZ, 0.26, ac.pos.y);
            var actualHoriz = Math.hypot(res.x - prevX, res.z - prevZ);
            ac.pos.x = res.x;
            ac.pos.z = res.z;
            movedStep = actualHoriz;
            if (actualHoriz > 0.001) {
              stepDirX = (res.x - prevX) / actualHoriz;
              stepDirZ = (res.z - prevZ) / actualHoriz;
              ac.stridePhase += dt * (4.6 + stepSpeed * 1.45);
            }
            if (res.collided && hLen > 0.2 && actualHoriz < Math.hypot(stepX, stepZ) * 0.25) {
              ac.stuckTimer += dt;
              if (ac.stuckTimer >= 0.22) {
                ac.stuckTimer = 0;
                ac.pathTimer = 0;
              }
            } else {
              ac.stuckTimer = 0;
            }
            if (typeof world.getFloorHeightAt === "function") {
              var flY = world.getFloorHeightAt(ac.pos.x, ac.pos.z, ac.pos.y);
              if (Math.abs(flY - ac.pos.y) > 0.01) {
                ac.pos.y += (flY - ac.pos.y) * (1.0 - Math.exp(-14.0 * dt));
              } else {
                ac.pos.y = flY;
              }
            } else {
              ac.pos.y += (mdy / mLen) * moveAmt;
            }
          } else {
            ac.pos.x += stepX;
            ac.pos.y += (mdy / mLen) * moveAmt;
            ac.pos.z += stepZ;
            movedStep = Math.hypot(stepX, stepZ);
            if (movedStep > 0.001) {
              stepDirX = stepX / movedStep;
              stepDirZ = stepZ / movedStep;
              ac.stridePhase += dt * (4.6 + stepSpeed * 1.45);
            }
          }

          ac.stepAudioTimer -= dt;
          if (ac.stepAudioTimer <= 0) {
            ac.stepAudioTimer = ac.pursuer === "b3_stoker" ? 0.56 : 0.42;
            if (ac.pursuer === "b3_stoker") {
              callSafe(this.adapters.audio, "playChainDragStep", ac.pos, clamp(1.0 - dist3D / 15.0, 0.2, 0.95));
            } else {
              callSafe(this.adapters.audio, "playBarefootStepsBehind", 1, Math.max(0.8, dist3D), 0.16);
            }
          }
        }
      }
    }

    dxP = this.playerPos.x - ac.pos.x;
    dyP = pFeetY - ac.pos.y;
    dzP = this.playerPos.z - ac.pos.z;
    dist3D = Math.sqrt(dxP * dxP + dyP * dyP + dzP * dzP);
    ac.distToPlayer = dist3D;
    this.entityDistance = dist3D;

    this._syncChasePursuerVisual(dt, dist3D, pFeetY, movedStep, stepDirX, stepDirZ);

    if (dist3D < 1.15 && Math.abs(dyP) < 1.65 && ac.stunTimer <= 0 && ac.stallTimer <= 0) {
      var canGrabLos = true;
      if (this.adapters.world && typeof this.adapters.world.hasLineOfSight === "function") {
        this._chaseLosFrom.x = ac.pos.x;
        this._chaseLosFrom.y = ac.pos.y + 1.05;
        this._chaseLosFrom.z = ac.pos.z;
        this._chaseLosTo.x = this.playerPos.x;
        this._chaseLosTo.y = pFeetY + 1.05;
        this._chaseLosTo.z = this.playerPos.z;
        canGrabLos = this.adapters.world.hasLineOfSight(this._chaseLosFrom, this._chaseLosTo);
      }
      if (!canGrabLos) {
        return;
      }
      if (this.nonLethal) {
        ac.stunTimer = 3.2;
        ac.stunRecoverWarned = false;
        var pushLen = Math.hypot(dxP, dzP) || 1;
        this._knockbackChasePursuer(-(dxP / pushLen), -(dzP / pushLen), 3.2);
        callSafe(this.adapters.rig, "triggerFlinch", 1.15);
        this._shake(0.14, 0.35);
        this._emitSubtitle("【无杀勘验保护】被追兵擦身震退，趁其硬直立刻继续奔跑！", 2.8, "warning");
      } else {
        ac.grabArmed = true;
        var hasUvCharge = Boolean(
          this.uvReady ||
          (inputs && typeof inputs.uvCharge === "number" && inputs.uvCharge >= 50 && (!this.adapters.rig || this.adapters.rig.uvUnlocked !== false))
        );
        ac.grabTimer = hasUvCharge ? 0.72 : 0.38;
        ac.grabMaxSec = ac.grabTimer;
        callSafe(this.adapters.audio, "playWetRattle", ac.pos, 0.98);
        callSafe(this.adapters.rig, "setParryUrgency", true, 1.0);
        this._fovShock(58, 0.55);
        this._shake(0.18, 0.45);
        this._emitSubtitle(
          hasUvCharge
            ? "【生死挣脱】0.72 秒内右键 / 长按 [U] 轰出紫光爆闪挣脱追兵！"
            : "【被追兵死死扼住】紫光电量不足 50%，无法挣脱……",
          1.2,
          "danger"
        );
      }
    }
  };

  FearDirector.prototype.setHostDrawerId = function (drawerId) {
    if (typeof drawerId === "string" && drawerId) {
      this.hostDrawerId = drawerId;
    }
  };

  FearDirector.prototype.unlockStage2 = function () {
    this.stage2Unlocked = true;
  };

  FearDirector.prototype.grantGraceSilence = function (sec, reason) {
    var dur = clamp(Number(sec) || 24.0, 6.0, 45.0);
    if (this.nightmareMode) {
      dur = Math.max(8.0, Math.round(dur * 0.62 * 10) / 10);
    }
    this.silenceTimer = Math.max(this.silenceTimer, dur);
    this.pressure = 0;
    if (this.stage > 0 && this.stage < 3) {
      this._setStage(0, reason || "grace_silence");
    }
  };

  FearDirector.prototype.setDoorFlags = function (flags) {
    if (!flags) return;
    if (typeof flags.coldWash === "boolean") this.unlockedDoors.coldWash = flags.coldWash;
    if (typeof flags.washSouth === "boolean") this.unlockedDoors.washSouth = flags.washSouth;
    if (typeof flags.farewellSouth === "boolean") this.unlockedDoors.farewellSouth = flags.farewellSouth;
    if (typeof flags.furnaceMain === "boolean") this.unlockedDoors.furnaceMain = flags.furnaceMain;
    if (typeof flags.boothMagLockActive === "boolean") this.boothMagLockActive = flags.boothMagLockActive;
    if (typeof flags.coldInnerBoltLocked === "boolean") this.coldInnerBoltLocked = flags.coldInnerBoltLocked;
  };

  FearDirector.prototype._emitSubtitle = function (text, durationSec, tone) {
    if (this.adapters.onSubtitle && text) {
      this.adapters.onSubtitle(text, durationSec || 3.5, tone || "dread");
    }
  };

  FearDirector.prototype._recordScare = function (scareId, payload) {
    var def = SCARE_CATALOG[scareId];
    if (def && def.oncePerRun) {
      this.oneShotPlayed[scareId] = true;
    }
    this.scareCooldowns[scareId] = this.perScareCooldownSec || 18;
    this.globalScareCooldown = Math.max(this.globalScareCooldown, this.minScareGapSec || 6.0);
    this.recentScareLog.push({
      id: scareId,
      time: Math.round(this.elapsedSec * 10) / 10,
      room: this.playerRoom,
      stage: this.stage
    });
    if (this.recentScareLog.length > 24) {
      this.recentScareLog.shift();
    }
    if (def && def.bpmSpike) {
      this.pulseBPM = clamp(this.pulseBPM + def.bpmSpike, 62, 165);
    }
    var codexInfo = null;
    if (NS.StorySpec && typeof NS.StorySpec.recordGhostEncounter === "function") {
      codexInfo = NS.StorySpec.recordGhostEncounter(scareId);
    }
    var finalPayload = payload || {};
    if (codexInfo) {
      finalPayload.codex = codexInfo;
    }
    if (this.adapters.onScare) {
      this.adapters.onScare(scareId, finalPayload, codexInfo);
    }
    return codexInfo;
  };

  FearDirector.prototype.canPlayScare = function (scareId, force) {
    var def = SCARE_CATALOG[scareId];
    if (!def) return false;
    if (force) return true;
    if (def.oncePerRun && this.oneShotPlayed[scareId]) return false;
    if ((this.scareCooldowns[scareId] || 0) > 0) return false;
    return true;
  };

  FearDirector.prototype._setStage = function (nextStage, reason) {
    nextStage = clamp(nextStage, 0, 3);
    if (nextStage === this.stage) return;
    var prev = this.stage;
    this.stage = nextStage;

    if (nextStage === 0) {
      this.stage1Timer = 0;
      this.stage2Timer = 0;
      this.stage3ParryTimer = 0;
      this.stealthHoldTimer = 0;
      this.halogenGlareTimer = 0;
      this.highNoiseStage1Timer = 0;
      this.boothMagLockBlockTimer = 0;
      this._halogenWarned = false;
      this._stealthHintShown = false;
      this.entityOutsideBoothBlindSpot = false;
      this.corridorSilhouette.active = false;
      this.corridorSilhouette.rushActive = false;
      this.clipboardShadowActive = false;
      this.clipboardShadowTimer = 0;
      this.stalkerAnim.closeLungeTriggered = false;
      this.stalkerAnim.burstActive = false;
      this.stalkerAnim.stage1GlareSec = 0;
      this.stalkerAnim.stage1FlickerHideTimer = 0;
      this._sync3DStalker(true);
      callSafe(this.adapters.rig, "setParryUrgency", false, 0);
      callSafe(this.adapters.cctv, "setSignalInterference", 0.12);
    } else if (nextStage === 1) {
      this.stage1Duration = this.nightmareMode
        ? Math.round(this._randRange(8, 15) * 10) / 10
        : Math.round(this._randRange(10, 20) * 10) / 10;
      this.stage1Timer = this.stage1Duration;
      this.highNoiseStage1Timer = 0;
      this.stage3ParryTimer = 0;
      this.stalkerAnim.stage1GlareSec = 0;
      this.stalkerAnim.stage1FlickerHideTimer = 0;
      this.threatOrigin = this.openDrawerCount > 0 ? "cold_storage" : "corridor_b2";
      this.entityRoom = this.threatOrigin;
      var originNode = ROOM_NODES[this.entityRoom];
      this.entityPos = { x: originNode.center.x, y: 0, z: originNode.center.z };
      this._sync3DStalker(false);

      callSafe(this.adapters.audio, "playBallastDip");
      callSafe(this.adapters.cctv, "setSignalInterference", 0.38);
      this._emitSubtitle("黑暗深处响起湿冷赤脚声，主煞正在循声靠近……（切勿奔跑，随时准备按 [F] 熄灯并长按 [Space] 屏息避猎）", 4.6, "warning");

      if (prev === 0 && this.canPlayScare("C4")) {
        this.triggerScare("C4", { cause: "stage1_tell", sharedBreath: this.act >= 2 });
      }
    } else if (nextStage === 2) {
      this.stage2Timer = 0;
      this.stealthHoldTimer = 0;
      this.halogenGlareTimer = 0;
      this._halogenWarned = false;
      this._stealthHintShown = false;
      this.stage3ParryTimer = 0;
      this.boothMagLockBlockTimer = 0;
      this.stalkerAnim.closeLungeTriggered = false;
      this.stalkerAnim.burstActive = false;
      this.stalkerAnim.strideTimer = 0.25;
      this.stalkerAnim.boneCrackCooldown = 0;
      this.stalkerAnim.wetRattleCooldown = 0;
      this.entityStepTimer = this.nightmareMode ? 2.2 : (this.uvReady ? 3.4 : 4.4);
      this.entityAudioStepTimer = 0.45;
      if (this.playerRoom === "cold_storage" && this.openDrawerCount > 0) {
        this.threatOrigin = "cold_storage";
        this.entityRoom = "cold_storage";
        var bestCold = COLD_SAFE_SPAWNS[0];
        var bestColdDist = -1;
        for (var ci = 0; ci < COLD_SAFE_SPAWNS.length; ci++) {
          var cd = distXZ(this.playerPos, COLD_SAFE_SPAWNS[ci]);
          if (cd > bestColdDist) {
            bestColdDist = cd;
            bestCold = COLD_SAFE_SPAWNS[ci];
          }
        }
        this.entityPos = { x: bestCold.x, y: 0, z: bestCold.z };
      } else if (this.playerRoom === "corridor_b2") {
        this.threatOrigin = "corridor_b2";
        this.entityRoom = "corridor_b2";
        var backDist = 6.8;
        var candPos = clampCorridorPoint(
          this.playerPos.x - this.playerForward.x * backDist,
          this.playerPos.z - this.playerForward.z * backDist
        );
        if (distXZ(this.playerPos, candPos) < 4.2) {
          var bestCorner = CORRIDOR_CORNER_SPAWNS[0];
          var bestCornerDist = -1;
          for (var ki = 0; ki < CORRIDOR_CORNER_SPAWNS.length; ki++) {
            var kd = distXZ(this.playerPos, CORRIDOR_CORNER_SPAWNS[ki]);
            if (kd > bestCornerDist) {
              bestCornerDist = kd;
              bestCorner = CORRIDOR_CORNER_SPAWNS[ki];
            }
          }
          candPos = { x: bestCorner.x, y: 0, z: bestCorner.z };
        }
        this.entityPos = candPos;
      } else {
        this.threatOrigin = "corridor_b2";
        this.entityRoom = "corridor_b2";
        var farCorner = CORRIDOR_CORNER_SPAWNS[0];
        var farCornerDist = -1;
        for (var fi = 0; fi < CORRIDOR_CORNER_SPAWNS.length; fi++) {
          var fd = distXZ(this.playerPos, CORRIDOR_CORNER_SPAWNS[fi]);
          if (fd > farCornerDist) {
            farCornerDist = fd;
            farCorner = CORRIDOR_CORNER_SPAWNS[fi];
          }
        }
        this.entityPos = { x: farCorner.x, y: 0, z: farCorner.z };
      }
      callSafe(this.adapters.audio, "playBallastDip");
      callSafe(this.adapters.cctv, "setSignalInterference", 0.72);
      callSafe(this.adapters.cctv, "setCam02Anomaly", true);
      this._emitSubtitle(
        this.uvReady
          ? "主煞已逼近！立即按 [F] 熄灭手电并原地长按 [Space] 屏息避猎（遇扑杀时右键或长按 [U] 紫光爆闪反制）！"
          : "主煞正在向你靠近！立即按 [F] 熄灭手电、原地不动并长按 [Space] 屏息 4.2 秒避猎（切勿开强光直照）！",
        5.6,
        "danger"
      );
      this._sync3DStalker(false);
    } else if (nextStage === 3) {
      this.stage3ParryTimer = this.nightmareMode ? 1.0 : 1.35;
      this.pulseBPM = clamp(Math.max(this.pulseBPM, 155), 62, 165);
      this.entityRoom = this.playerRoom;
      this.entityPos = {
        x: this.playerPos.x + this.playerForward.x * 1.15,
        y: typeof this.playerFeetY === "number" ? this.playerFeetY : 0,
        z: this.playerPos.z + this.playerForward.z * 1.15
      };
      this._sync3DStalker(false);
      callSafe(this.adapters.world, "triggerStalkerLunge", 1.25);
      callSafe(this.adapters.audio, "playWetRattle", this.entityPos, 0.95);
      callSafe(this.adapters.audio, "playPeakStinger", "stage3_lunge");
      this._fovShock(58, 0.55);
      this._shake(0.16, 0.55);
      callSafe(this.adapters.rig, "setParryUrgency", true, 1.0);
      callSafe(this.adapters.cctv, "setSignalInterference", 0.96);
      this._emitSubtitle(
        this.uvReady
          ? "【致命扑杀】立即按右键或长按 [U] 轰出 365nm 紫光爆闪击退主煞！"
          : "【致命扑杀】强光或脚步暴露了位置！遇猎杀请先按 [F] 熄灯并长按 [Space] 屏息静立！",
        2.4,
        "danger"
      );
      this.bumpCrimsonPulse(0.45);
    }

    if (this.adapters.onStageChange) {
      this.adapters.onStageChange(prev, nextStage, reason || "fsm");
    }
  };

  FearDirector.prototype._enterSilenceValley = function (reason, customSec) {
    var dur;
    if (typeof customSec === "number") {
      dur = customSec;
    } else if (this.act >= 4) {
      dur = 8.0;
    } else {
      dur = Math.round(this._randRange(10, 20) * 10) / 10;
    }
    if (this.nightmareMode) {
      dur = Math.max(5.5, Math.round(dur * 0.78 * 10) / 10);
    }
    this.silenceTimer = dur;
    this.pressure = Math.min(this.pressure, 22);
    this._setStage(0, reason || "silence_valley");
    callSafe(this.adapters.audio, "playEntityRetreatSigh");
    callSafe(this.adapters.cctv, "setCam02Anomaly", false);
  };

  FearDirector.prototype._canTraverse = function (fromRoom, toRoom) {
    if (toRoom === "guard_booth" && this.boothMagLockActive) return false;
    if (fromRoom === "corridor_b2" && toRoom === "cold_storage" && this.coldInnerBoltLocked && this.threatOrigin !== "cold_storage") {
      return false;
    }
    if ((fromRoom === "cold_storage" && toRoom === "autopsy_wash") || (fromRoom === "autopsy_wash" && toRoom === "cold_storage")) {
      return this.unlockedDoors.coldWash;
    }
    if (toRoom === "furnace_room" && !this.unlockedDoors.furnaceMain && this.act < 4) {
      return false;
    }
    return true;
  };

  FearDirector.prototype._findNextRoomOnGraph = function (startRoom, targetRoom) {
    if (startRoom === targetRoom) return startRoom;
    if (!ROOM_NODES[startRoom] || !ROOM_NODES[targetRoom]) return startRoom;
    var queue = [[startRoom]];
    var visited = {};
    visited[startRoom] = true;
    while (queue.length > 0) {
      var path = queue.shift();
      var node = path[path.length - 1];
      var neighbors = ROOM_NODES[node].neighbors;
      for (var i = 0; i < neighbors.length; i++) {
        var next = neighbors[i];
        if (visited[next]) continue;
        if (!this._canTraverse(node, next)) continue;
        if (next === targetRoom) {
          return path.length >= 2 ? path[1] : next;
        }
        visited[next] = true;
        var nextPath = path.slice();
        nextPath.push(next);
        queue.push(nextPath);
      }
    }
    return startRoom;
  };

  FearDirector.prototype.update = function (dt, inputs) {
    dt = clamp(Number(dt) || 0.016, 0.001, 0.25);
    inputs = inputs || {};
    this.lastInputs = inputs;
    this.elapsedSec += dt;

    this._syncFrameInputs(inputs, dt);
    this._updateContinuousVisuals(dt, inputs);

    this._acc += dt;
    while (this._acc >= FIXED_DT) {
      this._acc -= FIXED_DT;
      this._step10Hz(FIXED_DT);
    }

    return this;
  };

  FearDirector.prototype.stepDeadStaging = function (dt) {
    if (!this.boothBreachStaging || !this.boothBreachStaging.active) return;
    var safeDt = clamp(Number(dt) || 0.016, 0.001, 0.25);
    this._stepBoothBreachStaging(safeDt);
  };

  FearDirector.prototype.step = function (dt, inputs) {
    this.update(dt, inputs);
    return this.getDebugSnapshot();
  };

  FearDirector.prototype._syncFrameInputs = function (inputs, dt) {
    var stepDt = typeof dt === "number" ? dt : 0.016;
    if (typeof inputs.room === "string" && ROOM_NODES[inputs.room]) {
      this.playerRoom = inputs.room;
    }
    if (inputs.playerPos) {
      this.playerPos.x = Number(inputs.playerPos.x) || 0;
      this.playerPos.y = typeof inputs.playerPos.y === "number" ? inputs.playerPos.y : 1.62;
      this.playerPos.z = Number(inputs.playerPos.z) || 0;
    }
    if (typeof inputs.playerFeetY === "number" && Number.isFinite(inputs.playerFeetY)) {
      this.playerFeetY = inputs.playerFeetY;
    } else if (inputs.playerPos && typeof inputs.playerPos.y === "number") {
      this.playerFeetY = inputs.playerPos.y - 1.62;
    }
    if (inputs.playerForward) {
      var fx = Number(inputs.playerForward.x) || 0;
      var fy = Number(inputs.playerForward.y) || 0;
      var fz = typeof inputs.playerForward.z === "number" ? inputs.playerForward.z : -1;
      var flen = Math.sqrt(fx * fx + fy * fy + fz * fz) || 1;
      this.playerForward.x = fx / flen;
      this.playerForward.y = fy / flen;
      this.playerForward.z = fz / flen;
    }
    if (typeof inputs.lightState === "string") {
      this.lightState = inputs.lightState;
    } else if (this.adapters.rig && typeof this.adapters.rig.getLightState === "function") {
      this.lightState = this.adapters.rig.getLightState();
    }
    if (typeof inputs.powerOutage === "boolean") this.powerOutage = inputs.powerOutage;
    if (typeof inputs.coldCompressorOn === "boolean") this.coldCompressorOn = inputs.coldCompressorOn;
    if (typeof inputs.corridorLightingOn === "boolean") this.corridorLightingOn = inputs.corridorLightingOn;
    if (typeof inputs.boothMagLockActive === "boolean") this.boothMagLockActive = inputs.boothMagLockActive;
    if (typeof inputs.coldInnerBoltLocked === "boolean") this.coldInnerBoltLocked = inputs.coldInnerBoltLocked;
    if (typeof inputs.brazierLit === "boolean") this.brazierLit = inputs.brazierLit;
    if (typeof inputs.uvReady === "boolean") this.uvReady = inputs.uvReady;
    if (typeof inputs.openDrawerCount === "number") {
      this.openDrawerCount = Math.max(0, Math.round(inputs.openDrawerCount));
    }

    var isMoving = Boolean(inputs.isMoving || (typeof inputs.moveSpeed === "number" && inputs.moveSpeed > 0.25));
    var isSprinting = Boolean(inputs.isSprinting);

    if (isMoving) {
      this.moveStreakSec += stepDt;
    } else {
      if ((this.wasSprinting || (this.wasMoving && this.moveStreakSec >= 1.4)) && this.playerRoom === "corridor_b2") {
        if (this.canPlayScare("C1") && this.globalScareCooldown <= 0 && !this.activeSequence && (this.act >= 2 || this.stage >= 1 || this.corridorVisitSec >= 6.5)) {
          this.triggerScare("C1", { trigger: this.wasSprinting ? "sprint_stop" : "walk_stop" });
        }
      }
      this.moveStreakSec = 0;
    }
    this.wasSprinting = isSprinting;
    this.wasMoving = isMoving;
  };

  FearDirector.prototype._updateContinuousVisuals = function (dt, inputs) {
    if (this.activeChase && this.activeChase.active) {
      this._stepActiveChase(dt, inputs);
    }
    if (this.flashAmbushCooldown > 0) {
      this.flashAmbushCooldown = Math.max(0, this.flashAmbushCooldown - dt);
    }
    if (this.hallucinationCooldownSec > 0) {
      this.hallucinationCooldownSec = Math.max(0, this.hallucinationCooldownSec - dt);
    }
    var sa = this.stalkerAnim;
    if (sa.boneCrackCooldown > 0) sa.boneCrackCooldown = Math.max(0, sa.boneCrackCooldown - dt);
    if (sa.wetRattleCooldown > 0) sa.wetRattleCooldown = Math.max(0, sa.wetRattleCooldown - dt);
    if (sa.stage1FlickerHideTimer > 0) sa.stage1FlickerHideTimer = Math.max(0, sa.stage1FlickerHideTimer - dt);

    if (this.corridorSilhouette.active) {
      var cs = this.corridorSilhouette;
      if (this.playerRoom !== "corridor_b2") {
        cs.idleLifeTimer += dt;
        if (cs.idleLifeTimer >= 10.0) {
          cs.active = false;
          cs.rushActive = false;
          this._sync3DStalker(false);
        }
      } else {
        var sx = cs.pos.x - this.playerPos.x;
        var sz = cs.pos.z - this.playerPos.z;
        var sDist = Math.sqrt(sx * sx + sz * sz) || 1;
        var dot = (sx * this.playerForward.x + sz * this.playerForward.z) / sDist;
        var lookingAt = dot > 0.68 && sDist < 15.0;
        var lookingAway = dot < 0.42;
        var litNow = this.lightState === "HALOGEN_ON" || this.lightState === "UV_BEAM";
        var alivePulse = Math.abs(Math.sin(this.elapsedSec * 14.0));

        if (!cs.rushActive && sDist < 3.4) {
          cs.rushActive = true;
          cs.rushTimer = cs.rushMaxSec || 1.35;
          cs.rushFaceSlammed = false;
          cs.form = "lunge";
          cs.crouch = 0.45;
          cs.twitch = 0.90;
          cs.flicker = 0;
          callSafe(this.adapters.audio, "playWetRattle", cs.pos, 0.95);
          callSafe(this.adapters.audio, "playBoneCrack", cs.pos, 0.92);
          this._fovShock(57, 0.85);
          callSafe(this.adapters.rig, "triggerBloodSplatter", 0.72, 3.6);
          callSafe(this.adapters.world, "triggerStalkerLunge", 1.2);
          this._shake(0.16, 0.56);
          this.pulseBPM = clamp(this.pulseBPM + 24, 62, 165);
          this.bumpCrimsonPulse(0.55);
        }

        if (cs.rushActive) {
          cs.rushTimer = Math.max(0, cs.rushTimer - dt);
          var rushStep = Math.min(3.4 * dt, Math.max(0, sDist - 1.05));
          if (rushStep > 0) {
            var nextRush = clampCorridorPoint(
              cs.pos.x - (sx / sDist) * rushStep,
              cs.pos.z - (sz / sDist) * rushStep
            );
            cs.pos.x = nextRush.x;
            cs.pos.z = nextRush.z;
          }
          var spRush = this._silhouettePayload;
          spRush.visible = true;
          spRush.position = cs.pos;
          spRush.lookAtPos = this.playerPos;
          spRush.opacity = 0.99;
          spRush.tiltRad = (cs.hopIndex % 2 === 0 ? 1 : -1) * 0.66;
          spRush.lungeScale = 1.22;
          spRush.lunge = 1.0;
          spRush.teleportCount = cs.hopIndex;
          spRush.form = "lunge";
          spRush.twitch = clamp(0.90 + Math.sin(this.elapsedSec * 38.0) * 0.10, 0.85, 1.0);
          spRush.crouch = 0.48;
          spRush.flicker = 0;
          callSafe(this.adapters.world, "setCorridorSilhouette", spRush);

          if (!cs.rushFaceSlammed && cs.rushTimer <= 0.18 && !this._isBlockingModalOpen()) {
            cs.rushFaceSlammed = true;
            if (!this.oneShotPlayed.B2_FACE_HALLUCINATION) {
              this.oneShotPlayed.B2_FACE_HALLUCINATION = true;
              this._triggerFlashScare("assets/scare_corridor_face_flash.jpg", 900, { anticipationMs: 0 });
            }
          }

          if (cs.rushTimer <= 0) {
            var vanishPos = { x: cs.pos.x, y: 0, z: cs.pos.z };
            cs.active = false;
            cs.rushActive = false;
            this._spawnWetFootprintsTrail(vanishPos, this.playerPos);
            this._sync3DStalker(false);
            this._emitSubtitle("湿白煞影贴面扑来！今后走廊遇它现身请立即按 [F] 熄灯并原地长按 [Space] 屏息，切勿开灯逼近！", 4.6, "danger");
          }
        } else {
          if (lookingAt) {
            cs.idleLifeTimer = 0;
            cs.lookTime += dt;
            if (!cs.stareShockFired && cs.lookTime >= 0.25) {
              cs.stareShockFired = true;
              cs.wasLookedAt = true;
              cs.twitch = 0.95;
              cs.flicker = 0;
              cs.tiltRad = (cs.hopIndex % 2 === 0 ? 1 : -1) * 0.78;
              callSafe(this.adapters.audio, "playBoneCrack", cs.pos, 0.9);
              callSafe(this.adapters.audio, "playDistantWhisper", cs.hopIndex % 2 === 0 ? "left" : "right");
              this._shake(0.09, 0.28);
              this.bumpCrimsonPulse(0.24);
            }
            if (cs.lookTime >= 0.95 && sDist > 3.4) {
              var minTeleportDist = sDist > 4.2 ? 2.4 : 2.6;
              var halfPos = this._computeHalfCloserCorridorPos(cs.pos, this.playerPos, minTeleportDist);
              cs.pos = { x: halfPos.x, y: 0, z: halfPos.z };
              cs.hopIndex += 1;
              cs.lookTime = 0;
              cs.stareShockFired = false;
              cs.wasLookedAt = true;
              cs.twitch = 0.94;
              cs.crouch = clamp(0.18 + cs.hopIndex * 0.12, 0.18, 0.42);
              cs.flicker = 0;
              cs.tiltRad = -cs.tiltRad;
              var newDist = distXZ(this.playerPos, cs.pos);
              callSafe(this.adapters.audio, "playBarefootStepsBehind", 2, Math.max(1.0, newDist), 0.22);
              callSafe(this.adapters.audio, "playWetRattle", cs.pos, 0.86);
              callSafe(this.adapters.rig, "triggerBloodSplatter", 0.35, 1.8);
              this._shake(0.10, 0.30);
              this.bumpCrimsonPulse(0.28);
              this.pulseBPM = clamp(this.pulseBPM + 12, 62, 165);
            }
          } else if (cs.wasLookedAt && lookingAway) {
            cs.wasLookedAt = false;
            cs.stareShockFired = false;
            cs.lookTime = 0;
            cs.hopIndex += 1;
            if (cs.hopIndex < 4) {
              var hopPos = this._computeHalfCloserCorridorPos(cs.pos, this.playerPos, 2.8);
              cs.pos = { x: hopPos.x, y: 0, z: hopPos.z };
              cs.crouch = clamp(0.16 + cs.hopIndex * 0.10, 0.16, 0.40);
              cs.twitch = 0.84;
              cs.flicker = 0;
              callSafe(this.adapters.audio, "playBarefootStepsBehind", 2, Math.max(1.2, distXZ(this.playerPos, cs.pos)), 0.26);
              callSafe(this.adapters.audio, "playBoneCrack", cs.pos, 0.78);
            } else {
              cs.active = false;
              this._sync3DStalker(false);
            }
          } else {
            cs.idleLifeTimer += dt;
            if (cs.idleLifeTimer >= 28.0) {
              cs.active = false;
              this._sync3DStalker(false);
            }
          }

          if (cs.active) {
            cs.twitch = Math.max(litNow && lookingAt ? 0.68 : 0.26, cs.twitch - dt * 0.55);
            cs.flicker = 0;
            var spB2 = this._silhouettePayload;
            spB2.visible = true;
            spB2.position = cs.pos;
            spB2.lookAtPos = this.playerPos;
            spB2.opacity = 0.95;
            spB2.tiltRad = cs.tiltRad + Math.sin(this.elapsedSec * 7.5) * 0.08;
            spB2.lungeScale = cs.crouch > 0.3 ? 1.04 : 1.0;
            spB2.lunge = cs.crouch > 0.3 ? 0.24 : 0.06;
            spB2.teleportCount = cs.hopIndex;
            spB2.form = cs.form || "standing";
            spB2.twitch = clamp(cs.twitch + alivePulse * 0.12, 0, 1);
            spB2.crouch = cs.crouch;
            spB2.flicker = 0;
            callSafe(this.adapters.world, "setCorridorSilhouette", spB2);
          }
        }
      }
    }

    if (this.stage === 1 && !this.corridorSilhouette.active && !this.dead && !this.ended && !this.furnaceRevolt.active) {
      if (sa.stage1FlickerHideTimer <= 0) {
        this._sync3DStalker(false);
      }
      if (this.entityVisible3D) {
        var s1x = this.entityPos.x - this.playerPos.x;
        var s1z = this.entityPos.z - this.playerPos.z;
        var s1d = Math.sqrt(s1x * s1x + s1z * s1z) || 1;
        var s1Dot = (s1x * this.playerForward.x + s1z * this.playerForward.z) / s1d;
        var s1Lit = (this.lightState === "HALOGEN_ON" || this.lightState === "UV_BEAM") && s1Dot > 0.70 && s1d < 14.5;
        if (s1Lit) {
          sa.stage1GlareSec += dt;
          if (sa.stage1GlareSec >= 0.42) {
            sa.stage1GlareSec = 0;
            sa.stage1FlickerHideTimer = 3.2;
            sa.tiltSign = -sa.tiltSign;
            callSafe(this.adapters.audio, "playBoneCrack", this.entityPos, 0.85);
            this._shake(0.06, 0.22);
            this._sync3DStalker(true);
          }
        } else {
          sa.stage1GlareSec = Math.max(0, sa.stage1GlareSec - dt);
        }
      }
    }

    if (this.stage === 2 && this.entityRoom === this.playerRoom && !this.dead && !this.ended && !this.furnaceRevolt.active) {
      var ex = this.entityPos.x - this.playerPos.x;
      var ez = this.entityPos.z - this.playerPos.z;
      var eDist = Math.sqrt(ex * ex + ez * ez) || 1;
      var eDot = (ex * this.playerForward.x + ez * this.playerForward.z) / eDist;
      if (eDist < 3.4) {
        if (!sa.closeLungeTriggered && sa.wetRattleCooldown <= 0) {
          sa.closeLungeTriggered = true;
          sa.wetRattleCooldown = 5.5;
          callSafe(this.adapters.audio, "playWetRattle", this.entityPos, 0.94);
          this._fovShock(61, 0.58);
          callSafe(this.adapters.rig, "triggerBloodSplatter", 0.65, 2.6);
          callSafe(this.adapters.world, "triggerStalkerLunge", 0.85);
          this._shake(0.11, 0.36);
          this.bumpCrimsonPulse(0.35);
        }
      } else if (eDist > 4.8) {
        sa.closeLungeTriggered = false;
      }
      this._sync3DStalker(false);
    }

    if (this.doorSliverState.active) {
      var ds = this.doorSliverState;
      if (ds.retracting) {
        ds.retractTimer -= dt;
        this._emitDoorSliverEye(true, ds.doorId, true, 1.0);
        if (ds.retractTimer <= 0) {
          ds.active = false;
          ds.retracting = false;
          this._emitDoorSliverEye(false, ds.doorId, false, 0);
        }
      } else if (ds.pos) {
        var eyePos = (this.adapters.world && this.adapters.world.doorSliverEyeMesh && this.adapters.world.doorSliverEyeMesh.position)
          ? this.adapters.world.doorSliverEyeMesh.position
          : ds.pos;
        var dx = eyePos.x - this.playerPos.x;
        var dz = eyePos.z - this.playerPos.z;
        var dLen = Math.sqrt(dx * dx + dz * dz) || 1;
        var dDot = (dx * this.playerForward.x + dz * this.playerForward.z) / dLen;
        var isLit = this.lightState === "HALOGEN_ON" || this.lightState === "UV_BEAM";
        var aimed = dDot > Math.cos(18 * Math.PI / 180) && dLen < 10.5;
        if (aimed && (isLit || dLen < 2.2)) {
          ds.litSec += dt;
          var twitchRamp = clamp(0.35 + (ds.litSec / 0.55) * 0.65, 0.35, 1.0);
          this._emitDoorSliverEye(true, ds.doorId, false, twitchRamp);
          if (ds.litSec >= 0.55) {
            ds.retracting = true;
            ds.retractTimer = 0.42;
            callSafe(this.adapters.audio, "playWetRattle", eyePos, 0.92);
            this._emitDoorSliverEye(true, ds.doorId, true, 1.0);
            callSafe(this.adapters.audio, "playDoorSlam", eyePos);
            this._shake(0.09, 0.28);
            this.bumpCrimsonPulse(0.24);
            this.pulseBPM = clamp(this.pulseBPM + 12, 62, 165);
            this._emitSubtitle("手电光照定门缝的刹那，那半张惨白人脸发出湿喉咕噜声猛然抽退，门板轰然砸死！", 3.6, "danger");
          }
        } else {
          ds.litSec = Math.max(0, ds.litSec - dt * 0.6);
        }
      }
    }

    if ((this.portraitGazeActive || this.act >= 2) && this.playerRoom === "farewell_hall") {
      var px = this.playerPos.x - FAREWELL_PORTRAIT_POS.x;
      var py = this.playerPos.y - FAREWELL_PORTRAIT_POS.y;
      var pz = this.playerPos.z - FAREWELL_PORTRAIT_POS.z;
      var pDist = Math.sqrt(px * px + pz * pz) || 1;
      var yaw = clamp(Math.atan2(pz, Math.max(0.2, px)), -0.65, 0.65);
      var pitch = clamp(Math.atan2(py, pDist), -0.35, 0.35);
      var mutationLvl = this.act >= 3 || this.stage >= 2 || pDist < 5.5 ? 2 : 1;
      var pp = this._portraitPayload;
      pp.level = mutationLvl;
      pp.intensity = mutationLvl >= 2 ? 1.0 : 0.55;
      pp.gazeYaw = yaw;
      pp.gazePitch = pitch;
      callSafe(this.adapters.world, "setPortraitMutation", pp);
      if (this.canPlayScare("D4") && this.act >= 2 && (pDist <= 5.5 || this.farewellVisitSec >= 2.0) && (this.globalScareCooldown <= 0 || pDist <= 3.8)) {
        this.triggerScare("D4", { yaw: yaw, pitch: pitch });
      }
    }

    if (this.uvFootprintState.active) {
      if (this.uvFootprintState.evaporating) {
        this.uvFootprintState.timer = Math.max(0, this.uvFootprintState.timer - dt);
        if (this.uvFootprintState.timer <= 0) {
          this.uvFootprintState.active = false;
          callSafe(this.adapters.world, "spawnUvFootprints", { active: false, points: [] });
        }
      }
    }
  };

  FearDirector.prototype._stepEarlyTerrorAndAtmosphere = function (dt, isMoving) {
    if (this._isBlockingModalOpen()) {
      return;
    }
    if (this.playerRoom !== "guard_booth") {
      this.outsideBoothTotalSec += dt;
    }

    if (this.playerRoom === "corridor_b2") {
      this.corridorVisitSec += dt;
      this.corridorWalkSec += isMoving ? dt : dt * 0.35;
      var distFarewell = distXZ(this.playerPos, FAREWELL_SOUTH_DOOR_POS);
      if (this.lightState === "UV_FLASH" && this.canPlayScare("B4")) {
        this.triggerScare("B4", { behindHeelsDist: 0.15 });
      } else if (this.corridorWalkSec >= 3.5 && this.canPlayScare("B2") && this.globalScareCooldown <= 0) {
        this.triggerScare("B2", {});
      } else if (
        this.canPlayScare("B1") &&
        ((distFarewell <= 3.2 && this.globalScareCooldown <= 0) ||
          (distFarewell <= 2.4 && this.globalScareCooldown <= 1.5) ||
          (this.corridorVisitSec >= 13.0 && this.globalScareCooldown <= 0))
      ) {
        this.triggerScare("B1", { doorId: "D_FAREWELL_SOUTH" });
      }
    } else if (this.playerRoom === "cold_storage") {
      this.coldVisitSec += dt;
      if (this.coldVisitSec >= 5.5 && this.canPlayScare("C3") && this.globalScareCooldown <= 0) {
        this.triggerScare("C3", { drawerId: this.hostDrawerId });
      }
    } else if (this.playerRoom === "autopsy_wash") {
      this.washVisitSec += dt;
    } else if (this.playerRoom === "farewell_hall") {
      this.farewellVisitSec += dt;
    }

    if (this.act >= 2 && this.playerRoom !== "guard_booth" && this.outsideBoothTotalSec >= 10.0 && this.canPlayScare("C4") && this.globalScareCooldown <= 0 && !this.activeSequence) {
      this.triggerScare("C4", { cause: "act2_vacuum_milestone", sharedBreath: true });
    }

    if (this.silenceTimer <= 0 && !this.furnaceRevolt.active) {
      this.ambientScareTimer -= dt;
      if (this.ambientScareTimer <= 0) {
        this.ambientScareTimer = this._randRange(this.ambientIntervalMin || 12.0, this.ambientIntervalMax || 21.0);
        var roll = this.rng();
        var side = roll < 0.5 ? "left" : "right";
        var creakPos = {
          x: this.playerPos.x + (roll < 0.5 ? -3.2 : 3.2),
          y: 1.4,
          z: this.playerPos.z - this.playerForward.z * 3.8
        };
        if (roll < 0.45) {
          callSafe(this.adapters.audio, "playAmbientCreak", creakPos);
          this.pulseBPM = clamp(this.pulseBPM + 6, 62, 165);
        } else {
          callSafe(this.adapters.audio, "playDistantWhisper", side);
          this.pulseBPM = clamp(this.pulseBPM + 9, 62, 165);
          if (this.playerRoom !== "guard_booth") {
            this._emitSubtitle("黑暗深处飘来一声湿冷含混的低语……", 2.8, "dread");
          }
        }
      }
    }
  };

  FearDirector.prototype._stepChaoticAmbushPool = function (dt) {
    if (!this.isChaoticDirector || this._isBlockingModalOpen() || this.silenceTimer > 0 || this.furnaceRevolt.active || this.activeSequence || this.globalScareCooldown > 0 || this.stage >= 3) {
      return;
    }
    this.chaoticAmbushTimer -= dt * this.anomalyFreqMult;
    if (this.chaoticAmbushTimer > 0) return;
    var minGap = this.nightmareMode ? 8.0 : 11.0;
    var maxGap = this.nightmareMode ? 14.0 : 18.0;
    this.chaoticAmbushTimer = this._randRange(minGap, maxGap);
    this.chaoticAmbushCount += 1;

    var roll = this.rng();
    var room = this.playerRoom;

    if (room === "corridor_b2") {
      if (roll < 0.35 && this.canPlayScare("B2")) {
        this.triggerScare("B2", { chaotic: true });
        return;
      }
      if (roll < 0.62 && this.canPlayScare("B1")) {
        var corDoors = ["D_FAREWELL_SOUTH", "D_WASH_SOUTH", "D_COLD_MAIN", "D_FAREWELL_NORTH"];
        this.triggerScare("B1", { doorId: corDoors[Math.floor(this.rng() * corDoors.length)], chaotic: true });
        return;
      }
    } else if (room === "cold_storage") {
      if (roll < 0.35 && this.canPlayScare("C3")) {
        this.triggerScare("C3", { drawerId: this.hostDrawerId, chaotic: true });
        return;
      }
      if (roll < 0.65 && this.openDrawerCount > 0 && this.canPlayScare("A3")) {
        var openIds = Object.keys(this.openDrawers);
        this.triggerScare("A3", { drawerId: openIds.length ? openIds[0] : "#02", chaotic: true });
        return;
      }
      if (roll < 0.85 && !this.doorSliverState.active) {
        this.doorSliverState = {
          active: true,
          doorId: "D_COLD_MAIN",
          pos: DOOR_SLIVER_POS.D_COLD_MAIN,
          timer: 10.0,
          litSec: 0,
          retracting: false,
          retractTimer: 0
        };
        this._emitDoorSliverEye(true, "D_COLD_MAIN", false, 0.55);
        callSafe(this.adapters.audio, "playBoneCrack", DOOR_SLIVER_POS.D_COLD_MAIN, 0.85);
        this.globalScareCooldown = Math.max(this.globalScareCooldown, this.minScareGapSec);
        this.bumpCrimsonPulse(0.24);
        this.pulseBPM = clamp(this.pulseBPM + 12, 62, 165);
        this._emitSubtitle("冷库双开门缝外闪过半张惨白面孔，紧接着门板发出一声低沉撞击！", 3.4, "danger");
        return;
      }
    } else if (room === "autopsy_wash") {
      return;
    } else if (room === "farewell_hall") {
      if (roll < 0.45 && this.canPlayScare("D4")) {
        this.triggerScare("D4", { yaw: 0.2, pitch: 0.05, chaotic: true });
        return;
      }
    } else if (room === "guard_booth") {
      if (this.act >= 2 && roll < 0.40 && this.canPlayScare("D2")) {
        this.triggerScare("D2", { channelId: "CAM-01", chaotic: true });
        return;
      }
      var boothDoorPos = { x: 0.0, y: 1.5, z: 7.66 };
      callSafe(this.adapters.audio, "playWetRattle", boothDoorPos, 0.85);
      callSafe(this.adapters.audio, "playDoorSlam", boothDoorPos);
      this._shake(0.10, 0.30);
      this.globalScareCooldown = Math.max(this.globalScareCooldown, this.minScareGapSec);
      this.bumpCrimsonPulse(0.26);
      this.pulseBPM = clamp(this.pulseBPM + 14, 62, 165);
      this._emitSubtitle("值班室铁门外突然传来湿喉喘息与重砸声！", 3.4, "danger");
      return;
    }

    if (this.canPlayScare("C4")) {
      this.triggerScare("C4", { cause: "chaotic_ambush", sharedBreath: true });
      return;
    }
    var ambushPos = {
      x: this.playerPos.x - this.playerForward.x * 2.4,
      y: 1.4,
      z: this.playerPos.z - this.playerForward.z * 2.4
    };
    callSafe(this.adapters.audio, "playBoneCrack", ambushPos, 0.90);
    callSafe(this.adapters.audio, "playWetRattle", ambushPos, 0.88);
    callSafe(this.adapters.rig, "triggerBloodSplatter", 0.36, 2.0);
    this._fovShock(62, 0.48);
    this._shake(0.11, 0.34);
    this.globalScareCooldown = Math.max(this.globalScareCooldown, this.minScareGapSec);
    this.bumpCrimsonPulse(0.32);
    this.pulseBPM = clamp(this.pulseBPM + 15, 62, 165);
    this._emitSubtitle("身后咫尺处骤然响起颈骨错位脆响与湿冷喉音——那东西跨房逼近了！", 3.4, "danger");
  };

  FearDirector.prototype._stepCrimsonMicroEvents = function (dt) {
    if (this.silenceTimer > 0 || this.furnaceRevolt.active || this.activeSequence || this.globalScareCooldown > 0) {
      return;
    }
    this.crimsonMicroTimer -= dt * this.anomalyFreqMult;
    if (this.crimsonMicroTimer > 0) return;
    this.crimsonMicroTimer = this._randRange(this.microIntervalMin || 12.0, this.microIntervalMax || 21.0);
    var roll = this.rng();
    var pos = this._microPos;
    var inten = this.nightmareMode ? 0.85 : 0.62;
    if (this.playerRoom === "cold_storage") {
      if (roll < 0.55) {
        var ids = ["#01", "#02", "#03", "#04", "#05", "#06"];
        var pickId = ids[Math.floor(this.rng() * ids.length)];
        var dPos = DRAWER_WORLD_POS[pickId] || DRAWER_04_POS;
        pos.x = dPos.x;
        pos.y = dPos.y;
        pos.z = dPos.z;
        callSafe(this.adapters.audio, "playDrawerBang", pos, inten);
        callSafe(this.adapters.world, "animateDrawerBang", pickId);
        this._shake(0.032, 0.24);
        this.bumpCrimsonPulse(0.16);
        this.pulseBPM = clamp(this.pulseBPM + 6, 62, 165);
      } else {
        pos.x = -0.35 + (this.rng() - 0.5) * 2.2;
        pos.y = 0.25;
        pos.z = -2.4 + (this.rng() - 0.5) * 2.4;
        callSafe(this.adapters.audio, "playBloodDrip", pos, inten);
        this.bumpCrimsonPulse(0.10);
      }
      return;
    }
    if (this.playerRoom === "autopsy_wash") {
      if (roll < 0.62) {
        pos.x = 2.1;
        pos.y = 0.2;
        pos.z = 3.9;
        callSafe(this.adapters.audio, "playBloodDrip", pos, inten);
        this.bumpCrimsonPulse(0.12);
      } else {
        pos.x = FROSTED_GLASS_POS.x;
        pos.y = FROSTED_GLASS_POS.y;
        pos.z = FROSTED_GLASS_POS.z;
        callSafe(this.adapters.audio, "playNailScrape", pos, inten * 0.85);
        this._shake(0.026, 0.22);
        this.bumpCrimsonPulse(0.16);
        this.pulseBPM = clamp(this.pulseBPM + 7, 62, 165);
      }
      return;
    }
    if (this.playerRoom === "corridor_b2") {
      if (roll < 0.58 && (this.stage >= 1 || this.nightmareMode || this.act >= 2)) {
        var corner = CORRIDOR_CORNER_SPAWNS[Math.floor(this.rng() * CORRIDOR_CORNER_SPAWNS.length)];
        pos.x = corner.x;
        pos.y = 1.5;
        pos.z = corner.z;
        callSafe(this.adapters.audio, "playNailScrape", pos, inten);
        this._shake(0.028, 0.24);
        this.bumpCrimsonPulse(0.18);
        this.pulseBPM = clamp(this.pulseBPM + 7, 62, 165);
      } else {
        pos.x = this.playerPos.x + (this.rng() - 0.5) * 4.5;
        pos.y = 2.4;
        pos.z = this.playerPos.z + (this.rng() - 0.5) * 4.5;
        callSafe(this.adapters.audio, "playBloodDrip", pos, inten * 0.85);
        this.bumpCrimsonPulse(0.10);
      }
      return;
    }
    if (this.nightmareMode || this.stage >= 1 || this.act >= 3) {
      if (this.playerRoom === "guard_booth" && roll < 0.5) {
        pos.x = 0.0;
        pos.y = 1.48;
        pos.z = 7.45;
        callSafe(this.adapters.audio, "playNailScrape", pos, inten * 0.8);
        this.bumpCrimsonPulse(0.14);
      } else {
        pos.x = this.playerPos.x + (this.rng() < 0.5 ? -2.8 : 2.8);
        pos.y = 1.4;
        pos.z = this.playerPos.z - this.playerForward.z * 2.8;
        callSafe(this.adapters.audio, "playBloodDrip", pos, inten * 0.78);
        this.bumpCrimsonPulse(0.10);
      }
    }
  };

  FearDirector.prototype._triggerForensicNonLethalShock = function (scareId, opts) {
    opts = opts || {};
    if (opts.reason === "E1_furnace_revolt_timeout" || this.furnaceRevolt.active) {
      this.furnaceRevolt.active = true;
      if (this.furnaceRevolt.doorSlammed) {
        var holdStep3 = 14.0;
        this.furnaceRevolt.timer = holdStep3;
        this.furnaceRevolt.maxTimer = holdStep3;
        this.furnaceRevolt.phase = "DOOR_CLOSED";
        this.bumpCrimsonPulse(0.25);
        this._emitSubtitle("【无杀勘验保护】炉门已锁闭！向右前方发光的【双联锁点火控制台】按 [E] 引爆 820°C！", 4.5, "action");
      } else {
        var holdStep12 = 8.0;
        this.furnaceRevolt.timer = holdStep12;
        this.furnaceRevolt.maxTimer = holdStep12;
        this.furnaceRevolt.phase = this.furnaceRevolt.uvSuppressed ? "SUPPRESSED" : "REVOLT";
        this.bumpCrimsonPulse(0.85);
        this.pulseBPM = clamp(this.pulseBPM + 28, 62, 165);
        callSafe(this.adapters.rig, "triggerFlinch", 1.15);
        this._shake(0.14, 0.45);
        this._emitSubtitle(
          this.furnaceRevolt.uvSuppressed
            ? "【无杀勘验保护】煞影震退了你，但铸铁炉门尚未闭合——对准炉口导轨按 [E] 砸下炉门！"
            : "【无杀勘验保护】煞影扑击震退了你，但炉膛尚未封闭——趁机轰出右键 / 长按 [U] 紫光爆闪压制！",
          4.2,
          "danger"
        );
      }
      if (this.adapters.onNonLethalShock) {
        this.adapters.onNonLethalShock(scareId, opts);
      }
      return { triggered: true, id: scareId, nonLethalShock: true, revoltContinued: true };
    }
    this.bumpCrimsonPulse(0.85);
    this.pulseBPM = clamp(this.pulseBPM + 28, 62, 165);
    this.activeSequence = null;
    callSafe(this.adapters.cctv, "triggerCam04Betrayal", false, "resolved");
    callSafe(this.adapters.modals, "setCCTVBetrayalD1", false);
    this._triggerFlashScare(
      scareId === "E3" ? "assets/scare_lethal_booth_breach.jpg" : "assets/scare_lethal_drawer_grab.jpg",
      950,
      { anticipationMs: 0 }
    );
    callSafe(this.adapters.rig, "triggerFlinch", 1.25);
    callSafe(this.adapters.rig, "setParryUrgency", false, 0);
    this._shake(0.15, 0.48);
    var retreatPos = this._getHostDrawerPos();
    this.entityRoom = "cold_storage";
    this.entityPos = { x: retreatPos.x, y: 0.0, z: retreatPos.z };
    this._enterSilenceValley("forensic_nonlethal_repel", 16.0);
    this._emitSubtitle("【无杀勘验保护】血影贴面震颤袭来——已触发非致命血色震慑并将其逼退至黑暗深处。", 4.2, "danger");
    if (this.adapters.onNonLethalShock) {
      this.adapters.onNonLethalShock(scareId, opts);
    }
    return { triggered: true, id: scareId, nonLethalShock: true };
  };

  FearDirector.prototype._step10Hz = function (dt) {
    this.fixedSteps += 1;
    if (this.dead || this.ended) {
      this._stepBoothBreachStaging(dt);
      return;
    }

    var inp = this.lastInputs || {};
    var isHoldingBreath = Boolean(inp.isHoldingBreath);
    var isMoving = Boolean(inp.isMoving || (typeof inp.moveSpeed === "number" && inp.moveSpeed > 0.2));
    var isSprinting = Boolean(inp.isSprinting);
    var inFloodedEast = Boolean(inp.inFloodedEast || (this.playerRoom === "corridor_b2" && this.playerPos.x >= 4.0));
    var inAutopsyModal = Boolean(inp.inAutopsyModal);
    var inCctvModal = Boolean(inp.inCctvModal);
    var inClipboardModal = Boolean(inp.inClipboardModal);
    var nearBrazier = this.brazierLit && this.playerRoom === "farewell_hall" && distXZ(this.playerPos, { x: -8.8, z: 0.0 }) < 4.5;
    var inPoweredBooth = this.playerRoom === "guard_booth" && !this.powerOutage;

    if (this.globalScareCooldown > 0) this.globalScareCooldown = Math.max(0, this.globalScareCooldown - dt);
    for (var sid in this.scareCooldowns) {
      if (Object.prototype.hasOwnProperty.call(this.scareCooldowns, sid) && this.scareCooldowns[sid] > 0) {
        this.scareCooldowns[sid] = Math.max(0, this.scareCooldowns[sid] - dt);
      }
    }

    if (this.vacuumTimer > 0) {
      this.vacuumTimer = Math.max(0, this.vacuumTimer - dt);
    }
    if (this.deadFrameTimer > 0) {
      this.deadFrameTimer = Math.max(0, this.deadFrameTimer - dt);
    }
    if (this.drawer04BangState.active) {
      this._stepDrawer04Bang(dt);
    }
    if (this.doorSliverState.active && !this.doorSliverState.retracting) {
      this.doorSliverState.timer -= dt;
      if (this.doorSliverState.timer <= 0) {
        this.doorSliverState.active = false;
        this._emitDoorSliverEye(false, this.doorSliverState.doorId, false, 0);
      }
    }
    if (this.clipboardDropGrace > 0) {
      this.clipboardDropGrace = Math.max(0, this.clipboardDropGrace - dt);
    }

    if (this.activeChase && this.activeChase.active) {
      this.entityDistance = this.activeChase.distToPlayer || 8.0;
      this.crimsonShockPulse = Math.max(0, (this.crimsonShockPulse || 0) - dt * 0.55);
      var chaseProx = clamp(1.0 - this.entityDistance / 12.0, 0, 1);
      var chaseCrimson = clamp(0.58 + chaseProx * 0.34 + this.crimsonShockPulse, 0.58, 1.0);
      this.crimsonLevel += (chaseCrimson - (this.crimsonLevel || 0)) * clamp(dt * 4.0, 0, 1);
      callSafe(this.adapters.audio, "setDreadLevel", this.dreadLevel);
      callSafe(this.adapters.audio, "setPulseBPM", this.pulseBPM);
      callSafe(this.adapters.audio, "setBreathMuffle", false);
      callSafe(this.adapters.rig, "setPulseBPM", this.pulseBPM);
      if (this.adapters.onStateChange) {
        this.adapters.onStateChange(this.getDebugSnapshot());
      }
      return;
    }

    this._stepEarlyTerrorAndAtmosphere(dt, isMoving);
    this._stepCrimsonMicroEvents(dt);
    this._stepChaoticAmbushPool(dt);

    var inBreathChallenge = Boolean(
      this.activeSequence &&
      (this.activeSequence.type === "A2_MIRROR_TEST" || this.activeSequence.type === "D1_CAM04_BETRAYAL")
    );
    var breathExhausted = false;
    if (isHoldingBreath && this.breathExhaustedCooldown <= 0) {
      if (inBreathChallenge) {
        this.breathHoldElapsed = Math.min(5.2, this.breathHoldElapsed + dt * 0.5);
      } else {
        this.breathHoldElapsed += dt;
        if (this.breathHoldElapsed > 8.0) {
          breathExhausted = true;
          this.breathHoldElapsed = 0;
          this.breathExhaustedCooldown = 3.5;
          this.noiseImpulse = Math.max(this.noiseImpulse, 0.88);
          this.pulseBPM = clamp(this.pulseBPM + 16, 62, 165);
          callSafe(this.adapters.audio, "playBreathGasp");
          this._emitSubtitle("憋气达到极限——你忍不住发出一声剧烈的喘息！", 2.8, "danger");
          if (this.stage === 2 && this.entityDistance <= 3.5) {
            this._setStage(3, "breath_exhaustion_gasp");
          }
        }
      }
    } else {
      this.breathHoldElapsed = Math.max(0, this.breathHoldElapsed - dt * 2.2 * this.breathRecoveryMult);
      if (this.breathExhaustedCooldown > 0) {
        this.breathExhaustedCooldown = Math.max(0, this.breathExhaustedCooldown - dt);
      }
    }

    var effectiveHoldingBreath = Boolean(isHoldingBreath && this.breathExhaustedCooldown <= 0 && !breathExhausted);

    var baseNoise = 0.08;
    if (effectiveHoldingBreath && !isMoving) {
      baseNoise = 0.02;
    } else if (isSprinting && isMoving) {
      baseNoise = 0.48 * (inFloodedEast ? 1.35 : 1.0);
    } else if (isMoving) {
      baseNoise = 0.22 * (inFloodedEast ? 1.35 : 1.0);
    } else if (this.pulseBPM > 130) {
      baseNoise = 0.28;
    }
    if (inp.pushingGurney) {
      baseNoise = Math.max(baseNoise, isMoving ? 0.78 : 0.16);
    }
    this.noiseImpulse = Math.max(0, this.noiseImpulse - 0.55 * dt);
    this.noiseLevel = clamp(Math.max(baseNoise, this.noiseImpulse), 0, 1);

    var bpmDelta = 0;
    if (this.lightState === "DARK_STEALTH" && !inPoweredBooth) bpmDelta += 2.4;
    if (!this.corridorLightingOn && !this.powerOutage && (this.playerRoom === "corridor_b2" || this.playerRoom === "farewell_hall")) bpmDelta += 1.2;
    if (this.playerRoom !== "guard_booth" && this.stage >= 1) bpmDelta += 1.4;
    if (inAutopsyModal) bpmDelta += 2.6;
    if (isSprinting && isMoving) bpmDelta += 2.5;
    if (effectiveHoldingBreath && this.breathHoldElapsed > 5.0) bpmDelta += 6.0;
    if (this.stage === 2 && this.entityDistance < 6.5) bpmDelta += 4.2;
    if (this.stage === 3) bpmDelta += 14.0;
    if (inPoweredBooth && this.stage < 2) bpmDelta -= 2.4;
    if (nearBrazier) bpmDelta -= 4.5;
    if (bpmDelta === 0 && this.stage === 0) bpmDelta = -1.0;
    this.pulseBPM = clamp(this.pulseBPM + bpmDelta * dt, 62, 165);

    if (this.playerRoom === "guard_booth" && !this.furnaceRevolt.active) {
      this.outsideBoothResetTimer = 0;
      this.antiTurtlingTimer += dt;
      if (this.act >= 2 && this.antiTurtlingTimer >= 35.0 && !this.antiTurtlingTriggered) {
        this._triggerAntiTurtlingDecay();
      } else if (this.act === 1 && this.antiTurtlingTimer >= 28.0 && !this.act1BoothKnockDone) {
        this.act1BoothKnockDone = true;
        callSafe(this.adapters.audio, "playDoorSlam", { x: 0, y: 1.5, z: 7.8 });
        callSafe(this.adapters.audio, "playDistantWhisper", "right");
        this._shake(0.08, 0.25);
        this.pulseBPM = clamp(this.pulseBPM + 18, 62, 165);
        this._emitSubtitle("值班室铁门外传来三记湿冷的轻叩——黑暗里有东西正在催你出去。", 4.0, "dread");
      }
    } else {
      this.outsideBoothResetTimer += dt;
      if (this.outsideBoothResetTimer >= 4.0) {
        this.antiTurtlingTimer = Math.max(0, this.antiTurtlingTimer - dt * 12.0);
        if (this.antiTurtlingTimer <= 0) {
          this.antiTurtlingTriggered = false;
        }
      }
    }

    if (inClipboardModal) {
      this.clipboardOpenSec += dt;
      if (this.clipboardOpenSec >= 2.0 && this.playerRoom !== "guard_booth" && (this.act === 2 || this.act === 3)) {
        if (this.canPlayScare("D3")) {
          this.triggerScare("D3", { drawerCount: 6, withShadow: true });
        } else if (!this.oneShotPlayed.D3_CLIPBOARD_SHADOW) {
          this._activateClipboardShadow();
          this._emitSubtitle("夹板顶部边缘的安全出口微光被一道湿冷黑影挡住了……", 3.0, "danger");
        }
      } else if (this.clipboardOpenSec >= 4.0 && this.act >= 3 && this.canPlayScare("D3")) {
        this.triggerScare("D3", { drawerCount: 6, withShadow: false });
      }
    } else {
      this.clipboardOpenSec = 0;
      if (this.clipboardShadowActive) {
        this.clipboardShadowTimer -= dt;
        if (this.clipboardShadowTimer <= 0) {
          this.clipboardShadowActive = false;
          this.clipboardShadowTimer = 0;
          this._sync3DStalker(false);
        }
      }
    }

    if (this.silenceTimer > 0) {
      this.silenceTimer = Math.max(0, this.silenceTimer - dt);
      if (this.lightState === "UV_FLASH" && this.playerRoom === "cold_storage" && this.act >= 2 && this.canPlayScare("B4")) {
        this.triggerScare("B4", { behindHeelsDist: 0.15 });
      }
    }

    this._stepActiveSequence(dt, effectiveHoldingBreath, inCctvModal);
    this._stepFurnaceRevolt(dt);

    if (!this.furnaceRevolt.active && !this.cremationCompleted && !inBreathChallenge) {
      this._stepFSM(dt, effectiveHoldingBreath, isMoving, nearBrazier, inPoweredBooth, breathExhausted);
    }

    this.entityDistance = distXZ(this.playerPos, this.entityPos);

    var dreadFloor = this.nightmareMode ? 0.24 : 0.10;
    var targetDread = clamp(
      (this.nightmareMode ? 0.24 : 0.12) +
      (this.stage * 0.25) +
      ((this.pulseBPM - 62) / 103) * 0.30 +
      (this.stage >= 2 ? clamp(1.0 - this.entityDistance / 11.0, 0, 1) * 0.35 : 0) +
      (this.furnaceRevolt.active ? 0.48 : 0),
      dreadFloor,
      1.0
    );
    this.dreadLevel += (targetDread - this.dreadLevel) * clamp(dt * 2.6, 0, 1);

    this.crimsonShockPulse = Math.max(0, (this.crimsonShockPulse || 0) - dt * 0.55);
    var stageCrimson = this.stage === 1 ? 0.16 : (this.stage === 2 ? 0.36 : (this.stage >= 3 ? 0.68 : 0));
    var proxCrimson = this.stage >= 2 ? clamp(1.0 - this.entityDistance / 8.5, 0, 1) * 0.26 : 0;
    var targetCrimson = clamp(
      this.crimsonBaseline +
      (this.act - 1) * 0.10 +
      stageCrimson +
      proxCrimson +
      (this.powerOutage ? 0.18 : 0) +
      (!this.corridorLightingOn && !this.powerOutage ? 0.12 : 0) +
      (this.furnaceRevolt.active ? 0.42 : 0) +
      (this.activeSequence ? 0.22 : 0) +
      this.crimsonShockPulse,
      this.crimsonBaseline,
      1.0
    );
    this.crimsonLevel += (targetCrimson - this.crimsonLevel) * clamp(dt * 3.2, 0, 1);

    callSafe(this.adapters.audio, "setDreadLevel", this.dreadLevel);
    callSafe(this.adapters.audio, "setPulseBPM", this.pulseBPM);
    callSafe(this.adapters.audio, "setBreathMuffle", effectiveHoldingBreath);
    callSafe(this.adapters.rig, "setPulseBPM", this.pulseBPM);

    if (this.adapters.onStateChange) {
      this.adapters.onStateChange(this.getDebugSnapshot());
    }
  };

  FearDirector.prototype._triggerAntiTurtlingDecay = function () {
    this.antiTurtlingTriggered = true;
    this.contagionLevel = Math.min(3, this.contagionLevel + 1);
    this.pressure = clamp(this.pressure + 45, 0, 100);
    callSafe(this.adapters.world, "setColdFrostOverload", true);
    callSafe(this.adapters.cctv, "setCam02SheetBlocked", true);
    callSafe(this.adapters.audio, "playBallastDip");
    callSafe(this.adapters.audio, "playDoorSlam", { x: 0, y: 1.5, z: 7.8 });
    this._shake(0.09, 0.3);
    this._emitSubtitle("冷库压缩机结霜过载报警——同时一块湿透的白尸单从里面蒙住了 CAM-02 镜头！", 4.5, "warning");
    if (this.adapters.onScare) {
      this.adapters.onScare("ANTI_TURTLING", { antiTurtlingTimer: this.antiTurtlingTimer });
    }
  };

  FearDirector.prototype._stepDrawer04Bang = function (dt) {
    var st = this.drawer04BangState;
    var bangId = st.drawerId || this.hostDrawerId;
    var bangPos = DRAWER_WORLD_POS[bangId] || this._getHostDrawerPos();
    if (this.playerRoom === "cold_storage" && distXZ(this.playerPos, bangPos) < 2.15) {
      st.active = false;
      st.cutSilent = true;
      this._emitSubtitle("抓挠与砸门声在你走近 " + bangId + " 冷柜的半秒内戛然而止。", 3.2, "dread");
      return;
    }
    st.timer -= dt;
    if (st.timer <= 0) {
      if (st.remaining > 0) {
        st.remaining -= 1;
        st.timer = 0.85;
        callSafe(this.adapters.audio, "playDrawerInternalBang", bangId);
        callSafe(this.adapters.world, "animateDrawerBang", bangId);
        this._shake(0.07, 0.22);
      } else {
        st.active = false;
      }
    }
  };

  FearDirector.prototype.notifyA2Survived = function () {
    if (this.activeSequence && this.activeSequence.type === "A2_MIRROR_TEST") {
      this.activeSequence = null;
    }
    callSafe(this.adapters.audio, "playBarefootStepsBehind", 2, 1.8, -0.35);
    this._enterSilenceValley("A2_survived", 16);
  };

  FearDirector.prototype.notifyA2Failed = function () {
    if (this.activeSequence && this.activeSequence.type === "A2_MIRROR_TEST") {
      this.activeSequence = null;
    }
    this.triggerScare("E2", { reason: "A2_mirror_failed", force: true });
  };

  FearDirector.prototype.notifyD1Survived = function () {
    if (this.activeSequence && this.activeSequence.type === "D1_CAM04_BETRAYAL") {
      this.activeSequence = null;
    }
    callSafe(this.adapters.cctv, "triggerCam04Betrayal", false, "resolved");
    if (this.adapters.onD1Survived) {
      this.adapters.onD1Survived();
    }
    this._enterSilenceValley("D1_survived");
  };

  FearDirector.prototype._stepActiveSequence = function (dt, isHoldingBreath, inCctvModal) {
    var seq = this.activeSequence;
    if (!seq) return;
    seq.elapsed += dt;

    if (seq.type === "A2_MIRROR_TEST") {
      if (isHoldingBreath) {
        seq.holdSec += dt;
      }
      return;
    }

    if (seq.type === "C1_EXTRA_STEPS_HOLD") {
      if (this.lightState === "HALOGEN_ON" && seq.elapsed > 0.9) {
        this.activeSequence = null;
        if (this.stage2Unlocked) {
          this._setStage(2, "C1_flashed_halogen");
        } else {
          this._triggerFlashScare("assets/scare_corridor_face_flash.jpg", 880, { anticipationMs: 0 });
        }
        return;
      }
      if (isHoldingBreath) {
        seq.holdSec += dt;
        if (seq.holdSec >= 4.0) {
          this.activeSequence = null;
          this._emitSubtitle("耳后传来一声冰冷失望的叹息，湿赤足缓缓远去。", 3.4, "relief");
          this._enterSilenceValley("C1_survived");
        }
      } else if (seq.elapsed >= 6.0) {
        this.activeSequence = null;
        if (this.stage2Unlocked) {
          this._setStage(2, "C1_failed_hold");
        } else {
          callSafe(this.adapters.audio, "playSharedBreathNearEar", "right");
          this._shake(0.08, 0.28);
        }
      }
      return;
    }

    if (seq.type === "D1_CAM04_BETRAYAL") {
      if (seq.elapsed > 0.6 && (!inCctvModal || this.lightState === "HALOGEN_ON")) {
        this.activeSequence = null;
        callSafe(this.adapters.cctv, "triggerCam04Betrayal", false, "breach");
        callSafe(this.adapters.modals, "setCCTVBetrayalD1", false);
        this.triggerScare("E3", { reason: "D1_turned_around_on_cam04", force: true });
        return;
      }
      if (isHoldingBreath) {
        seq.holdSec += dt;
        if (seq.holdSec >= 4.5) {
          callSafe(this.adapters.modals, "setCCTVBetrayalD1", false);
          this._emitSubtitle("CAM-04 里的湿白身影缓缓直起身，雪花闪过恢复实况……椅背只留下一滩冰水。", 4.0, "relief");
          this.notifyD1Survived();
        }
      } else if (seq.elapsed >= 8.5 && seq.holdSec < 0.5) {
        this.activeSequence = null;
        callSafe(this.adapters.cctv, "triggerCam04Betrayal", false, "breach");
        callSafe(this.adapters.modals, "setCCTVBetrayalD1", false);
        this.triggerScare("E3", { reason: "D1_failed_breath_hold", force: true });
      }
    }
  };

  FearDirector.prototype._stepFurnaceRevolt = function (dt) {
    var fr = this.furnaceRevolt;
    if (!fr.active) return;

    fr.timer = Math.max(0, fr.timer - dt);
    callSafe(this.adapters.rig, "setParryUrgency", !fr.uvSuppressed, clamp(fr.timer / fr.maxTimer, 0, 1));
    callSafe(this.adapters.world, "setFurnaceRevoltVisual", {
      active: !fr.doorSlammed,
      phase: fr.phase,
      timer: fr.timer,
      uvSuppressed: fr.uvSuppressed,
      doorSlammed: fr.doorSlammed
    });

    if (fr.timer <= 0 && !fr.ignited) {
      fr.active = false;
      fr.phase = "FAILED";
      callSafe(this.adapters.world, "setFurnaceRevoltVisual", { active: false, phase: "FAILED" });
      callSafe(this.adapters.rig, "setParryUrgency", false, 0);
      this.triggerScare("E2", { reason: "E1_furnace_revolt_timeout" });
    }
  };

  FearDirector.prototype._stepBoothBreachStaging = function (dt) {
    var bb = this.boothBreachStaging;
    if (!bb.active) return;
    bb.timer += dt;
    if (bb.phase === "DEAD_SILENCE" && bb.timer >= 1.2) {
      bb.phase = "FINAL_FLASH";
      bb.timer = 0;
      if (this.adapters.audio && typeof this.adapters.audio.playJumpscareShriek === "function") {
        this.adapters.audio.playJumpscareShriek();
      }
      this._shake(0.18, 0.55);
      callSafe(this.adapters.modals, "showLethalSequence", "E3", {
        image: "assets/scare_lethal_booth_breach.jpg",
        flashSec: 2.5,
        title: "电磁锁烧毁破门",
        skipShriek: true
      });
    } else if (bb.phase === "FINAL_FLASH" && bb.timer >= 0.2) {
      bb.active = false;
      bb.phase = "DONE";
      callSafe(this.adapters.audio, "playTinnitus", 4.8);
    }
  };

  FearDirector.prototype._stepFSM = function (dt, isHoldingBreath, isMoving, nearBrazier, inPoweredBooth, breathExhausted) {
    if (this.stage === 0) {
      var rate = (ACT_PRESSURE_RATES[this.act] || 2.6) * this.pressureMult;
      rate += this.openDrawerCount * 1.8 * this.pressureMult;
      if (this.powerOutage || !this.coldCompressorOn) rate += 1.1;
      if (this.noiseLevel >= 0.45) rate += (this.noiseLevel - 0.35) * 5.0 * this.pressureMult;
      if (nearBrazier) rate -= 4.0;
      else if (inPoweredBooth && !this.antiTurtlingTriggered) rate -= 0.8;

      if (this.silenceTimer > 0) {
        this.pressure = clamp(this.pressure + Math.min(0, rate) * dt, 0, 35);
      } else {
        this.pressure = clamp(this.pressure + rate * dt, 0, 100);
        if (this.pressure >= 100) {
          this._setStage(1, "pressure_threshold");
        }
      }
      return;
    }

    if (this.stage === 1) {
      this.stage1Timer = Math.max(0, this.stage1Timer - dt);
      if (nearBrazier) {
        this._enterSilenceValley("brazier_soothe", 12.0);
        this._emitSubtitle("黄铜火盆的镇魂香火压退了逼近的寒煞。", 3.2, "relief");
        return;
      }

      if (this.noiseLevel >= 0.65) {
        this.highNoiseStage1Timer += dt;
      } else {
        this.highNoiseStage1Timer = Math.max(0, this.highNoiseStage1Timer - dt);
      }

      var shouldEscalate = false;
      var escReason = "";
      if (this.stage2Unlocked) {
        if (this.highNoiseStage1Timer >= 2.2) {
          shouldEscalate = true;
          escReason = "stage1_sustained_noise";
        } else if (this.stage1Timer <= 0) {
          if (this.playerRoom !== "guard_booth" || this.antiTurtlingTriggered || this.act >= 3) {
            shouldEscalate = true;
            escReason = "stage1_tell_elapsed";
          } else {
            this._enterSilenceValley("stage1_booth_dissipate", 12.0);
            return;
          }
        }
      } else if (this.stage1Timer <= 0) {
        if (this.playerRoom === "corridor_b2" && this.canPlayScare("B2")) {
          this.triggerScare("B2", {});
        } else if (this.playerRoom === "cold_storage" && this.canPlayScare("C3")) {
          this.triggerScare("C3", { drawerId: this.hostDrawerId });
        } else {
          callSafe(this.adapters.audio, "playDistantWhisper", "left");
          this._shake(0.06, 0.25);
        }
        this._enterSilenceValley("act1_tell_safe_reset", 14.0);
        return;
      }

      if (shouldEscalate) {
        this._setStage(2, escReason);
      }
      return;
    }

    if (this.stage === 2) {
      this.stage2Timer += dt;

      var holdTargetSec = (!this.uvReady && !this.nightmareMode) ? 4.2 : 5.5;
      if (this.lightState === "DARK_STEALTH" && isHoldingBreath && !isMoving && !breathExhausted) {
        this.stealthHoldTimer += dt;
        if (!this._stealthHintShown && this.stealthHoldTimer >= 0.45) {
          this._stealthHintShown = true;
          this._emitSubtitle("黑暗中屏息避猎生效……保持不动并按住 [Space]，脚步声很快会退远！", 3.4, "relief");
        }
        if (this.stealthHoldTimer >= Math.min(4.4, holdTargetSec - 0.8) && this.canPlayScare("C4") && this.act >= 2) {
          this.triggerScare("C4", { sharedBreath: true });
        }
        if (this.stealthHoldTimer >= holdTargetSec) {
          this._emitSubtitle("阴冷的脚步在你身后停顿了片刻，最终转身融进黑暗。", 3.5, "relief");
          this._enterSilenceValley("stealth_breath_survived");
          return;
        }
      } else {
        this.stealthHoldTimer = Math.max(0, this.stealthHoldTimer - dt * 1.5);
      }

      if (this.playerRoom === "corridor_b2") {
        if (this.canPlayScare("B1") && this.stage2Timer >= 2.0) {
          this.triggerScare("B1", { doorId: "D_FAREWELL_SOUTH" });
        } else if (this.canPlayScare("B2") && this.stage2Timer >= 3.2) {
          this.triggerScare("B2", {});
        }
      }

      this._advanceEntityStalking(dt);
      this._sync3DStalker(false);

      var glareLimit = this.nightmareMode ? 1.8 : 2.6;
      if (this.entityRoom === this.playerRoom && this.entityDistance < 3.4 && this.lightState === "HALOGEN_ON") {
        this.halogenGlareTimer += dt;
        if (!this._halogenWarned && this.halogenGlareTimer >= 0.9) {
          this._halogenWarned = true;
          this._emitSubtitle("卤素强光正在激怒近处主煞！立刻按 [F] 熄灯并长按 [Space] 屏息！", 2.8, "danger");
        }
        if (this.halogenGlareTimer >= glareLimit) {
          this._setStage(3, "close_halogen_glare");
          return;
        }
      } else {
        this.halogenGlareTimer = Math.max(0, this.halogenGlareTimer - dt);
      }

      if (this.entityRoom === this.playerRoom && this.entityDistance <= 1.25) {
        if (!(this.lightState === "DARK_STEALTH" && isHoldingBreath && !isMoving)) {
          this._setStage(3, "close_proximity_breach");
          return;
        }
      }

      if (this.entityRoom === this.playerRoom && this.noiseLevel >= 0.78 && this.entityDistance < 3.2) {
        this._setStage(3, "high_noise_close_breach");
        return;
      }

      if (this.boothMagLockActive && this.playerRoom === "guard_booth") {
        this.boothMagLockBlockTimer += dt;
        if (this.boothMagLockBlockTimer >= 12.0) {
          this._emitSubtitle("电磁锁顶住了门外的撞击，走廊渐渐恢复死寂。", 3.5, "relief");
          this._enterSilenceValley("booth_maglock_survived");
          return;
        }
      } else {
        this.boothMagLockBlockTimer = 0;
      }
      if (this.stage2Timer >= 22.0 && this.coldInnerBoltLocked && this.playerRoom === "cold_storage" && this.threatOrigin !== "cold_storage") {
        this._emitSubtitle("冷库内插销死死卡住了双开保温门，门外脚步逐渐退远。", 3.5, "relief");
        this._enterSilenceValley("cold_bolt_survived");
        return;
      }
      return;
    }

    if (this.stage === 3) {
      var parryMax = this.nightmareMode ? 1.0 : 1.35;
      this.stage3ParryTimer = Math.max(0, this.stage3ParryTimer - dt);
      callSafe(this.adapters.rig, "setParryUrgency", true, clamp(this.stage3ParryTimer / parryMax, 0, 1));
      if (this.stage3ParryTimer <= 0) {
        callSafe(this.adapters.rig, "setParryUrgency", false, 0);
        if (this.playerRoom === "guard_booth") {
          this.triggerScare("E3", { reason: "stage3_booth_unparried" });
        } else {
          this.triggerScare("E2", { reason: "stage3_unparried" });
        }
      }
    }
  };

  FearDirector.prototype._advanceEntityStalking = function (dt) {
    this.entityAudioStepTimer -= dt;

    if (this.entityRoom !== this.playerRoom) {
      this.entityStepTimer -= dt;
      if (this.entityStepTimer <= 0) {
        var baseHop = this.act >= 3 ? 1.35 : 1.75;
        this.entityStepTimer = baseHop / Math.max(0.8, this.stalkSpeedMult);
        var nextRoom = this._findNextRoomOnGraph(this.entityRoom, this.playerRoom);
        if (nextRoom !== this.entityRoom) {
          var doorPt = getDoorAnchor(this.entityRoom, nextRoom);
          this.entityRoom = nextRoom;
          var spawnPt = doorPt
            ? { x: doorPt.x, y: doorPt.y || 0, z: doorPt.z }
            : { x: ROOM_NODES[nextRoom].center.x, y: ROOM_NODES[nextRoom].center.y || 0, z: ROOM_NODES[nextRoom].center.z };
          if (nextRoom === this.playerRoom && distXZ(this.playerPos, spawnPt) < 3.2) {
            var altCenter = ROOM_NODES[nextRoom].center;
            var altDoor = nextRoom === "autopsy_wash"
              ? getDoorAnchor("cold_storage", "autopsy_wash")
              : null;
            if (altDoor && distXZ(this.playerPos, altDoor) > distXZ(this.playerPos, spawnPt)) {
              spawnPt = { x: altDoor.x, y: altDoor.y || 0, z: altDoor.z };
            } else if (distXZ(this.playerPos, altCenter) > distXZ(this.playerPos, spawnPt)) {
              spawnPt = { x: altCenter.x, y: altCenter.y || 0, z: altCenter.z };
            } else {
              var awayDx = spawnPt.x - this.playerPos.x;
              var awayDz = spawnPt.z - this.playerPos.z;
              var awayLen = Math.sqrt(awayDx * awayDx + awayDz * awayDz) || 1;
              spawnPt = {
                x: this.playerPos.x + (awayDx / awayLen) * 3.4,
                y: typeof this.playerFeetY === "number" ? this.playerFeetY : 0,
                z: this.playerPos.z + (awayDz / awayLen) * 3.4
              };
            }
          }
          this.entityPos = spawnPt;
          this.entityOutsideBoothBlindSpot = false;
          callSafe(this.adapters.audio, "playBarefootStepsBehind", 2, Math.max(1.8, distXZ(this.playerPos, this.entityPos)), 0.15);
          if (nextRoom === this.playerRoom && !(this.lightState === "DARK_STEALTH" && this.stealthHoldTimer > 0.2)) {
            this._emitSubtitle("寒气直扑门内——主煞已进屋！立刻按 [F] 熄灯并原地长按 [Space] 屏息！", 3.4, "danger");
          }
        } else if (this.playerRoom === "guard_booth" && this.entityRoom === "corridor_b2") {
          this.entityPos = { x: 0.0, y: 0.0, z: 7.45 };
          this.entityOutsideBoothBlindSpot = true;
          callSafe(this.adapters.audio, "playDoorSlam", this.entityPos);
          this._shake(0.08, 0.25);
          if (this.canPlayScare("D2")) {
            this.triggerScare("D2", { channelId: "CAM-01", blindSpot: true });
          }
        }
      }
      return;
    }

    var dx = this.playerPos.x - this.entityPos.x;
    var dz = this.playerPos.z - this.entityPos.z;
    var d = Math.sqrt(dx * dx + dz * dz) || 0.001;
    var dirX = dx / d;
    var dirZ = dz / d;
    var sa = this.stalkerAnim;
    sa.strideTimer -= dt;
    if (sa.strideTimer <= 0) {
      sa.burstActive = !sa.burstActive;
      sa.strideTimer = sa.burstActive
        ? this._randRange(0.28, 0.44)
        : this._randRange(0.22, 0.36);
      if (sa.burstActive) {
        sa.tiltSign = -sa.tiltSign;
        sa.twitch = 0.92;
        var dirDot = dirX * sa.prevDirX + dirZ * sa.prevDirZ;
        if ((dirDot < 0.80 || d < 6.0) && sa.boneCrackCooldown <= 0) {
          sa.boneCrackCooldown = 2.4;
          callSafe(this.adapters.audio, "playBoneCrack", this.entityPos, 0.85);
        }
      }
    }
    var snapDot = dirX * sa.prevDirX + dirZ * sa.prevDirZ;
    if (snapDot < 0.68 && sa.boneCrackCooldown <= 0) {
      sa.boneCrackCooldown = 2.4;
      sa.tiltSign = -sa.tiltSign;
      sa.twitch = 0.96;
      callSafe(this.adapters.audio, "playBoneCrack", this.entityPos, 0.88);
    }
    sa.prevDirX = dirX;
    sa.prevDirZ = dirZ;

    var speed = this.lightState === "HALOGEN_ON" ? 1.55 : (this.lightState === "DARK_STEALTH" ? 0.72 : 1.25);
    if (this.act >= 3) speed *= 1.12;
    speed *= this.stalkSpeedMult;
    speed *= sa.burstActive ? 1.62 : 0.38;

    if (d > 1.15) {
      var move = Math.min(speed * dt, d - 1.1);
      var nx = this.entityPos.x + dirX * move;
      var nz = this.entityPos.z + dirZ * move;
      if (this.entityRoom === "corridor_b2") {
        var inCore = nx > -4.15 && nx < 4.15 && nz > -5.15 && nz < 5.15;
        if (inCore) {
          var sx = this.entityPos.x;
          var sz = this.entityPos.z;
          var tryX = sx + Math.sign(dx || 1) * move;
          var tryZ = sz + Math.sign(dz || 1) * move;
          var xBlocks = tryX > -4.15 && tryX < 4.15 && sz > -5.15 && sz < 5.15;
          var zBlocks = sx > -4.15 && sx < 4.15 && tryZ > -5.15 && tryZ < 5.15;
          if (!xBlocks) {
            nx = clamp(tryX, -6.35, 6.35);
            nz = sz;
          } else if (!zBlocks) {
            nx = sx;
            nz = clamp(tryZ, -7.35, 7.35);
          } else {
            var safePt = clampCorridorPoint(nx, nz);
            nx = safePt.x;
            nz = safePt.z;
          }
        }
      }
      this.entityPos.x = nx;
      this.entityPos.z = nz;
      if (this.entityAudioStepTimer <= 0) {
        this.entityAudioStepTimer = this.lightState === "HALOGEN_ON" ? 0.65 : 0.95;
        callSafe(this.adapters.audio, "playBarefootStepsBehind", 1, Math.max(0.7, d - move), (this.fixedSteps % 2 === 0 ? 0.26 : -0.26));
      }
    }
  };

  FearDirector.prototype.notifyNoise = function (amount, worldPos, pressureSpike) {
    this.noiseImpulse = Math.max(this.noiseImpulse, clamp(Number(amount) || 0, 0, 1));
    if (typeof pressureSpike === "number" && pressureSpike > 0) {
      this.pressure = clamp(this.pressure + pressureSpike, 0, 100);
    }
    if (this.noiseImpulse >= 0.95 && this.stage === 0 && this.silenceTimer <= 0) {
      this._setStage(1, "critical_noise_beacon");
    }
  };

  FearDirector.prototype.notifyUvFlash = function (flashPayload) {
    if (this.activeChase && this.activeChase.active) {
      var ac = this.activeChase;
      var pFyUv = typeof this.playerFeetY === "number" ? this.playerFeetY : (this.playerPos.y - 1.62);
      if (ac.grabArmed) {
        ac.grabArmed = false;
        ac.grabTimer = 0;
        ac.stunTimer = 3.2;
        ac.stunRecoverWarned = false;
        var bdx = this.playerPos.x - ac.pos.x;
        var bdz = this.playerPos.z - ac.pos.z;
        var bLen = Math.hypot(bdx, bdz) || 1;
        this._knockbackChasePursuer(-(bdx / bLen), -(bdz / bLen), 3.4);
        callSafe(this.adapters.audio, "playUvParryBoom");
        callSafe(this.adapters.audio, "playTinnitus", 2.6);
        callSafe(this.adapters.rig, "setParryUrgency", false, 0);
        this._shake(0.14, 0.38);
        this._emitSubtitle("极限紫光爆闪灼瞎了追兵双眼！硬直 3.2 秒，立刻全力冲刺脱身！", 3.2, "relief");
        return { handled: true, effect: "CHASE_GRAB_BREAK" };
      }
      if (ac.distToPlayer < 8.0 && Math.abs(pFyUv - ac.pos.y) < 2.5) {
        ac.stunTimer = Math.max(ac.stunTimer, 2.6);
        ac.stunRecoverWarned = false;
        callSafe(this.adapters.audio, "playUvParryBoom");
        callSafe(this.adapters.audio, "playTinnitus", 2.0);
        this._shake(0.10, 0.30);
        this._emitSubtitle("365nm 强紫光爆闪硬直追兵 2.6 秒！趁机拉开距离！", 2.8, "relief");
        return { handled: true, effect: "CHASE_UV_STUN" };
      }
    }

    if (this.furnaceRevolt.active && !this.furnaceRevolt.uvSuppressed) {
      this.furnaceRevolt.uvSuppressed = true;
      this.furnaceRevolt.phase = "SUPPRESSED";
      var step2Dur = this.nightmareMode ? 6.5 : 8.0;
      this.furnaceRevolt.timer = Math.max(this.furnaceRevolt.timer, step2Dur);
      this.furnaceRevolt.maxTimer = Math.max(this.furnaceRevolt.maxTimer || 6.0, this.furnaceRevolt.timer);
      callSafe(this.adapters.audio, "playUvParryBoom");
      callSafe(this.adapters.audio, "playTinnitus", 2.4);
      callSafe(this.adapters.rig, "setParryUrgency", false, 0);
      this._shake(0.11, 0.35);
      this._emitSubtitle("紫光爆闪将暴起的主煞死死灼压回推床！快对准丙号炉口按 [E] 推入炉膛砸下铸铁炉门！", 4.2, "action");
      return { handled: true, effect: "E1_FURNACE_SUPPRESSED" };
    }

    if (this.stage === 3 && this.stage3ParryTimer > 0) {
      this.pulseBPM = 160;
      callSafe(this.adapters.audio, "playUvParryBoom");
      callSafe(this.adapters.audio, "playTinnitus", 4.2);
      callSafe(this.adapters.rig, "setParryUrgency", false, 0);
      this._shake(0.14, 0.4);
      this._setStage(1, "stage3_uv_parry");
      this._emitSubtitle("极限紫光爆闪灼退了破门煞影！心率狂飙，快趁隙脱身！", 3.5, "relief");
      return { handled: true, effect: "STAGE3_PARRIED" };
    }

    if (this.stage === 2) {
      callSafe(this.adapters.audio, "playUvParryBoom");
      callSafe(this.adapters.audio, "playTinnitus", 3.2);
      this._shake(0.10, 0.3);
      this._enterSilenceValley("stage2_uv_repel");
      this._emitSubtitle("365nm 聚能紫光爆闪灼退了逼近的黑影。", 3.2, "relief");
      return { handled: true, effect: "STAGE2_REPELLED" };
    }

    if (this.corridorSilhouette.active) {
      this.corridorSilhouette.active = false;
      this._sync3DStalker(true);
      callSafe(this.adapters.audio, "playUvParryBoom");
      this._shake(0.08, 0.25);
      return { handled: true, effect: "SILHOUETTE_BANISHED" };
    }

    return { handled: false, effect: "NONE" };
  };

  FearDirector.prototype.notifyBrazierLit = function () {
    this.brazierLit = true;
    this.pulseBPM = clamp(this.pulseBPM - 15, 62, 165);
    callSafe(this.adapters.world, "setCorridorMutation", Math.max(0, this.act - 2));
    if (this.stage === 1 || this.stage === 2) {
      this._enterSilenceValley("brazier_ward", 12.0);
    }
  };

  FearDirector.prototype.notifyDrawerOpened = function (drawerId) {
    if (!drawerId) return;
    if (!this.openDrawers[drawerId]) {
      this.openDrawers[drawerId] = true;
      this.openDrawerCount = Object.keys(this.openDrawers).length;
    }
    this.notifyNoise(0.72, null, 6);
    if (this.act >= 2 && this.canPlayScare("A3")) {
      this.triggerScare("A3", { drawerId: drawerId, trigger: "drawer_open" });
    } else if (this.act <= 2 && this.canPlayScare("C3")) {
      var bangTarget = drawerId !== this.hostDrawerId ? this.hostDrawerId : (drawerId === "#04" ? "#01" : "#04");
      this.triggerScare("C3", { drawerId: bangTarget });
    }
  };

  FearDirector.prototype.notifyWashTableInteract = function (itemId) {
    if (this.dead || this.ended || this.furnaceRevolt.active) {
      return false;
    }
    if (!this.canPlayScare("B3")) {
      return false;
    }
    this.triggerScare("B3", {
      distanceCm: 40,
      nonLethalGrace: true,
      facingGlass: true,
      causeItem: itemId || "wash_table"
    });
    return true;
  };

  FearDirector.prototype.notifyDrawerClosed = function (drawerId, opts) {
    if (!drawerId) return;
    var silentLoad = Boolean(opts && opts.silentLoad);
    this.coldDrawerPushCount = (this.coldDrawerPushCount || 0) + 1;
    var triggerFingers = !silentLoad && this.canPlayScare("A4") && drawerId === this.hostDrawerId;
    if (triggerFingers) {
      this.triggerScare("A4", { drawerId: drawerId });
    }
    if (this.openDrawers[drawerId]) {
      delete this.openDrawers[drawerId];
      this.openDrawerCount = Object.keys(this.openDrawers).length;
    }
    this.notifyNoise(0.68, null, 0);
    if (this.stage === 1 && this.openDrawerCount === 0 && this.threatOrigin === "cold_storage") {
      this._enterSilenceValley("drawers_secured_soothe", 12.0);
    }
    return { delayedByFingers: triggerFingers, delaySec: triggerFingers ? 0.6 : 0 };
  };

  FearDirector.prototype.notifyCorpseExcluded = function () {
    this.pulseBPM = clamp(this.pulseBPM - 12, 62, 165);
  };

  FearDirector.prototype.notifyAutopsyPeel = function (stageIndex, drawerId, uvSweptBack) {
    if (stageIndex >= 2 && drawerId === this.hostDrawerId && uvSweptBack && this.canPlayScare("A1")) {
      this.triggerScare("A1", { drawerId: drawerId });
    }
  };

  FearDirector.prototype.notifyLaryngealMirror = function (active, drawerId) {
    if (active && this.act >= 2 && this.canPlayScare("A2")) {
      this.triggerScare("A2", { drawerId: drawerId || this.hostDrawerId });
    }
  };

  FearDirector.prototype.notifyClipboardToggle = function (isOpen, elapsedOpenSec, playerRoom) {
    if (isOpen) {
      this.clipboardOpenSec = 0;
      return;
    }
    var heldSec = Math.max(Number(elapsedOpenSec) || 0, this.clipboardOpenSec || 0);
    this.clipboardOpenSec = 0;
    if (!isOpen && heldSec >= 4.0 && (playerRoom || this.playerRoom) === "cold_storage" && this.openDrawerCount > 0) {
      if (this.canPlayScare("A3")) {
        var openIds = Object.keys(this.openDrawers);
        this.triggerScare("A3", {
          openDrawerCount: this.openDrawerCount,
          drawerId: openIds.length ? openIds[0] : "#02"
        });
      }
    }
  };

  FearDirector.prototype.notifyUvDockCharging = function (isCharging, elapsedChargeSec) {
    if (isCharging && elapsedChargeSec >= 2.0 && this.canPlayScare("B3")) {
      this.triggerScare("B3", { distanceCm: 40 });
    }
  };

  FearDirector.prototype.notifyIntercomAnswered = function (roomId) {
    if (this.canPlayScare("C2")) {
      this.triggerScare("C2", { room: roomId || this.playerRoom });
    }
  };

  FearDirector.prototype.notifyCctvState = function (isOpen, activeChannel) {
    if (!isOpen) {
      this._cctvSessionOpen = false;
      if (this._cctvStalkerHauntActive) {
        this._cctvStalkerHauntActive = false;
        if (this.stage < 2 && !this.corridorSilhouette.active) {
          callSafe(this.adapters.world, "setApparitionState", { visible: false, opacity: 0, lookAtLock: false });
        }
      }
      if (this.activeSequence && this.activeSequence.type === "D1_CAM04_BETRAYAL") {
        this.activeSequence = null;
        callSafe(this.adapters.cctv, "triggerCam04Betrayal", false, "breach");
      }
      return;
    }
    var isNewSession = !this._cctvSessionOpen;
    this._cctvSessionOpen = true;
    this._cctvChannelFlips = (this._cctvChannelFlips || 0) + 1;
    var chUpper = String(activeChannel || "CAM-01").toUpperCase();
    var targetDeadCh = chUpper === "QUAD" ? "CAM-01" : chUpper;

    if (this.act === 2 || this.act === 3) {
      if (isNewSession) {
        this._act23CctvCheckCount = (this._act23CctvCheckCount || 0) + 1;
      }
      if (this._act23CctvCheckCount === 1 && this.canPlayScare("D2")) {
        this.triggerScare("D2", { channelId: targetDeadCh });
        return;
      }
      if (
        (this._act23CctvCheckCount >= 2 || (chUpper === "CAM-04" && !this.canPlayScare("D2") && this.deadFrameTimer <= 0)) &&
        this.canPlayScare("D1") &&
        !this.activeSequence
      ) {
        this.triggerScare("D1", { channel: "CAM-04" });
        return;
      }
    } else if (this.act >= 2 && this.canPlayScare("D2")) {
      this.triggerScare("D2", { channelId: targetDeadCh });
      return;
    }

    if (this.stage <= 1 && !this.corridorSilhouette.active && !this.dead && !this.ended) {
      var ch = String(activeChannel || "CAM-01").toUpperCase();
      var shouldHaunt = (ch === "CAM-01" && (this._cctvChannelFlips === 1 || this._cctvChannelFlips % 3 === 0)) ||
        (ch === "CAM-03" && (this.act >= 2 || this._cctvChannelFlips % 2 === 0));
      if (shouldHaunt && ch === "CAM-01") {
        this._cctvStalkerHauntActive = true;
        callSafe(this.adapters.world, "setApparitionState", {
          visible: true,
          x: -2.10,
          y: 0.0,
          z: -6.35,
          opacity: 0.98,
          tiltRad: 0.44,
          lunge: 0.18,
          instant: true,
          lookAtLock: true,
          lookAtPos: { x: -6.42, y: 2.66, z: -7.15 },
          headPitchBias: -0.34
        });
        callSafe(this.adapters.cctv, "setSignalInterference", 0.34);
        if (this._cctvChannelFlips === 1) {
          callSafe(this.adapters.audio, "playDistantWhisper", "left");
          this._emitSubtitle("CAM-01 红外画面深处，一道湿淋淋的惨白人影正歪着脖子直勾勾仰视监控探头……", 4.2, "dread");
        }
      } else if (shouldHaunt && ch === "CAM-03") {
        this._cctvStalkerHauntActive = true;
        callSafe(this.adapters.world, "setApparitionState", {
          visible: true,
          x: -9.35,
          y: 0.0,
          z: -1.15,
          opacity: 0.98,
          tiltRad: -0.46,
          lunge: 0.22,
          instant: true,
          lookAtLock: true,
          lookAtPos: { x: -7.26, y: 2.66, z: 3.05 },
          headPitchBias: -0.38
        });
        callSafe(this.adapters.cctv, "setSignalInterference", 0.42);
        callSafe(this.adapters.audio, "playDistantWhisper", "right");
        this._emitSubtitle("CAM-03 旧告别厅灵台侧后，那东西正仰头死盯着天花板镜头！", 4.0, "dread");
      } else if (this._cctvStalkerHauntActive) {
        this._cctvStalkerHauntActive = false;
        callSafe(this.adapters.world, "setApparitionState", { visible: false, opacity: 0, lookAtLock: false });
        callSafe(this.adapters.cctv, "setSignalInterference", 0.14);
      }
    }
  };

  FearDirector.prototype.notifyPeepSlotOpened = function () {
    if (this.entityOutsideBoothBlindSpot || (this.stage === 2 && this.entityRoom === "corridor_b2")) {
      this.pulseBPM = clamp(this.pulseBPM + 28, 62, 165);
      callSafe(this.adapters.modals, "triggerPeepSlotEyeSlam");
      callSafe(this.adapters.audio, "playDoorSlam", { x: 0, y: 1.52, z: 7.8 });
      if (this.adapters.audio && typeof this.adapters.audio.playJumpscareShriek === "function") {
        this.adapters.audio.playJumpscareShriek();
      }
      this._shake(0.14, 0.42);
      if (this.adapters.onMagLockDrain) {
        this.adapters.onMagLockDrain(0.4);
      }
      this._emitSubtitle("一只充血惨白的独眼死死贴在铁门滑盖外一厘米处！", 3.2, "danger");
      if (!this.boothMagLockActive) {
        this._setStage(3, "peepslot_unbolted_breach");
      }
      return { eyeSlam: true };
    }
    return { eyeSlam: false };
  };

  FearDirector.prototype.notifyFurnaceValvesBalanced = function () {
    this.triggerScare("E1", { durationSec: this.nightmareMode ? 6.5 : 8.0 });
  };

  FearDirector.prototype.notifyFurnaceDoorSlam = function () {
    var fr = this.furnaceRevolt;
    if (!fr.active) return { ok: false, reason: "NO_REVOLT" };
    if (!fr.uvSuppressed) {
      this._emitSubtitle("主煞正探身扑出炉轨——必须先轰出右键 / 长按 [U] 紫光爆闪将其压回推床！", 2.8, "danger");
      return { ok: false, reason: "NEED_UV_FLASH" };
    }
    if (fr.doorSlammed) {
      this._emitSubtitle("炉门已锁闭！向右前方发光的【双联锁点火控制台】按 [E] 引爆 820°C！", 3.4, "action");
      return { ok: true, alreadySlammed: true, phase: fr.phase };
    }
    fr.doorSlammed = true;
    fr.phase = "DOOR_CLOSED";
    var step3Dur = this.nightmareMode ? 10.0 : 14.0;
    fr.timer = Math.max(fr.timer, step3Dur);
    fr.maxTimer = step3Dur;
    callSafe(this.adapters.world, "setFurnaceRevoltVisual", {
      active: false,
      phase: fr.phase,
      timer: fr.timer,
      uvSuppressed: true,
      doorSlammed: true
    });
    callSafe(this.adapters.audio, "playDoorSlam", { x: -5.2, y: 1.2, z: -11.8 });
    this._shake(0.12, 0.35);
    this._emitSubtitle("炉门已锁闭！向右前方发光的【双联锁点火控制台】按 [E] 引爆 820°C！", 4.2, "action");
    return { ok: true, phase: fr.phase };
  };

  FearDirector.prototype.notifyFurnaceIgnited = function (crematedDrawerId, opts) {
    opts = opts || {};
    var fr = this.furnaceRevolt;
    if (fr.active && !fr.doorSlammed) {
      return { ok: false, reason: "NEED_DOOR_SLAM" };
    }
    fr.active = false;
    fr.ignited = true;
    fr.phase = "IGNITED";
    callSafe(this.adapters.rig, "setParryUrgency", false, 0);
    callSafe(this.adapters.world, "setFurnaceRevoltVisual", { active: false, phase: "IGNITED" });

    var chosenId = String(crematedDrawerId || "");
    var isTrueHost = chosenId === String(this.hostDrawerId);
    this.cremationCompleted = true;
    this.crematedDrawerId = chosenId;
    this.pendingEndingId = isTrueHost ? "ENDING_TRUE" : "ENDING_BAD_WRONG_BODY";
    this._setStage(0, "cremation_ignited");
    this._shake(0.14, 0.65);

    if (opts.immediateEnding === true) {
      return this.notifyStairHatchEscaped(chosenId);
    }

    this._emitSubtitle("丙号炉膛轰燃升至 820°C！防汛泄压电磁栓已弹开——立刻冲向东北角应急步梯井逃生！", 5.0, "action");
    return {
      ok: true,
      escapeHatchUnlocked: true,
      pendingEndingId: this.pendingEndingId
    };
  };

  FearDirector.prototype.notifyStairHatchEscaped = function (crematedDrawerId, overrideEndingId) {
    if (this.ended) {
      return { ok: true, endingId: this.endingId };
    }
    if (this.activeChase && this.activeChase.active) {
      this.stopChase(true, "stair_hatch_escaped");
    }
    var chosenId = String(crematedDrawerId || this.crematedDrawerId || "");
    var isTrueHost = chosenId === String(this.hostDrawerId);
    this.ended = true;
    if (overrideEndingId && NS.StorySpec && NS.StorySpec.ENDINGS && NS.StorySpec.ENDINGS[overrideEndingId]) {
      this.endingId = overrideEndingId;
    } else {
      this.endingId = isTrueHost ? "ENDING_TRUE" : "ENDING_BAD_WRONG_BODY";
    }
    this._setStage(0, "stair_hatch_escaped");

    var endSpec = NS.StorySpec && NS.StorySpec.ENDINGS ? NS.StorySpec.ENDINGS[this.endingId] : null;
    var meta = {
      endingId: this.endingId,
      crematedDrawerId: chosenId,
      hostDrawerId: this.hostDrawerId,
      image: endSpec && endSpec.image ? endSpec.image : (isTrueHost ? "assets/ending_true_dawn_stairwell.jpg" : "assets/scare_lethal_drawer_grab.jpg")
    };
    if (this.adapters.getDebriefSummary) {
      meta = Object.assign(meta, this.adapters.getDebriefSummary(this.endingId, meta) || {});
    }
    callSafe(this.adapters.modals, "showEnding", this.endingId, meta);
    if (this.adapters.onEnding) {
      this.adapters.onEnding(this.endingId, meta);
    }
    return { ok: true, endingId: this.endingId };
  };

  FearDirector.prototype.notifyTimeout0400 = function (opts) {
    if (this.ended) return;
    if (this.cremationCompleted && !(opts && opts.allowAfterCremation)) return;
    if (this.activeChase && this.activeChase.active) {
      this.stopChase(false, "timeout_0400");
    }
    if (this.nonLethal) {
      if (!this._forensicTimeoutWarned) {
        this._forensicTimeoutWarned = true;
        this.bumpCrimsonPulse(0.55);
        this._emitSubtitle("【无杀勘验模式】子夜四点钟声回荡，防汛封闸暂缓关闭——你仍可从容完成全流程封炉。", 4.5, "warning");
      }
      return;
    }
    this.triggerScare("E4", { reason: "clock_0400_timeout" });
  };

  FearDirector.prototype.triggerScare = function (scareId, opts) {
    opts = opts || {};
    var force = Boolean(opts.force);
    if (!this.canPlayScare(scareId, force)) {
      return { triggered: false, reason: "BLOCKED_BY_DECK_OR_COOLDOWN", id: scareId };
    }

    var payload = {};
    switch (scareId) {
      case "A1":
        callSafe(this.adapters.modals, "triggerAutopsyEyeOpen");
        callSafe(this.adapters.audio, "playWetClick", "left");
        callSafe(this.adapters.audio, "playBoneCrack", DRAWER_WORLD_POS[opts.drawerId || this.hostDrawerId] || DRAWER_04_POS, 0.72);
        this._shake(0.06, 0.22);
        this._emitSubtitle("【主煞苏醒征兆】掀单近检的刹那，那只浑浊灰白的眼球彻底睁开，死死钉在你身上。", 3.8, "dread");
        payload = { drawerId: opts.drawerId || this.hostDrawerId };
        break;

      case "A2":
        callSafe(this.adapters.modals, "triggerMirrorChinScare", true);
        callSafe(this.adapters.audio, "playSharedBreathNearEar", "right");
        callSafe(this.adapters.audio, "playWetRattle", this.playerPos, 0.85);
        this._shake(0.08, 0.25);
        this.activeSequence = { type: "A2_MIRROR_TEST", elapsed: 0, holdSec: 0 };
        this._emitSubtitle("小圆镜里映出了你肩后半米处悬着的惨白下巴——死死按住 [Space] 屏息 4 秒绝不要松手！", 4.2, "danger");
        payload = { requiredHoldSec: 4.0 };
        break;

      case "A3":
        var snapDrawer = opts.drawerId || "#02";
        var snapPos = DRAWER_WORLD_POS[snapDrawer] || DRAWER_04_POS;
        callSafe(this.adapters.world, "setDrawerCorpseState", snapDrawer, { headTiltDeg: 90, twitch: 1.0 });
        callSafe(this.adapters.audio, "playCervicalSnap", snapPos);
        callSafe(this.adapters.audio, "playBoneCrack", snapPos, 0.90);
        this._shake(0.08, 0.26);
        this._emitSubtitle(
          opts.trigger === "drawer_open"
            ? "拉开冷柜的刹那，颈椎爆出潮湿脆响——白尸单下的头颅猛然拧转九十度正对着你！"
            : "放下夹板的瞬间，白尸单下的头颅无声拧转九十度正对着你。",
          3.8,
          "dread"
        );
        payload = { angleDeg: 90, drawerId: snapDrawer };
        break;

      case "A4":
        var rimDrawer = opts.drawerId || this.hostDrawerId;
        var rimPos = DRAWER_WORLD_POS[rimDrawer] || DRAWER_04_POS;
        callSafe(this.adapters.world, "triggerDrawerRimScare", rimDrawer, true);
        callSafe(this.adapters.audio, "playBoneCrack", rimPos, 0.84);
        callSafe(this.adapters.rig, "triggerBloodSplatter", 0.55, 2.8);
        this._triggerAutopsyHandGrab(920, {
          anticipationMs: 0,
          withFaceFlash: true,
          faceImg: "assets/scare_lethal_drawer_grab.jpg"
        });
        this._emitSubtitle("【幻觉闪现 · 锁定主煞】推回抽屉的刹那缝隙卡死，眼前一瞬闪过青紫手指抠住胶条外抓！", 4.4, "danger");
        payload = { drawerId: rimDrawer, stallSec: 0.6 };
        break;

      case "B1":
        var b1DoorId = opts.doorId || "D_FAREWELL_SOUTH";
        var b1BasePos = DOOR_SLIVER_POS[b1DoorId] || FAREWELL_SOUTH_DOOR_POS;
        this.doorSliverState = {
          active: true,
          doorId: b1DoorId,
          pos: { x: b1BasePos.x, y: b1BasePos.y, z: b1BasePos.z },
          timer: 16.0,
          litSec: 0,
          retracting: false,
          retractTimer: 0
        };
        this._emitDoorSliverEye(true, b1DoorId, false, 0.35);
        callSafe(this.adapters.audio, "playAmbientCreak", this.doorSliverState.pos);
        this._emitSubtitle("虚掩的门缝离地一米八八处，半张惨白面孔正从黑暗里窥视着你……", 3.4, "dread");
        payload = { doorId: b1DoorId, eyeHeight: 1.88 };
        break;

      case "B2":
        var csB2 = this.corridorSilhouette;
        csB2.active = true;
        csB2.hopIndex = 0;
        csB2.lookTime = 0;
        csB2.wasLookedAt = false;
        csB2.stareShockFired = false;
        csB2.rushActive = false;
        csB2.rushTimer = 0;
        csB2.rushMaxSec = 1.35;
        csB2.rushFaceSlammed = false;
        csB2.form = "standing";
        csB2.twitch = 0.36;
        csB2.crouch = 0.12;
        csB2.flicker = 0;
        csB2.tiltRad = 0.61;
        csB2.idleLifeTimer = 0;
        var spawnHop = this._pickB2SpawnPos();
        csB2.pos = { x: spawnHop.x, y: 0, z: spawnHop.z };
        this.entityVisible3D = true;
        callSafe(this.adapters.world, "setCorridorSilhouette", {
          visible: true,
          position: csB2.pos,
          lookAtPos: this.playerPos,
          opacity: 0.94,
          tiltRad: csB2.tiltRad,
          lungeScale: 1.0,
          lunge: 0.08,
          asset: "assets/corridor_silhouette_shroud.png",
          teleportCount: 0,
          form: "standing",
          twitch: 0.36,
          crouch: 0.12,
          flicker: 0
        });
        callSafe(this.adapters.world, "setCorridorMutation", Math.max(1, this.act));
        callSafe(this.adapters.audio, "playDistantWhisper", "left");
        callSafe(this.adapters.audio, "playBoneCrack", csB2.pos, 0.65);
        payload = { asset: "assets/corridor_silhouette_shroud.png", position: csB2.pos };
        break;

      case "B3":
        callSafe(this.adapters.world, "setFrostedPalms", {
          visible: true,
          intensity: 1.0,
          distanceCm: 40,
          position: FROSTED_GLASS_POS
        });
        if (this.adapters.audio && typeof this.adapters.audio.playGlassSlam === "function") {
          this.adapters.audio.playGlassSlam(FROSTED_GLASS_POS);
        } else {
          callSafe(this.adapters.audio, "playDoorSlam", FROSTED_GLASS_POS);
        }
        callSafe(this.adapters.audio, "playGlassSlide", FROSTED_GLASS_POS, 0.92);
        callSafe(this.adapters.audio, "playBloodSplatter", 0.85);
        callSafe(this.adapters.audio, "playPeakStinger", "glass_slam");
        callSafe(this.adapters.rig, "triggerBloodSplatter", 0.85, 4.0);
        this._fovShock(57, 0.78);
        this._shake(0.18, 0.68);
        this.bumpCrimsonPulse(0.56);
        if (!this._isBlockingModalOpen()) {
          this._triggerFlashScare("assets/frosted_glass_slam.png", 920, { anticipationMs: 0 });
        }
        this._emitSubtitle("刚触碰洗手台面，前方四十厘米磨砂玻璃背后猛然砸贴血脸双掌——隔壁一号冷库里的主煞已经站起来了！", 4.8, "danger");
        payload = { distanceCm: 40, nonLethalGrace: Boolean(opts.nonLethalGrace) };
        break;

      case "B4":
        var yaw = Math.atan2(this.playerForward.x, this.playerForward.z);
        var rightX = -this.playerForward.z;
        var rightZ = this.playerForward.x;
        var bx = this.playerPos.x - this.playerForward.x * 0.15;
        var bz = this.playerPos.z - this.playerForward.z * 0.15;
        var pts = [];
        for (var s = 4; s >= 0; s--) {
          var sideSign = s % 2 === 0 ? -1 : 1;
          pts.push({
            x: bx - this.playerForward.x * (s * 0.48) + rightX * (sideSign * 0.11),
            y: 0.018,
            z: bz - this.playerForward.z * (s * 0.48) + rightZ * (sideSign * 0.11),
            yaw: yaw,
            side: sideSign
          });
        }
        this.uvFootprintState = { active: true, timer: 10.0, points: pts, evaporating: true };
        callSafe(this.adapters.world, "spawnUvFootprints", {
          active: true,
          points: pts,
          stopDistanceCm: 15,
          fadeRate: 0.12
        });
        callSafe(this.adapters.audio, "playWetRattle", { x: bx, y: 0.5, z: bz }, 0.72);
        callSafe(this.adapters.rig, "triggerBloodSplatter", 0.24, 1.5);
        this._emitSubtitle("365nm 紫光下，一串湿血赤足印一路尾随并端端停在你脚后跟后方十五厘米处……", 4.2, "dread");
        payload = { stopDistanceCm: 15, points: pts };
        break;

      case "C1":
        callSafe(this.adapters.audio, "playBarefootStepsBehind", 2, 0.35, 0.28);
        callSafe(this.adapters.audio, "playWetRattle", this.playerPos, 0.75);
        this._shake(0.06, 0.22);
        this.activeSequence = { type: "C1_EXTRA_STEPS_HOLD", elapsed: 0, holdSec: 0 };
        this._emitSubtitle("你已经停步，身后却又多迈了两步湿赤足直接停在右耳后——别开灯回头，屏息 4 秒！", 4.2, "danger");
        payload = { extraSteps: 2, stopDistM: 0.35 };
        break;

      case "C2":
        callSafe(this.adapters.audio, "playIntercomBreathPlayback");
        callSafe(this.adapters.audio, "playWetRattle", { x: -7.1, y: 1.5, z: 0.2 }, 0.76);
        this._shake(0.06, 0.24);
        this._emitSubtitle("听筒里响起你十秒前急促的喘息，同时右后方白挽联后传来湿冷耳语：……我就站在帘子后头呀……", 4.8, "dread");
        payload = { room: opts.room || this.playerRoom };
        break;

      case "C3":
        var bangDrawer = opts.drawerId || this.hostDrawerId;
        var bangPos = DRAWER_WORLD_POS[bangDrawer] || this._getHostDrawerPos();
        this.drawer04BangState = { active: true, remaining: 2, timer: 0.85, cutSilent: false, drawerId: bangDrawer };
        callSafe(this.adapters.audio, "playDrawerInternalBang", bangDrawer);
        callSafe(this.adapters.audio, "playBoneCrack", bangPos, 0.76);
        callSafe(this.adapters.world, "animateDrawerBang", bangDrawer);
        this._shake(0.09, 0.30);
        this._emitSubtitle("紧闭的 " + bangDrawer + " 不锈钢冷柜内部突然传出沉闷砸门声与十指刮擦钢板的刺耳锐响！", 4.2, "danger");
        payload = { drawerId: bangDrawer };
        break;

      case "C4":
        this.vacuumTimer = 2.5;
        callSafe(this.adapters.audio, "triggerVacuumDrop", 2.5);
        if (opts.sharedBreath) {
          callSafe(this.adapters.audio, "playSharedBreathNearEar", "right");
          callSafe(this.adapters.audio, "playWetRattle", this.playerPos, 0.70);
          this._shake(0.07, 0.24);
          this._emitSubtitle("环境音陷入真空死寂——耳后十八厘米处响起另一道冰冷缓慢的倒吸气，撑住别松手！", 3.6, "danger");
        } else {
          callSafe(this.adapters.audio, "playDistantWhisper", "right");
        }
        payload = { durationSec: 2.5, sharedBreath: Boolean(opts.sharedBreath) };
        break;

      case "D1":
        callSafe(this.adapters.cctv, "triggerCam04Betrayal", true, "active");
        callSafe(this.adapters.audio, "playBallastDip");
        callSafe(this.adapters.audio, "playSharedBreathNearEar", "left");
        callSafe(this.adapters.audio, "playWetRattle", { x: this.playerPos.x, y: 1.5, z: this.playerPos.z + 0.45 }, 0.88);
        this._shake(0.09, 0.32);
        this.activeSequence = { type: "D1_CAM04_BETRAYAL", elapsed: 0, holdSec: 0 };
        this._emitSubtitle("CAM-04 内线画面骤然异变——湿白尸影正弯腰把下巴搭在你肩上！别回头，死盯着屏幕按住 [Space] 屏息 4.5 秒！", 4.8, "danger");
        payload = { channel: "CAM-04", requiredHoldSec: 4.5, asset: "assets/cctv_betrayal_behind_player.png" };
        break;

      case "D2":
        this.deadFrameTimer = 5.0;
        this.deadFrameChannel = opts.channelId || "CAM-01";
        callSafe(this.adapters.cctv, "triggerDeadFrameFreeze", this.deadFrameChannel, 5.0);
        callSafe(this.adapters.audio, "playWetRattle", { x: 0.0, y: 1.5, z: 7.6 }, 0.68);
        this._emitSubtitle("监视器右上角时间戳凝固了整整 5 秒——屏幕维持着空无一人的假死帧骗局！", 4.2, "warning");
        payload = { channel: this.deadFrameChannel, durationSec: 5.0 };
        break;

      case "D3":
        callSafe(this.adapters.modals, "triggerLedgerBleedLine07");
        callSafe(this.adapters.world, "setSixDrawersGape", true);
        callSafe(this.adapters.cctv, "setCam02Anomaly", true);
        callSafe(this.adapters.audio, "playPeakStinger", "ledger_bleed");
        callSafe(this.adapters.audio, "playBloodSplatter", 0.65);
        if (opts.withShadow || this.playerRoom !== "guard_booth") {
          this._activateClipboardShadow();
        } else {
          callSafe(this.adapters.rig, "triggerBloodSplatter", 0.28, 1.8);
        }
        this._shake(0.08, 0.28);
        this._emitSubtitle("交接台账末行渗出未干血墨：#07 陈默｜04:00 尚有体温——夹板上方同时压下一道湿冷黑影！", 4.8, "danger");
        payload = { ledgerLine: "#07 陈默", withShadow: Boolean(opts.withShadow || this.playerRoom !== "guard_booth") };
        break;

      case "D4":
        this.portraitGazeActive = true;
        callSafe(this.adapters.world, "setPortraitMutation", {
          level: 2,
          intensity: 1.0,
          gazeYaw: opts.yaw || 0,
          gazePitch: opts.pitch || 0
        });
        callSafe(this.adapters.audio, "playDistantWhisper", "left");
        callSafe(this.adapters.audio, "playBloodSplatter", 0.58);
        callSafe(this.adapters.audio, "playWetRattle", FAREWELL_PORTRAIT_POS, 0.74);
        callSafe(this.adapters.rig, "triggerBloodSplatter", 0.30, 2.0);
        this._shake(0.06, 0.24);
        this._emitSubtitle("灵台黑纱遗像眼眶渗出暗红血泪，浑浊双瞳正一寸寸跟随你的脚步转动。", 3.8, "dread");
        payload = { asset: "assets/farewell_portrait_mutate.jpg" };
        break;

      case "E1":
        var step1Dur = opts.durationSec || (this.nightmareMode ? 6.5 : 8.0);
        this.furnaceRevolt = {
          active: true,
          phase: "REVOLT",
          timer: step1Dur,
          maxTimer: step1Dur,
          uvSuppressed: false,
          doorSlammed: false,
          ignited: false
        };
        callSafe(this.adapters.world, "setFurnaceRevoltVisual", {
          active: true,
          phase: "REVOLT",
          timer: this.furnaceRevolt.timer
        });
        callSafe(this.adapters.audio, "playPeakStinger", "furnace_revolt");
        this._shake(0.14, 0.48);
        callSafe(this.adapters.rig, "setParryUrgency", true, 1.0);
        this._emitSubtitle("导轨铁链崩断！湿白尸单撕裂暴起——右键或长按 [U] 紫光爆闪 -> 对炉口按 [E] 砸门 -> 右前方点火台按 [E] 轰燃！", 5.5, "danger");
        payload = { durationSec: this.furnaceRevolt.maxTimer };
        break;

      case "E2":
        if (this.nonLethal) {
          return this._triggerForensicNonLethalShock("E2", opts);
        }
        this.dead = true;
        this.activeSequence = null;
        this._sync3DStalker(true);
        callSafe(this.adapters.audio, "playPeakStinger", "lethal_drawer");
        this._shake(0.18, 0.55);
        callSafe(this.adapters.modals, "showLethalSequence", "E2", {
          image: "assets/scare_lethal_drawer_grab.jpg",
          reason: opts.reason || "stage3_breach",
          title: opts.title || (this.playerRoom === "autopsy_wash" ? "解剖洗消间惊扰破防" : "冷柜零距离借气索命"),
          cause: opts.cause || (this.playerRoom === "autopsy_wash" && !this.uvReady
            ? "在未取得 365nm 紫光灯前，主煞追入解剖洗消间并锁定了你的强光或脚步声。"
            : undefined),
          counterTip: opts.counterTip || (!this.uvReady
            ? "反制要点：听到灯闪或赤脚逼近提示时，立刻按 [F] 熄灭卤素手电并原地长按 [Space] 屏息 4.2 秒即可安全避猎；切勿开手电直照或带灯奔跑！"
            : "反制要点：Stage 2 迫近时按 [F] 熄灯并原地长按 [Space] 屏息避猎，或遭遇扑杀瞬间立刻按鼠标右键 / 长按 [U] 轰出紫光爆闪反制！")
        });
        payload = { image: "assets/scare_lethal_drawer_grab.jpg", reason: opts.reason || "stage3_breach" };
        break;

      case "E3":
        if (this.nonLethal) {
          return this._triggerForensicNonLethalShock("E3", opts);
        }
        this.dead = true;
        this.activeSequence = null;
        this._sync3DStalker(true);
        this.boothBreachStaging = { active: true, phase: "DEAD_SILENCE", timer: 0 };
        callSafe(this.adapters.modals, "closeAllGameplayModals", true);
        callSafe(this.adapters.world, "setBlackout", true);
        callSafe(this.adapters.audio, "playDoorSlam", { x: 0, y: 1.4, z: 7.8 });
        callSafe(this.adapters.audio, "triggerVacuumDrop", 1.2);
        this._shake(0.14, 0.35);
        payload = { image: "assets/scare_lethal_booth_breach.jpg", silenceSec: 1.2, flashSec: 0.18 };
        break;

      case "E4":
        this.ended = true;
        this.endingId = "ENDING_DESPAIR_0400";
        this.activeSequence = null;
        this._sync3DStalker(true);
        callSafe(this.adapters.world, "setBlackout", true);
        callSafe(this.adapters.audio, "playPeakStinger", "timeout_0400");
        var endMeta = {
          endingId: "ENDING_DESPAIR_0400",
          image: "assets/ending_despair_drawer_seven.jpg",
          hostDrawerId: this.hostDrawerId
        };
        if (this.adapters.getDebriefSummary) {
          endMeta = Object.assign(endMeta, this.adapters.getDebriefSummary("ENDING_DESPAIR_0400", endMeta) || {});
        }
        callSafe(this.adapters.modals, "showEnding", "ENDING_DESPAIR_0400", endMeta);
        if (this.adapters.onEnding) {
          this.adapters.onEnding("ENDING_DESPAIR_0400", endMeta);
        }
        payload = endMeta;
        break;

      default:
        return { triggered: false, reason: "UNKNOWN_SCARE", id: scareId };
    }

    this._recordScare(scareId, payload);
    return { triggered: true, id: scareId, payload: payload };
  };

  FearDirector.prototype.recoverToCheckpoint = function (opts) {
    opts = opts || {};
    this.dead = false;
    this.ended = false;
    this.endingId = null;
    this.boothBreachStaging = { active: false, phase: "IDLE", timer: 0 };
    if (this.activeChase) {
      this.activeChase.active = false;
      this.activeChase.grabArmed = false;
      this.activeChase.grabTimer = 0;
      this.activeChase.stallTimer = 0;
      this.activeChase.stunTimer = 0;
      this.activeChase.bashingDoorId = null;
      this.activeChase.slammedDoors = {};
      this.activeChase.stuckTimer = 0;
      this.activeChase.bashPulse = 0;
      this.activeChase.turnVelocity = 0;
      this.activeChase.wasStalledBySlam = false;
      this.activeChase.stallRecoverWarned = false;
      this.activeChase.stunRecoverWarned = false;
      this.activeChase.pathCache = [];
      this.activeChase.lastDoorSigLo = -1;
      this.activeChase.lastDoorSigHi = -1;
    }
    this._hideChaseEntities();
    this.activeSequence = null;
    this.furnaceRevolt.active = false;
    this.furnaceRevolt.phase = "IDLE";
    this.furnaceRevolt.timer = 0;
    this.furnaceRevolt.uvSuppressed = false;
    this.furnaceRevolt.doorSlammed = false;
    this.furnaceRevolt.ignited = false;
    this.pulseBPM = 82;
    this.pressure = 18;
    this.noiseLevel = 0.08;
    this.noiseImpulse = 0;
    this.breathHoldElapsed = 0;
    this.breathExhaustedCooldown = 0;
    this.stealthHoldTimer = 0;
    this.halogenGlareTimer = 0;
    this.highNoiseStage1Timer = 0;
    this.boothMagLockBlockTimer = 0;
    this.clipboardShadowActive = false;
    this.clipboardShadowTimer = 0;
    this._cctvStalkerHauntActive = false;
    this._cctvSessionOpen = false;
    this.corridorSilhouette.active = false;
    this.corridorSilhouette.rushActive = false;
    this.doorSliverState.active = false;
    this.doorSliverState.retracting = false;
    this.stalkerAnim.closeLungeTriggered = false;
    this.stalkerAnim.burstActive = false;
    this.stalkerAnim.stage1GlareSec = 0;
    this.stalkerAnim.stage1FlickerHideTimer = 0;
    this.crimsonShockPulse = 0;
    this.crimsonLevel = this.crimsonBaseline;
    this.hallucinationCooldownSec = 0;
    this._forensicTimeoutWarned = false;
    this.crimsonMicroTimer = this.isChaoticDirector ? 7.5 : 14.0;
    this.chaoticAmbushTimer = this.isChaoticDirector ? 9.5 : 9999;
    this.silenceTimer = typeof opts.graceSec === "number" ? Math.min(opts.graceSec, 14.0) : 12.0;
    this._setStage(0, "checkpoint_recover");
    this.entityVisible3D = false;
    this._hideChaseEntities();
    this._emitDoorSliverEye(false, this.doorSliverState.doorId, false, 0);
    callSafe(this.adapters.rig, "setParryUrgency", false, 0);
    callSafe(this.adapters.cctv, "setSignalInterference", 0.12);
    callSafe(this.adapters.world, "setBlackout", false);
  };

  FearDirector.prototype.getScareCatalog = function () {
    return SCARE_CATALOG;
  };

  FearDirector.prototype.getDebugSnapshot = function () {
    var playedList = Object.keys(this.oneShotPlayed).filter(function (k) {
      return Boolean(SCARE_CATALOG[k]);
    });
    return {
      mode: this.mode,
      directorStyle: this.directorStyle,
      minScareGapSec: this.minScareGapSec,
      perScareCooldownSec: this.perScareCooldownSec,
      chaoticAmbushCount: this.chaoticAmbushCount,
      nightmareMode: this.nightmareMode,
      nonLethal: this.nonLethal,
      act: this.act,
      actHour: this.actHour,
      stage: this.stage,
      stageName: STAGE_NAMES[this.stage] || "Stage0_Dormant",
      stage2Unlocked: this.stage2Unlocked,
      pressure: Math.round(this.pressure * 10) / 10,
      pulseBPM: Math.round(this.pulseBPM * 10) / 10,
      noiseLevel: Math.round(this.noiseLevel * 100) / 100,
      dreadLevel: Math.round(this.dreadLevel * 100) / 100,
      crimsonLevel: Math.round((this.crimsonLevel || 0) * 100) / 100,
      contagionLevel: this.contagionLevel,
      silenceTimer: Math.round(this.silenceTimer * 10) / 10,
      antiTurtlingTimer: Math.round(this.antiTurtlingTimer * 10) / 10,
      antiTurtlingTriggered: this.antiTurtlingTriggered,
      stage1Timer: Math.round(this.stage1Timer * 10) / 10,
      stage2Timer: Math.round(this.stage2Timer * 10) / 10,
      stage3ParryTimer: Math.round(this.stage3ParryTimer * 100) / 100,
      stealthHoldTimer: Math.round(this.stealthHoldTimer * 10) / 10,
      breathHoldElapsed: Math.round(this.breathHoldElapsed * 10) / 10,
      halogenGlareTimer: Math.round(this.halogenGlareTimer * 10) / 10,
      entityRoom: this.entityRoom,
      entityPos: {
        x: Math.round(this.entityPos.x * 100) / 100,
        y: Math.round(this.entityPos.y * 100) / 100,
        z: Math.round(this.entityPos.z * 100) / 100
      },
      entityDistance: Math.round(this.entityDistance * 100) / 100,
      entityVisible3D: this.entityVisible3D,
      corridorSilhouette: {
        active: this.corridorSilhouette.active,
        hopIndex: this.corridorSilhouette.hopIndex,
        form: this.corridorSilhouette.form,
        rushActive: this.corridorSilhouette.rushActive,
        pos: {
          x: Math.round(this.corridorSilhouette.pos.x * 100) / 100,
          z: Math.round(this.corridorSilhouette.pos.z * 100) / 100
        }
      },
      threatOrigin: this.threatOrigin,
      playerRoom: this.playerRoom,
      lightState: this.lightState,
      openDrawerCount: this.openDrawerCount,
      vacuumTimer: Math.round(this.vacuumTimer * 10) / 10,
      deadFrameTimer: Math.round(this.deadFrameTimer * 10) / 10,
      activeSequence: this.activeSequence ? this.activeSequence.type : null,
      activeChase: this.getActiveChaseSnapshot(),
      furnaceRevolt: {
        active: this.furnaceRevolt.active,
        phase: this.furnaceRevolt.phase,
        timer: Math.round(this.furnaceRevolt.timer * 10) / 10,
        uvSuppressed: this.furnaceRevolt.uvSuppressed,
        doorSlammed: this.furnaceRevolt.doorSlammed,
        ignited: this.furnaceRevolt.ignited
      },
      cremationCompleted: this.cremationCompleted,
      pendingEndingId: this.pendingEndingId,
      oneShotPlayed: playedList,
      oneShotCount: playedList.length,
      totalScaresCatalogued: TOTAL_SCARES_COUNT,
      recentScareLog: this.recentScareLog.slice(-8),
      dead: this.dead,
      ended: this.ended,
      endingId: this.endingId,
      hostDrawerId: this.hostDrawerId,
      seed: this.seed,
      fixedSteps: this.fixedSteps,
      elapsedSec: Math.round(this.elapsedSec * 10) / 10
    };
  };

  NS.FearDirector = FearDirector;
})(typeof window !== "undefined" ? window : globalThis);
