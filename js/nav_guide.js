(function (global) {
  "use strict";

  var root = (global.MorgueB2 = global.MorgueB2 || {});

  var B3_FLOOR_Y = -4.20;

  var MAP_BOUNDS_B2 = {
    xMin: -13.4,
    xMax: 13.2,
    zMin: -15.2,
    zMax: 12.4
  };

  var MAP_BOUNDS_B3 = {
    xMin: -12.4,
    xMax: 11.2,
    zMin: -8.6,
    zMax: 8.6
  };

  var MAP_BOUNDS = MAP_BOUNDS_B2;

  var ROOM_RECTS = [
    { id: "guard_booth", floor: 0, name: "值班室", shortName: "值班室", xMin: -3.20, xMax: 3.20, zMin: 7.80, zMax: 11.80, labelX: 0.0, labelZ: 10.2, kind: "room" },
    { id: "corridor_b2", floor: 0, name: "南廊西", shortName: "南廊", displayName: "南廊", xMin: -6.80, xMax: 3.88, zMin: 5.00, zMax: 7.80, labelX: -1.40, labelZ: 6.40, kind: "corridor" },
    { id: "corridor_b2", floor: 0, name: "南廊东", shortName: "南廊", displayName: "", xMin: 3.88, xMax: 6.80, zMin: 5.00, zMax: 7.80, labelX: 5.34, labelZ: 6.40, kind: "corridor" },
    { id: "corridor_b2", floor: 0, name: "西廊", shortName: "西廊", displayName: "西廊", xMin: -6.80, xMax: -4.00, zMin: -5.00, zMax: 5.00, labelX: -5.40, labelZ: 0.0, kind: "corridor" },
    { id: "corridor_b2", floor: 0, name: "北廊西", shortName: "北廊", displayName: "北廊", xMin: -6.80, xMax: 3.88, zMin: -7.80, zMax: -5.00, labelX: -1.40, labelZ: -6.40, kind: "corridor" },
    { id: "corridor_b2", floor: 0, name: "北廊东", shortName: "北廊", displayName: "", xMin: 3.88, xMax: 6.80, zMin: -7.80, zMax: -5.00, labelX: 5.34, labelZ: -6.40, kind: "corridor" },
    { id: "corridor_b2", floor: 0, name: "东廊", shortName: "东廊", displayName: "东廊", xMin: 4.00, xMax: 6.80, zMin: -5.00, zMax: 5.00, labelX: 5.40, labelZ: 0.0, kind: "corridor" },
    { id: "cold_storage", floor: 0, name: "一号冷库", shortName: "一号冷库", xMin: -4.00, xMax: 4.00, zMin: -5.00, zMax: 0.50, labelX: 0.0, labelZ: -2.25, kind: "room" },
    { id: "autopsy_wash", floor: 0, name: "洗消间", shortName: "洗消间", xMin: -4.00, xMax: 4.00, zMin: 0.50, zMax: 5.00, labelX: 0.0, labelZ: 2.85, kind: "room" },
    { id: "farewell_hall", floor: 0, name: "旧告别厅", shortName: "旧告别厅", xMin: -12.80, xMax: -6.80, zMin: -4.50, zMax: 4.50, labelX: -9.80, labelZ: 0.0, kind: "room" },
    { id: "furnace_room", floor: 0, name: "丙号焚化炉", shortName: "焚化炉", xMin: -9.60, xMax: 0.80, zMin: -13.40, zMax: -7.80, labelX: -4.80, labelZ: -10.80, kind: "room" },
    { id: "furnace_room", floor: 0, name: "逃生梯", shortName: "逃生梯", xMin: -0.82, xMax: 0.52, zMin: -14.78, zMax: -13.40, labelX: 0.92, labelZ: -14.08, labelAlign: "left", kind: "exit" },
    { id: "archive_room", floor: 0, name: "旧档证物室", shortName: "证物室", displayLines: ["旧档", "证物室"], xMin: 6.80, xMax: 12.60, zMin: -1.60, zMax: 4.60, labelX: 9.70, labelZ: 1.50, kind: "room" },
    { id: "b2_b3_stairwell", floor: 0, name: "↓B3步梯", shortName: "↓B3梯", shortLines: ["↓B3", "梯"], displayLines: ["↓B3", "步梯"], xMin: 6.80, xMax: 10.60, zMin: -7.80, zMax: -2.00, labelX: 8.70, labelZ: -4.90, kind: "connector" },
    { id: "b2_b3_elevator", floor: 0, name: "运尸货梯", shortName: "货梯", displayLines: ["运尸", "货梯"], xMin: 6.80, xMax: 9.60, zMin: 5.00, zMax: 7.80, labelX: 8.20, labelZ: 6.40, kind: "connector" },
    { id: "b3_corridor", floor: 1, name: "B3南廊", shortName: "B3南廊", displayName: "B3南廊", xMin: -6.80, xMax: 6.80, zMin: 5.00, zMax: 7.80, labelX: 0.0, labelZ: 6.40, kind: "corridor" },
    { id: "b3_corridor", floor: 1, name: "B3西廊北", shortName: "B3西廊", displayName: "", xMin: -6.80, xMax: -4.00, zMin: -5.00, zMax: -1.00, labelX: -5.40, labelZ: -3.00, kind: "corridor" },
    { id: "b3_corridor", floor: 1, name: "B3西廊南", shortName: "B3西廊", displayName: "B3西廊", xMin: -6.80, xMax: -4.00, zMin: -1.00, zMax: 5.00, labelX: -5.40, labelZ: 3.15, kind: "corridor" },
    { id: "b3_corridor", floor: 1, name: "B3北廊", shortName: "B3北廊", displayName: "B3北廊", xMin: -6.80, xMax: 6.80, zMin: -7.80, zMax: -5.00, labelX: 0.0, labelZ: -6.40, kind: "corridor" },
    { id: "b3_corridor", floor: 1, name: "B3东廊", shortName: "B3东廊", displayName: "B3东廊", xMin: 4.00, xMax: 6.80, zMin: -5.00, zMax: 5.00, labelX: 5.40, labelZ: 0.0, kind: "corridor" },
    { id: "b3_pump_room", floor: 1, name: "排涝泵房", shortName: "泵房", xMin: -4.00, xMax: 4.00, zMin: 0.40, zMax: 5.00, labelX: 0.0, labelZ: 2.70, kind: "room" },
    { id: "b3_old_morgue", floor: 1, name: "1996旧冷库", shortName: "旧冷库", displayLines: ["1996", "旧冷库"], xMin: -4.00, xMax: 4.00, zMin: -5.00, zMax: 0.40, labelX: 0.0, labelZ: -2.30, kind: "room" },
    { id: "b3_ash_vault", floor: 1, name: "骨灰窖暗道", shortName: "骨灰窖", displayLines: ["骨灰窖", "暗道"], xMin: -11.80, xMax: -6.80, zMin: -4.80, zMax: 3.60, labelX: -9.30, labelZ: -0.60, kind: "room" },
    { id: "b2_b3_stairwell", floor: 1, name: "↑B2步梯", shortName: "↑B2梯", shortLines: ["↑B2", "梯"], displayLines: ["↑B2", "步梯"], xMin: 6.80, xMax: 10.60, zMin: -7.80, zMax: -2.00, labelX: 8.70, labelZ: -4.90, kind: "connector" },
    { id: "b2_b3_elevator", floor: 1, name: "运尸货梯", shortName: "货梯", displayLines: ["运尸", "货梯"], xMin: 6.80, xMax: 9.60, zMin: 5.00, zMax: 7.80, labelX: 8.20, labelZ: 6.40, kind: "connector" }
  ];

  var DOOR_MARKERS = [
    { id: "D_BOOTH", floor: 0, x: 0.00, z: 7.80, axis: "x", w: 1.20 },
    { id: "D_COLD_MAIN", floor: 0, x: 2.30, z: -5.00, axis: "x", w: 1.80 },
    { id: "D_WASH_SOUTH", floor: 0, x: -2.20, z: 5.00, axis: "x", w: 1.20 },
    { id: "D_COLD_WASH", floor: 0, x: 2.20, z: 0.50, axis: "x", w: 1.20 },
    { id: "D_SHUTTER_SE", floor: 0, x: 3.88, z: 6.40, axis: "z", w: 2.56, isShutter: true },
    { id: "D_WASH_EAST", floor: 0, x: 4.00, z: 2.80, axis: "z", w: 1.20 },
    { id: "D_FAREWELL_SOUTH", floor: 0, x: -6.80, z: 2.40, axis: "z", w: 1.60 },
    { id: "D_FAREWELL_NORTH", floor: 0, x: -6.80, z: -2.80, axis: "z", w: 1.20 },
    { id: "D_SHUTTER_NE", floor: 0, x: 3.88, z: -6.40, axis: "z", w: 2.56, isShutter: true },
    { id: "D_FURNACE_MAIN", floor: 0, x: -5.20, z: -7.80, axis: "x", w: 2.00 },
    { id: "D_STAIR_HATCH", floor: 0, x: -0.15, z: -13.40, axis: "x", w: 1.30 },
    { id: "D_ARCHIVE_DOOR", floor: 0, x: 6.80, z: 1.20, axis: "z", w: 1.20 },
    { id: "D_B2_STAIR", floor: 0, x: 6.80, z: -6.90, axis: "z", w: 1.20 },
    { id: "D_B2_ELEVATOR", floor: 0, x: 6.80, z: 6.40, axis: "z", w: 1.60 },
    { id: "D_B3_ELEVATOR", floor: 1, x: 6.80, z: 6.40, axis: "z", w: 1.60 },
    { id: "D_B3_PUMP", floor: 1, x: 0.00, z: 5.00, axis: "x", w: 1.30 },
    { id: "D_B3_OLD_MORGUE", floor: 1, x: 0.00, z: -5.00, axis: "x", w: 1.40 },
    { id: "D_B3_ASH_VAULT", floor: 1, x: -6.80, z: 1.60, axis: "z", w: 1.20 },
    { id: "D_B3_TUNNEL_EXIT", floor: 1, x: -6.80, z: -3.40, axis: "z", w: 1.20 },
    { id: "D_B3_SHUTTER", floor: 1, x: -5.40, z: -1.00, axis: "x", w: 2.50, isShutter: true }
  ];

  var NAV_NODES = {
    booth_center: { id: "booth_center", zone: "guard_booth", floor: 0, x: 0.00, y: 0, z: 9.75 },
    booth_door_in: { id: "booth_door_in", zone: "guard_booth", floor: 0, x: 0.00, y: 0, z: 8.55 },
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
    cor_n_ne_e: { id: "cor_n_ne_e", zone: "corridor_b2", sub: "C_NORTH_E", floor: 0, x: 5.40, y: 0, z: -6.60 },
    cor_e_wash: { id: "cor_e_wash", zone: "corridor_b2", sub: "C_EAST", floor: 0, x: 5.40, y: 0, z: 2.80 },
    cor_e_arch: { id: "cor_e_arch", zone: "corridor_b2", sub: "C_EAST", floor: 0, x: 5.40, y: 0, z: 1.20 },
    cor_e_mid: { id: "cor_e_mid", zone: "corridor_b2", sub: "C_EAST", floor: 0, x: 5.40, y: 0, z: -2.20 },
    cold_door_in: { id: "cold_door_in", zone: "cold_storage", floor: 0, x: 2.30, y: 0, z: -4.15 },
    cold_center: { id: "cold_center", zone: "cold_storage", floor: 0, x: 1.50, y: 0, z: -2.20 },
    cold_west: { id: "cold_west", zone: "cold_storage", floor: 0, x: -0.45, y: 0, z: -2.20 },
    cold_south_door: { id: "cold_south_door", zone: "cold_storage", floor: 0, x: 2.20, y: 0, z: -0.25 },
    wash_south_in: { id: "wash_south_in", zone: "autopsy_wash", floor: 0, x: -2.20, y: 0, z: 4.10 },
    wash_center: { id: "wash_center", zone: "autopsy_wash", floor: 0, x: -0.60, y: 0, z: 2.55 },
    wash_north_door: { id: "wash_north_door", zone: "autopsy_wash", floor: 0, x: 2.20, y: 0, z: 1.35 },
    wash_east_in: { id: "wash_east_in", zone: "autopsy_wash", floor: 0, x: 3.15, y: 0, z: 2.80 },
    fare_south_in: { id: "fare_south_in", zone: "farewell_hall", floor: 0, x: -7.75, y: 0, z: 2.40 },
    fare_center: { id: "fare_center", zone: "farewell_hall", floor: 0, x: -8.10, y: 0, z: 0.00 },
    fare_north_in: { id: "fare_north_in", zone: "farewell_hall", floor: 0, x: -7.75, y: 0, z: -2.80 },
    furn_door_in: { id: "furn_door_in", zone: "furnace_room", floor: 0, x: -5.20, y: 0, z: -8.65 },
    furn_center: { id: "furn_center", zone: "furnace_room", floor: 0, x: -4.40, y: 0, z: -10.35 },
    furn_east: { id: "furn_east", zone: "furnace_room", floor: 0, x: -0.65, y: 0, z: -11.35 },
    furn_hatch_in: { id: "furn_hatch_in", zone: "furnace_room", floor: 0, x: -0.15, y: 0, z: -12.60 },
    furn_stair_out: { id: "furn_stair_out", zone: "furnace_room", floor: 0, x: -0.15, y: 0, z: -14.05 },
    archive_in: { id: "archive_in", zone: "archive_room", floor: 0, x: 7.80, y: 0, z: 1.20 },
    archive_center: { id: "archive_center", zone: "archive_room", floor: 0, x: 9.85, y: 0, z: 1.50 },
    stair_b2_top: { id: "stair_b2_top", zone: "b2_b3_stairwell", floor: 0, x: 7.75, y: 0, z: -6.90 },
    stair_f1_mid: { id: "stair_f1_mid", zone: "b2_b3_stairwell", floor: 0, x: 7.75, y: -1.05, z: -4.65 },
    stair_mid_w: { id: "stair_mid_w", zone: "b2_b3_stairwell", floor: 0, x: 7.75, y: -2.10, z: -2.65 },
    stair_mid_e: { id: "stair_mid_e", zone: "b2_b3_stairwell", floor: 1, x: 9.65, y: -2.10, z: -2.65 },
    stair_f2_mid: { id: "stair_f2_mid", zone: "b2_b3_stairwell", floor: 1, x: 9.65, y: -3.15, z: -4.65 },
    stair_b3_bot_e: { id: "stair_b3_bot_e", zone: "b2_b3_stairwell", floor: 1, x: 9.65, y: B3_FLOOR_Y, z: -6.90 },
    stair_b3_bot_w: { id: "stair_b3_bot_w", zone: "b2_b3_stairwell", floor: 1, x: 7.75, y: B3_FLOOR_Y, z: -6.90 },
    elev_b2_in: { id: "elev_b2_in", zone: "b2_b3_elevator", floor: 0, x: 8.10, y: 0, z: 6.40 },
    elev_b3_in: { id: "elev_b3_in", zone: "b2_b3_elevator", floor: 1, x: 8.10, y: B3_FLOOR_Y, z: 6.40 },
    b3_cor_ne: { id: "b3_cor_ne", zone: "b3_corridor", sub: "B3_NORTH", floor: 1, x: 5.40, y: B3_FLOOR_Y, z: -6.40 },
    b3_cor_n_mid: { id: "b3_cor_n_mid", zone: "b3_corridor", sub: "B3_NORTH", floor: 1, x: 0.00, y: B3_FLOOR_Y, z: -6.40 },
    b3_cor_nw: { id: "b3_cor_nw", zone: "b3_corridor", sub: "B3_NORTH", floor: 1, x: -5.40, y: B3_FLOOR_Y, z: -6.40 },
    b3_cor_w_n: { id: "b3_cor_w_n", zone: "b3_corridor", sub: "B3_WEST_N", floor: 1, x: -5.40, y: B3_FLOOR_Y, z: -3.40 },
    b3_cor_w_shutter_n: { id: "b3_cor_w_shutter_n", zone: "b3_corridor", sub: "B3_WEST_N", floor: 1, x: -5.40, y: B3_FLOOR_Y, z: -1.75 },
    b3_cor_w_shutter_s: { id: "b3_cor_w_shutter_s", zone: "b3_corridor", sub: "B3_WEST_S", floor: 1, x: -5.40, y: B3_FLOOR_Y, z: -0.25 },
    b3_cor_w_s: { id: "b3_cor_w_s", zone: "b3_corridor", sub: "B3_WEST_S", floor: 1, x: -5.40, y: B3_FLOOR_Y, z: 1.60 },
    b3_cor_sw: { id: "b3_cor_sw", zone: "b3_corridor", sub: "B3_SOUTH", floor: 1, x: -5.40, y: B3_FLOOR_Y, z: 6.40 },
    b3_cor_s_pump: { id: "b3_cor_s_pump", zone: "b3_corridor", sub: "B3_SOUTH", floor: 1, x: 0.00, y: B3_FLOOR_Y, z: 6.40 },
    b3_cor_se: { id: "b3_cor_se", zone: "b3_corridor", sub: "B3_SOUTH", floor: 1, x: 5.40, y: B3_FLOOR_Y, z: 6.40 },
    b3_cor_e_s: { id: "b3_cor_e_s", zone: "b3_corridor", sub: "B3_EAST", floor: 1, x: 5.40, y: B3_FLOOR_Y, z: 3.20 },
    b3_cor_e_mid: { id: "b3_cor_e_mid", zone: "b3_corridor", sub: "B3_EAST", floor: 1, x: 5.40, y: B3_FLOOR_Y, z: 0.00 },
    b3_cor_e_n: { id: "b3_cor_e_n", zone: "b3_corridor", sub: "B3_EAST", floor: 1, x: 5.40, y: B3_FLOOR_Y, z: -3.20 },
    b3_pump_in: { id: "b3_pump_in", zone: "b3_pump_room", floor: 1, x: 0.00, y: B3_FLOOR_Y, z: 4.10 },
    b3_pump_center: { id: "b3_pump_center", zone: "b3_pump_room", floor: 1, x: 0.00, y: B3_FLOOR_Y, z: 2.50 },
    b3_pump_zhou: { id: "b3_pump_zhou", zone: "b3_pump_room", floor: 1, x: -2.50, y: B3_FLOOR_Y, z: 2.05 },
    b3_pump_east: { id: "b3_pump_east", zone: "b3_pump_room", floor: 1, x: 2.60, y: B3_FLOOR_Y, z: 3.85 },
    b3_old_in: { id: "b3_old_in", zone: "b3_old_morgue", floor: 1, x: 0.00, y: B3_FLOOR_Y, z: -4.10 },
    b3_old_center: { id: "b3_old_center", zone: "b3_old_morgue", floor: 1, x: 0.00, y: B3_FLOOR_Y, z: -2.30 },
    b3_ash_s_in: { id: "b3_ash_s_in", zone: "b3_ash_vault", floor: 1, x: -8.10, y: B3_FLOOR_Y, z: 1.60 },
    b3_ash_center: { id: "b3_ash_center", zone: "b3_ash_vault", floor: 1, x: -8.80, y: B3_FLOOR_Y, z: -0.60 },
    b3_ash_n_in: { id: "b3_ash_n_in", zone: "b3_ash_vault", floor: 1, x: -8.10, y: B3_FLOOR_Y, z: -3.40 }
  };

  var NAV_EDGES = [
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
    { a: "cor_s_se_e", b: "elev_b2_in", elevatorGate: true },
    { a: "elev_b2_in", b: "elev_b3_in", elevatorShaft: true },
    { a: "elev_b3_in", b: "b3_cor_se", elevatorGate: true },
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
    { a: "furn_east", b: "furn_hatch_in" },
    { a: "furn_hatch_in", b: "furn_stair_out", doorId: "D_STAIR_HATCH" },
    { a: "b3_cor_ne", b: "b3_cor_n_mid" },
    { a: "b3_cor_n_mid", b: "b3_cor_nw" },
    { a: "b3_cor_nw", b: "b3_cor_w_n" },
    { a: "b3_cor_w_n", b: "b3_cor_w_shutter_n" },
    { a: "b3_cor_w_shutter_n", b: "b3_cor_w_shutter_s", doorId: "D_B3_SHUTTER" },
    { a: "b3_cor_w_shutter_s", b: "b3_cor_w_s" },
    { a: "b3_cor_w_s", b: "b3_cor_sw" },
    { a: "b3_cor_sw", b: "b3_cor_s_pump" },
    { a: "b3_cor_s_pump", b: "b3_cor_se" },
    { a: "b3_cor_se", b: "b3_cor_e_s" },
    { a: "b3_cor_e_s", b: "b3_cor_e_mid" },
    { a: "b3_cor_e_mid", b: "b3_cor_e_n" },
    { a: "b3_cor_e_n", b: "b3_cor_ne" },
    { a: "b3_cor_s_pump", b: "b3_pump_in", doorId: "D_B3_PUMP" },
    { a: "b3_pump_in", b: "b3_pump_center" },
    { a: "b3_pump_center", b: "b3_pump_zhou" },
    { a: "b3_pump_in", b: "b3_pump_east" },
    { a: "b3_pump_center", b: "b3_pump_east" },
    { a: "b3_cor_n_mid", b: "b3_old_in", doorId: "D_B3_OLD_MORGUE" },
    { a: "b3_old_in", b: "b3_old_center" },
    { a: "b3_cor_w_s", b: "b3_ash_s_in", doorId: "D_B3_ASH_VAULT" },
    { a: "b3_ash_s_in", b: "b3_ash_center" },
    { a: "b3_ash_center", b: "b3_ash_n_in" },
    { a: "b3_ash_n_in", b: "b3_cor_w_n", doorId: "D_B3_TUNNEL_EXIT" }
  ];

  var ROOM_RECTS_BY_FLOOR = [[], []];
  for (var rrIdx = 0; rrIdx < ROOM_RECTS.length; rrIdx++) {
    var rrItem = ROOM_RECTS[rrIdx];
    ROOM_RECTS_BY_FLOOR[rrItem.floor === 1 ? 1 : 0].push(rrItem);
  }

  var DOOR_MARKERS_BY_FLOOR = [[], []];
  for (var dmIdx = 0; dmIdx < DOOR_MARKERS.length; dmIdx++) {
    var dmItem = DOOR_MARKERS[dmIdx];
    DOOR_MARKERS_BY_FLOOR[dmItem.floor === 1 ? 1 : 0].push(dmItem);
  }

  var NODE_KEYS = Object.keys(NAV_NODES);
  var NODE_COUNT = NODE_KEYS.length;
  var NODE_LIST = new Array(NODE_COUNT);
  var NODE_INDEX = {};
  var STATIC_ADJ = new Array(NODE_COUNT);
  for (var ni = 0; ni < NODE_COUNT; ni++) {
    var nk = NODE_KEYS[ni];
    NODE_LIST[ni] = NAV_NODES[nk];
    NODE_INDEX[nk] = ni;
    STATIC_ADJ[ni] = [];
  }
  for (var ei = 0; ei < NAV_EDGES.length; ei++) {
    var edSpec = NAV_EDGES[ei];
    var idxA = NODE_INDEX[edSpec.a];
    var idxB = NODE_INDEX[edSpec.b];
    if (typeof idxA !== "number" || typeof idxB !== "number") continue;
    var nodeA = NODE_LIST[idxA];
    var nodeB = NODE_LIST[idxB];
    var baseW = Math.hypot(nodeB.x - nodeA.x, nodeB.z - nodeA.z, (nodeB.y - nodeA.y) * 0.6);
    var edgeFwd = {
      to: idxB,
      w: baseW,
      doorId: edSpec.doorId || null,
      elevatorGate: Boolean(edSpec.elevatorGate),
      elevatorShaft: Boolean(edSpec.elevatorShaft)
    };
    var edgeRev = {
      to: idxA,
      w: baseW,
      doorId: edSpec.doorId || null,
      elevatorGate: Boolean(edSpec.elevatorGate),
      elevatorShaft: Boolean(edSpec.elevatorShaft)
    };
    STATIC_ADJ[idxA].push(edgeFwd);
    STATIC_ADJ[idxB].push(edgeRev);
  }

  var SUB_MAP = {
    "南廊西": "C_SOUTH_W",
    "南廊东": "C_SOUTH_E",
    "西廊": "C_WEST",
    "北廊西": "C_NORTH_W",
    "北廊东": "C_NORTH_E",
    "东廊": "C_EAST",
    "B3南廊": "B3_SOUTH",
    "B3西廊北": "B3_WEST_N",
    "B3西廊南": "B3_WEST_S",
    "B3北廊": "B3_NORTH",
    "B3东廊": "B3_EAST"
  };

  var START_IDX = NODE_COUNT;
  var GOAL_IDX = NODE_COUNT + 1;
  var TOTAL_VERTS = NODE_COUNT + 2;
  var dijkDist = new Float64Array(TOTAL_VERTS);
  var dijkPrev = new Int16Array(TOTAL_VERTS);
  var dijkVisited = new Uint8Array(TOTAL_VERTS);
  var goalHookWeights = new Float64Array(NODE_COUNT);

  var staticFloorplanCache = {};
  var canvasRenderState = typeof WeakMap === "function" ? new WeakMap() : null;
  var scratchFloorPts = [];

  var ROOM_LABELS = {
    guard_booth: "值班监控室",
    corridor_b2: "B2 环形冷廊",
    cold_storage: "一号冷藏停尸库",
    autopsy_wash: "解剖洗消间",
    farewell_hall: "旧告别厅",
    furnace_room: "丙号焚化炉室",
    archive_room: "东翼旧档证物室",
    b2_b3_stairwell: "B2—B3 折返步梯井",
    b2_b3_elevator: "重型运尸货梯井",
    b3_corridor: "B3 深层排污管廊",
    b3_pump_room: "B3 深井排涝泵房",
    b3_old_morgue: "B3 1996 封存旧冷库",
    b3_ash_vault: "B3 骨灰窖与暗道"
  };

  var TARGET_FALLBACKS = {
    booth_logbook: { x: -1.10, y: 1.05, z: 8.62, standX: -1.10, standY: 0, standZ: 9.55, roomId: "guard_booth", floor: 0 },
    booth_crt: { x: -1.75, y: 1.24, z: 8.48, standX: -1.75, standY: 0, standZ: 9.60, roomId: "guard_booth", floor: 0 },
    booth_keybox: { x: -2.86, y: 1.48, z: 8.10, standX: -2.55, standY: 0, standZ: 9.45, roomId: "guard_booth", floor: 0 },
    booth_breaker: { x: 2.98, y: 1.48, z: 9.60, standX: 1.75, standY: 0, standZ: 9.60, roomId: "guard_booth", floor: 0 },
    booth_mag_lock: { x: 0.72, y: 1.38, z: 7.95, standX: 0.45, standY: 0, standZ: 8.95, roomId: "guard_booth", floor: 0 },
    D_COLD_MAIN: { x: 2.30, y: 1.45, z: -5.00, standX: 2.30, standY: 0, standZ: -6.20, roomId: "corridor_b2", floor: 0 },
    cold_freon_valve: { x: -0.60, y: 1.42, z: -4.82, standX: -0.60, standY: 0, standZ: -3.55, roomId: "cold_storage", floor: 0 },
    cold_inner_bolt: { x: 1.32, y: 1.28, z: -4.86, standX: 1.65, standY: 0, standZ: -4.00, roomId: "cold_storage", floor: 0 },
    cold_probe_kit: { x: 1.45, y: 0.96, z: -2.20, standX: 1.45, standY: 0, standZ: -2.55, roomId: "cold_storage", floor: 0 },
    cold_wash_key: { x: -1.35, y: 0.45, z: -4.35, standX: -0.65, standY: 0, standZ: -4.35, roomId: "cold_storage", floor: 0 },
    cold_gurney: { x: 1.45, y: 0.96, z: -2.20, standX: 1.55, standY: 0, standZ: -2.20, roomId: "cold_storage", floor: 0 },
    D_WASH_SOUTH: { x: -2.20, y: 1.40, z: 5.00, standX: -2.20, standY: 0, standZ: 6.20, roomId: "corridor_b2", floor: 0 },
    wash_drain_grate: { x: 1.80, y: 0.15, z: 3.60, standX: 1.80, standY: 0, standZ: 2.65, roomId: "autopsy_wash", floor: 0 },
    wash_mirror_tray: { x: -1.45, y: 0.95, z: 0.94, standX: -1.45, standY: 0, standZ: 2.05, roomId: "autopsy_wash", floor: 0 },
    wash_uv_dock: { x: -0.55, y: 0.98, z: 0.94, standX: -0.55, standY: 0, standZ: 2.05, roomId: "autopsy_wash", floor: 0 },
    wash_med_cabinet: { x: -3.72, y: 1.46, z: 3.20, standX: -2.45, standY: 0, standZ: 3.20, roomId: "autopsy_wash", floor: 0 },
    D_ARCHIVE_DOOR: { x: 6.80, y: 1.40, z: 1.20, standX: 5.55, standY: 0, standZ: 1.20, roomId: "corridor_b2", floor: 0 },
    archive_tape_deck: { x: 9.80, y: 0.88, z: -0.25, standX: 9.80, standY: 0, standZ: 0.95, roomId: "archive_room", floor: 0 },
    archive_dossier_box: { x: 11.65, y: 0.90, z: 1.50, standX: 10.35, standY: 0, standZ: 1.50, roomId: "archive_room", floor: 0 },
    archive_side_clue: { x: 11.62, y: 0.89, z: 3.35, standX: 10.35, standY: 0, standZ: 3.35, roomId: "archive_room", floor: 0 },
    D_B2_STAIR: { x: 6.80, y: 1.40, z: -6.90, standX: 5.55, standY: 0, standZ: -6.90, roomId: "corridor_b2", floor: 0 },
    D_B2_ELEVATOR: { x: 6.80, y: 1.40, z: 6.40, standX: 5.55, standY: 0, standZ: 6.40, roomId: "corridor_b2", floor: 0 },
    b2_elev_call: { x: 6.66, y: 1.32, z: 5.25, standX: 5.55, standY: 0, standZ: 5.45, roomId: "corridor_b2", floor: 0 },
    D_B3_ELEVATOR: { x: 6.80, y: B3_FLOOR_Y + 1.40, z: 6.40, standX: 5.55, standY: B3_FLOOR_Y, standZ: 6.40, roomId: "b3_corridor", floor: 1 },
    b3_elev_call: { x: 6.66, y: B3_FLOOR_Y + 1.32, z: 5.25, standX: 5.55, standY: B3_FLOOR_Y, standZ: 5.45, roomId: "b3_corridor", floor: 1 },
    elevator_controls: { x: 9.22, y: B3_FLOOR_Y + 1.35, z: 5.60, standX: 8.10, standY: B3_FLOOR_Y, standZ: 6.20, roomId: "b2_b3_elevator", floor: 1 },
    D_B3_PUMP: { x: 0.00, y: B3_FLOOR_Y + 1.40, z: 5.00, standX: 0.00, standY: B3_FLOOR_Y, standZ: 6.20, roomId: "b3_corridor", floor: 1 },
    b3_zhou_grate: { x: -2.50, y: B3_FLOOR_Y + 1.15, z: 0.72, standX: -2.50, standY: B3_FLOOR_Y, standZ: 2.05, roomId: "b3_pump_room", floor: 1 },
    b3_diesel_gen: { x: 1.72, y: B3_FLOOR_Y + 1.10, z: 2.35, standX: 0.60, standY: B3_FLOOR_Y, standZ: 2.35, roomId: "b3_pump_room", floor: 1 },
    b3_lift_breaker: { x: 3.80, y: B3_FLOOR_Y + 1.45, z: 3.85, standX: 2.60, standY: B3_FLOOR_Y, standZ: 3.85, roomId: "b3_pump_room", floor: 1 },
    D_B3_OLD_MORGUE: { x: 0.00, y: B3_FLOOR_Y + 1.40, z: -5.00, standX: 0.00, standY: B3_FLOOR_Y, standZ: -6.20, roomId: "b3_corridor", floor: 1 },
    b3_drawer_07: { x: -2.90, y: B3_FLOOR_Y + 1.15, z: -2.30, standX: -1.55, standY: B3_FLOOR_Y, standZ: -2.30, roomId: "b3_old_morgue", floor: 1 },
    b3_tape_zhou: { x: 2.45, y: B3_FLOOR_Y + 0.90, z: -2.30, standX: 1.20, standY: B3_FLOOR_Y, standZ: -2.30, roomId: "b3_old_morgue", floor: 1 },
    D_B3_ASH_VAULT: { x: -6.80, y: B3_FLOOR_Y + 1.40, z: 1.60, standX: -5.55, standY: B3_FLOOR_Y, standZ: 1.60, roomId: "b3_corridor", floor: 1 },
    D_B3_TUNNEL_EXIT: { x: -6.80, y: B3_FLOOR_Y + 1.40, z: -3.40, standX: -5.55, standY: B3_FLOOR_Y, standZ: -3.40, roomId: "b3_corridor", floor: 1 },
    b3_origin_urn: { x: -10.85, y: B3_FLOOR_Y + 1.08, z: -0.60, standX: -9.50, standY: B3_FLOOR_Y, standZ: -0.60, roomId: "b3_ash_vault", floor: 1 },
    b3_ash_note: { x: -10.52, y: B3_FLOOR_Y + 0.89, z: -3.10, standX: -9.35, standY: B3_FLOOR_Y, standZ: -3.10, roomId: "b3_ash_vault", floor: 1 },
    b3_stair_up: { x: 7.75, y: B3_FLOOR_Y + 1.10, z: -6.90, standX: 7.75, standY: B3_FLOOR_Y, standZ: -6.90, roomId: "b2_b3_stairwell", floor: 1 },
    D_FAREWELL_SOUTH: { x: -6.80, y: 1.42, z: 2.40, standX: -5.50, standY: 0, standZ: 2.40, roomId: "corridor_b2", floor: 0 },
    farewell_intercom: { x: -6.96, y: 1.42, z: 0.20, standX: -8.05, standY: 0, standZ: 0.20, roomId: "farewell_hall", floor: 0 },
    farewell_stamp_drawer: { x: -10.35, y: 0.72, z: 0.95, standX: -9.20, standY: 0, standZ: 0.95, roomId: "farewell_hall", floor: 0 },
    farewell_brazier: { x: -8.80, y: 0.85, z: 0.00, standX: -7.75, standY: 0, standZ: 0.00, roomId: "farewell_hall", floor: 0 },
    D_FURNACE_MAIN: { x: -5.20, y: 1.45, z: -7.80, standX: -5.20, standY: 0, standZ: -6.45, roomId: "corridor_b2", floor: 0 },
    furnace_rails: { x: -5.20, y: 1.15, z: -10.40, standX: -5.20, standY: 0, standZ: -8.80, roomId: "furnace_room", floor: 0 },
    furnace_valve_a: { x: -9.35, y: 1.42, z: -10.40, standX: -8.00, standY: 0, standZ: -10.40, roomId: "furnace_room", floor: 0 },
    furnace_valve_b: { x: 0.55, y: 1.42, z: -10.40, standX: -0.85, standY: 0, standZ: -10.40, roomId: "furnace_room", floor: 0 },
    furnace_ignition: { x: -2.85, y: 1.25, z: -10.90, standX: -3.55, standY: 0, standZ: -10.05, roomId: "furnace_room", floor: 0 },
    D_STAIR_HATCH: { x: -0.15, y: 1.45, z: -13.40, standX: -0.15, standY: 0, standZ: -12.20, roomId: "furnace_room", floor: 0 },
    stair_exit: { x: -0.15, y: 1.35, z: -14.10, standX: -0.15, standY: 0, standZ: -14.00, roomId: "furnace_room", floor: 0 },
    drawer_01: { x: -2.10, y: 1.20, z: -3.80, standX: -0.55, standY: 0, standZ: -3.80, roomId: "cold_storage", floor: 0 },
    drawer_02: { x: -2.10, y: 1.20, z: -2.50, standX: -0.55, standY: 0, standZ: -2.50, roomId: "cold_storage", floor: 0 },
    drawer_03: { x: -2.10, y: 1.20, z: -1.20, standX: -0.55, standY: 0, standZ: -1.20, roomId: "cold_storage", floor: 0 },
    drawer_04: { x: -2.10, y: 0.65, z: -3.80, standX: -0.55, standY: 0, standZ: -3.80, roomId: "cold_storage", floor: 0 },
    drawer_05: { x: -2.10, y: 0.65, z: -2.50, standX: -0.55, standY: 0, standZ: -2.50, roomId: "cold_storage", floor: 0 },
    drawer_06: { x: -2.10, y: 0.65, z: -1.20, standX: -0.55, standY: 0, standZ: -1.20, roomId: "cold_storage", floor: 0 }
  };

  function dist2D(ax, az, bx, bz) {
    return Math.hypot(bx - ax, bz - az);
  }

  function hasItem(state, itemId) {
    return Boolean(state && Array.isArray(state.inventory) && state.inventory.indexOf(itemId) !== -1);
  }

  function drawerIdToInteractId(drId) {
    var num = String(drId || "#01").replace("#", "").padStart(2, "0");
    return "drawer_" + num;
  }

  function isDrawerForensicInspected(ds) {
    if (!ds) return false;
    return Boolean(ds.checkedAnkle || ds.checkedUv || ds.checkedMirror || ds.checkedTemp || ds.checkedAuscultation);
  }

  function countInspectedDrawersCompat(state) {
    var StorySpec = root.StorySpec;
    if (StorySpec && typeof StorySpec.countInspectedDrawers === "function") {
      return StorySpec.countInspectedDrawers(state);
    }
    var order = ["#01", "#02", "#03", "#04", "#05", "#06"];
    var cnt = 0;
    for (var i = 0; i < order.length; i++) {
      var ds = state && state.drawers ? state.drawers[order[i]] : null;
      if (isDrawerForensicInspected(ds)) cnt += 1;
    }
    return cnt;
  }

  function pickNextUninspectedDrawer(state) {
    var order = ["#01", "#02", "#03", "#04", "#05", "#06"];
    for (var i = 0; i < order.length; i++) {
      var ds = state && state.drawers ? state.drawers[order[i]] : null;
      if (!isDrawerForensicInspected(ds)) return order[i];
    }
    return "#01";
  }

  function pickIncompleteDrawerIds(state) {
    var StorySpec = root.StorySpec;
    if (StorySpec && typeof StorySpec.getIncompleteDrawerIds === "function") {
      return StorySpec.getIncompleteDrawerIds(state);
    }
    var order = ["#01", "#02", "#03", "#04", "#05", "#06"];
    var out = [];
    for (var i = 0; i < order.length; i++) {
      var ds = state && state.drawers ? state.drawers[order[i]] : null;
      if (!ds || !ds.checkedAnkle || !ds.checkedUv || !ds.checkedMirror || !ds.checkedTemp || !ds.checkedAuscultation) {
        out.push(order[i]);
      }
    }
    return out;
  }

  function resolveNextObjectiveCore(state, fear, opts) {
    opts = opts || {};
    var f = (state && state.flags) || {};
    var doors = (state && state.doors) || {};
    var br = (state && state.breaker) || {};
    var pushingGurney = Boolean(opts.pushingGurney);
    var curRoom = (state && state.currentRoom) || "guard_booth";
    var curFloor = typeof state.floor === "number" ? state.floor : 0;

    if (fear && fear.activeChase && fear.activeChase.active) {
      var cid = fear.activeChase.id;
      if (cid === "CHASE_1_ARCHIVE") {
        return {
          interactId: "booth_mag_lock",
          label: "【追逐逃亡】全速冲回值班监控室拍下电磁门锁甩脱追兵！",
          shortLabel: "值班室电磁锁",
          roomId: "guard_booth",
          floor: 0,
          urgent: true,
          chase: true
        };
      }
      if (cid === "CHASE_2_PUMP_LIFT") {
        if (!f.elevatorPowered) {
          return {
            interactId: "b3_lift_breaker",
            label: "【追逐逃亡】甩开黑水怨煞！冲向泵房东南墙合上【货梯主供电闸】！",
            shortLabel: "货梯主闸",
            roomId: "b3_pump_room",
            floor: 1,
            urgent: true,
            chase: true
          };
        }
        var b3GateOpen = Boolean(doors.D_B3_ELEVATOR && !doors.D_B3_ELEVATOR.locked && doors.D_B3_ELEVATOR.open);
        if (curRoom !== "b2_b3_elevator" && !b3GateOpen) {
          return {
            interactId: "D_B3_ELEVATOR",
            label: "【追逐逃亡】狂奔至 B3 东南角冲入【重型运尸货梯】！",
            shortLabel: "重型货梯",
            roomId: "b3_corridor",
            floor: 1,
            urgent: true,
            chase: true
          };
        }
        return {
          interactId: "elevator_controls",
          label: curRoom === "b2_b3_elevator"
            ? "【追逐逃亡】按 [E] 拍下轿厢升梯按钮强升回 B2！"
            : "【追逐逃亡】冲入敞开的【重型运尸货梯】按 [E] 升回 B2！",
          shortLabel: "启动升梯",
          roomId: "b2_b3_elevator",
          floor: 1,
          urgent: true,
          chase: true
        };
      }
      if (cid === "CHASE_3_OLD_MORGUE") {
        if (curFloor === 1 && curRoom !== "b3_ash_vault" && !f.chase3EnteredVault) {
          return {
            interactId: "D_B3_ASH_VAULT",
            label: "【追逐逃亡】钻入西侧【骨灰窖暗道】并可在西廊摔下防火卷帘阻敌！",
            shortLabel: "骨灰窖暗道",
            roomId: "b3_corridor",
            floor: 1,
            urgent: true,
            chase: true
          };
        }
        return {
          interactId: "D_B2_STAIR",
          label: "【追逐逃亡】沿 B3 东北角【折返步梯井】狂奔逃回 B2！",
          shortLabel: "冲上 B2 步梯",
          roomId: curFloor === 1 ? "b2_b3_stairwell" : "corridor_b2",
          floor: 0,
          urgent: true,
          chase: true
        };
      }
      if (cid === "CHASE_4_FINAL_ESCAPE") {
        if (curFloor === 1) {
          return {
            interactId: "D_B2_STAIR",
            label: "【终局逃亡】两煞夹击！全速冲上 B3→B2 折返步梯井！",
            shortLabel: "冲上 B2 步梯",
            roomId: "b2_b3_stairwell",
            floor: 0,
            urgent: true,
            chase: true
          };
        }
        if (doors.D_STAIR_HATCH && (doors.D_STAIR_HATCH.locked || !doors.D_STAIR_HATCH.open)) {
          return {
            interactId: "D_STAIR_HATCH",
            label: "【终局逃亡】全速冲入丙号焚化炉室推开【破晓逃生步梯门】！",
            shortLabel: "破晓逃生门",
            roomId: "furnace_room",
            floor: 0,
            urgent: true,
            chase: true
          };
        }
        return {
          interactId: "stair_exit",
          label: "【终局逃亡】跨入破晓步梯逃离第四殡仪馆！",
          shortLabel: "破晓出口",
          roomId: "furnace_room",
          floor: 0,
          urgent: true,
          chase: true
        };
      }
    }

    if (state && state.cremationCompleted) {
      if (state.choices && state.choices.finalPurge === "purge_b3_urn" && !f.originUrnPurged) {
        return { interactId: "b3_origin_urn", label: "携丙炉余烬冲下 B3 骨灰窖彻底焚毁【1996 源头替命怨匣】！", shortLabel: "1996 源头怨匣", roomId: "b3_ash_vault", floor: 1, urgent: true };
      }
      if (doors.D_STAIR_HATCH && (doors.D_STAIR_HATCH.locked || !doors.D_STAIR_HATCH.open)) {
        return { interactId: "D_STAIR_HATCH", label: "奔向丙号炉东北角开启【应急逃生步梯门】！", shortLabel: "逃生步梯门", roomId: "furnace_room", floor: 0, urgent: true };
      }
      return { interactId: "stair_exit", label: "跨入【应急步梯通道】离开地下二层迎接破晓！", shortLabel: "逃生出口", roomId: "furnace_room", floor: 0, urgent: true };
    }

    if (state && state.gurneyInFurnace) {
      var pNowFast = Number(f.furnacePressureMPa) || 0;
      var StorySpecFast = root.StorySpec;
      var pMinFast = StorySpecFast && StorySpecFast.META ? StorySpecFast.META.furnaceTargetMinMPa : 0.40;
      var pMaxFast = StorySpecFast && StorySpecFast.META ? StorySpecFast.META.furnaceTargetMaxMPa : 0.48;
      var revoltFast = Boolean(fear && fear.furnaceRevolt && fear.furnaceRevolt.active);
      var doorSlammedFast = Boolean(f.furnaceDoorSlammed || (fear && fear.furnaceRevolt && fear.furnaceRevolt.doorSlammed));
      if (!doorSlammedFast && !revoltFast) {
        if (pNowFast < pMinFast) {
          return { interactId: "furnace_valve_a", label: "拧西墙【燃气主阀 A】加压至 0.40–0.48 MPa", shortLabel: "燃气阀 A", roomId: "furnace_room", floor: 0, urgent: true };
        }
        if (pNowFast > pMaxFast) {
          return { interactId: "furnace_valve_b", label: "拧东墙【排烟风门阀 B】泄压至 0.40–0.48 MPa", shortLabel: "排烟阀 B", roomId: "furnace_room", floor: 0, urgent: true };
        }
      }
      if (revoltFast) {
        if (!fear.furnaceRevolt.uvSuppressed) {
          return { interactId: "furnace_rails", label: "右键 / 长按 [U] 紫光爆闪压制炉口主煞！", shortLabel: "紫光压制", roomId: "furnace_room", floor: 0, urgent: true };
        }
        if (!doorSlammedFast) {
          return { interactId: "furnace_rails", label: "对准【丙号炉口】按 [E] 砸下铸铁炉门！", shortLabel: "砸下炉门", roomId: "furnace_room", floor: 0, urgent: true };
        }
        return { interactId: "furnace_ignition", label: "按 [E] 触发【双联锁点火台】轰燃 820°C！", shortLabel: "点火控制台", roomId: "furnace_room", floor: 0, urgent: true };
      }
      if (!doorSlammedFast) {
        return { interactId: "furnace_ignition", label: "按 [E] 确认稳压并启动【丙号炉封炉】", shortLabel: "启动封炉", roomId: "furnace_room", floor: 0, urgent: true };
      }
      return { interactId: "furnace_ignition", label: "按 [E] 触发【双联锁点火台】轰燃 820°C！", shortLabel: "点火控制台", roomId: "furnace_room", floor: 0, urgent: true };
    }

    if (f.furnaceDoorUnlocked) {
      if (!state.gurneyDrawerId) {
        var boundIdFast = state.boundSealDrawerId || state.hostDrawerId || "#04";
        return { interactId: drawerIdToInteractId(boundIdFast), label: "拉开已绑定冷柜 " + boundIdFast + " 移上接尸推车", shortLabel: "装车 " + boundIdFast, roomId: "cold_storage", floor: 0, urgent: true };
      }
      if (!pushingGurney && curRoom !== "furnace_room") {
        var gRoomFast = opts.gurneyRoomId || "cold_storage";
        return { interactId: "cold_gurney", label: "按 [E] 推起【装尸推车】送往丙号炉", shortLabel: "接尸推车", roomId: gRoomFast, floor: 0, urgent: true };
      }
      return { interactId: "furnace_rails", label: "将运尸推车推入【丙号焚化炉滑轨】", shortLabel: "炉口滑轨", roomId: "furnace_room", floor: 0, urgent: true };
    }

    if (!hasItem(state, "item_cold_key") && !f.coldKeyTaken) {
      if (!f.logbookRead) {
        return { interactId: "booth_logbook", label: "查阅桌面《交接台账》", shortLabel: "交接台账", roomId: "guard_booth", floor: 0, urgent: false };
      }
      if (!f.crtCheckedCams || f.crtCheckedCams.length === 0) {
        return { interactId: "booth_crt", label: "打开四路 CRT 监控确认报警", shortLabel: "CRT 监控", roomId: "guard_booth", floor: 0, urgent: false };
      }
      return { interactId: "booth_keybox", label: "从北墙钥匙盒取【一号冷库铜钥】", shortLabel: "冷库铜钥", roomId: "guard_booth", floor: 0, urgent: false };
    }

    if (doors.D_COLD_MAIN && doors.D_COLD_MAIN.locked) {
      return { interactId: "D_COLD_MAIN", label: "持铜钥开启【一号冷藏库大门】", shortLabel: "冷库大门", roomId: "corridor_b2", floor: 0, urgent: false };
    }

    if (!f.washDoorUnlocked) {
      if (!f.freonValveReset) {
        return { interactId: "cold_freon_valve", label: "拧紧北墙【氟利昂膨胀阀】恢复制冷", shortLabel: "氟利昂阀", roomId: "cold_storage", floor: 0, urgent: false };
      }
      if (!hasItem(state, "item_thermometer_stetho")) {
        return { interactId: "cold_probe_kit", label: "拾取推车上的【测温探针与听诊器】", shortLabel: "测温听诊器", roomId: "cold_storage", floor: 0, urgent: false };
      }
      if (!hasItem(state, "item_wash_key") && !f.washKeyTaken) {
        return { interactId: "cold_wash_key", label: "拾取冷柜旁【解剖洗消间钥匙】", shortLabel: "洗消间钥匙", roomId: "cold_storage", floor: 0, urgent: false };
      }
      return { interactId: "D_WASH_SOUTH", label: "返回南廊开启【解剖洗消间南门】", shortLabel: "洗消间南门", roomId: "corridor_b2", floor: 0, urgent: false };
    }

    if (!f.drainCleared) {
      return { interactId: "wash_drain_grate", label: "清理东南角【排污地漏】解除短路", shortLabel: "排污地漏", roomId: "autopsy_wash", floor: 0, urgent: false };
    }

    var auxPowered = Boolean(br.aux_uv_furnace && !br.overloaded);
    var uvReady = Boolean((hasItem(state, "item_uv_lamp") || f.uvLampTaken) && f.uvFirstCharged);
    if (!uvReady && !auxPowered) {
      return { interactId: "booth_breaker", label: "回值班室配电箱合上【BR-C 紫光供电】", shortLabel: "32A 配电箱", roomId: "guard_booth", floor: 0, urgent: false };
    }

    if (!uvReady) {
      return { interactId: "wash_uv_dock", label: "取得并给【365nm 紫外勘验灯】充满电", shortLabel: "紫光快充座", roomId: "autopsy_wash", floor: 0, urgent: false };
    }

    if (!f.cabinetOpened) {
      if (!hasItem(state, "item_laryngeal_mirror") && !f.mirrorTaken) {
        return { interactId: "wash_mirror_tray", label: "拾取洗手台【不锈钢口咽反光镜】", shortLabel: "口咽反光镜", roomId: "autopsy_wash", floor: 0, urgent: false };
      }
      return { interactId: "wash_med_cabinet", label: "紫光扫瓷砖读码并开启【四轮密码药柜】", shortLabel: "密码药柜", roomId: "autopsy_wash", floor: 0, urgent: false };
    }

    if (!f.dossier1996Taken) {
      if (doors.D_ARCHIVE_DOOR && doors.D_ARCHIVE_DOOR.locked) {
        return { interactId: "D_ARCHIVE_DOOR", label: "穿过洗消东门赴东廊开启【旧档证物室铁门】", shortLabel: "旧档证物室", roomId: "corridor_b2", floor: 0, urgent: false };
      }
      if (!f.tape01Played) {
        return { interactId: "archive_tape_deck", label: "播放证物室录音机磁带《1996 封井录音》", shortLabel: "1996 磁带", roomId: "archive_room", floor: 0, urgent: false };
      }
      return { interactId: "archive_dossier_box", label: "拆封东桌【1996 封井原始血卷】并做好逃亡准备", shortLabel: "1996 档案", roomId: "archive_room", floor: 0, urgent: true };
    }

    if (!f.chase2Done) {
      if (doors.D_B2_STAIR && doors.D_B2_STAIR.locked) {
        return { interactId: "D_B2_STAIR", label: "赴北东廊开启【B2—B3 检修步梯门】下探地下三层", shortLabel: "B3 步梯门", roomId: "corridor_b2", floor: 0, urgent: false };
      }
      if (!state.choices || !state.choices.pumpZhou) {
        return { interactId: "b3_zhou_grate", label: "沿折返步梯下探 B3 排涝泵房查看水密隔栅后的老周", shortLabel: "泵房水密隔栅", roomId: "b3_pump_room", floor: 1, urgent: false };
      }
      if (!f.b3DieselRunning) {
        return { interactId: "b3_diesel_gen", label: "拉动 B3 排涝泵房【备用柴油发电机】恢复电力", shortLabel: "备用柴油机", roomId: "b3_pump_room", floor: 1, urgent: false };
      }
      if (!f.elevatorPowered) {
        return { interactId: "b3_lift_breaker", label: "合上泵房东南墙【重型货梯主供电闸】！", shortLabel: "货梯供电闸", roomId: "b3_pump_room", floor: 1, urgent: true };
      }
      if (curFloor === 1) {
        var b3LiftOpen = Boolean(doors.D_B3_ELEVATOR && !doors.D_B3_ELEVATOR.locked && doors.D_B3_ELEVATOR.open);
        return {
          interactId: (curRoom === "b2_b3_elevator" || b3LiftOpen) ? "elevator_controls" : "D_B3_ELEVATOR",
          label: "乘【重型运尸货梯】升回 B2 层！",
          shortLabel: "乘货梯上 B2",
          roomId: "b2_b3_elevator",
          floor: 1,
          urgent: true
        };
      }
    }

    if (!f.farewellDoorUnlocked) {
      var inspectedCount = countInspectedDrawersCompat(state);
      if (inspectedCount < 3) {
        var nextDr = pickNextUninspectedDrawer(state);
        return { interactId: drawerIdToInteractId(nextDr), label: "回 B2 一号冷库法医勘验冷柜 " + nextDr + "（已查 " + inspectedCount + "/3）", shortLabel: "勘验 " + nextDr, roomId: "cold_storage", floor: 0, urgent: false };
      }
      return { interactId: "D_FAREWELL_SOUTH", label: "持铜钥赴 B2 西廊开启【旧告别厅南正门】", shortLabel: "告别厅正门", roomId: "corridor_b2", floor: 0, urgent: false };
    }

    if (!f.intercomAnswered && !f.brazierLit && !hasItem(state, "item_furnace_key") && !f.furnaceKeyTaken) {
      return { interactId: "farewell_intercom", label: "接听旧告别厅【红色内线分机】", shortLabel: "内线电话", roomId: "farewell_hall", floor: 0, urgent: false };
    }

    if (!hasItem(state, "item_brass_stamp") && !f.brassStampTaken) {
      return { interactId: "farewell_stamp_drawer", label: "从白布灵台暗屉取【镇煞铜印】", shortLabel: "灵台暗屉", roomId: "farewell_hall", floor: 0, urgent: false };
    }

    if (!f.brazierLit || (!hasItem(state, "item_furnace_key") && !f.furnaceKeyTaken)) {
      return { interactId: "farewell_brazier", label: "点燃【黄铜镇魂火盆】融蜡取丙炉铁钥与 B3 旧冷库钥", shortLabel: "黄铜火盆", roomId: "farewell_hall", floor: 0, urgent: false };
    }

    if (!f.drawer07Opened) {
      if (doors.D_B3_OLD_MORGUE && doors.D_B3_OLD_MORGUE.locked) {
        return { interactId: "D_B3_OLD_MORGUE", label: "下探 B3 开启【1996 封存旧冷库铁门】查清第七格真相", shortLabel: "1996 旧冷库", roomId: "b3_corridor", floor: 1, urgent: false };
      }
      return { interactId: "b3_drawer_07", label: "撬开 1996 旧冷库焊封的【第七格冷柜 #07】", shortLabel: "第七格 #07", roomId: "b3_old_morgue", floor: 1, urgent: true };
    }

    if (!f.sealStamped || !state.boundSealDrawerId) {
      var incomplete = pickIncompleteDrawerIds(state);
      if (incomplete.length > 0) {
        var nextInc = incomplete[0];
        return { interactId: drawerIdToInteractId(nextInc), label: "回 B2 冷库完成 " + nextInc + " 三联铁证勘验（剩 " + incomplete.length + " 具）", shortLabel: "勘验 " + nextInc, roomId: "cold_storage", floor: 0, urgent: false };
      }
      return { interactId: "farewell_brazier", label: "回旧告别厅【黄铜火盆】盖印绑定唯一主煞", shortLabel: "火盆盖印", roomId: "farewell_hall", floor: 0, urgent: false };
    }

    if (!auxPowered) {
      return { interactId: "booth_breaker", label: "回配电箱确保【BR-C 排风联锁】供电", shortLabel: "32A 配电箱", roomId: "guard_booth", floor: 0, urgent: false };
    }
    return { interactId: "D_FURNACE_MAIN", label: "赴北廊开启【丙号焚化炉防爆双开门】", shortLabel: "焚化炉大门", roomId: "corridor_b2", floor: 0, urgent: false };
  }

  function resolveNextObjective(state, fear, opts) {
    var res = resolveNextObjectiveCore(state, fear, opts);
    var curRoom = (state && state.currentRoom) || "guard_booth";
    var doors = (state && state.doors) || {};
    var f = (state && state.flags) || {};
    if (
      res &&
      curRoom === "cold_storage" &&
      res.roomId !== "cold_storage" &&
      doors.D_COLD_MAIN &&
      doors.D_COLD_MAIN.insideBolted &&
      (!doors.D_COLD_WASH || doors.D_COLD_WASH.locked || !f.coldWashUnlatched)
    ) {
      return {
        interactId: "cold_inner_bolt",
        label: "先拔开冷库【防寒内插销】方可出库",
        shortLabel: "冷库内插销",
        roomId: "cold_storage",
        floor: 0,
        urgent: Boolean(res.urgent)
      };
    }
    return res;
  }

  function resolveTargetCoords(interactId, world) {
    var fb = TARGET_FALLBACKS[interactId];
    var meta = world && world.interactables ? world.interactables[interactId] : null;
    if (meta) {
      var wp = meta.worldPos || null;
      var sp = meta.viewStandPos || null;
      var standFeetY = sp ? (sp.y - 1.62) : (fb && typeof fb.standY === "number" ? fb.standY : 0);
      var tFloor = standFeetY < -2.10 ? 1 : 0;
      return {
        x: wp ? wp.x : (fb ? fb.x : 0),
        y: wp ? wp.y : (fb ? fb.y : 1.3),
        z: wp ? wp.z : (fb ? fb.z : 0),
        standX: sp ? sp.x : (fb ? fb.standX : (wp ? wp.x : 0)),
        standY: standFeetY,
        standZ: sp ? sp.z : (fb ? fb.standZ : (wp ? wp.z : 0)),
        roomId: meta.roomId || (fb ? fb.roomId : (tFloor === 1 ? "b3_corridor" : "corridor_b2")),
        floor: tFloor
      };
    }
    if (fb) {
      return {
        x: fb.x,
        y: fb.y,
        z: fb.z,
        standX: fb.standX,
        standY: typeof fb.standY === "number" ? fb.standY : 0,
        standZ: fb.standZ,
        roomId: fb.roomId,
        floor: typeof fb.floor === "number" ? fb.floor : 0
      };
    }
    return { x: 0, y: 1.3, z: 9.0, standX: 0, standY: 0, standZ: 9.0, roomId: "guard_booth", floor: 0 };
  }

  function detectSubRegion(x, z, floor) {
    var fl = floor === 1 ? 1 : 0;
    var rects = ROOM_RECTS_BY_FLOOR[fl];
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (x >= r.xMin && x <= r.xMax && z >= r.zMin && z <= r.zMax) {
        return r;
      }
    }
    for (var j = 0; j < rects.length; j++) {
      var r2 = rects[j];
      if (x >= r2.xMin - 0.15 && x <= r2.xMax + 0.15 && z >= r2.zMin - 0.15 && z <= r2.zMax + 0.15) {
        return r2;
      }
    }
    return null;
  }

  function isDoorPassable(doorId, state, world, targetInteractId) {
    if (!doorId) return true;
    var wDoor = world && world.doors ? world.doors[doorId] : null;
    var sDoor = state && state.doors ? state.doors[doorId] : null;
    if (doorId === "D_B3_SHUTTER") {
      if (wDoor) return Boolean(wDoor.open);
      if (sDoor) return Boolean(sDoor.open);
      return true;
    }
    if (doorId === "D_SHUTTER_SE" || doorId === "D_SHUTTER_NE") {
      if (wDoor) return Boolean(wDoor.open || (!wDoor.locked && !wDoor.halfOpen));
      if (sDoor) return Boolean(sDoor.open || !sDoor.locked);
      return false;
    }
    if (doorId === "D_STAIR_HATCH") {
      if (targetInteractId === "stair_exit") return true;
      if (wDoor) return Boolean(wDoor.open || !wDoor.locked);
      if (sDoor) return Boolean(sDoor.open || !sDoor.locked);
      return false;
    }
    if (doorId === "D_ARCHIVE_DOOR" && targetInteractId === "D_ARCHIVE_DOOR") return true;
    if (doorId === "D_B2_STAIR" && (targetInteractId === "D_B2_STAIR" || (state && state.flags && state.flags.b3StairUnlocked))) return true;
    if (doorId === "D_B3_OLD_MORGUE" && targetInteractId === "D_B3_OLD_MORGUE") return true;
    var locked = wDoor ? Boolean(wDoor.locked) : (sDoor ? Boolean(sDoor.locked) : true);
    var bolted = wDoor ? Boolean(wDoor.bolted) : (sDoor ? Boolean(sDoor.insideBolted) : false);
    if (locked || bolted) {
      return false;
    }
    return true;
  }

  function nearestNodesInZone(x, y, z, zoneId, subName, floor) {
    var fl = floor === 1 ? 1 : 0;
    var fy = typeof y === "number" ? y : (fl === 1 ? B3_FLOOR_Y : 0);
    var wantSub = (zoneId === "corridor_b2" || zoneId === "b3_corridor") && subName ? SUB_MAP[subName] : null;
    var best1Idx = -1;
    var best1Dist = Infinity;
    var best2Idx = -1;
    var best2Dist = Infinity;

    function consider(idx, d) {
      if (d < best1Dist) {
        best2Idx = best1Idx;
        best2Dist = best1Dist;
        best1Idx = idx;
        best1Dist = d;
      } else if (d < best2Dist) {
        best2Idx = idx;
        best2Dist = d;
      }
    }

    for (var i = 0; i < NODE_COUNT; i++) {
      var n = NODE_LIST[i];
      if (n.zone !== zoneId) continue;
      if (zoneId === "b2_b3_stairwell") {
        if (Math.abs(fy - n.y) > 1.75) continue;
        if (z < -3.30 && fy > -3.70 && (x <= 8.70) !== (n.x <= 8.70)) continue;
        consider(i, Math.hypot(x - n.x, z - n.z, (fy - n.y) * 2.5));
        continue;
      }
      if (n.floor !== fl) continue;
      if (wantSub && n.sub !== wantSub) continue;
      consider(i, dist2D(x, z, n.x, n.z));
    }

    if (best1Idx === -1) {
      for (var j = 0; j < NODE_COUNT; j++) {
        var n2 = NODE_LIST[j];
        if (zoneId === "b2_b3_stairwell" && n2.zone === zoneId) {
          consider(j, Math.hypot(x - n2.x, z - n2.z, (fy - n2.y) * 2.5));
        } else if (n2.floor === fl && n2.zone === zoneId) {
          consider(j, dist2D(x, z, n2.x, n2.z));
        }
      }
    }

    if (best1Idx === -1) {
      for (var k = 0; k < NODE_COUNT; k++) {
        var n3 = NODE_LIST[k];
        if (n3.floor === fl) {
          consider(k, dist2D(x, z, n3.x, n3.z));
        }
      }
    }

    var res = [];
    if (best1Idx !== -1) res.push({ idx: best1Idx, dist: best1Dist });
    if (best2Idx !== -1) res.push({ idx: best2Idx, dist: best2Dist });
    return res;
  }

  function smoothPathCorners(pts) {
    if (!pts || pts.length <= 2) return pts;
    var maxPts = 44;
    var out = [pts[0]];
    for (var i = 1; i < pts.length - 1; i++) {
      var a = pts[i - 1];
      var b = pts[i];
      var c = pts[i + 1];
      var remaining = pts.length - 1 - i;
      var canTri = (out.length + remaining + 3) <= maxPts;
      var canDual = (out.length + remaining + 2) <= maxPts;
      var filleted = false;

      if (
        (canTri || canDual) &&
        a.floor === b.floor &&
        b.floor === c.floor &&
        Math.abs((a.y || 0) - (b.y || 0)) < 0.05 &&
        Math.abs((b.y || 0) - (c.y || 0)) < 0.05
      ) {
        var bReg = detectSubRegion(b.x, b.z, b.floor);
        if (bReg && bReg.id !== "b2_b3_stairwell" && bReg.id !== "b2_b3_elevator") {
          var d1x = b.x - a.x;
          var d1z = b.z - a.z;
          var len1 = Math.hypot(d1x, d1z);
          var d2x = c.x - b.x;
          var d2z = c.z - b.z;
          var len2 = Math.hypot(d2x, d2z);
          if (len1 >= 0.85 && len2 >= 0.85) {
            var u1x = d1x / len1;
            var u1z = d1z / len1;
            var u2x = d2x / len2;
            var u2z = d2z / len2;
            var dot = u1x * u2x + u1z * u2z;
            if (dot < 0.82 && dot > -0.92) {
              var r = Math.min(0.38, len1 * 0.26, len2 * 0.26);
              var p1x = b.x - u1x * r;
              var p1z = b.z - u1z * r;
              var p2x = b.x + u2x * r;
              var p2z = b.z + u2z * r;
              var midX = 0.25 * p1x + 0.5 * b.x + 0.25 * p2x;
              var midZ = 0.25 * p1z + 0.5 * b.z + 0.25 * p2z;
              var r1 = detectSubRegion(p1x, p1z, b.floor);
              var rM = detectSubRegion(midX, midZ, b.floor);
              var r2 = detectSubRegion(p2x, p2z, b.floor);
              if (r1 && rM && r2 && rM.id === bReg.id && r1.id === bReg.id && r2.id === bReg.id) {
                var by = b.y || 0;
                var bf = b.floor;
                out.push({ x: p1x, y: by, z: p1z, floor: bf });
                if (canTri) {
                  out.push({ x: midX, y: by, z: midZ, floor: bf });
                }
                out.push({ x: p2x, y: by, z: p2z, floor: bf });
                filleted = true;
              }
            }
          }
        }
      }
      if (!filleted) {
        out.push(b);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function computePath(playerPos, targetCoords, state, world, targetInteractId) {
    var px = playerPos.x;
    var py = typeof playerPos.feetY === "number"
      ? playerPos.feetY
      : (typeof playerPos.y === "number" && playerPos.y < -1.0 ? (playerPos.y > -2.5 ? playerPos.y : B3_FLOOR_Y) : 0);
    var pz = playerPos.z;
    var pFloor = typeof playerPos.floor === "number" ? playerPos.floor : (py < -2.10 ? 1 : 0);

    var tx = targetCoords.standX;
    var ty = typeof targetCoords.standY === "number" ? targetCoords.standY : (targetCoords.floor === 1 ? B3_FLOOR_Y : 0);
    var tz = targetCoords.standZ;
    var tFloor = typeof targetCoords.floor === "number" ? targetCoords.floor : (ty < -2.10 ? 1 : 0);

    var pReg = detectSubRegion(px, pz, pFloor);
    var tReg = detectSubRegion(tx, tz, tFloor);
    var pZone = pReg ? pReg.id : ((state && state.currentRoom) || (pFloor === 1 ? "b3_corridor" : "guard_booth"));
    var tZone = tReg ? tReg.id : (targetCoords.roomId || (tFloor === 1 ? "b3_corridor" : "corridor_b2"));

    if (pFloor === tFloor && pZone === tZone && pZone !== "b2_b3_stairwell" && (!pReg || !tReg || pReg.name === tReg.name || (pZone !== "corridor_b2" && pZone !== "b3_corridor"))) {
      if (dist2D(px, pz, tx, tz) <= 6.5) {
        return [{ x: px, y: py, z: pz, floor: pFloor }, { x: tx, y: ty, z: tz, floor: tFloor }];
      }
    }

    var liftOn = Boolean(state && state.flags && state.flags.elevatorPowered);
    var elevFloor = state && state.flags && typeof state.flags.elevatorFloor === "number" ? state.flags.elevatorFloor : 1;
    var preferStairwell = targetInteractId === "D_B2_STAIR" && pZone !== "b2_b3_elevator";
    var shaftWeight = preferStairwell ? 36.0 : (elevFloor === pFloor ? 10.0 : 24.0);

    dijkDist.fill(Infinity);
    dijkPrev.fill(-1);
    dijkVisited.fill(0);
    goalHookWeights.fill(-1);

    var startHooks = nearestNodesInZone(px, py, pz, pZone, pReg ? pReg.name : null, pFloor);
    var goalHooks = nearestNodesInZone(tx, ty, tz, tZone, tReg ? tReg.name : null, tFloor);
    for (var g = 0; g < goalHooks.length; g++) {
      goalHookWeights[goalHooks[g].idx] = goalHooks[g].dist;
    }

    dijkDist[START_IDX] = 0;
    dijkVisited[START_IDX] = 1;
    for (var s = 0; s < startHooks.length; s++) {
      var sh = startHooks[s];
      if (sh.dist < dijkDist[sh.idx]) {
        dijkDist[sh.idx] = sh.dist;
        dijkPrev[sh.idx] = START_IDX;
      }
    }

    for (var iter = 0; iter < TOTAL_VERTS; iter++) {
      var bestIdx = -1;
      var bestD = Infinity;
      for (var q = 0; q < TOTAL_VERTS; q++) {
        if (dijkVisited[q]) continue;
        var cd = dijkDist[q];
        if (cd < bestD) {
          bestD = cd;
          bestIdx = q;
        }
      }
      if (bestIdx === -1 || bestIdx === GOAL_IDX) break;
      dijkVisited[bestIdx] = 1;

      if (bestIdx < NODE_COUNT) {
        var gw = goalHookWeights[bestIdx];
        if (gw >= 0 && !dijkVisited[GOAL_IDX]) {
          var gnd = bestD + gw;
          if (gnd < dijkDist[GOAL_IDX]) {
            dijkDist[GOAL_IDX] = gnd;
            dijkPrev[GOAL_IDX] = bestIdx;
          }
        }
        var nbrs = STATIC_ADJ[bestIdx];
        for (var nbIdx = 0; nbIdx < nbrs.length; nbIdx++) {
          var edge = nbrs[nbIdx];
          if (dijkVisited[edge.to]) continue;
          if (edge.elevatorShaft || edge.elevatorGate) {
            if (!liftOn) continue;
          } else if (edge.doorId && !isDoorPassable(edge.doorId, state, world, targetInteractId)) {
            continue;
          }
          var w = edge.elevatorShaft ? shaftWeight : edge.w;
          var nd = bestD + w;
          if (nd < dijkDist[edge.to]) {
            dijkDist[edge.to] = nd;
            dijkPrev[edge.to] = bestIdx;
          }
        }
      }
    }

    if (!isFinite(dijkDist[GOAL_IDX])) {
      return [{ x: px, y: py, z: pz, floor: pFloor }, { x: tx, y: ty, z: tz, floor: tFloor }];
    }

    var rev = [];
    var cur = GOAL_IDX;
    var guard = 0;
    while (cur !== -1 && guard <= TOTAL_VERTS) {
      rev.push(cur);
      if (cur === START_IDX) break;
      cur = dijkPrev[cur];
      guard++;
    }
    rev.reverse();

    var pts = [];
    for (var rIdx = 0; rIdx < rev.length; rIdx++) {
      var ridx = rev[rIdx];
      if (ridx === START_IDX) {
        pts.push({ x: px, y: py, z: pz, floor: pFloor });
      } else if (ridx === GOAL_IDX) {
        pts.push({ x: tx, y: ty, z: tz, floor: tFloor });
      } else {
        var ndObj = NODE_LIST[ridx];
        pts.push({ x: ndObj.x, y: ndObj.y, z: ndObj.z, floor: ndObj.floor });
      }
    }

    var cleaned = [];
    for (var p = 0; p < pts.length; p++) {
      if (
        cleaned.length === 0 ||
        dist2D(cleaned[cleaned.length - 1].x, cleaned[cleaned.length - 1].z, pts[p].x, pts[p].z) > 0.22 ||
        Math.abs(cleaned[cleaned.length - 1].y - pts[p].y) > 0.40
      ) {
        cleaned.push(pts[p]);
      }
    }
    if (cleaned.length < 2) {
      return [{ x: px, y: py, z: pz, floor: pFloor }, { x: tx, y: ty, z: tz, floor: tFloor }];
    }
    return smoothPathCorners(cleaned);
  }

  function computePathLength(pts) {
    if (!pts || pts.length < 2) return 0;
    var sum = 0;
    for (var i = 1; i < pts.length; i++) {
      sum += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z, (pts[i].y || 0) - (pts[i - 1].y || 0));
    }
    return sum;
  }

  function summarizeRouteRooms(pts, currentRoomId, targetRoomId) {
    var seen = [];
    var startFl = pts && pts.length > 0 && typeof pts[0].floor === "number" ? pts[0].floor : 0;
    var endFl = pts && pts.length > 0 && typeof pts[pts.length - 1].floor === "number" ? pts[pts.length - 1].floor : startFl;
    for (var i = 0; i < pts.length; i++) {
      var reg = detectSubRegion(pts[i].x, pts[i].z, typeof pts[i].floor === "number" ? pts[i].floor : 0);
      var lbl = reg ? reg.shortName : null;
      if (reg && reg.id === "b2_b3_stairwell") {
        lbl = endFl > startFl ? "↓B3步梯" : (endFl < startFl ? "↑B2步梯" : "B2↔B3步梯");
      }
      if (lbl && (seen.length === 0 || seen[seen.length - 1] !== lbl)) {
        seen.push(lbl);
      }
    }
    if (seen.length === 0) {
      return (ROOM_LABELS[currentRoomId] || "值班室") + " → " + (ROOM_LABELS[targetRoomId] || "目标");
    }
    return seen.join(" → ");
  }

  function computeMapTransform(viewFloor, w, h, largeMode) {
    var bounds = viewFloor === 1 ? MAP_BOUNDS_B3 : MAP_BOUNDS_B2;
    var pad = largeMode ? 30 : 12;
    var spanX = bounds.xMax - bounds.xMin;
    var spanZ = bounds.zMax - bounds.zMin;
    var scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ);
    var offX = (w - spanX * scale) * 0.5;
    var offZ = (h - spanZ * scale) * 0.5;
    return {
      bounds: bounds,
      pad: pad,
      scale: scale,
      offX: offX,
      offZ: offZ
    };
  }

  function drawStaticFloorplanInto(ctx, viewFloor, w, h, largeMode, tf) {
    var bounds = tf.bounds;
    var pad = tf.pad;
    var scale = tf.scale;
    var offX = tf.offX;
    var offZ = tf.offZ;
    var isB3 = viewFloor === 1;

    function mx(wx) {
      return offX + (wx - bounds.xMin) * scale;
    }
    function mz(wz) {
      return offZ + (wz - bounds.zMin) * scale;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = isB3
      ? (largeMode ? "#0a0709" : "rgba(12, 7, 10, 0.96)")
      : (largeMode ? "#050b0f" : "rgba(5, 11, 15, 0.95)");
    ctx.fillRect(0, 0, w, h);

    if (typeof ctx.createRadialGradient === "function") {
      var bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      if (isB3) {
        bgGrad.addColorStop(0, "rgba(62, 24, 20, 0.14)");
        bgGrad.addColorStop(1, "rgba(2, 2, 4, 0.52)");
      } else {
        bgGrad.addColorStop(0, "rgba(24, 62, 68, 0.14)");
        bgGrad.addColorStop(1, "rgba(2, 4, 7, 0.52)");
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
    }

    var gridStep = largeMode ? 2 : 4;
    ctx.lineWidth = 1;
    for (var gx = Math.ceil(bounds.xMin / gridStep) * gridStep; gx <= bounds.xMax; gx += gridStep) {
      var sx = Math.round(mx(gx)) + 0.5;
      var isMajorX = largeMode && (gx % 6 === 0);
      ctx.strokeStyle = isB3
        ? (isMajorX ? "rgba(214, 124, 92, 0.12)" : (largeMode ? "rgba(210, 118, 86, 0.055)" : "rgba(206, 122, 92, 0.045)"))
        : (isMajorX ? "rgba(92, 192, 182, 0.11)" : (largeMode ? "rgba(88, 178, 168, 0.055)" : "rgba(88, 178, 168, 0.045)"));
      ctx.beginPath();
      ctx.moveTo(sx, pad * 0.45);
      ctx.lineTo(sx, h - pad * 0.45);
      ctx.stroke();
    }
    for (var gz = Math.ceil(bounds.zMin / gridStep) * gridStep; gz <= bounds.zMax; gz += gridStep) {
      var sz = Math.round(mz(gz)) + 0.5;
      var isMajorZ = largeMode && (gz % 6 === 0);
      ctx.strokeStyle = isB3
        ? (isMajorZ ? "rgba(214, 124, 92, 0.12)" : (largeMode ? "rgba(210, 118, 86, 0.055)" : "rgba(206, 122, 92, 0.045)"))
        : (isMajorZ ? "rgba(92, 192, 182, 0.11)" : (largeMode ? "rgba(88, 178, 168, 0.055)" : "rgba(88, 178, 168, 0.045)"));
      ctx.beginPath();
      ctx.moveTo(pad * 0.45, sz);
      ctx.lineTo(w - pad * 0.45, sz);
      ctx.stroke();
    }

    var rects = ROOM_RECTS_BY_FLOOR[viewFloor];
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      var rx = mx(r.xMin);
      var rz = mz(r.zMin);
      var rw = (r.xMax - r.xMin) * scale;
      var rh = (r.zMax - r.zMin) * scale;

      if (r.kind === "exit") {
        ctx.fillStyle = "rgba(34, 172, 108, 0.24)";
      } else if (r.kind === "connector") {
        ctx.fillStyle = "rgba(192, 126, 46, 0.22)";
      } else if (r.kind === "corridor") {
        ctx.fillStyle = isB3 ? "rgba(38, 24, 26, 0.80)" : "rgba(18, 34, 41, 0.76)";
      } else {
        ctx.fillStyle = isB3 ? "rgba(30, 18, 21, 0.92)" : "rgba(14, 26, 33, 0.90)";
      }
      ctx.fillRect(rx, rz, rw, rh);

      if (r.id === "b2_b3_stairwell") {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 186, 102, 0.24)";
        ctx.lineWidth = 1;
        var treadCount = largeMode ? 8 : 5;
        for (var st = 1; st < treadCount; st++) {
          var sy = rz + (rh * st) / treadCount;
          ctx.beginPath();
          ctx.moveTo(rx + 2, sy);
          ctx.lineTo(rx + rw - 2, sy);
          ctx.stroke();
        }
        ctx.restore();
      } else if (r.id === "b2_b3_elevator") {
        ctx.save();
        ctx.strokeStyle = "rgba(242, 186, 102, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rx + 2, rz + 2);
        ctx.lineTo(rx + rw - 2, rz + rh - 2);
        ctx.moveTo(rx + rw - 2, rz + 2);
        ctx.lineTo(rx + 2, rz + rh - 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = r.kind === "exit"
        ? "rgba(86, 224, 158, 0.65)"
        : (r.kind === "connector"
          ? "rgba(232, 168, 84, 0.72)"
          : (isB3 ? "rgba(178, 122, 108, 0.56)" : "rgba(122, 168, 174, 0.56)"));
      ctx.lineWidth = largeMode ? 1.25 : 1;
      ctx.strokeRect(rx, rz, rw, rh);
    }

    var baseFontPx = largeMode ? 11.5 : 8.0;
    ctx.textBaseline = "middle";
    for (var lb = 0; lb < rects.length; lb++) {
      var rl = rects[lb];
      if (!largeMode && rl.kind === "corridor") continue;
      var lines = largeMode
        ? (Array.isArray(rl.displayLines) ? rl.displayLines : ((typeof rl.displayName === "string" ? rl.displayName : rl.name) ? [typeof rl.displayName === "string" ? rl.displayName : rl.name] : []))
        : (Array.isArray(rl.shortLines) ? rl.shortLines : (rl.shortName ? [rl.shortName] : []));
      if (!lines.length) continue;
      var boxW = (rl.xMax - rl.xMin) * scale;
      var boxH = (rl.zMax - rl.zMin) * scale;
      var fontPx = baseFontPx;
      if (rl.kind === "connector" && !largeMode) {
        fontPx = 7.2;
      }
      ctx.font = "600 " + fontPx + "px 'Microsoft YaHei', sans-serif";
      if (rl.kind !== "exit" && typeof ctx.measureText === "function") {
        var maxLineW = 0;
        for (var ml = 0; ml < lines.length; ml++) {
          var mw = ctx.measureText(lines[ml]).width;
          if (mw > maxLineW) maxLineW = mw;
        }
        var availW = Math.max(10, boxW - (largeMode ? 6 : 3));
        if (maxLineW > availW) {
          fontPx = Math.max(largeMode ? 9.0 : 6.4, fontPx * (availW / maxLineW));
          ctx.font = "600 " + fontPx.toFixed(1) + "px 'Microsoft YaHei', sans-serif";
        }
      }
      var lineStep = fontPx * (largeMode ? 1.24 : 1.18);
      if (rl.kind !== "exit" && lines.length > 1 && lineStep * lines.length > boxH - 2) {
        lineStep = Math.max(fontPx, (boxH - 2) / lines.length);
      }
      var lx = mx(rl.labelX);
      var lz = mz(rl.labelZ);
      ctx.textAlign = rl.labelAlign || "center";
      ctx.lineWidth = largeMode ? 2.8 : 2.1;
      ctx.strokeStyle = "rgba(4, 9, 13, 0.92)";
      ctx.fillStyle = rl.kind === "exit"
        ? "#7ef4b8"
        : (rl.kind === "connector" ? "#ffd694" : (isB3 ? "rgba(222, 198, 190, 0.88)" : "rgba(198, 226, 228, 0.88)"));
      var startY = lz - ((lines.length - 1) * lineStep) * 0.5;
      var clampMaxW = rl.kind !== "exit" ? Math.max(10, boxW - 2) : undefined;
      for (var li = 0; li < lines.length; li++) {
        var ly = startY + li * lineStep;
        if (clampMaxW) {
          ctx.strokeText(lines[li], lx, ly, clampMaxW);
          ctx.fillText(lines[li], lx, ly, clampMaxW);
        } else {
          ctx.strokeText(lines[li], lx, ly);
          ctx.fillText(lines[li], lx, ly);
        }
      }
    }
    ctx.textAlign = "center";

    if (largeMode) {
      var tk = 9;
      ctx.strokeStyle = isB3 ? "rgba(232, 128, 92, 0.42)" : "rgba(92, 206, 196, 0.36)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(6, 6 + tk); ctx.lineTo(6, 6); ctx.lineTo(6 + tk, 6);
      ctx.moveTo(w - 6 - tk, 6); ctx.lineTo(w - 6, 6); ctx.lineTo(w - 6, 6 + tk);
      ctx.moveTo(6, h - 6 - tk); ctx.lineTo(6, h - 6); ctx.lineTo(6 + tk, h - 6);
      ctx.moveTo(w - 6 - tk, h - 6); ctx.lineTo(w - 6, h - 6); ctx.lineTo(w - 6, h - 6 - tk);
      ctx.stroke();
    }

    var badgeX = largeMode ? 14 : 6;
    var badgeY = largeMode ? 11 : 5;
    var badgeTxt = isB3 ? "B3 深井层" : "B2 停尸层";
    var badgeFont = largeMode ? "700 11.5px Consolas, 'Microsoft YaHei', monospace" : "700 8.5px Consolas, 'Microsoft YaHei', monospace";
    ctx.font = badgeFont;
    var badgeW = typeof ctx.measureText === "function" ? (ctx.measureText(badgeTxt).width + (largeMode ? 12 : 8)) : (largeMode ? 76 : 52);
    var badgeH = largeMode ? 20 : 14;
    ctx.fillStyle = isB3 ? "rgba(92, 20, 18, 0.88)" : "rgba(14, 42, 48, 0.86)";
    ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
    ctx.strokeStyle = isB3 ? "rgba(255, 142, 102, 0.72)" : "rgba(96, 224, 206, 0.56)";
    ctx.lineWidth = 1;
    ctx.strokeRect(badgeX + 0.5, badgeY + 0.5, badgeW - 1, badgeH - 1);
    ctx.fillStyle = isB3 ? "#ffd9c2" : "#b8faf0";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeTxt, badgeX + (largeMode ? 6 : 4), badgeY + badgeH * 0.5 + 0.5);

    ctx.font = largeMode ? "700 11.5px Consolas, monospace" : "700 9px Consolas, monospace";
    ctx.fillStyle = isB3 ? "rgba(255, 178, 134, 0.86)" : "rgba(164, 222, 218, 0.82)";
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText("N ↑", w - (largeMode ? 14 : 6), largeMode ? 13 : 6);
  }

  function getStaticFloorplanLayer(viewFloor, w, h, largeMode) {
    var fl = viewFloor === 1 ? 1 : 0;
    var key = fl + "|" + w + "x" + h + "|" + (largeMode ? 1 : 0);
    var cached = staticFloorplanCache[key];
    if (cached) return cached;
    var tf = computeMapTransform(fl, w, h, largeMode);
    var offCanvas = null;
    if (typeof document !== "undefined" && typeof document.createElement === "function") {
      offCanvas = document.createElement("canvas");
      offCanvas.width = w;
      offCanvas.height = h;
      var offCtx = offCanvas.getContext ? offCanvas.getContext("2d") : null;
      if (offCtx) {
        drawStaticFloorplanInto(offCtx, fl, w, h, largeMode, tf);
      } else {
        offCanvas = null;
      }
    }
    var entry = { canvas: offCanvas, tf: tf, floor: fl, w: w, h: h, largeMode: Boolean(largeMode) };
    staticFloorplanCache[key] = entry;
    return entry;
  }

  function clearFloorplanCache() {
    staticFloorplanCache = {};
  }

  function computeDoorStateMask(viewFloor, state, world) {
    var doors = DOOR_MARKERS_BY_FLOOR[viewFloor];
    var mask = 0;
    for (var i = 0; i < doors.length; i++) {
      var dm = doors[i];
      var wDoor = world && world.doors ? world.doors[dm.id] : null;
      var sDoor = state && state.doors ? state.doors[dm.id] : null;
      var isOpen = wDoor ? Boolean(wDoor.open) : (sDoor ? Boolean(sDoor.open) : false);
      var isLocked = dm.isShutter
        ? !isOpen
        : (wDoor ? Boolean(wDoor.locked || wDoor.bolted) : (sDoor ? Boolean(sDoor.locked || sDoor.insideBolted) : false));
      if (isOpen) mask |= (1 << (i * 2));
      if (isLocked) mask |= (1 << (i * 2 + 1));
    }
    return mask;
  }

  function renderFloorplanCanvas(canvas, data, largeMode) {
    if (!canvas || !data) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    var playerFloor = data.playerFloor === 1 ? 1 : 0;
    var viewFloor = typeof data.viewFloor === "number" ? (data.viewFloor === 1 ? 1 : 0) : playerFloor;
    var curZone = data.currentRoom || "guard_booth";
    var tgtZone = data.objective ? (data.objective.roomId || "") : "";
    var tgtId = data.objective ? (data.objective.interactId || "") : "";
    var isChase = Boolean(data.objective && data.objective.chase);
    var isUrgent = Boolean(data.objective && data.objective.urgent);
    var doorMask = computeDoorStateMask(viewFloor, data.state, data.world);

    var pPos = data.playerPos;
    var pxQ = pPos ? Math.round(pPos.x * 20) : -99999;
    var pzQ = pPos ? Math.round(pPos.z * 20) : -99999;
    var fx = data.playerForward ? data.playerForward.x : 0;
    var fz = data.playerForward ? data.playerForward.z : -1;
    var ang = Math.atan2(fz, fx);
    var angQ = Math.round(ang * 28);

    var purPos = data.pursuerPos;
    var hasPur = Boolean(purPos);
    var purXQ = hasPur ? Math.round(purPos.x * 16) : 0;
    var purZQ = hasPur ? Math.round(purPos.z * 16) : 0;

    var pts = data.path || [];
    var pathCount = pts.length;
    var pathTailX = pathCount > 0 ? Math.round(pts[pathCount - 1].x * 10) : 0;
    var pathTailZ = pathCount > 0 ? Math.round(pts[pathCount - 1].z * 10) : 0;
    var hasTime = typeof data.time === "number" && isFinite(data.time);
    var nowTime = hasTime ? data.time : 0;

    if (canvasRenderState && !data.force && hasTime) {
      var prev = canvasRenderState.get(canvas);
      if (prev) {
        var staticSame =
          prev.viewFloor === viewFloor &&
          prev.playerFloor === playerFloor &&
          prev.curZone === curZone &&
          prev.tgtZone === tgtZone &&
          prev.tgtId === tgtId &&
          prev.isChase === isChase &&
          prev.isUrgent === isUrgent &&
          prev.doorMask === doorMask &&
          prev.pxQ === pxQ &&
          prev.pzQ === pzQ &&
          prev.angQ === angQ &&
          prev.hasPur === hasPur &&
          prev.purXQ === purXQ &&
          prev.purZQ === purZQ &&
          prev.pathCount === pathCount &&
          prev.pathTailX === pathTailX &&
          prev.pathTailZ === pathTailZ &&
          prev.w === w &&
          prev.h === h &&
          prev.largeMode === Boolean(largeMode);
        if (staticSame && nowTime >= prev.time) {
          var minInterval = isChase ? 0.065 : (largeMode ? 0.12 : 0.18);
          if ((nowTime - prev.time) < minInterval) {
            return;
          }
        }
      }
      canvasRenderState.set(canvas, {
        viewFloor: viewFloor,
        playerFloor: playerFloor,
        curZone: curZone,
        tgtZone: tgtZone,
        tgtId: tgtId,
        isChase: isChase,
        isUrgent: isUrgent,
        doorMask: doorMask,
        pxQ: pxQ,
        pzQ: pzQ,
        angQ: angQ,
        hasPur: hasPur,
        purXQ: purXQ,
        purZQ: purZQ,
        pathCount: pathCount,
        pathTailX: pathTailX,
        pathTailZ: pathTailZ,
        w: w,
        h: h,
        largeMode: Boolean(largeMode),
        time: nowTime
      });
    }

    var layer = getStaticFloorplanLayer(viewFloor, w, h, largeMode);
    var tf = layer.tf;
    var bounds = tf.bounds;
    var scale = tf.scale;
    var offX = tf.offX;
    var offZ = tf.offZ;

    function mx(wx) {
      return offX + (wx - bounds.xMin) * scale;
    }
    function mz(wz) {
      return offZ + (wz - bounds.zMin) * scale;
    }

    if (layer.canvas) {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(layer.canvas, 0, 0);
    } else {
      drawStaticFloorplanInto(ctx, viewFloor, w, h, largeMode, tf);
    }

    var routeColor = isChase ? "#ff3848" : (isUrgent ? "#ffbc52" : "#44e8c8");
    var rects = ROOM_RECTS_BY_FLOOR[viewFloor];
    for (var ri = 0; ri < rects.length; ri++) {
      var rr = rects[ri];
      var isCur = rr.id === curZone && playerFloor === viewFloor && rr.kind !== "exit" && rr.kind !== "connector";
      var isTgt = rr.id === tgtZone;
      if (!isCur && !isTgt) continue;
      var rx = mx(rr.xMin);
      var rz = mz(rr.zMin);
      var rw = (rr.xMax - rr.xMin) * scale;
      var rh = (rr.zMax - rr.zMin) * scale;
      if (isCur) {
        ctx.fillStyle = viewFloor === 1 ? "rgba(218, 124, 82, 0.16)" : "rgba(62, 178, 168, 0.16)";
        ctx.fillRect(rx + 1, rz + 1, Math.max(0, rw - 2), Math.max(0, rh - 2));
      }
      if (isTgt) {
        ctx.strokeStyle = isChase ? "rgba(255, 68, 84, 0.94)" : (isUrgent ? "rgba(255, 196, 94, 0.86)" : "rgba(86, 238, 206, 0.82)");
        ctx.lineWidth = largeMode ? 2.2 : 1.5;
        ctx.strokeRect(rx + 0.5, rz + 0.5, Math.max(0, rw - 1), Math.max(0, rh - 1));
      }
    }

    var doors = DOOR_MARKERS_BY_FLOOR[viewFloor];
    for (var d = 0; d < doors.length; d++) {
      var dm = doors[d];
      var isOpen = Boolean(doorMask & (1 << (d * 2)));
      var isLocked = Boolean(doorMask & (1 << (d * 2 + 1)));
      var cx = mx(dm.x);
      var cz = mz(dm.z);
      var halfSpan = dm.w * 0.5 * scale;
      var x1 = dm.axis === "x" ? cx - halfSpan : cx;
      var y1 = dm.axis === "x" ? cz : cz - halfSpan;
      var x2 = dm.axis === "x" ? cx + halfSpan : cx;
      var y2 = dm.axis === "x" ? cz : cz + halfSpan;

      ctx.lineCap = "butt";
      ctx.strokeStyle = "rgba(3, 6, 9, 0.85)";
      ctx.lineWidth = largeMode ? 5.4 : 3.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      if (dm.isShutter && isLocked) {
        ctx.strokeStyle = "#ff4e46";
        ctx.lineWidth = largeMode ? 4.0 : 2.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = "#160608";
        ctx.lineWidth = largeMode ? 1.5 : 1.1;
        ctx.setLineDash(largeMode ? [3, 3] : [2, 2]);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (largeMode) {
          var cr = 4.2;
          ctx.strokeStyle = "#ffd0a6";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(cx - cr, cz - cr);
          ctx.lineTo(cx + cr, cz + cr);
          ctx.moveTo(cx + cr, cz - cr);
          ctx.lineTo(cx - cr, cz + cr);
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = isLocked ? "#e46454" : (isOpen ? "#52e6b8" : "#dfb968");
        ctx.lineWidth = largeMode ? 3.4 : 2.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    scratchFloorPts.length = 0;
    for (var pi = 0; pi < pts.length; pi++) {
      var pt = pts[pi];
      var pFl = typeof pt.floor === "number" ? pt.floor : ((pt.y || 0) < -2.10 ? 1 : 0);
      if (pFl === viewFloor) {
        scratchFloorPts.push(pt);
      }
    }
    if (scratchFloorPts.length >= 2) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      ctx.strokeStyle = routeColor;
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = largeMode ? 7.2 : 4.6;
      ctx.beginPath();
      ctx.moveTo(mx(scratchFloorPts[0].x), mz(scratchFloorPts[0].z));
      for (var fg = 1; fg < scratchFloorPts.length; fg++) {
        ctx.lineTo(mx(scratchFloorPts[fg].x), mz(scratchFloorPts[fg].z));
      }
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = routeColor;
      ctx.lineWidth = largeMode ? 3.2 : 2.2;
      ctx.setLineDash(largeMode ? [9, 5] : [5, 3]);
      ctx.lineDashOffset = -(nowTime * (isChase ? 42 : (largeMode ? 22 : 13)));
      ctx.beginPath();
      ctx.moveTo(mx(scratchFloorPts[0].x), mz(scratchFloorPts[0].z));
      for (var fp = 1; fp < scratchFloorPts.length; fp++) {
        ctx.lineTo(mx(scratchFloorPts[fp].x), mz(scratchFloorPts[fp].z));
      }
      ctx.stroke();
      ctx.restore();
    }

    if (purPos) {
      var purFloor = typeof purPos.y === "number" && purPos.y < -2.10 ? 1 : 0;
      if (purFloor === viewFloor) {
        var ux = mx(purPos.x);
        var uz = mz(purPos.z);
        var pWave = 0.5 + 0.5 * Math.sin(nowTime * 3.4);
        ctx.save();
        ctx.strokeStyle = "rgba(255, 58, 72, " + (0.28 + pWave * 0.44).toFixed(2) + ")";
        ctx.lineWidth = largeMode ? 1.8 : 1.2;
        ctx.beginPath();
        ctx.arc(ux, uz, (largeMode ? 11 : 6.5) + pWave * (largeMode ? 6 : 3.5), 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 36, 52, 0.34)";
        ctx.beginPath();
        ctx.arc(ux, uz, largeMode ? 11 : 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ff2e40";
        ctx.strokeStyle = "#180406";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(ux, uz, largeMode ? 5.6 : 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    if (data.targetCoords) {
      var tFl = data.targetCoords.floor === 1 ? 1 : 0;
      var breathe = 0.5 + 0.5 * Math.sin(nowTime * 2.6);
      if (tFl === viewFloor) {
        var tx = mx(data.targetCoords.x);
        var tz = mz(data.targetCoords.z);
        ctx.save();
        ctx.strokeStyle = routeColor;
        ctx.globalAlpha = 0.35 + breathe * 0.42;
        ctx.lineWidth = largeMode ? 1.6 : 1.1;
        ctx.beginPath();
        ctx.arc(tx, tz, (largeMode ? 9 : 6) + breathe * (largeMode ? 3.5 : 2.0), 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = routeColor;
        ctx.beginPath();
        var rDot = largeMode ? 6.2 : 4.2;
        ctx.moveTo(tx, tz - rDot);
        ctx.lineTo(tx + rDot, tz);
        ctx.lineTo(tx, tz + rDot);
        ctx.lineTo(tx - rDot, tz);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#050d11";
        ctx.lineWidth = 1.3;
        ctx.stroke();

        if (largeMode && data.objective && data.objective.shortLabel) {
          var lblTxt = data.objective.shortLabel;
          ctx.font = "600 11.5px 'Microsoft YaHei', sans-serif";
          var lblW = typeof ctx.measureText === "function" ? (ctx.measureText(lblTxt).width + 12) : 72;
          var lblH = 19;
          var lblX = Math.max(lblW * 0.5 + 8, Math.min(w - lblW * 0.5 - 8, tx));
          var lblY = tz + 19;
          if (lblY + lblH * 0.5 > h - 10) {
            lblY = tz - 19;
          }
          ctx.fillStyle = "rgba(5, 12, 16, 0.93)";
          ctx.fillRect(lblX - lblW * 0.5, lblY - lblH * 0.5, lblW, lblH);
          ctx.strokeStyle = routeColor;
          ctx.lineWidth = 1.1;
          ctx.strokeRect(lblX - lblW * 0.5, lblY - lblH * 0.5, lblW, lblH);
          ctx.fillStyle = routeColor;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(lblTxt, lblX, lblY + 0.5);
        }
        ctx.restore();
      } else {
        if (scratchFloorPts.length >= 1) {
          var portalPt = playerFloor === viewFloor ? scratchFloorPts[scratchFloorPts.length - 1] : scratchFloorPts[0];
          var ptx = mx(portalPt.x);
          var ptz = mz(portalPt.z);
          ctx.save();
          ctx.strokeStyle = routeColor;
          ctx.globalAlpha = 0.32 + breathe * 0.48;
          ctx.lineWidth = largeMode ? 1.8 : 1.2;
          ctx.beginPath();
          ctx.arc(ptx, ptz, (largeMode ? 10.5 : 6.5) + breathe * (largeMode ? 3.5 : 2.0), 0, Math.PI * 2);
          ctx.stroke();

          ctx.globalAlpha = 1;
          ctx.strokeStyle = routeColor;
          ctx.fillStyle = routeColor;
          ctx.lineWidth = largeMode ? 2.0 : 1.4;
          ctx.beginPath();
          ctx.arc(ptx, ptz, largeMode ? 7.5 : 4.8, 0, Math.PI * 2);
          ctx.stroke();

          var pr = largeMode ? 4.2 : 2.8;
          ctx.beginPath();
          ctx.moveTo(ptx, ptz - pr);
          ctx.lineTo(ptx + pr, ptz);
          ctx.lineTo(ptx, ptz + pr);
          ctx.lineTo(ptx - pr, ptz);
          ctx.closePath();
          ctx.fill();

          var pLbl = largeMode
            ? (tFl === 1 ? "↓前往 B3" : "↑前往 B2")
            : (tFl === 1 ? "↓B3" : "↑B2");
          ctx.font = largeMode ? "600 11px 'Microsoft YaHei', sans-serif" : "700 8.5px Consolas, sans-serif";
          var pLblW = typeof ctx.measureText === "function" ? (ctx.measureText(pLbl).width + (largeMode ? 10 : 6)) : (largeMode ? 62 : 26);
          var pLblH = largeMode ? 18 : 13;
          var pLblX = Math.max(pLblW * 0.5 + 5, Math.min(w - pLblW * 0.5 - 5, ptx));
          var pLblY = ptz + (largeMode ? 18 : 12);
          if (pLblY + pLblH * 0.5 > h - (largeMode ? 28 : 4)) pLblY = ptz - (largeMode ? 18 : 12);
          ctx.fillStyle = "rgba(6, 12, 16, 0.94)";
          ctx.fillRect(pLblX - pLblW * 0.5, pLblY - pLblH * 0.5, pLblW, pLblH);
          ctx.strokeStyle = routeColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(pLblX - pLblW * 0.5, pLblY - pLblH * 0.5, pLblW, pLblH);
          ctx.fillStyle = routeColor;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(pLbl, pLblX, pLblY + 0.5);
          ctx.restore();
        }
        if (largeMode) {
          ctx.save();
          var notice = "目标位于 " + (tFl === 1 ? "B3 深层" : "B2 停尸层") + "（经步梯井 / 运尸货梯前往）";
          ctx.font = "600 11.5px 'Microsoft YaHei', sans-serif";
          var nW = typeof ctx.measureText === "function" ? (ctx.measureText(notice).width + 16) : 260;
          ctx.fillStyle = "rgba(18, 12, 8, 0.9)";
          ctx.fillRect(12, h - 30, nW, 20);
          ctx.strokeStyle = "rgba(255, 198, 98, 0.56)";
          ctx.lineWidth = 1;
          ctx.strokeRect(12.5, h - 29.5, nW - 1, 19);
          ctx.fillStyle = "#ffd078";
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(notice, 20, h - 19.5);
          ctx.restore();
        }
      }
    }

    if (pPos && playerFloor === viewFloor) {
      var px = mx(pPos.x);
      var pz = mz(pPos.z);

      ctx.save();
      ctx.translate(px, pz);
      ctx.rotate(ang);
      var coneLen = largeMode ? 34 : 18;
      ctx.fillStyle = viewFloor === 1 ? "rgba(255, 204, 152, 0.22)" : "rgba(128, 240, 228, 0.22)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, coneLen, -0.44, 0.44);
      ctx.closePath();
      ctx.fill();

      if (largeMode) {
        ctx.strokeStyle = viewFloor === 1 ? "rgba(255, 212, 168, 0.42)" : "rgba(148, 248, 236, 0.42)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(-0.44) * coneLen, Math.sin(-0.44) * coneLen);
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(0.44) * coneLen, Math.sin(0.44) * coneLen);
        ctx.stroke();
      }

      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#061216";
      ctx.lineWidth = 1.5;
      var pSz = largeMode ? 7.8 : 5.2;
      ctx.beginPath();
      ctx.moveTo(pSz, 0);
      ctx.lineTo(-pSz * 0.72, -pSz * 0.64);
      ctx.lineTo(-pSz * 0.32, 0);
      ctx.lineTo(-pSz * 0.72, pSz * 0.64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  root.NavGuide = {
    MAP_BOUNDS: MAP_BOUNDS,
    MAP_BOUNDS_B2: MAP_BOUNDS_B2,
    MAP_BOUNDS_B3: MAP_BOUNDS_B3,
    ROOM_RECTS: ROOM_RECTS,
    ROOM_LABELS: ROOM_LABELS,
    DOOR_MARKERS: DOOR_MARKERS,
    resolveNextObjective: resolveNextObjective,
    resolveTargetCoords: resolveTargetCoords,
    computePath: computePath,
    computePathLength: computePathLength,
    summarizeRouteRooms: summarizeRouteRooms,
    renderFloorplanCanvas: renderFloorplanCanvas,
    clearFloorplanCache: clearFloorplanCache
  };
})(window);
