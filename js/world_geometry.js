(function (global) {
  "use strict";

  const root = (global.MorgueB2 = global.MorgueB2 || {});

  const CEIL_H = 3.10;
  const B3_FLOOR_Y = -4.20;
  const WALL_T = 0.24;
  const HALF_W = 0.12;
  const SLAB_THICK = 0.08;
  const SLAB_INSET = 0.05;
  const DECAL_BASE_OFFSET = 0.016;
  const POINT_LIGHT_POOL_SIZE = 8;
  const BOOTH_CHAIR_POS_X = -1.66;
  const BOOTH_CHAIR_POS_Z = 9.54;
  const BOOTH_CHAIR_YAW = 0.20;
  const BOOTH_SEATED_Y_OFFSET = -0.362;
  const STAIR_EXIT_ZONE = {
    xMin: -0.82,
    xMax: 0.52,
    zMin: -14.78,
    zMax: -13.45
  };

  const ROOM_BOUNDS = [
    {
      zoneId: "guard_booth",
      subId: "booth_main",
      name: "值班监控室",
      xMin: -3.20,
      xMax: 3.20,
      zMin: 7.80,
      zMax: 11.80,
      slab: { xMin: -3.03, xMax: 3.03, zMin: 7.97, zMax: 11.63 },
      floorMatKey: "tileFloorWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "corridor_b2",
      subId: "C_SOUTH",
      name: "B2 环形冷廊 · 南段",
      xMin: -6.80,
      xMax: 6.80,
      zMin: 5.00,
      zMax: 7.80,
      slab: { xMin: -6.63, xMax: 6.63, zMin: 5.17, zMax: 7.63 },
      floorMatKey: "tileFloorWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "corridor_b2",
      subId: "C_WEST",
      name: "B2 环形冷廊 · 西段",
      xMin: -6.80,
      xMax: -4.00,
      zMin: -5.00,
      zMax: 5.00,
      slab: { xMin: -6.63, xMax: -4.17, zMin: -4.95, zMax: 4.95 },
      openEdges: { north: true, south: true },
      floorMatKey: "tileFloorWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "corridor_b2",
      subId: "C_NORTH",
      name: "B2 环形冷廊 · 北段",
      xMin: -6.80,
      xMax: 6.80,
      zMin: -7.80,
      zMax: -5.00,
      slab: { xMin: -6.63, xMax: 6.63, zMin: -7.63, zMax: -5.17 },
      floorMatKey: "tileFloorWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "corridor_b2",
      subId: "C_EAST",
      name: "B2 环形冷廊 · 东涉水段",
      xMin: 4.00,
      xMax: 6.80,
      zMin: -5.00,
      zMax: 5.00,
      slab: { xMin: 4.17, xMax: 6.63, zMin: -4.95, zMax: 4.95 },
      openEdges: { north: true, south: true },
      floorMatKey: "tileFloorWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "cold_storage",
      subId: "cold_main",
      name: "一号冷藏停尸库",
      xMin: -4.00,
      xMax: 4.00,
      zMin: -5.00,
      zMax: 0.50,
      slab: { xMin: -3.83, xMax: 3.83, zMin: -4.83, zMax: 0.33 },
      floorMatKey: "tileFloorWet",
      ceilMatKey: "stainlessDark"
    },
    {
      zoneId: "autopsy_wash",
      subId: "wash_main",
      name: "解剖洗消间",
      xMin: -4.00,
      xMax: 4.00,
      zMin: 0.50,
      zMax: 5.00,
      slab: { xMin: -3.83, xMax: 3.83, zMin: 0.67, zMax: 4.83 },
      floorMatKey: "tileWashWhite",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "farewell_hall",
      subId: "farewell_main",
      name: "旧告别厅",
      xMin: -12.80,
      xMax: -6.80,
      zMin: -4.50,
      zMax: 4.50,
      slab: { xMin: -12.63, xMax: -6.97, zMin: -4.33, zMax: 4.33 },
      floorMatKey: "darkWood",
      ceilMatKey: "darkWood"
    },
    {
      zoneId: "furnace_room",
      subId: "furnace_main",
      name: "丙号焚化炉室",
      floor: 0,
      yBase: 0,
      xMin: -9.60,
      xMax: 0.80,
      zMin: -13.40,
      zMax: -7.80,
      slab: { xMin: -9.43, xMax: 0.63, zMin: -13.23, zMax: -7.97 },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "archive_room",
      subId: "archive_main",
      name: "东翼旧档证物室",
      floor: 0,
      yBase: 0,
      xMin: 6.80,
      xMax: 12.60,
      zMin: -1.60,
      zMax: 4.60,
      slab: { xMin: 6.97, xMax: 12.43, zMin: -1.43, zMax: 4.43 },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "b2_b3_stairwell",
      subId: "stairwell_main",
      name: "B2—B3 折返步梯井",
      floor: -1,
      yBase: 0,
      customGeometry: true,
      xMin: 6.80,
      xMax: 10.60,
      zMin: -7.80,
      zMax: -2.00,
      slab: { xMin: 6.97, xMax: 10.43, zMin: -7.63, zMax: -2.17 },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "b2_b3_elevator",
      subId: "elevator_shaft",
      name: "重型运尸货梯井",
      floor: -1,
      yBase: 0,
      customGeometry: true,
      xMin: 6.80,
      xMax: 9.60,
      zMin: 5.00,
      zMax: 7.80,
      slab: { xMin: 6.97, xMax: 9.43, zMin: 5.17, zMax: 7.63 },
      floorMatKey: "stainlessDark",
      ceilMatKey: "stainlessDark"
    },
    {
      zoneId: "b3_corridor",
      subId: "B3_SOUTH",
      name: "B3 深层管廊 · 南段",
      floor: 1,
      yBase: B3_FLOOR_Y,
      xMin: -6.80,
      xMax: 6.80,
      zMin: 5.00,
      zMax: 7.80,
      slab: { xMin: -6.63, xMax: 6.63, zMin: 5.17, zMax: 7.63 },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "b3_corridor",
      subId: "B3_WEST",
      name: "B3 深层管廊 · 西段",
      floor: 1,
      yBase: B3_FLOOR_Y,
      xMin: -6.80,
      xMax: -4.00,
      zMin: -5.00,
      zMax: 5.00,
      slab: { xMin: -6.63, xMax: -4.17, zMin: -4.95, zMax: 4.95 },
      openEdges: { north: true, south: true },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "b3_corridor",
      subId: "B3_NORTH",
      name: "B3 深层管廊 · 北段",
      floor: 1,
      yBase: B3_FLOOR_Y,
      xMin: -6.80,
      xMax: 6.80,
      zMin: -7.80,
      zMax: -5.00,
      slab: { xMin: -6.63, xMax: 6.63, zMin: -7.63, zMax: -5.17 },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "b3_corridor",
      subId: "B3_EAST",
      name: "B3 深层管廊 · 东段",
      floor: 1,
      yBase: B3_FLOOR_Y,
      xMin: 4.00,
      xMax: 6.80,
      zMin: -5.00,
      zMax: 5.00,
      slab: { xMin: 4.17, xMax: 6.63, zMin: -4.95, zMax: 4.95 },
      openEdges: { north: true, south: true },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "b3_pump_room",
      subId: "b3_pump_main",
      name: "B3 深井排涝泵房",
      floor: 1,
      yBase: B3_FLOOR_Y,
      xMin: -4.00,
      xMax: 4.00,
      zMin: 0.40,
      zMax: 5.00,
      slab: { xMin: -3.83, xMax: 3.83, zMin: 0.57, zMax: 4.83 },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    },
    {
      zoneId: "b3_old_morgue",
      subId: "b3_old_morgue_main",
      name: "B3 1996 封存旧冷库",
      floor: 1,
      yBase: B3_FLOOR_Y,
      xMin: -4.00,
      xMax: 4.00,
      zMin: -5.00,
      zMax: 0.40,
      slab: { xMin: -3.83, xMax: 3.83, zMin: -4.83, zMax: 0.23 },
      floorMatKey: "tileFloorWet",
      ceilMatKey: "stainlessDark"
    },
    {
      zoneId: "b3_ash_vault",
      subId: "b3_ash_main",
      name: "B3 通风暗道与骨灰窖",
      floor: 1,
      yBase: B3_FLOOR_Y,
      xMin: -11.80,
      xMax: -6.80,
      zMin: -4.80,
      zMax: 3.60,
      slab: { xMin: -11.63, xMax: -6.97, zMin: -4.63, zMax: 3.43 },
      floorMatKey: "concreteWet",
      ceilMatKey: "concreteWet"
    }
  ];

  const CAMERA_DEFS = {
    "CAM-01": {
      id: "CAM-01",
      label: "B2 环形冷廊北西岔口",
      roomId: "corridor_b2",
      pos: [-6.42, 2.66, -7.15],
      lookAt: [2.80, 1.05, -6.15],
      fov: 78
    },
    "CAM-02": {
      id: "CAM-02",
      label: "一号冷藏停尸库",
      roomId: "cold_storage",
      pos: [3.52, 2.66, -4.58],
      lookAt: [-1.50, 1.05, -2.05],
      fov: 76
    },
    "CAM-03": {
      id: "CAM-03",
      label: "旧告别厅",
      roomId: "farewell_hall",
      pos: [-7.26, 2.66, 3.05],
      lookAt: [-11.35, 1.18, -0.25],
      fov: 76
    },
    "CAM-04": {
      id: "CAM-04",
      label: "备用内线",
      roomId: "guard_booth",
      pos: [2.72, 2.66, 11.32],
      lookAt: [-1.45, 1.08, 8.95],
      fov: 76
    }
  };

  const HIDE_SPOTS = [
    { id: "HIDE_BOOTH_DESK", roomId: "guard_booth", x: -2.10, z: 8.70, radius: 1.05 },
    { id: "HIDE_COLD_GURNEY", roomId: "cold_storage", x: 1.20, z: -0.60, radius: 1.10 },
    { id: "HIDE_WASH_PARTITION", roomId: "autopsy_wash", x: -3.35, z: 1.15, radius: 1.00 },
    { id: "HIDE_FAREWELL_WREATH", roomId: "farewell_hall", x: -7.60, z: -1.40, radius: 1.15 },
    { id: "HIDE_EAST_PIPES", roomId: "corridor_b2", x: 6.15, z: -1.80, radius: 1.05 },
    { id: "HIDE_FURNACE_BOILER", roomId: "furnace_room", x: -8.80, z: -9.00, radius: 1.15 }
  ];

  const VIRTUAL_LIGHT_DEFS = [
    { id: "L_BOOTH_DESK", zoneId: "guard_booth", pos: [-1.60, 1.65, 8.55], color: 0xffc97a, intensity: 0.82, distance: 5.8, branch: "booth_lock_cctv" },
    { id: "L_BOOTH_CEIL", zoneId: "guard_booth", pos: [0.00, 2.92, 9.80], color: 0xb8dae4, intensity: 0.46, distance: 6.8, branch: "booth_lock_cctv" },
    { id: "L_COR_S1", zoneId: "corridor_b2", pos: [-0.50, 2.92, 6.40], color: 0x86b4be, intensity: 0.38, distance: 6.8, branch: "corridor" },
    { id: "L_COR_SW", zoneId: "corridor_b2", pos: [-5.40, 2.92, 6.40], color: 0x76a2ae, intensity: 0.32, distance: 6.2, branch: "corridor" },
    { id: "L_COR_W1", zoneId: "corridor_b2", pos: [-5.40, 2.92, 1.50], color: 0x729ea8, intensity: 0.30, distance: 6.2, branch: "corridor" },
    { id: "L_COR_W2", zoneId: "corridor_b2", pos: [-5.40, 2.92, -2.50], color: 0x74a0aa, intensity: 0.34, distance: 6.4, branch: "corridor", dyingTube: true },
    { id: "L_COR_NW", zoneId: "corridor_b2", pos: [-5.40, 2.92, -6.40], color: 0x7aa8b4, intensity: 0.36, distance: 6.6, branch: "corridor", dyingTube: true },
    { id: "L_COR_NE", zoneId: "corridor_b2", pos: [2.30, 2.92, -6.40], color: 0x7aa8b4, intensity: 0.34, distance: 6.4, branch: "corridor" },
    { id: "L_COR_E1", zoneId: "corridor_b2", pos: [5.40, 2.80, 0.00], color: 0xd07228, intensity: 0.42, distance: 6.8, branch: "emergency" },
    { id: "L_COLD_MAIN", zoneId: "cold_storage", pos: [0.40, 2.92, -2.40], color: 0x6ac4d8, intensity: 0.58, distance: 7.8, branch: "cold_compressor" },
    { id: "L_COLD_WARN", zoneId: "cold_storage", pos: [2.30, 2.65, -4.60], color: 0xff2820, intensity: 0.52, distance: 5.5, branch: "alarm" },
    { id: "L_WASH_SINK", zoneId: "autopsy_wash", pos: [-1.20, 2.85, 1.30], color: 0xbce0e8, intensity: 0.52, distance: 6.8, branch: "aux_uv_furnace" },
    { id: "L_WASH_CAB", zoneId: "autopsy_wash", pos: [-3.10, 2.60, 3.40], color: 0x78a6b4, intensity: 0.28, distance: 5.4, branch: "aux_uv_furnace" },
    { id: "L_FARE_BIER", zoneId: "farewell_hall", pos: [-10.20, 2.88, 0.00], color: 0x9ec0be, intensity: 0.38, distance: 7.2, branch: "farewell" },
    { id: "L_FARE_BRAZIER", zoneId: "farewell_hall", pos: [-8.80, 0.95, 0.00], color: 0xff7828, intensity: 0.0, distance: 7.4, branch: "brazier" },
    { id: "L_FURN_MOUTH", zoneId: "furnace_room", pos: [-5.20, 1.55, -11.20], color: 0xff541c, intensity: 0.58, distance: 7.6, branch: "furnace" },
    { id: "L_FURN_EXIT", zoneId: "furnace_room", pos: [-0.15, 2.75, -12.80], color: 0x24e870, intensity: 0.48, distance: 5.6, branch: "exit" },
    { id: "L_ARCHIVE_MAIN", zoneId: "archive_room", pos: [9.70, 2.92, 1.40], color: 0xdcb878, intensity: 0.54, distance: 7.6, branch: "archive" },
    { id: "L_STAIR_TOP", zoneId: "b2_b3_stairwell", pos: [7.80, 2.86, -6.90], color: 0xd07a32, intensity: 0.44, distance: 6.4, branch: "emergency" },
    { id: "L_STAIR_MID", zoneId: "b2_b3_stairwell", pos: [8.70, -0.35, -2.35], color: 0xcc6024, intensity: 0.48, distance: 6.8, branch: "emergency" },
    { id: "L_STAIR_BOT", zoneId: "b2_b3_stairwell", floor: 1, pos: [8.70, B3_FLOOR_Y + 2.42, -7.42], color: 0xd0682a, intensity: 0.48, distance: 6.8, branch: "b3_emergency" },
    { id: "L_ELEV_CAB", zoneId: "b2_b3_elevator", pos: [8.20, B3_FLOOR_Y + 2.25, 6.40], color: 0xe89c46, intensity: 0.56, distance: 5.2, branch: "b3_lift" },
    { id: "L_B3_COR_N", zoneId: "b3_corridor", floor: 1, pos: [0.00, B3_FLOOR_Y + 2.90, -6.40], color: 0x6ea0a6, intensity: 0.44, distance: 7.6, branch: "b3_power" },
    { id: "L_B3_COR_W", zoneId: "b3_corridor", floor: 1, pos: [-5.40, B3_FLOOR_Y + 2.90, -1.00], color: 0xc85826, intensity: 0.42, distance: 7.6, branch: "b3_emergency" },
    { id: "L_B3_COR_S", zoneId: "b3_corridor", floor: 1, pos: [0.60, B3_FLOOR_Y + 2.90, 6.40], color: 0x72a6aa, intensity: 0.46, distance: 7.8, branch: "b3_power" },
    { id: "L_B3_COR_E", zoneId: "b3_corridor", floor: 1, pos: [5.40, B3_FLOOR_Y + 2.90, 0.40], color: 0xd46a2c, intensity: 0.42, distance: 7.2, branch: "b3_emergency" },
    { id: "L_B3_PUMP_MAIN", zoneId: "b3_pump_room", floor: 1, pos: [0.00, B3_FLOOR_Y + 2.90, 2.70], color: 0xe2a854, intensity: 0.62, distance: 8.0, branch: "b3_power" },
    { id: "L_B3_PUMP_ZHOU", zoneId: "b3_pump_room", floor: 1, pos: [-2.50, B3_FLOOR_Y + 1.55, 0.90], color: 0xffc478, intensity: 0.48, distance: 4.8, branch: "b3_emergency" },
    { id: "L_B3_OLD_MORGUE", zoneId: "b3_old_morgue", floor: 1, pos: [-0.20, B3_FLOOR_Y + 2.90, -2.30], color: 0x5cb6c8, intensity: 0.56, distance: 8.0, branch: "b3_power" },
    { id: "L_B3_ASH_VAULT", zoneId: "b3_ash_vault", floor: 1, pos: [-9.20, B3_FLOOR_Y + 2.86, -0.60], color: 0xd83238, intensity: 0.62, distance: 8.2, branch: "b3_urn" }
  ];

  const DOOR_SPECS = [
    {
      id: "D_BOOTH",
      label: "值班室重型钢门",
      axis: "x",
      x: 0.00,
      z: 7.80,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: -1,
      matKey: "stainlessDark",
      locked: false,
      open: false,
      hasPeepSlot: true,
      roomA: "guard_booth",
      roomB: "corridor_b2",
      standPos: [0.00, 1.62, 9.05]
    },
    {
      id: "D_COLD_MAIN",
      label: "一号冷藏库双开保温门",
      axis: "x",
      x: 2.30,
      z: -5.00,
      width: 1.80,
      height: 2.25,
      doubleLeaf: true,
      swingDir: -1,
      matKey: "stainless",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "cold_storage",
      standPos: [2.30, 1.62, -6.20]
    },
    {
      id: "D_WASH_SOUTH",
      label: "解剖洗消间南门",
      axis: "x",
      x: -2.20,
      z: 5.00,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: 1,
      matKey: "stainlessDark",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "autopsy_wash",
      standPos: [-2.20, 1.62, 6.20]
    },
    {
      id: "D_COLD_WASH",
      label: "冷库—洗消间连通门",
      axis: "x",
      x: 2.20,
      z: 0.50,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: 1,
      matKey: "stainless",
      locked: true,
      bolted: true,
      open: false,
      roomA: "autopsy_wash",
      roomB: "cold_storage",
      standPos: [2.20, 1.62, 1.70]
    },
    {
      id: "D_SHUTTER_SE",
      label: "东南防火防烟卷帘",
      axis: "z",
      x: 3.88,
      z: 6.40,
      width: 2.56,
      height: 2.45,
      isShutter: true,
      matKey: "rustedIron",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "corridor_b2",
      standPos: [2.55, 1.62, 6.40]
    },
    {
      id: "D_WASH_EAST",
      label: "洗消间东侧排污门",
      axis: "z",
      x: 4.00,
      z: 2.80,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: 1,
      matKey: "rustedIron",
      locked: true,
      bolted: true,
      open: false,
      roomA: "autopsy_wash",
      roomB: "corridor_b2",
      standPos: [2.75, 1.62, 2.80]
    },
    {
      id: "D_FAREWELL_SOUTH",
      label: "旧告别厅南正门",
      axis: "z",
      x: -6.80,
      z: 2.40,
      width: 1.60,
      height: 2.30,
      doubleLeaf: true,
      swingDir: -1,
      matKey: "darkWood",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "farewell_hall",
      standPos: [-5.50, 1.62, 2.40]
    },
    {
      id: "D_FAREWELL_NORTH",
      label: "旧告别厅北侧暗门",
      axis: "z",
      x: -6.80,
      z: -2.80,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: 1,
      matKey: "darkWood",
      locked: true,
      bolted: true,
      open: false,
      roomA: "farewell_hall",
      roomB: "corridor_b2",
      standPos: [-8.00, 1.62, -2.80]
    },
    {
      id: "D_SHUTTER_NE",
      label: "东北防火防烟卷帘",
      axis: "z",
      x: 3.88,
      z: -6.40,
      width: 2.56,
      height: 2.45,
      isShutter: true,
      matKey: "rustedIron",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "corridor_b2",
      standPos: [2.55, 1.62, -6.40]
    },
    {
      id: "D_FURNACE_MAIN",
      label: "丙号焚化炉防爆双开门",
      axis: "x",
      x: -5.20,
      z: -7.80,
      width: 2.00,
      height: 2.35,
      doubleLeaf: true,
      swingDir: -1,
      matKey: "rustedIron",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "furnace_room",
      standPos: [-5.20, 1.62, -6.45]
    },
    {
      id: "D_STAIR_HATCH",
      label: "B2 应急逃生步梯封门",
      axis: "x",
      x: -0.15,
      z: -13.40,
      width: 1.30,
      height: 2.10,
      doubleLeaf: false,
      swingDir: -1,
      matKey: "rustedIron",
      locked: true,
      open: false,
      roomA: "furnace_room",
      roomB: "furnace_room",
      standPos: [-0.15, 1.62, -12.10]
    },
    {
      id: "D_ARCHIVE_DOOR",
      label: "东翼旧档证物室铁门",
      axis: "z",
      x: 6.80,
      y: 0,
      z: 1.20,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: 1,
      matKey: "rustedIron",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "archive_room",
      standPos: [5.55, 1.62, 1.20]
    },
    {
      id: "D_B2_STAIR",
      label: "B2—B3 检修步梯防火门",
      axis: "z",
      x: 6.80,
      y: 0,
      z: -6.90,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: 1,
      matKey: "rustedIron",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "b2_b3_stairwell",
      standPos: [5.55, 1.62, -6.90]
    },
    {
      id: "D_B2_ELEVATOR",
      label: "B2 重型运尸货梯铁栅门",
      axis: "z",
      x: 6.80,
      y: 0,
      z: 6.40,
      width: 1.60,
      height: 2.25,
      doubleLeaf: true,
      swingDir: 1,
      matKey: "stainlessDark",
      locked: true,
      open: false,
      roomA: "corridor_b2",
      roomB: "b2_b3_elevator",
      standPos: [5.55, 1.62, 6.40]
    },
    {
      id: "D_B3_ELEVATOR",
      label: "B3 重型运尸货梯铁栅门",
      axis: "z",
      x: 6.80,
      y: B3_FLOOR_Y,
      z: 6.40,
      width: 1.60,
      height: 2.25,
      doubleLeaf: true,
      swingDir: 1,
      matKey: "stainlessDark",
      locked: true,
      open: false,
      roomA: "b3_corridor",
      roomB: "b2_b3_elevator",
      standPos: [5.55, B3_FLOOR_Y + 1.62, 6.40]
    },
    {
      id: "D_B3_PUMP",
      label: "B3 排涝泵房水密钢门",
      axis: "x",
      x: 0.00,
      y: B3_FLOOR_Y,
      z: 5.00,
      width: 1.30,
      height: 2.15,
      doubleLeaf: false,
      swingDir: 1,
      matKey: "rustedIron",
      locked: false,
      open: false,
      roomA: "b3_corridor",
      roomB: "b3_pump_room",
      standPos: [0.00, B3_FLOOR_Y + 1.62, 6.20]
    },
    {
      id: "D_B3_OLD_MORGUE",
      label: "1996 封存旧冷库铁门",
      axis: "x",
      x: 0.00,
      y: B3_FLOOR_Y,
      z: -5.00,
      width: 1.40,
      height: 2.20,
      doubleLeaf: true,
      swingDir: -1,
      matKey: "stainlessDark",
      locked: true,
      open: false,
      roomA: "b3_corridor",
      roomB: "b3_old_morgue",
      standPos: [0.00, B3_FLOOR_Y + 1.62, -6.20]
    },
    {
      id: "D_B3_ASH_VAULT",
      label: "B3 骨灰窖南入口铁门",
      axis: "z",
      x: -6.80,
      y: B3_FLOOR_Y,
      z: 1.60,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: -1,
      matKey: "rustedIron",
      locked: false,
      open: false,
      roomA: "b3_corridor",
      roomB: "b3_ash_vault",
      standPos: [-5.55, B3_FLOOR_Y + 1.62, 1.60]
    },
    {
      id: "D_B3_TUNNEL_EXIT",
      label: "B3 骨灰窖北暗道逃生门",
      axis: "z",
      x: -6.80,
      y: B3_FLOOR_Y,
      z: -3.40,
      width: 1.20,
      height: 2.15,
      doubleLeaf: false,
      swingDir: 1,
      matKey: "rustedIron",
      locked: false,
      open: false,
      roomA: "b3_ash_vault",
      roomB: "b3_corridor",
      standPos: [-5.55, B3_FLOOR_Y + 1.62, -3.40]
    },
    {
      id: "D_B3_SHUTTER",
      label: "B3 西管廊应急防火卷帘",
      axis: "x",
      x: -5.40,
      y: B3_FLOOR_Y,
      z: -1.00,
      width: 2.50,
      height: 2.45,
      isShutter: true,
      matKey: "rustedIron",
      locked: false,
      open: true,
      roomA: "b3_corridor",
      roomB: "b3_corridor",
      standPos: [-5.15, B3_FLOOR_Y + 1.62, -0.15]
    }
  ];

  function boxOverlap2D(a, b, eps) {
    const e = eps || 1e-5;
    const ox = Math.min(a.xMax, b.xMax) - Math.max(a.xMin, b.xMin);
    const oz = Math.min(a.zMax, b.zMax) - Math.max(a.zMin, b.zMin);
    if (ox > e && oz > e) {
      return ox * oz;
    }
    return 0;
  }

  function boxOverlap3D(a, b, eps) {
    const e = eps || 1e-5;
    const ox = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
    const oy = Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY);
    const oz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
    if (ox > e && oy > e && oz > e) {
      return ox * oy * oz;
    }
    return 0;
  }

  function rayIntersectsAABB(ox, oy, oz, dx, dy, dz, maxT, box) {
    let tmin = 0.0;
    let tmax = maxT;
    let t1;
    let t2;
    let tmp;

    if (Math.abs(dx) < 1e-8) {
      if (ox < box.minX || ox > box.maxX) {
        return false;
      }
    } else {
      t1 = (box.minX - ox) / dx;
      t2 = (box.maxX - ox) / dx;
      if (t1 > t2) {
        tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tmin) {
        tmin = t1;
      }
      if (t2 < tmax) {
        tmax = t2;
      }
      if (tmin > tmax) {
        return false;
      }
    }

    if (Math.abs(dy) < 1e-8) {
      if (oy < box.minY || oy > box.maxY) {
        return false;
      }
    } else {
      t1 = (box.minY - oy) / dy;
      t2 = (box.maxY - oy) / dy;
      if (t1 > t2) {
        tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tmin) {
        tmin = t1;
      }
      if (t2 < tmax) {
        tmax = t2;
      }
      if (tmin > tmax) {
        return false;
      }
    }

    if (Math.abs(dz) < 1e-8) {
      if (oz < box.minZ || oz > box.maxZ) {
        return false;
      }
    } else {
      t1 = (box.minZ - oz) / dz;
      t2 = (box.maxZ - oz) / dz;
      if (t1 > t2) {
        tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      if (t1 > tmin) {
        tmin = t1;
      }
      if (t2 < tmax) {
        tmax = t2;
      }
      if (tmin > tmax) {
        return false;
      }
    }

    return tmax >= 0.001 && tmin <= maxT - 0.02;
  }

  function mergeGeometryList(THREE, geoms, disposeInputs) {
    if (!geoms || geoms.length === 0) {
      return null;
    }
    let totalVerts = 0;
    let totalIndices = 0;
    for (let i = 0; i < geoms.length; i++) {
      const g = geoms[i];
      if (!g || !g.attributes || !g.attributes.position) {
        continue;
      }
      const vCount = g.attributes.position.count;
      totalVerts += vCount;
      totalIndices += g.index ? g.index.count : vCount;
    }
    if (totalVerts === 0) {
      return null;
    }

    const posArr = new Float32Array(totalVerts * 3);
    const normArr = new Float32Array(totalVerts * 3);
    const uvArr = new Float32Array(totalVerts * 2);
    const idxArr = totalVerts > 65535 ? new Uint32Array(totalIndices) : new Uint16Array(totalIndices);

    let vOffset = 0;
    let iOffset = 0;

    for (let i = 0; i < geoms.length; i++) {
      const g = geoms[i];
      if (!g || !g.attributes || !g.attributes.position) {
        continue;
      }
      if (!g.attributes.normal) {
        g.computeVertexNormals();
      }
      const pAttr = g.attributes.position;
      const nAttr = g.attributes.normal;
      const uAttr = g.attributes.uv;
      const vCount = pAttr.count;

      for (let v = 0; v < vCount; v++) {
        const po = (vOffset + v) * 3;
        posArr[po] = pAttr.getX(v);
        posArr[po + 1] = pAttr.getY(v);
        posArr[po + 2] = pAttr.getZ(v);
        normArr[po] = nAttr.getX(v);
        normArr[po + 1] = nAttr.getY(v);
        normArr[po + 2] = nAttr.getZ(v);
        const uo = (vOffset + v) * 2;
        if (uAttr) {
          uvArr[uo] = uAttr.getX(v);
          uvArr[uo + 1] = uAttr.getY(v);
        }
      }

      if (g.index) {
        const srcIdx = g.index;
        const iCount = srcIdx.count;
        for (let k = 0; k < iCount; k++) {
          idxArr[iOffset + k] = srcIdx.getX(k) + vOffset;
        }
        iOffset += iCount;
      } else {
        for (let k = 0; k < vCount; k++) {
          idxArr[iOffset + k] = k + vOffset;
        }
        iOffset += vCount;
      }

      vOffset += vCount;
      if (disposeInputs && g.dispose) {
        g.dispose();
      }
    }

    const merged = new THREE.BufferGeometry();
    merged.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    merged.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
    merged.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
    merged.setIndex(new THREE.BufferAttribute(idxArr, 1));
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
    return merged;
  }

  function scaleGeometryUV(geo, scaleX, scaleY) {
    if (!geo || !geo.attributes || !geo.attributes.uv) {
      return geo;
    }
    if (scaleX === 1 && scaleY === 1) {
      return geo;
    }
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * scaleX, uv.getY(i) * scaleY);
    }
    return geo;
  }

  function applyAtlasUV(geo, rect) {
    if (!geo || !geo.attributes || !geo.attributes.uv || !rect) {
      return geo;
    }
    const uv = geo.attributes.uv;
    const du = rect.u1 - rect.u0;
    const dv = rect.v1 - rect.v0;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, rect.u0 + uv.getX(i) * du, rect.v0 + uv.getY(i) * dv);
    }
    return geo;
  }

  function lerpAngleY(current, target, alpha) {
    let delta = target - current;
    while (delta > Math.PI) {
      delta -= Math.PI * 2;
    }
    while (delta < -Math.PI) {
      delta += Math.PI * 2;
    }
    return current + delta * alpha;
  }

  function extractBoxFaceGeometry(THREE, srcBox, faceIdx, scaleU, scaleV) {
    const grp = srcBox.groups[faceIdx];
    const pSrc = srcBox.attributes.position;
    const nSrc = srcBox.attributes.normal;
    const uSrc = srcBox.attributes.uv;
    const idxSrc = srcBox.index;
    const baseVert = faceIdx * 4;
    const pos = new Float32Array(12);
    const norm = new Float32Array(12);
    const uv = new Float32Array(8);
    const idx = new Uint16Array(grp.count);

    for (let v = 0; v < 4; v++) {
      const sv = baseVert + v;
      pos[v * 3] = pSrc.getX(sv);
      pos[v * 3 + 1] = pSrc.getY(sv);
      pos[v * 3 + 2] = pSrc.getZ(sv);
      norm[v * 3] = nSrc.getX(sv);
      norm[v * 3 + 1] = nSrc.getY(sv);
      norm[v * 3 + 2] = nSrc.getZ(sv);
      uv[v * 2] = uSrc.getX(sv) * scaleU;
      uv[v * 2 + 1] = uSrc.getY(sv) * scaleV;
    }
    for (let k = 0; k < grp.count; k++) {
      idx[k] = idxSrc.getX(grp.start + k) - baseVert;
    }

    const faceGeo = new THREE.BufferGeometry();
    faceGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    faceGeo.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
    faceGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    faceGeo.setIndex(new THREE.BufferAttribute(idx, 1));
    return faceGeo;
  }

  function createStaticBatcher(THREE, parentGroup) {
    const buckets = new Map();
    const tmpMat4 = new THREE.Matrix4();

    function getBucket(mat, castShadow, receiveShadow) {
      let matMap = buckets.get(mat);
      if (!matMap) {
        matMap = {};
        buckets.set(mat, matMap);
      }
      const key = (castShadow ? 2 : 0) | (receiveShadow ? 1 : 0);
      if (!matMap[key]) {
        matMap[key] = {
          mat: mat,
          castShadow: !!castShadow,
          receiveShadow: !!receiveShadow,
          geoms: []
        };
      }
      return matMap[key];
    }

    function addGeo(geo, mat, castShadow, receiveShadow) {
      if (!geo || !mat) {
        return;
      }
      getBucket(mat, castShadow, receiveShadow).geoms.push(geo);
    }

    function addMultiFaceBox(sx, sy, sz, cx, cy, cz, faceMats, faceUvScales, castShadow, receiveShadow) {
      const boxGeo = new THREE.BoxGeometry(sx, sy, sz);
      tmpMat4.makeTranslation(cx, cy, cz);
      for (let f = 0; f < 6; f++) {
        const mat = faceMats[f];
        if (!mat) {
          continue;
        }
        const uvScale = faceUvScales && faceUvScales[f] ? faceUvScales[f] : null;
        const su = uvScale ? uvScale[0] : 1;
        const sv = uvScale ? uvScale[1] : 1;
        const fGeo = extractBoxFaceGeometry(THREE, boxGeo, f, su, sv);
        fGeo.applyMatrix4(tmpMat4);
        addGeo(fGeo, mat, castShadow, receiveShadow);
      }
      boxGeo.dispose();
    }

    function flush() {
      const meshes = [];
      buckets.forEach(function (matMap) {
        const keys = Object.keys(matMap);
        for (let i = 0; i < keys.length; i++) {
          const b = matMap[keys[i]];
          if (b.geoms.length === 0) {
            continue;
          }
          const merged = mergeGeometryList(THREE, b.geoms, true);
          if (!merged) {
            continue;
          }
          const mesh = new THREE.Mesh(merged, b.mat);
          mesh.castShadow = b.castShadow;
          mesh.receiveShadow = b.receiveShadow;
          if (parentGroup) {
            parentGroup.add(mesh);
          }
          meshes.push(mesh);
        }
      });
      buckets.clear();
      return meshes;
    }

    return {
      addGeo: addGeo,
      addMultiFaceBox: addMultiFaceBox,
      flush: flush
    };
  }

  function subtreeContainsSkipped(obj, skipSet) {
    if (!skipSet) {
      return false;
    }
    if (skipSet.has(obj)) {
      return true;
    }
    for (let i = 0; i < obj.children.length; i++) {
      if (subtreeContainsSkipped(obj.children[i], skipSet)) {
        return true;
      }
    }
    return false;
  }

  function mergeGroupStaticMeshes(THREE, rootGroup, skipSet) {
    rootGroup.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(rootGroup.matrixWorld).invert();
    const relMatrix = new THREE.Matrix4();
    const buckets = new Map();
    const toRemove = [];
    const oldGeoms = new Set();

    const children = rootGroup.children.slice();
    for (let c = 0; c < children.length; c++) {
      const child = children[c];
      if (subtreeContainsSkipped(child, skipSet)) {
        continue;
      }
      let canMerge = true;
      const collected = [];
      child.traverse(function (node) {
        if (node.isMesh) {
          if (Array.isArray(node.material) || !node.material || !node.geometry) {
            canMerge = false;
            return;
          }
          collected.push(node);
        }
      });
      if (!canMerge || collected.length === 0) {
        continue;
      }
      for (let k = 0; k < collected.length; k++) {
        const m = collected[k];
        const cloned = m.geometry.clone();
        relMatrix.multiplyMatrices(invRoot, m.matrixWorld);
        cloned.applyMatrix4(relMatrix);
        let matMap = buckets.get(m.material);
        if (!matMap) {
          matMap = {};
          buckets.set(m.material, matMap);
        }
        const bKey = (m.castShadow ? 2 : 0) | (m.receiveShadow ? 1 : 0);
        if (!matMap[bKey]) {
          matMap[bKey] = {
            mat: m.material,
            castShadow: !!m.castShadow,
            receiveShadow: !!m.receiveShadow,
            geoms: []
          };
        }
        matMap[bKey].geoms.push(cloned);
        oldGeoms.add(m.geometry);
      }
      toRemove.push(child);
    }

    if (toRemove.length === 0) {
      return;
    }

    for (let r = 0; r < toRemove.length; r++) {
      rootGroup.remove(toRemove[r]);
    }
    oldGeoms.forEach(function (g) {
      if (g && g.dispose) {
        g.dispose();
      }
    });

    buckets.forEach(function (matMap) {
      const keys = Object.keys(matMap);
      for (let i = 0; i < keys.length; i++) {
        const b = matMap[keys[i]];
        const merged = mergeGeometryList(THREE, b.geoms, true);
        if (!merged) {
          continue;
        }
        const mesh = new THREE.Mesh(merged, b.mat);
        mesh.castShadow = b.castShadow;
        mesh.receiveShadow = b.receiveShadow;
        rootGroup.add(mesh);
      }
    });
  }

  function evalVoltageDipEnvelope(u) {
    if (u <= 0 || u >= 1) {
      return 1.0;
    }
    if (u < 0.22) {
      return 1.0 - (u / 0.22) * 0.84;
    }
    if (u < 0.48) {
      return 0.16 + ((u - 0.22) / 0.26) * 0.52;
    }
    if (u < 0.72) {
      return 0.68 - ((u - 0.48) / 0.24) * 0.64;
    }
    return 0.04 + ((u - 0.72) / 0.28) * 0.92;
  }

  function createSharedCorpseGeometries(THREE) {
    const shroudGeo = new THREE.PlaneGeometry(0.64, 1.72, 12, 26);
    shroudGeo.rotateX(-Math.PI / 2);
    const pos = shroudGeo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const nx = Math.abs(x) / 0.32;
      const nz = (z + 0.86) / 1.72;
      const lateral = Math.max(0, Math.cos(Math.min(1, nx) * Math.PI * 0.5));
      let profile = 0.02;

      if (nz < 0.16) {
        const u = nz / 0.16;
        const noseRidge = nx < 0.24 ? Math.cos((nx / 0.24) * Math.PI * 0.5) * Math.sin(u * Math.PI) * 0.032 : 0;
        profile = 0.02 + Math.sin(u * Math.PI) * 0.22 * Math.pow(lateral, 1.35) + noseRidge;
      } else if (nz < 0.23) {
        profile = 0.085 * Math.pow(lateral, 1.25);
      } else if (nz < 0.54) {
        const u = (nz - 0.23) / 0.31;
        const ribCrest = Math.sin(u * Math.PI) * 0.165;
        const shoulderPad = u < 0.35 ? Math.sin((u / 0.35) * Math.PI) * 0.028 * Math.sin(Math.min(1, nx) * Math.PI) : 0;
        profile = (0.135 + ribCrest) * Math.pow(lateral, 0.84) + shoulderPad;
      } else if (nz < 0.85) {
        const u = (nz - 0.54) / 0.31;
        const legSplit = Math.cos(nx * Math.PI * 1.8) * 0.014 * lateral;
        const kneeBump = u > 0.42 && u < 0.72 ? Math.sin(((u - 0.42) / 0.30) * Math.PI) * 0.024 * lateral : 0;
        profile = (0.175 - u * 0.075) * Math.pow(lateral, 1.05) + kneeBump + legSplit;
      } else {
        const u = (nz - 0.85) / 0.15;
        const toePeak = Math.sin(u * Math.PI) * 0.125;
        profile = (0.105 + toePeak) * Math.pow(lateral, 1.22);
      }

      const fold = (Math.sin(x * 28 + z * 9) * 0.009 + Math.cos(x * 16 - z * 14) * 0.004) * lateral;
      const h = Math.max(0.015, Math.min(0.33, profile + fold));
      pos.setY(i, h);
    }
    shroudGeo.computeVertexNormals();

    const headWrapGeo = new THREE.SphereGeometry(0.115, 14, 12);

    const upperTmp = new THREE.Group();
    const bustGeom = new THREE.CylinderGeometry(0.135, 0.225, 0.56, 18, 12, true);
    const bp = bustGeom.attributes.position;
    for (let i = 0; i < bp.count; i++) {
      const bx = bp.getX(i);
      const by = bp.getY(i);
      const bz = bp.getZ(i);
      const ba = Math.atan2(bz, bx);
      const bf = Math.sin(ba * 8 + by * 11) * 0.014;
      bp.setXYZ(i, bx * 1.15 + Math.cos(ba) * bf, by, bz * 0.72 + Math.sin(ba) * bf);
    }
    bustGeom.computeVertexNormals();

    const tagShroud = {};
    const tagBloodHem = {};
    const tagSkin = {};
    const tagFace = {};
    const tagHair = {};
    const tagVoid = {};

    const sitBust = new THREE.Mesh(bustGeom, tagShroud);
    sitBust.position.set(0, 0.28, -0.26);
    sitBust.rotation.x = Math.PI * 0.48;
    const bloodHemBand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.235, 0.22, 16, 4, true), tagBloodHem);
    bloodHemBand.scale.set(1.16, 1.0, 0.74);
    bloodHemBand.position.set(0, 0.14, -0.14);
    bloodHemBand.rotation.x = Math.PI * 0.48;
    upperTmp.add(bloodHemBand);

    for (let rib = 0; rib < 4; rib++) {
      const ribRidge = new THREE.Mesh(new THREE.TorusGeometry(0.11 - rib * 0.008, 0.011, 6, 14, Math.PI), tagShroud);
      ribRidge.position.set(0, 0.30 - rib * 0.036, -0.32 + rib * 0.042);
      ribRidge.rotation.x = Math.PI * 0.12;
      upperTmp.add(ribRidge);
    }
    const collarL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.14, 6), tagSkin);
    collarL.position.set(-0.075, 0.31, -0.44);
    collarL.rotation.z = Math.PI * 0.42;
    const collarR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.14, 6), tagSkin);
    collarR.position.set(0.075, 0.31, -0.44);
    collarR.rotation.z = -Math.PI * 0.42;
    upperTmp.add(collarL, collarR);

    const sitHeadGrp = new THREE.Group();
    sitHeadGrp.position.set(0, 0.32, -0.58);
    sitHeadGrp.rotation.set(0.25, 0, 0.22);
    const sitSkull = new THREE.Mesh(new THREE.SphereGeometry(0.108, 18, 14), tagFace);
    sitSkull.scale.set(0.82, 1.14, 0.94);
    const sitSocketL = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), tagVoid);
    sitSocketL.position.set(-0.028, 0.016, 0.086);
    const sitSocketR = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), tagVoid);
    sitSocketR.position.set(0.028, 0.016, 0.086);
    const sitHair = new THREE.Mesh(new THREE.SphereGeometry(0.114, 16, 12, -Math.PI * 0.22, Math.PI * 1.44, 0.04, Math.PI * 0.80), tagHair);
    sitHair.scale.set(0.86, 1.18, 0.98);
    sitHair.rotation.y = Math.PI;
    sitHeadGrp.add(sitSkull, sitSocketL, sitSocketR, sitHair);
    for (let hs = -2; hs <= 2; hs++) {
      const wStrand = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0018, 0.24, 5), tagHair);
      wStrand.position.set(hs * 0.030, -0.06, 0.068 - Math.abs(hs) * 0.012);
      wStrand.rotation.z = hs * 0.08;
      sitHeadGrp.add(wStrand);
    }
    upperTmp.add(sitBust, sitHeadGrp);

    for (let sSide = -1; sSide <= 1; sSide += 2) {
      const armGrp = new THREE.Group();
      armGrp.position.set(sSide * 0.18, 0.30, -0.34);
      const upperA = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.030, 0.28, 10), tagShroud);
      upperA.rotation.x = Math.PI * 0.36;
      upperA.position.set(0, 0.06, 0.12);
      const foreA = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.30, 8), tagSkin);
      foreA.rotation.x = Math.PI * 0.22;
      foreA.position.set(-sSide * 0.02, 0.18, 0.28);
      const palmA = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), tagSkin);
      palmA.scale.set(0.8, 1.2, 0.45);
      palmA.position.set(-sSide * 0.02, 0.29, 0.38);
      armGrp.add(upperA, foreA, palmA);
      for (let cf = 0; cf < 5; cf++) {
        const fx = -sSide * 0.02 + (-0.020 + cf * 0.010);
        const claw = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0018, 0.068, 5), cf === 2 ? tagVoid : tagSkin);
        claw.position.set(fx, 0.335, 0.415);
        claw.rotation.x = 0.65;
        const knk = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 5, 4), tagSkin);
        knk.position.set(fx, 0.315, 0.398);
        armGrp.add(claw, knk);
      }
      upperTmp.add(armGrp);
    }

    upperTmp.updateMatrixWorld(true);
    const buckets = new Map([
      [tagShroud, []],
      [tagBloodHem, []],
      [tagSkin, []],
      [tagFace, []],
      [tagHair, []],
      [tagVoid, []]
    ]);
    upperTmp.traverse(function (node) {
      if (node.isMesh && buckets.has(node.material)) {
        const g = node.geometry;
        g.applyMatrix4(node.matrixWorld);
        buckets.get(node.material).push(g);
      }
    });

    return {
      shroudGeo: shroudGeo,
      headWrapGeo: headWrapGeo,
      upperShroudGeo: mergeGeometryList(THREE, buckets.get(tagShroud), true),
      upperBloodHemGeo: mergeGeometryList(THREE, buckets.get(tagBloodHem), true),
      upperSkinGeo: mergeGeometryList(THREE, buckets.get(tagSkin), true),
      upperFaceGeo: mergeGeometryList(THREE, buckets.get(tagFace), true),
      upperHairGeo: mergeGeometryList(THREE, buckets.get(tagHair), true),
      upperVoidGeo: mergeGeometryList(THREE, buckets.get(tagVoid), true)
    };
  }

  function createShroudedBodyMesh(THREE, shroudMat, M, sharedGeos) {
    const geos = sharedGeos || createSharedCorpseGeometries(THREE);
    const group = new THREE.Group();
    const skinMat = (M && M.stalkerSkin) ? M.stalkerSkin : shroudMat;
    const faceMat = (M && M.stalkerFace) ? M.stalkerFace : skinMat;
    const hairMat = (M && M.stalkerHair) ? M.stalkerHair : shroudMat;
    const voidMat = (M && M.stalkerVoid) ? M.stalkerVoid : shroudMat;
    const bloodHemMat = (M && M.bloodHemShroud) ? M.bloodHemShroud : shroudMat;

    const shroudMesh = new THREE.Mesh(geos.shroudGeo, shroudMat);
    shroudMesh.castShadow = false;
    shroudMesh.receiveShadow = true;
    group.add(shroudMesh);

    const headWrap = new THREE.Mesh(geos.headWrapGeo, shroudMat);
    headWrap.scale.set(0.88, 0.86, 1.08);
    headWrap.position.set(0, 0.14, -0.68);
    group.add(headWrap);

    const upperPivot = new THREE.Group();
    upperPivot.position.set(0, 0.04, -0.10);
    upperPivot.add(
      new THREE.Mesh(geos.upperShroudGeo, shroudMat),
      new THREE.Mesh(geos.upperBloodHemGeo, bloodHemMat),
      new THREE.Mesh(geos.upperSkinGeo, skinMat),
      new THREE.Mesh(geos.upperFaceGeo, faceMat),
      new THREE.Mesh(geos.upperHairGeo, hairMat),
      new THREE.Mesh(geos.upperVoidGeo, voidMat)
    );

    upperPivot.visible = false;
    group.add(upperPivot);

    return {
      group: group,
      shroudMesh: shroudMesh,
      headWrap: headWrap,
      upperPivot: upperPivot
    };
  }

  function create3DStalkerRig(THREE, M) {
    const group = new THREE.Group();
    group.name = "CorridorStalker3D";

    const appMat = M.corridorApparition || M.stalkerShroud || M.linenCloth;
    const veilMat = M.corridorApparitionVeil || M.stalkerVoid || M.mourningBlack;
    const depthMat = M.corridorApparitionDepth || null;
    const lungeMat = M.corridorApparitionLunge || appMat;
    const lungeVeilMat = M.corridorApparitionLungeVeil || veilMat;
    const lungeDepthMat = M.corridorApparitionLungeDepth || depthMat;
    const eyeMat = M.stalkerEye || M.lampCold;
    const voidMat = M.stalkerVoid || M.mourningBlack;
    const poolMat = M.stalkerShadowPool || M.waterPuddle;

    const shadowPool = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.38), poolMat);
    shadowPool.rotation.x = -Math.PI * 0.5;
    shadowPool.position.set(0, 0.015, 0);
    group.add(shadowPool);

    const upperPivot = new THREE.Group();
    upperPivot.position.set(0, 0.0, 0);
    group.add(upperPivot);

    function buildCurvedShroudGeo(width, height, curveDepth) {
      const geo = new THREE.PlaneGeometry(width, height, 18, 30);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const nx = x / (width * 0.5);
        const ny = (y + height * 0.5) / height;
        const absX = Math.abs(nx);
        const arch = Math.cos(Math.min(1, absX) * Math.PI * 0.5) * curveDepth;
        const crownRelief = ny > 0.78 && absX < 0.34
          ? Math.cos((absX / 0.34) * Math.PI * 0.5) * Math.sin(((ny - 0.78) / 0.22) * Math.PI) * 0.068
          : 0;
        const shoulderRelief = ny > 0.58 && ny < 0.79 && absX < 0.62
          ? Math.cos((absX / 0.62) * Math.PI * 0.5) * Math.sin(((ny - 0.58) / 0.21) * Math.PI) * 0.042
          : 0;
        const drapeFold = Math.sin(nx * 8.2 + ny * 5.6) * 0.015 * (1.0 - ny * 0.32);
        const hemWave = ny < 0.28 ? Math.cos(nx * 11.5) * 0.018 * (1.0 - ny / 0.28) : 0;
        pos.setZ(i, arch + crownRelief + shoulderRelief + drapeFold + hemWave);
      }
      geo.computeVertexNormals();
      return geo;
    }

    function buildLungeShroudGeo(width, height, curveDepth) {
      const geo = new THREE.PlaneGeometry(width, height, 20, 30);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const nx = x / (width * 0.5);
        const ny = (y + height * 0.5) / height;
        const absX = Math.abs(nx);
        const torsoArch = Math.cos(Math.min(1, absX) * Math.PI * 0.5) * curveDepth;
        const armYMask = ny > 0.42 && ny < 0.84 ? Math.sin(((ny - 0.42) / 0.42) * Math.PI) : 0;
        const armXMask = absX > 0.28 ? Math.min(1, (absX - 0.28) / 0.72) : 0;
        const clawReach = armYMask * armXMask * armXMask * 0.30;
        const jawThrust = ny > 0.66 && absX < 0.34
          ? Math.cos((absX / 0.34) * Math.PI * 0.5) * Math.sin(Math.min(1, (ny - 0.66) / 0.28) * Math.PI) * 0.11
          : 0;
        const strideKnee = ny > 0.14 && ny < 0.44 && nx > -0.10 && nx < 0.35
          ? Math.sin(((ny - 0.14) / 0.30) * Math.PI) * 0.055
          : 0;
        const drapeFold = Math.sin(nx * 8.5 + ny * 6.0) * 0.016 * (1.0 - ny * 0.25);
        pos.setZ(i, torsoArch + clawReach + jawThrust + strideKnee + drapeFold);
      }
      geo.computeVertexNormals();
      return geo;
    }

    const standingFootOffset = -0.078;
    const standingCenterY = 1.00 + standingFootOffset;
    const standingGroup = new THREE.Group();
    standingGroup.name = "CorridorStalkerStanding";
    upperPivot.add(standingGroup);

    const primaryGeo = buildCurvedShroudGeo(1.16, 2.00, 0.155);
    const gownMesh = new THREE.Mesh(primaryGeo, appMat);
    gownMesh.position.set(0, standingCenterY, 0);
    gownMesh.castShadow = true;
    gownMesh.receiveShadow = true;
    if (depthMat) {
      gownMesh.customDepthMaterial = depthMat;
    }
    standingGroup.add(gownMesh);

    const veilGeo = buildCurvedShroudGeo(1.18, 2.00, 0.115);
    const veilL = new THREE.Mesh(veilGeo, veilMat);
    veilL.position.set(-0.025, standingCenterY, -0.048);
    veilL.rotation.y = 0.32;
    const veilR = new THREE.Mesh(veilGeo, veilMat);
    veilR.position.set(0.025, standingCenterY, -0.048);
    veilR.rotation.y = -0.32;
    standingGroup.add(veilL, veilR);

    const standShadowCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 1.42, 10, 1, false), voidMat);
    standShadowCore.scale.set(1.15, 1.0, 0.48);
    standShadowCore.position.set(0, 0.88, -0.055);
    standingGroup.add(standShadowCore);

    const lungeFootOffset = -0.112;
    const lungeCenterY = 1.02 + lungeFootOffset;
    const lungeGroup = new THREE.Group();
    lungeGroup.name = "CorridorStalkerLunge";
    lungeGroup.visible = false;
    upperPivot.add(lungeGroup);

    const lungeGeo = buildLungeShroudGeo(1.36, 2.04, 0.135);
    const lungeMesh = new THREE.Mesh(lungeGeo, lungeMat);
    lungeMesh.position.set(0, lungeCenterY, 0.04);
    lungeMesh.castShadow = true;
    lungeMesh.receiveShadow = true;
    if (lungeDepthMat) {
      lungeMesh.customDepthMaterial = lungeDepthMat;
    }
    lungeGroup.add(lungeMesh);

    const lungeVeilGeo = buildLungeShroudGeo(1.38, 2.04, 0.10);
    const lungeVeilL = new THREE.Mesh(lungeVeilGeo, lungeVeilMat);
    lungeVeilL.position.set(-0.032, lungeCenterY, -0.04);
    lungeVeilL.rotation.y = 0.34;
    const lungeVeilR = new THREE.Mesh(lungeVeilGeo, lungeVeilMat);
    lungeVeilR.position.set(0.032, lungeCenterY, -0.04);
    lungeVeilR.rotation.y = -0.34;
    lungeGroup.add(lungeVeilL, lungeVeilR);

    const lungeShadowCore = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.38, 10, 1, false), voidMat);
    lungeShadowCore.scale.set(1.22, 1.0, 0.46);
    lungeShadowCore.position.set(0, 0.86, -0.045);
    lungeGroup.add(lungeShadowCore);

    const headPivot = new THREE.Group();
    headPivot.position.set(0.042, 1.632, 0.122);
    upperPivot.add(headPivot);

    const hoodCore = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), voidMat);
    hoodCore.scale.set(0.85, 1.15, 0.45);
    hoodCore.position.set(0, 0, -0.048);
    headPivot.add(hoodCore);

    const eyeGlintGeo = new THREE.SphereGeometry(0.0028, 6, 5);
    const leftEye = new THREE.Mesh(eyeGlintGeo, eyeMat);
    leftEye.position.set(-0.016, 0.006, 0.036);
    leftEye.visible = false;
    const rightEye = new THREE.Mesh(eyeGlintGeo, eyeMat);
    rightEye.position.set(0.019, -0.002, 0.036);
    rightEye.visible = false;
    headPivot.add(leftEye, rightEye);

    const mistCount = 20;
    const mistPos = new Float32Array(mistCount * 3);
    const mistCol = new Float32Array(mistCount * 3);
    const mistSeeds = new Float32Array(mistCount * 4);
    for (let m = 0; m < mistCount; m++) {
      const s1 = Math.sin(m * 19.13 + 0.4) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(m * 47.71 + 1.9) * 29431.2173;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(m * 83.27 + 3.7) * 18371.7191;
      const r3 = s3 - Math.floor(s3);
      const mx = (r1 - 0.5) * 0.68;
      const my = 0.06 + r2 * 1.12;
      const mz = (r3 - 0.5) * 0.34;
      mistPos[m * 3] = mx;
      mistPos[m * 3 + 1] = my;
      mistPos[m * 3 + 2] = mz;
      const isIchor = m % 3 === 0;
      mistCol[m * 3] = isIchor ? 0.55 : 0.32;
      mistCol[m * 3 + 1] = isIchor ? 0.08 : 0.36;
      mistCol[m * 3 + 2] = isIchor ? 0.10 : 0.38;
      mistSeeds[m * 4] = mx;
      mistSeeds[m * 4 + 1] = 0.22 + r2 * 0.38;
      mistSeeds[m * 4 + 2] = mz;
      mistSeeds[m * 4 + 3] = r1 * Math.PI * 2;
    }
    const mistGeo = new THREE.BufferGeometry();
    mistGeo.setAttribute("position", new THREE.BufferAttribute(mistPos, 3));
    mistGeo.setAttribute("color", new THREE.BufferAttribute(mistCol, 3));
    const mistPoints = new THREE.Points(mistGeo, M.dustParticle);
    mistPoints.frustumCulled = false;
    group.add(mistPoints);

    const jawPivot = new THREE.Group();
    const leftArmPivot = new THREE.Group();
    const rightArmPivot = new THREE.Group();
    const leftForearm = new THREE.Group();
    const rightForearm = new THREE.Group();
    const leftLegPivot = new THREE.Group();
    const rightLegPivot = new THREE.Group();
    const tatters = [];

    return {
      group: group,
      upperPivot: upperPivot,
      standingGroup: standingGroup,
      lungeGroup: lungeGroup,
      headPivot: headPivot,
      jawPivot: jawPivot,
      leftEye: leftEye,
      rightEye: rightEye,
      leftArmPivot: leftArmPivot,
      rightArmPivot: rightArmPivot,
      leftForearm: leftForearm,
      rightForearm: rightForearm,
      leftLegPivot: leftLegPivot,
      rightLegPivot: rightLegPivot,
      gownMesh: gownMesh,
      veilL: veilL,
      veilR: veilR,
      lungeMesh: lungeMesh,
      lungeVeilL: lungeVeilL,
      lungeVeilR: lungeVeilR,
      mistPoints: mistPoints,
      mistSeeds: mistSeeds,
      tatters: tatters,
      shadowPool: shadowPool
    };
  }

  function createB3StokerRig(THREE, M) {
    const group = new THREE.Group();
    group.name = "B3StokerEntity3D";

    const cutoutMat = M.b3StokerCutout || M.corridorApparition || M.rustedIron;
    const veilMat = M.b3StokerVeil || M.corridorApparitionVeil || M.mourningBlack;
    const depthMat = M.b3StokerDepth || null;
    const poolMat = M.stalkerShadowPool || M.waterPuddle;
    const emberMat = M.crimsonEmber || M.lampRed;

    const shadowPool = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 1.58), poolMat);
    shadowPool.rotation.x = -Math.PI * 0.5;
    shadowPool.position.set(0, 0.018, 0);
    group.add(shadowPool);

    const bodyPivot = new THREE.Group();
    group.add(bodyPivot);

    function buildStokerGeo(w, h, curveD) {
      const geo = new THREE.PlaneGeometry(w, h, 18, 28);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const nx = x / (w * 0.5);
        const ny = (y + h * 0.5) / h;
        const absX = Math.abs(nx);
        const arch = Math.cos(Math.min(1, absX) * Math.PI * 0.5) * curveD;
        const shoulderHunch = ny > 0.56 && ny < 0.86
          ? Math.sin(((ny - 0.56) / 0.30) * Math.PI) * Math.cos(Math.min(1, absX * 1.15) * Math.PI * 0.5) * 0.072
          : 0;
        const headForward = ny > 0.76 && nx < 0.12 && nx > -0.48
          ? Math.sin(Math.min(1, (ny - 0.76) / 0.20) * Math.PI) * 0.064
          : 0;
        const apronRelief = ny > 0.28 && ny < 0.62 && absX < 0.45
          ? Math.cos((absX / 0.45) * Math.PI * 0.5) * 0.034
          : 0;
        const armRelief = ny > 0.34 && ny < 0.72 && absX > 0.34
          ? Math.sin(((ny - 0.34) / 0.38) * Math.PI) * Math.min(1, (absX - 0.34) / 0.48) * 0.055
          : 0;
        pos.setZ(i, arch + shoulderHunch + headForward + apronRelief + armRelief);
      }
      geo.computeVertexNormals();
      return geo;
    }

    const width = 1.38;
    const height = 2.08;
    const footOffset = -0.082;
    const geo = buildStokerGeo(width, height, 0.175);

    const bodyMesh = new THREE.Mesh(geo, cutoutMat);
    bodyMesh.position.set(0, height * 0.5 + footOffset, 0);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    if (depthMat) {
      bodyMesh.customDepthMaterial = depthMat;
    }
    bodyPivot.add(bodyMesh);

    const veilGeo = buildStokerGeo(width + 0.04, height, 0.115);
    const veilL = new THREE.Mesh(veilGeo, veilMat);
    veilL.position.set(-0.030, height * 0.5 + footOffset, -0.048);
    veilL.rotation.y = 0.30;
    const veilR = new THREE.Mesh(veilGeo, veilMat);
    veilR.position.set(0.030, height * 0.5 + footOffset, -0.048);
    veilR.rotation.y = -0.30;
    bodyPivot.add(veilL, veilR);

    const stokerBackCore = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 1.34, 10), M.stalkerVoid || M.mourningBlack);
    stokerBackCore.scale.set(1.25, 1.0, 0.56);
    stokerBackCore.position.set(-0.02, 1.04, -0.068);
    bodyPivot.add(stokerBackCore);

    const chainPivot = new THREE.Group();
    chainPivot.position.set(0.29, 0.88, 0.07);
    const chainLinkGeos = [];
    for (let cl = 0; cl < 7; cl++) {
      const link = new THREE.TorusGeometry(0.028, 0.0085, 6, 10);
      if (cl % 2 === 1) {
        link.rotateY(Math.PI * 0.5);
      }
      link.translate(0, -cl * 0.044, 0);
      chainLinkGeos.push(link);
    }
    const chainMesh = new THREE.Mesh(mergeGeometryList(THREE, chainLinkGeos, true), M.rustedIron);
    chainPivot.add(chainMesh);
    bodyPivot.add(chainPivot);

    const emberGeo = new THREE.SphereGeometry(0.0075, 8, 6);
    const emberEyeL = new THREE.Mesh(emberGeo, emberMat);
    emberEyeL.position.set(-0.229, 1.681, 0.208);
    const emberEyeR = new THREE.Mesh(emberGeo, emberMat);
    emberEyeR.position.set(-0.163, 1.735, 0.202);
    bodyPivot.add(emberEyeL, emberEyeR);

    const dripCount = 18;
    const dripPos = new Float32Array(dripCount * 3);
    const dripCol = new Float32Array(dripCount * 3);
    const dripSeeds = new Float32Array(dripCount * 4);
    for (let d = 0; d < dripCount; d++) {
      const r1 = (Math.sin(d * 21.7 + 0.5) * 43758.5453) % 1;
      const r2 = (Math.sin(d * 49.3 + 1.2) * 29431.2173) % 1;
      const r3 = (Math.sin(d * 79.1 + 3.1) * 18371.7191) % 1;
      const a1 = r1 < 0 ? r1 + 1 : r1;
      const a2 = r2 < 0 ? r2 + 1 : r2;
      const a3 = r3 < 0 ? r3 + 1 : r3;
      const dx = (a1 - 0.5) * 0.78;
      const dy = 0.08 + a2 * 1.45;
      const dz = (a3 - 0.5) * 0.38;
      dripPos[d * 3] = dx;
      dripPos[d * 3 + 1] = dy;
      dripPos[d * 3 + 2] = dz;
      const isSpark = d % 3 === 0;
      dripCol[d * 3] = isSpark ? 0.92 : 0.12;
      dripCol[d * 3 + 1] = isSpark ? 0.28 : 0.16;
      dripCol[d * 3 + 2] = isSpark ? 0.08 : 0.18;
      dripSeeds[d * 4] = dx;
      dripSeeds[d * 4 + 1] = 0.28 + a2 * 0.45;
      dripSeeds[d * 4 + 2] = dz;
      dripSeeds[d * 4 + 3] = a1 * Math.PI * 2;
    }
    const dripGeo = new THREE.BufferGeometry();
    dripGeo.setAttribute("position", new THREE.BufferAttribute(dripPos, 3));
    dripGeo.setAttribute("color", new THREE.BufferAttribute(dripCol, 3));
    const dripPoints = new THREE.Points(dripGeo, M.emberParticle || M.dustParticle);
    dripPoints.frustumCulled = false;
    group.add(dripPoints);

    return {
      group: group,
      bodyPivot: bodyPivot,
      bodyMesh: bodyMesh,
      veilL: veilL,
      veilR: veilR,
      emberEyeL: emberEyeL,
      emberEyeR: emberEyeR,
      chainPivot: chainPivot,
      dripPoints: dripPoints,
      dripSeeds: dripSeeds,
      shadowPool: shadowPool
    };
  }

  function create3DDoorPeekerRig(THREE, M) {
    const group = new THREE.Group();
    group.name = "DoorPeeker3D";

    const contentPivot = new THREE.Group();
    group.add(contentPivot);

    const halfFaceMat = M.doorSliverHalfFace || M.peepSlotEye || M.stalkerSkin || M.linenCloth;
    const faceGeo = new THREE.PlaneGeometry(0.48, 0.60, 12, 16);
    const fPos = faceGeo.attributes.position;
    for (let i = 0; i < fPos.count; i++) {
      const x = fPos.getX(i);
      const y = fPos.getY(i);
      const nx = x / 0.24;
      const ny = y / 0.30;
      const curveZ = Math.cos(Math.min(1, Math.abs(nx)) * Math.PI * 0.5) * 0.068;
      const browRidge = ny > 0.14 && ny < 0.56 ? Math.sin(((ny - 0.14) / 0.42) * Math.PI) * 0.018 : 0;
      const fingerGrip = ny < -0.18 && nx > 0.12 ? (nx - 0.12) * 0.032 : 0;
      fPos.setZ(i, curveZ + browRidge + fingerGrip);
    }
    faceGeo.computeVertexNormals();

    const faceMesh = new THREE.Mesh(faceGeo, halfFaceMat);
    faceMesh.renderOrder = 4;
    contentPivot.add(faceMesh);

    const eyeballPivot = new THREE.Group();
    eyeballPivot.position.set(0.02, 0.06, 0.07);
    contentPivot.add(eyeballPivot);

    return {
      group: group,
      contentPivot: contentPivot,
      faceMesh: faceMesh,
      eyeballPivot: eyeballPivot
    };
  }

  function createSharedRimFingersGeometries(THREE) {
    const tmp = new THREE.Group();
    const skinTag = {};
    const voidTag = {};
    for (let i = 0; i < 4; i++) {
      const fPivot = new THREE.Group();
      fPivot.position.set(-0.068 + i * 0.045, 0.02, 0.01);
      const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0075, 0.065, 8), skinTag);
      knuckle.rotation.x = Math.PI * 0.42;
      knuckle.position.set(0, 0.012, 0.016);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0052, 0.052, 8), skinTag);
      tip.rotation.x = Math.PI * 0.88;
      tip.position.set(0, -0.006, 0.044);
      const nail = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.014, 0.004), voidTag);
      nail.position.set(0, -0.022, 0.050);
      fPivot.add(knuckle, tip, nail);
      tmp.add(fPivot);
    }
    tmp.updateMatrixWorld(true);
    const skinGeos = [];
    const voidGeos = [];
    tmp.traverse(function (node) {
      if (node.isMesh) {
        node.geometry.applyMatrix4(node.matrixWorld);
        if (node.material === voidTag) {
          voidGeos.push(node.geometry);
        } else {
          skinGeos.push(node.geometry);
        }
      }
    });
    return {
      skinGeo: mergeGeometryList(THREE, skinGeos, true),
      voidGeo: mergeGeometryList(THREE, voidGeos, true)
    };
  }

  function create3DRimFingersRig(THREE, M, sharedGeos) {
    const geos = sharedGeos || createSharedRimFingersGeometries(THREE);
    const group = new THREE.Group();
    const skinMat = M.stalkerSkin || M.linenCloth;
    const voidMat = M.stalkerVoid || M.mourningBlack;
    group.add(
      new THREE.Mesh(geos.skinGeo, skinMat),
      new THREE.Mesh(geos.voidGeo, voidMat)
    );
    return group;
  }

  function createPlayerAvatarRig(THREE, M) {
    const group = new THREE.Group();
    group.name = "PlayerAvatar";
    group.rotation.order = "YXZ";

    const jacketMat = M.avatarJacket || M.stainlessDark;
    const trimMat = M.avatarTrim || M.linenCloth;
    const badgeMat = M.avatarIdBadge || M.linenCloth;
    const trouserMat = M.avatarTrousers || M.darkLeather;
    const skinMat = M.avatarSkin || M.linenCloth;
    const hairMat = M.avatarHair || M.mourningBlack;
    const gloveMat = M.avatarGlove || M.stainless;
    const bootMat = M.avatarBoot || M.darkLeather;
    const beltMat = M.darkLeather || bootMat;
    const torchBodyMat = M.stainlessDark || bootMat;
    const torchLensMat = M.avatarTorchLens || M.lampWarm;

    function addShadowMesh(parent, geo, mat, px, py, pz, rx, ry, rz, sx, sy, sz) {
      const m = new THREE.Mesh(geo, mat);
      if (px || py || pz) {
        m.position.set(px || 0, py || 0, pz || 0);
      }
      if (rx || ry || rz) {
        m.rotation.set(rx || 0, ry || 0, rz || 0);
      }
      if (sx !== undefined) {
        m.scale.set(sx, sy, sz);
      }
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    const pelvisCap = addShadowMesh(
      group,
      new THREE.SphereGeometry(0.148, 14, 10),
      trouserMat,
      0, 0.875, 0,
      0, 0, 0,
      1.20, 0.64, 0.78
    );

    const upperBodyPivot = new THREE.Group();
    upperBodyPivot.position.set(0, 0.92, 0);
    group.add(upperBodyPivot);

    const torsoPts = [
      new THREE.Vector2(0.010, 0.00),
      new THREE.Vector2(0.152, 0.01),
      new THREE.Vector2(0.158, 0.09),
      new THREE.Vector2(0.144, 0.19),
      new THREE.Vector2(0.160, 0.31),
      new THREE.Vector2(0.176, 0.43),
      new THREE.Vector2(0.162, 0.505),
      new THREE.Vector2(0.092, 0.548),
      new THREE.Vector2(0.010, 0.555)
    ];
    const torsoLathe = new THREE.LatheGeometry(torsoPts, 18);
    addShadowMesh(upperBodyPivot, torsoLathe, jacketMat, 0, 0, 0, 0, 0, 0, 1.24, 1.0, 0.78);
    addShadowMesh(upperBodyPivot, new THREE.CylinderGeometry(0.162, 0.176, 0.11, 16), jacketMat, 0, 0.035, 0, 0, 0, 0, 1.22, 1.0, 0.80);
    addShadowMesh(upperBodyPivot, new THREE.SphereGeometry(0.082, 12, 10), jacketMat, -0.196, 0.472, 0, 0, 0, 0, 1.12, 0.92, 0.94);
    addShadowMesh(upperBodyPivot, new THREE.SphereGeometry(0.082, 12, 10), jacketMat, 0.196, 0.472, 0, 0, 0, 0, 1.12, 0.92, 0.94);
    addShadowMesh(upperBodyPivot, new THREE.CylinderGeometry(0.094, 0.108, 0.065, 14), jacketMat, 0, 0.538, -0.004, 0.08, 0, 0, 1.06, 1.0, 0.98);
    addShadowMesh(upperBodyPivot, new THREE.BoxGeometry(0.056, 0.092, 0.022), jacketMat, -0.054, 0.508, 0.104, -0.18, -0.34, 0.24);
    addShadowMesh(upperBodyPivot, new THREE.BoxGeometry(0.056, 0.092, 0.022), jacketMat, 0.054, 0.508, 0.104, -0.18, 0.34, -0.24);

    addShadowMesh(upperBodyPivot, new THREE.CylinderGeometry(0.072, 0.044, 0.11, 12), trimMat, 0, 0.495, 0.088, -0.22, 0, 0, 1.12, 1.0, 0.55);
    addShadowMesh(upperBodyPivot, new THREE.CylinderGeometry(0.172, 0.176, 0.034, 16, 1, false, Math.PI * 0.62, Math.PI * 0.76), trimMat, 0, 0.448, -0.006, 0, 0, 0, 1.24, 1.0, 0.80);

    addShadowMesh(upperBodyPivot, new THREE.CylinderGeometry(0.154, 0.154, 0.042, 16), beltMat, 0, 0.085, 0, 0, 0, 0, 1.22, 1.0, 0.80);
    addShadowMesh(upperBodyPivot, new THREE.BoxGeometry(0.054, 0.044, 0.020), trimMat, 0, 0.085, 0.125);
    addShadowMesh(upperBodyPivot, new THREE.BoxGeometry(0.048, 0.095, 0.062), beltMat, 0.188, 0.070, 0.015, 0, 0, -0.08);
    addShadowMesh(upperBodyPivot, new THREE.BoxGeometry(0.026, 0.018, 0.014), beltMat, 0.094, 0.432, 0.132, -0.10, 0.24, 0);

    const badgeMesh = addShadowMesh(upperBodyPivot, new THREE.BoxGeometry(0.068, 0.092, 0.008), badgeMat, 0.094, 0.382, 0.136, -0.10, 0.24, 0);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.545, 0.008);
    upperBodyPivot.add(headPivot);

    addShadowMesh(headPivot, new THREE.CylinderGeometry(0.050, 0.058, 0.105, 12), skinMat, 0, 0.034, 0);
    addShadowMesh(headPivot, new THREE.SphereGeometry(0.102, 16, 14), skinMat, 0, 0.150, 0.004, 0, 0, 0, 0.86, 1.06, 0.98);
    addShadowMesh(headPivot, new THREE.SphereGeometry(0.066, 12, 10), skinMat, 0, 0.098, 0.024, 0, 0, 0, 0.82, 0.88, 0.88);
    addShadowMesh(headPivot, new THREE.ConeGeometry(0.015, 0.034, 8), skinMat, 0, 0.140, 0.096, Math.PI * 0.46, 0, 0);
    addShadowMesh(headPivot, new THREE.SphereGeometry(0.023, 8, 8), skinMat, -0.088, 0.146, -0.006, 0, 0, 0, 0.42, 1.0, 0.72);
    addShadowMesh(headPivot, new THREE.SphereGeometry(0.023, 8, 8), skinMat, 0.088, 0.146, -0.006, 0, 0, 0, 0.42, 1.0, 0.72);

    addShadowMesh(headPivot, new THREE.SphereGeometry(0.107, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.64), hairMat, 0, 0.160, -0.008, -0.18, 0, 0, 0.89, 1.06, 1.02);
    addShadowMesh(headPivot, new THREE.SphereGeometry(0.086, 12, 10), hairMat, 0, 0.118, -0.044, 0, 0, 0, 0.90, 0.86, 0.78);
    addShadowMesh(headPivot, new THREE.SphereGeometry(0.072, 12, 8), hairMat, 0, 0.220, 0.034, 0.18, 0, 0, 1.04, 0.46, 0.68);
    mergeGroupStaticMeshes(THREE, headPivot, null);

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(0.218, 0.474, 0);
    upperBodyPivot.add(leftArmPivot);

    addShadowMesh(leftArmPivot, new THREE.CylinderGeometry(0.056, 0.045, 0.28, 12), jacketMat, 0.008, -0.135, 0.006, -0.08, 0, 0.06);
    addShadowMesh(leftArmPivot, new THREE.SphereGeometry(0.045, 10, 8), jacketMat, 0.015, -0.275, 0.018);
    addShadowMesh(leftArmPivot, new THREE.CylinderGeometry(0.044, 0.036, 0.25, 12), jacketMat, 0.004, -0.378, 0.082, -0.52, 0, -0.08);
    addShadowMesh(leftArmPivot, new THREE.SphereGeometry(0.038, 10, 8), gloveMat, -0.004, -0.498, 0.146, 0, 0, 0, 0.86, 1.18, 0.92);
    addShadowMesh(leftArmPivot, new THREE.CylinderGeometry(0.014, 0.011, 0.052, 8), gloveMat, -0.022, -0.502, 0.172, -0.65, 0, 0.35);
    addShadowMesh(leftArmPivot, new THREE.SphereGeometry(0.030, 8, 8), gloveMat, -0.004, -0.542, 0.168, 0, 0, 0, 0.92, 0.86, 1.05);
    mergeGroupStaticMeshes(THREE, leftArmPivot, null);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(-0.218, 0.474, 0);
    upperBodyPivot.add(rightArmPivot);

    addShadowMesh(rightArmPivot, new THREE.CylinderGeometry(0.056, 0.045, 0.275, 12), jacketMat, -0.006, -0.132, 0.010, -0.08, 0, -0.06);
    addShadowMesh(rightArmPivot, new THREE.SphereGeometry(0.045, 10, 8), jacketMat, -0.008, -0.270, 0.022);
    addShadowMesh(rightArmPivot, new THREE.CylinderGeometry(0.044, 0.036, 0.262, 12), jacketMat, 0.010, -0.360, 0.116, -0.81, 0, 0.08);
    addShadowMesh(rightArmPivot, new THREE.SphereGeometry(0.039, 10, 8), gloveMat, 0.026, -0.468, 0.228, 0, 0, 0, 0.90, 1.08, 1.02);
    addShadowMesh(rightArmPivot, new THREE.SphereGeometry(0.030, 8, 8), gloveMat, 0.032, -0.494, 0.256, 0, 0, 0, 0.96, 0.90, 1.04);
    addShadowMesh(rightArmPivot, new THREE.CylinderGeometry(0.018, 0.016, 0.175, 10), torchBodyMat, 0.030, -0.486, 0.252, 2.35, 0, 0);
    addShadowMesh(rightArmPivot, new THREE.CylinderGeometry(0.026, 0.019, 0.036, 10), torchBodyMat, 0.030, -0.556, 0.324, 2.35, 0, 0);
    const torchLens = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 10), torchLensMat);
    torchLens.position.set(0.030, -0.570, 0.338);
    torchLens.rotation.x = 2.35;
    rightArmPivot.add(torchLens);
    mergeGroupStaticMeshes(THREE, rightArmPivot, new Set([torchLens]));

    mergeGroupStaticMeshes(THREE, upperBodyPivot, new Set([headPivot, leftArmPivot, rightArmPivot, badgeMesh]));

    function buildAvatarLeg(sideSign) {
      const legPivot = new THREE.Group();
      legPivot.rotation.order = "YXZ";
      legPivot.position.set(sideSign * 0.095, 0.88, 0);
      addShadowMesh(legPivot, new THREE.SphereGeometry(0.084, 10, 8), trouserMat, 0, 0, 0);
      addShadowMesh(legPivot, new THREE.CylinderGeometry(0.084, 0.066, 0.40, 12), trouserMat, 0, -0.195, 0);

      const kneePivot = new THREE.Group();
      kneePivot.position.set(0, -0.39, 0);
      addShadowMesh(kneePivot, new THREE.SphereGeometry(0.065, 10, 8), trouserMat, 0, 0, 0.002);
      addShadowMesh(kneePivot, new THREE.CylinderGeometry(0.064, 0.052, 0.385, 12), trouserMat, 0, -0.195, -0.004);
      addShadowMesh(kneePivot, new THREE.CylinderGeometry(0.050, 0.054, 0.10, 10), bootMat, 0, -0.400, 0);
      addShadowMesh(kneePivot, new THREE.SphereGeometry(0.056, 10, 8), bootMat, 0, -0.445, 0.048, 0, sideSign * 0.07, 0, 0.94, 0.72, 1.85);
      addShadowMesh(kneePivot, new THREE.BoxGeometry(0.098, 0.028, 0.24), bootMat, 0, -0.476, 0.042, 0, sideSign * 0.07, 0);
      mergeGroupStaticMeshes(THREE, kneePivot, null);
      legPivot.add(kneePivot);

      mergeGroupStaticMeshes(THREE, legPivot, new Set([kneePivot]));
      group.add(legPivot);
      return {
        hip: legPivot,
        knee: kneePivot
      };
    }

    const leftLeg = buildAvatarLeg(1);
    const rightLeg = buildAvatarLeg(-1);

    group.visible = false;

    return {
      group: group,
      pelvisCap: pelvisCap,
      upperBodyPivot: upperBodyPivot,
      headPivot: headPivot,
      leftArmPivot: leftArmPivot,
      rightArmPivot: rightArmPivot,
      leftLegPivot: leftLeg.hip,
      rightLegPivot: rightLeg.hip,
      leftKneePivot: leftLeg.knee,
      rightKneePivot: rightLeg.knee,
      torchLens: torchLens
    };
  }

  function buildWorld(scene, matLib, options) {
    const THREE = global.THREE;
    const opts = options || {};
    const materials = matLib || root.Materials.createMaterialLibrary();
    const M = materials.materials;

    const worldGroup = new THREE.Group();
    worldGroup.name = "MorgueB2World";
    scene.add(worldGroup);

    const colliders = [];
    const moveColliders = [];
    const losColliders = [];
    const colliderMap = {};
    const interactables = {};
    const interactableMeshes = [];
    const doors = {};
    const doorList = [];
    const drawers = {};
    const drawerList = [];
    const pickups = {};
    const auditWallBoxes = [];
    const auditFloorSlabs = [];
    const auditCeilSlabs = [];
    const auditDecals = [];
    const precompileTargets = [];
    const lampFixtures = [];
    const sharedCorpseGeos = createSharedCorpseGeometries(THREE);
    const sharedRimFingersGeos = createSharedRimFingersGeometries(THREE);
    const roomInfoCache = ROOM_BOUNDS.map(function (r) {
      return { zoneId: r.zoneId, subId: r.subId, name: r.name, floor: typeof r.floor === "number" ? r.floor : 0 };
    });
    let furnaceRoomInfo = null;
    for (let rci = 0; rci < roomInfoCache.length; rci++) {
      if (roomInfoCache[rci].zoneId === "furnace_room") {
        furnaceRoomInfo = roomInfoCache[rci];
        break;
      }
    }
    const fallbackRoomInfo = { zoneId: "corridor_b2", subId: "C_SOUTH", name: "B2 环形冷廊", floor: 0 };
    const fallbackB3RoomInfo = { zoneId: "b3_corridor", subId: "B3_SOUTH", name: "B3 深层排污管廊", floor: 1 };
    const elevatorState = {
      powered: false,
      currentFloor: 1,
      targetFloor: 1,
      cabY: B3_FLOOR_Y,
      targetY: B3_FLOOR_Y,
      moving: false,
      departDelay: 0,
      innerGateProgress: 0,
      speed: 1.55
    };
    const archGroup = new THREE.Group();
    archGroup.name = "RoomArchitecture";
    worldGroup.add(archGroup);
    const b2ArchGroup = new THREE.Group();
    b2ArchGroup.name = "B2Architecture";
    archGroup.add(b2ArchGroup);
    const shaftArchGroup = new THREE.Group();
    shaftArchGroup.name = "ShaftArchitecture";
    archGroup.add(shaftArchGroup);

    const b3RootGroup = new THREE.Group();
    b3RootGroup.name = "B3FloorRoot";
    worldGroup.add(b3RootGroup);
    const b3ArchGroup = new THREE.Group();
    b3ArchGroup.name = "B3Architecture";
    b3RootGroup.add(b3ArchGroup);
    const b3DoorsGroup = new THREE.Group();
    b3DoorsGroup.name = "B3FloorDoors";
    b3RootGroup.add(b3DoorsGroup);
    const b3PropsGroup = new THREE.Group();
    b3PropsGroup.name = "B3FloorProps";
    b3RootGroup.add(b3PropsGroup);
    const b3PropsSkip = new Set();

    const b2ArchBatcher = createStaticBatcher(THREE, b2ArchGroup);
    const shaftArchBatcher = createStaticBatcher(THREE, shaftArchGroup);
    const b3ArchBatcher = createStaticBatcher(THREE, b3ArchGroup);
    const b2StaticPropGroups = [];

    let b3VisibleCached = true;
    let forceAllFloorsVisible = false;
    let inPrecompileMode = false;
    function updateFloorVisibility(x, feetY, z) {
      const elevDoorOpenAway = Boolean(doors.D_B2_ELEVATOR && doors.D_B2_ELEVATOR.progress > 0.02 && elevatorState.currentFloor !== 0);
      const showB3 = forceAllFloorsVisible ||
        inPrecompileMode ||
        elevatorState.moving ||
        elevDoorOpenAway ||
        feetY < -0.25 ||
        (x >= 5.85 && ((z >= -7.95 && z <= -1.80) || (z >= 4.85 && z <= 7.95)));
      if (showB3 !== b3VisibleCached) {
        b3VisibleCached = showB3;
        b3RootGroup.visible = showB3;
      }
    }

    function addCollider(col) {
      const entry = {
        id: col.id,
        minX: col.minX,
        maxX: col.maxX,
        minY: typeof col.minY === "number" ? col.minY : 0,
        maxY: typeof col.maxY === "number" ? col.maxY : CEIL_H,
        minZ: col.minZ,
        maxZ: col.maxZ,
        active: typeof col.active === "boolean" ? col.active : true,
        isWall: !!col.isWall,
        isDoor: !!col.isDoor,
        doorId: col.doorId || null,
        blocksLOS: typeof col.blocksLOS === "boolean" ? col.blocksLOS : true,
        blocksMove: typeof col.blocksMove === "boolean" ? col.blocksMove : true
      };
      colliders.push(entry);
      if (entry.blocksMove || entry.id === "col_cold_gurney") {
        moveColliders.push(entry);
      }
      if (entry.blocksLOS) {
        losColliders.push(entry);
      }
      colliderMap[entry.id] = entry;
      return entry;
    }

    function registerInteractable(meta) {
      const targetMesh = meta.mesh;
      const standFeetY = meta.standPos[1] - 1.62;
      const room = getRoomAt(meta.standPos[0], meta.standPos[2], standFeetY);
      const entry = {
        interactId: meta.interactId,
        label: meta.label,
        promptText: meta.promptText || "[E] " + meta.label,
        maxDist: typeof meta.maxDist === "number" ? meta.maxDist : 2.35,
        enabled: typeof meta.enabled === "boolean" ? meta.enabled : true,
        ignoreColliderIds: Array.isArray(meta.ignoreColliderIds) ? meta.ignoreColliderIds.slice() : [],
        mesh: targetMesh,
        auditTargetMesh: meta.auditTargetMesh || targetMesh,
        roomId: meta.roomId || room.zoneId,
        type: meta.type || (meta.doorId ? "door" : (meta.drawerId ? "drawer" : "device")),
        drawerId: meta.drawerId || null,
        doorId: meta.doorId || null,
        viewStandPos: new THREE.Vector3(meta.standPos[0], meta.standPos[1], meta.standPos[2]),
        worldPos: new THREE.Vector3()
      };
      targetMesh.userData.interactId = entry.interactId;
      targetMesh.userData.interactType = entry.type;
      targetMesh.userData.label = entry.label;
      targetMesh.userData.ignoreColliderIds = entry.ignoreColliderIds;
      if (entry.drawerId) {
        targetMesh.userData.drawerId = entry.drawerId;
      }
      if (entry.doorId) {
        targetMesh.userData.doorId = entry.doorId;
      }
      targetMesh.traverse(function (child) {
        child.userData.interactId = entry.interactId;
        child.userData.label = entry.label;
        child.userData.ignoreColliderIds = entry.ignoreColliderIds;
        if (entry.drawerId) {
          child.userData.drawerId = entry.drawerId;
        }
        if (entry.doorId) {
          child.userData.doorId = entry.doorId;
        }
      });
      interactables[entry.interactId] = entry;
      interactableMeshes.push(targetMesh);
      return entry;
    }

    function getRoomAt(x, z, feetY) {
      const fy = typeof feetY === "number" ? feetY : 0;
      const isB3 = fy < -2.10;
      const targetFloor = isB3 ? 1 : 0;
      for (let i = 0; i < ROOM_BOUNDS.length; i++) {
        const r = ROOM_BOUNDS[i];
        const rf = typeof r.floor === "number" ? r.floor : 0;
        if (rf !== -1 && rf !== targetFloor) {
          continue;
        }
        if (x >= r.xMin && x <= r.xMax && z >= r.zMin && z <= r.zMax) {
          return roomInfoCache[i];
        }
      }
      if (!isB3 && furnaceRoomInfo && x >= -0.95 && x <= 0.65 && z >= -14.95 && z < -13.40) {
        return furnaceRoomInfo;
      }
      return isB3 ? fallbackB3RoomInfo : fallbackRoomInfo;
    }

    function getFloorHeightAt(x, z, curFeetY) {
      const hasCurY = typeof curFeetY === "number";
      const fy = hasCurY ? curFeetY : 0;
      if (x >= 6.80 && x <= 9.65 && z >= 5.00 && z <= 7.80) {
        return elevatorState.cabY;
      }
      if (x >= 6.80 && x <= 10.65 && z >= -7.85 && z <= -1.95) {
        if (z >= -3.25) {
          return -2.10;
        }
        if (z >= -6.10) {
          if (x <= 8.70) {
            if (hasCurY && fy < -3.0 && z < -5.85) {
              return B3_FLOOR_Y;
            }
            const t1 = Math.max(0, Math.min(1, (z - (-6.10)) / (-3.25 - (-6.10))));
            return -2.10 * t1;
          }
          const t2 = Math.max(0, Math.min(1, (-3.25 - z) / (-3.25 - (-6.10))));
          return -2.10 - 2.10 * t2;
        }
        if (x > 8.70) {
          return B3_FLOOR_Y;
        }
        return fy > -2.10 ? 0.0 : B3_FLOOR_Y;
      }
      return fy < -2.10 ? B3_FLOOR_Y : 0.0;
    }

    function recordDecal(id, mesh, normalOffset) {
      auditDecals.push({ id: id, mesh: mesh, offset: normalOffset });
      return mesh;
    }

    function buildRoomSlabsAndThresholds() {
      for (let i = 0; i < ROOM_BOUNDS.length; i++) {
        const r = ROOM_BOUNDS[i];
        if (r.customGeometry) {
          continue;
        }
        const yBase = typeof r.yBase === "number" ? r.yBase : 0;
        const floorIdx = typeof r.floor === "number" ? r.floor : 0;
        const targetBatcher = floorIdx === 1 ? b3ArchBatcher : b2ArchBatcher;
        const s = r.slab;
        const w = s.xMax - s.xMin;
        const d = s.zMax - s.zMin;
        const cx = (s.xMin + s.xMax) * 0.5;
        const cz = (s.zMin + s.zMax) * 0.5;

        const floorGeo = scaleGeometryUV(new THREE.BoxGeometry(w, SLAB_THICK, d), Math.max(1, w / 1.8), Math.max(1, d / 1.8));
        floorGeo.translate(cx, yBase - SLAB_THICK * 0.5, cz);
        targetBatcher.addGeo(floorGeo, M[r.floorMatKey] || M.tileFloorWet, false, true);

        const insetW = Math.min(
          s.xMin - (r.xMin + HALF_W),
          (r.xMax - HALF_W) - s.xMax,
          r.openEdges && r.openEdges.north ? s.zMin - r.zMin : s.zMin - (r.zMin + HALF_W),
          r.openEdges && r.openEdges.south ? r.zMax - s.zMax : (r.zMax - HALF_W) - s.zMax
        );
        auditFloorSlabs.push({
          subId: r.subId,
          zoneId: r.zoneId,
          floor: floorIdx,
          xMin: s.xMin,
          xMax: s.xMax,
          zMin: s.zMin,
          zMax: s.zMax,
          minInset: insetW
        });

        const ceilGeo = scaleGeometryUV(new THREE.BoxGeometry(w, SLAB_THICK, d), Math.max(1, w / 2.2), Math.max(1, d / 2.2));
        ceilGeo.translate(cx, yBase + CEIL_H + SLAB_THICK * 0.5, cz);
        targetBatcher.addGeo(ceilGeo, M[r.ceilMatKey] || M.concreteWet, false, true);
        auditCeilSlabs.push({
          subId: r.subId,
          zoneId: r.zoneId,
          floor: floorIdx,
          xMin: s.xMin,
          xMax: s.xMax,
          zMin: s.zMin,
          zMax: s.zMax,
          minInset: insetW
        });
      }

      const openJunctions = [
        { id: "J_SW", xMin: -6.62, xMax: -4.18, zCenter: 5.06 },
        { id: "J_SE", xMin: 4.18, xMax: 6.62, zCenter: 5.06 },
        { id: "J_NW", xMin: -6.62, xMax: -4.18, zCenter: -5.06 },
        { id: "J_NE", xMin: 4.18, xMax: 6.62, zCenter: -5.06 }
      ];
      const floorBases = [0, B3_FLOOR_Y];
      for (let fb = 0; fb < floorBases.length; fb++) {
        const yOff = floorBases[fb];
        const jBatcher = fb === 1 ? b3ArchBatcher : b2ArchBatcher;
        for (let j = 0; j < openJunctions.length; j++) {
          const junc = openJunctions[j];
          const jw = junc.xMax - junc.xMin;
          const jcx = (junc.xMin + junc.xMax) * 0.5;

          const stripGeo = new THREE.BoxGeometry(jw, 0.010, 0.28);
          stripGeo.translate(jcx, yOff + 0.007, junc.zCenter);
          jBatcher.addGeo(stripGeo, M.stainlessDark, false, true);

          const subFillGeo = new THREE.BoxGeometry(jw, 0.076, 0.20);
          subFillGeo.translate(jcx, yOff - 0.040, junc.zCenter);
          jBatcher.addGeo(subFillGeo, M.concreteWet, false, false);

          const beamGeo = new THREE.BoxGeometry(jw + 0.06, 0.14, 0.28);
          beamGeo.translate(jcx, yOff + CEIL_H - 0.072, junc.zCenter);
          jBatcher.addGeo(beamGeo, M.concreteWet, true, true);

          const beamTrimGeo = new THREE.BoxGeometry(jw + 0.04, 0.018, 0.30);
          beamTrimGeo.translate(jcx, yOff + CEIL_H - 0.145, junc.zCenter);
          jBatcher.addGeo(beamTrimGeo, M.rustedIron, false, true);

          const topCapGeo = new THREE.BoxGeometry(jw + 0.06, 0.06, 0.26);
          topCapGeo.translate(jcx, yOff + CEIL_H + SLAB_THICK + 0.032, junc.zCenter);
          jBatcher.addGeo(topCapGeo, M.concreteWet, false, false);
        }
      }
    }

    function addBaseboard(axis, wallPos, sideSign, start, end, yBase, targetBatcher) {
      const len = end - start;
      if (len <= 0.06) {
        return;
      }
      const y0 = typeof yBase === "number" ? yBase : 0;
      const thick = 0.06;
      const height = 0.10;
      const mid = (start + end) * 0.5;
      const geo = axis === "x"
        ? new THREE.BoxGeometry(len, height, thick)
        : new THREE.BoxGeometry(thick, height, len);
      if (axis === "x") {
        geo.translate(mid, y0 + 0.002 + height * 0.5, wallPos + sideSign * (HALF_W + thick * 0.5));
      } else {
        geo.translate(wallPos + sideSign * (HALF_W + thick * 0.5), y0 + 0.002 + height * 0.5, mid);
      }
      (targetBatcher || b2ArchBatcher).addGeo(geo, M.stainlessDark, false, true);
    }

    function addWallWithOpenings(def) {
      const axis = def.axis;
      const pos = def.pos;
      const y0 = typeof def.yBase === "number" ? def.yBase : 0;
      const wallH = typeof def.wallH === "number" ? def.wallH : CEIL_H;
      const yTop = y0 + wallH;
      const isShaftWall = def.id.indexOf("STAIR") !== -1 || def.id.indexOf("ELEV") !== -1;
      const wallBatcher = isShaftWall ? shaftArchBatcher : (y0 < -1.0 ? b3ArchBatcher : b2ArchBatcher);
      const openings = (def.openings || []).slice().sort(function (a, b) {
        return a.start - b.start;
      });
      const negKey = def.negMat || "tileWallWet";
      const posKey = def.posMat || "tileWallWet";
      const edgeMat = M.concreteWet;

      function emitWallPiece(pStart, pEnd, yMin, yMax, segIdx) {
        const len = pEnd - pStart;
        const h = yMax - yMin;
        if (len <= 0.005 || h <= 0.005) {
          return;
        }
        const cy = (yMin + yMax) * 0.5;
        const rx = Math.max(1, len / 1.8);
        const ry = Math.max(1, h / 1.8);
        const relYMin = yMin - y0;
        const relYMax = yMax - y0;
        const effNegKey = negKey !== "boothDado" ? negKey : (relYMin >= 1.40 ? "boothUpperPlaster" : (relYMax <= 1.38 ? "boothLowerDado" : "boothDado"));
        const effPosKey = posKey !== "boothDado" ? posKey : (relYMin >= 1.40 ? "boothUpperPlaster" : (relYMax <= 1.38 ? "boothLowerDado" : "boothDado"));
        const ryNeg = effNegKey === "boothDado" || effNegKey === "boothUpperPlaster" || effNegKey === "boothLowerDado" ? 1 : ry;
        const ryPos = effPosKey === "boothDado" || effPosKey === "boothUpperPlaster" || effPosKey === "boothLowerDado" ? 1 : ry;
        const mNeg = M[effNegKey] || M.tileWallWet;
        const mPos = M[effPosKey] || M.tileWallWet;

        let box;
        if (axis === "x") {
          box = {
            id: def.id + "_s" + segIdx,
            minX: pStart,
            maxX: pEnd,
            minY: yMin,
            maxY: yMax,
            minZ: pos - HALF_W,
            maxZ: pos + HALF_W
          };
          wallBatcher.addMultiFaceBox(
            len,
            h,
            WALL_T,
            (box.minX + box.maxX) * 0.5,
            cy,
            (box.minZ + box.maxZ) * 0.5,
            [edgeMat, edgeMat, edgeMat, edgeMat, mPos, mNeg],
            [null, null, null, null, [rx, ryPos], [rx, ryNeg]],
            true,
            true
          );
        } else {
          box = {
            id: def.id + "_s" + segIdx,
            minX: pos - HALF_W,
            maxX: pos + HALF_W,
            minY: yMin,
            maxY: yMax,
            minZ: pStart,
            maxZ: pEnd
          };
          wallBatcher.addMultiFaceBox(
            WALL_T,
            h,
            len,
            (box.minX + box.maxX) * 0.5,
            cy,
            (box.minZ + box.maxZ) * 0.5,
            [mPos, mNeg, edgeMat, edgeMat, edgeMat, edgeMat],
            [[rx, ryPos], [rx, ryNeg], null, null, null, null],
            true,
            true
          );
        }

        auditWallBoxes.push(box);
        addCollider({
          id: "col_wall_" + box.id,
          minX: box.minX,
          maxX: box.maxX,
          minY: box.minY,
          maxY: box.maxY,
          minZ: box.minZ,
          maxZ: box.maxZ,
          isWall: true,
          blocksLOS: true,
          blocksMove: true
        });
      }

      let cursor = def.start;
      let segCount = 0;

      for (let i = 0; i < openings.length; i++) {
        const op = openings[i];
        const opYMin = y0 + op.yMin;
        const opYMax = y0 + op.yMax;
        if (op.start > cursor + 0.005) {
          emitWallPiece(cursor, op.start, y0, yTop, segCount++);
          if (def.baseboardNeg) {
            addBaseboard(axis, pos, -1, cursor + 0.06, op.start - 0.06, y0, wallBatcher);
          }
          if (def.baseboardPos) {
            addBaseboard(axis, pos, 1, cursor + 0.06, op.start - 0.06, y0, wallBatcher);
          }
        }
        if (op.yMin > 0.005) {
          emitWallPiece(op.start, op.end, y0, opYMin, segCount++);
          if (def.baseboardNeg) {
            addBaseboard(axis, pos, -1, op.start, op.end, y0, wallBatcher);
          }
          if (def.baseboardPos) {
            addBaseboard(axis, pos, 1, op.start, op.end, y0, wallBatcher);
          }
        }
        if (opYMax < yTop - 0.005) {
          emitWallPiece(op.start, op.end, opYMax, yTop, segCount++);
        }

        const opWidth = op.end - op.start;
        const opMid = (op.start + op.end) * 0.5;
        const frameDepth = WALL_T + 0.05;
        const frameT = 0.055;
        const frameMat = op.frameMat ? M[op.frameMat] : M.stainlessDark;

        if (op.kind === "door") {
          const j1Geo = axis === "x"
            ? new THREE.BoxGeometry(frameT, op.yMax, frameDepth)
            : new THREE.BoxGeometry(frameDepth, op.yMax, frameT);
          const j2Geo = j1Geo.clone();
          const hdGeo = axis === "x"
            ? new THREE.BoxGeometry(opWidth + frameT * 2, frameT, frameDepth)
            : new THREE.BoxGeometry(frameDepth, frameT, opWidth + frameT * 2);
          const lintelCapGeo = axis === "x"
            ? new THREE.BoxGeometry(opWidth + frameT * 3.2, 0.036, frameDepth + 0.04)
            : new THREE.BoxGeometry(frameDepth + 0.04, 0.036, opWidth + frameT * 3.2);

          if (axis === "x") {
            j1Geo.translate(op.start - frameT * 0.5, y0 + op.yMax * 0.5, pos);
            j2Geo.translate(op.end + frameT * 0.5, y0 + op.yMax * 0.5, pos);
            hdGeo.translate(opMid, opYMax + frameT * 0.5, pos);
            lintelCapGeo.translate(opMid, opYMax + frameT + 0.018, pos);
          } else {
            j1Geo.translate(pos, y0 + op.yMax * 0.5, op.start - frameT * 0.5);
            j2Geo.translate(pos, y0 + op.yMax * 0.5, op.end + frameT * 0.5);
            hdGeo.translate(pos, opYMax + frameT * 0.5, opMid);
            lintelCapGeo.translate(pos, opYMax + frameT + 0.018, opMid);
          }
          wallBatcher.addGeo(j1Geo, frameMat, true, true);
          wallBatcher.addGeo(j2Geo, frameMat, true, true);
          wallBatcher.addGeo(hdGeo, frameMat, true, true);
          wallBatcher.addGeo(lintelCapGeo, M.rustedIron, false, true);

          const threshGeo = axis === "x"
            ? new THREE.BoxGeometry(opWidth + 0.06, 0.010, WALL_T + 0.14)
            : new THREE.BoxGeometry(WALL_T + 0.14, 0.010, opWidth + 0.06);
          threshGeo.translate(axis === "x" ? opMid : pos, y0 + 0.007, axis === "x" ? pos : opMid);
          wallBatcher.addGeo(threshGeo, M.stainlessDark, false, true);
        } else if (op.kind === "window") {
          const winH = op.yMax - op.yMin;
          const winCy = (opYMin + opYMax) * 0.5;
          const sillGeo = axis === "x"
            ? new THREE.BoxGeometry(opWidth + 0.08, 0.05, frameDepth)
            : new THREE.BoxGeometry(frameDepth, 0.05, opWidth + 0.08);
          const topBarGeo = sillGeo.clone();
          const s1Geo = axis === "x"
            ? new THREE.BoxGeometry(0.05, winH, frameDepth)
            : new THREE.BoxGeometry(frameDepth, winH, 0.05);
          const s2Geo = s1Geo.clone();

          if (axis === "x") {
            sillGeo.translate(opMid, opYMin + 0.025, pos);
            topBarGeo.translate(opMid, opYMax - 0.025, pos);
            s1Geo.translate(op.start + 0.025, winCy, pos);
            s2Geo.translate(op.end - 0.025, winCy, pos);
          } else {
            sillGeo.translate(pos, opYMin + 0.025, opMid);
            topBarGeo.translate(pos, opYMax - 0.025, opMid);
            s1Geo.translate(pos, winCy, op.start + 0.025);
            s2Geo.translate(pos, winCy, op.end - 0.025);
          }
          wallBatcher.addGeo(sillGeo, frameMat, true, true);
          wallBatcher.addGeo(topBarGeo, frameMat, true, true);
          wallBatcher.addGeo(s1Geo, frameMat, true, true);
          wallBatcher.addGeo(s2Geo, frameMat, true, true);

          const paneMat = op.glassMat ? M[op.glassMat] : M.frostedGlass;
          const paneGeo = new THREE.PlaneGeometry(opWidth - 0.06, winH - 0.06);
          const pane = new THREE.Mesh(paneGeo, paneMat);
          if (axis === "x") {
            pane.position.set(opMid, winCy, pos);
          } else {
            pane.rotation.y = Math.PI * 0.5;
            pane.position.set(pos, winCy, opMid);
          }
          worldGroup.add(pane);

          addCollider({
            id: "col_win_" + op.id,
            minX: axis === "x" ? op.start : pos - HALF_W,
            maxX: axis === "x" ? op.end : pos + HALF_W,
            minY: opYMin,
            maxY: opYMax,
            minZ: axis === "x" ? pos - HALF_W : op.start,
            maxZ: axis === "x" ? pos + HALF_W : op.end,
            isWall: false,
            blocksLOS: true,
            blocksMove: true
          });
        }

        cursor = op.end;
      }

      if (def.end > cursor + 0.005) {
        emitWallPiece(cursor, def.end, y0, yTop, segCount++);
        if (def.baseboardNeg) {
          addBaseboard(axis, pos, -1, cursor + 0.06, def.end - 0.06, y0, wallBatcher);
        }
        if (def.baseboardPos) {
          addBaseboard(axis, pos, 1, cursor + 0.06, def.end - 0.06, y0, wallBatcher);
        }
      }
    }

    function buildWalls() {
      const partitionAndExterior = [
        {
          id: "W_BOOTH_NORTH",
          axis: "x",
          pos: 7.80,
          start: -3.20,
          end: 3.20,
          negMat: "tileWallWet",
          posMat: "boothDado",
          baseboardNeg: true,
          baseboardPos: true,
          openings: [
            { id: "WIN_BOOTH", kind: "window", start: -2.50, end: -1.00, yMin: 1.15, yMax: 2.10, glassMat: "wiredGlass", frameMat: "rustedIron" },
            { id: "D_BOOTH", kind: "door", start: -0.60, end: 0.60, yMin: 0, yMax: 2.15, frameMat: "rustedIron" }
          ]
        },
        {
          id: "W_CORE_SOUTH",
          axis: "x",
          pos: 5.00,
          start: -4.12,
          end: 4.12,
          negMat: "tileWashWhite",
          posMat: "tileWallWet",
          baseboardNeg: true,
          baseboardPos: true,
          openings: [
            { id: "D_WASH_SOUTH", kind: "door", start: -2.80, end: -1.60, yMin: 0, yMax: 2.15 }
          ]
        },
        {
          id: "W_CORE_MID_FROSTED",
          axis: "x",
          pos: 0.50,
          start: -3.88,
          end: 3.88,
          negMat: "stainlessDark",
          posMat: "tileWashWhite",
          baseboardNeg: true,
          baseboardPos: true,
          openings: [
            { id: "WIN_FROSTED", kind: "window", start: -2.40, end: 1.20, yMin: 1.05, yMax: 2.55, glassMat: "frostedGlass", frameMat: "stainless" },
            { id: "D_COLD_WASH", kind: "door", start: 1.60, end: 2.80, yMin: 0, yMax: 2.15 }
          ]
        },
        {
          id: "W_CORE_NORTH",
          axis: "x",
          pos: -5.00,
          start: -4.12,
          end: 4.12,
          negMat: "tileWallWet",
          posMat: "stainless",
          baseboardNeg: true,
          baseboardPos: true,
          openings: [
            { id: "D_COLD_MAIN", kind: "door", start: 1.40, end: 3.20, yMin: 0, yMax: 2.25, frameMat: "stainless" }
          ]
        },
        {
          id: "W_CORE_WEST_N",
          axis: "z",
          pos: -4.00,
          start: -4.88,
          end: 0.50,
          negMat: "tileWallWet",
          posMat: "stainlessDark",
          baseboardNeg: true,
          baseboardPos: false
        },
        {
          id: "W_CORE_WEST_S",
          axis: "z",
          pos: -4.00,
          start: 0.50,
          end: 4.88,
          negMat: "tileWallWet",
          posMat: "tileWashWhite",
          baseboardNeg: true,
          baseboardPos: true
        },
        {
          id: "W_CORE_EAST_N",
          axis: "z",
          pos: 4.00,
          start: -4.88,
          end: 0.50,
          negMat: "stainlessDark",
          posMat: "tileWallWet",
          baseboardNeg: true,
          baseboardPos: true
        },
        {
          id: "W_CORE_EAST_S",
          axis: "z",
          pos: 4.00,
          start: 0.50,
          end: 4.88,
          negMat: "tileWashWhite",
          posMat: "tileWallWet",
          baseboardNeg: true,
          baseboardPos: true,
          openings: [
            { id: "D_WASH_EAST", kind: "door", start: 2.20, end: 3.40, yMin: 0, yMax: 2.15 }
          ]
        },
        {
          id: "W_FAREWELL_EAST",
          axis: "z",
          pos: -6.80,
          start: -4.50,
          end: 4.50,
          negMat: "darkWood",
          posMat: "tileWallWet",
          baseboardNeg: true,
          baseboardPos: true,
          openings: [
            { id: "D_FAREWELL_NORTH", kind: "door", start: -3.40, end: -2.20, yMin: 0, yMax: 2.15, frameMat: "darkWood" },
            { id: "D_FAREWELL_SOUTH", kind: "door", start: 1.60, end: 3.20, yMin: 0, yMax: 2.30, frameMat: "darkWood" }
          ]
        },
        {
          id: "W_FURNACE_SOUTH",
          axis: "x",
          pos: -7.80,
          start: -6.80,
          end: 0.80,
          negMat: "furnaceBrick",
          posMat: "tileWallWet",
          baseboardNeg: false,
          baseboardPos: true,
          openings: [
            { id: "D_FURNACE_MAIN", kind: "door", start: -6.20, end: -4.20, yMin: 0, yMax: 2.35, frameMat: "rustedIron" }
          ]
        },
        {
          id: "EXT_BOOTH_SOUTH",
          axis: "x",
          pos: 11.80,
          start: -3.32,
          end: 3.32,
          negMat: "boothDado",
          posMat: "concreteWet",
          baseboardNeg: true
        },
        {
          id: "EXT_BOOTH_WEST",
          axis: "z",
          pos: -3.20,
          start: 7.92,
          end: 11.68,
          negMat: "concreteWet",
          posMat: "boothDado",
          baseboardPos: true
        },
        {
          id: "EXT_BOOTH_EAST",
          axis: "z",
          pos: 3.20,
          start: 7.92,
          end: 11.68,
          negMat: "boothDado",
          posMat: "concreteWet",
          baseboardNeg: true
        },
        {
          id: "EXT_CSOUTH_SW",
          axis: "x",
          pos: 7.80,
          start: -6.92,
          end: -3.20,
          negMat: "tileWallWet",
          posMat: "concreteWet",
          baseboardNeg: true
        },
        {
          id: "EXT_CSOUTH_SE",
          axis: "x",
          pos: 7.80,
          start: 3.20,
          end: 6.92,
          negMat: "tileWallWet",
          posMat: "concreteWet",
          baseboardNeg: true
        },
        {
          id: "EXT_WEST_LOWER",
          axis: "z",
          pos: -6.80,
          start: 4.50,
          end: 7.68,
          negMat: "concreteWet",
          posMat: "tileWallWet",
          baseboardPos: true
        },
        {
          id: "EXT_FAREWELL_SOUTH",
          axis: "x",
          pos: 4.50,
          start: -12.92,
          end: -6.92,
          negMat: "darkWood",
          posMat: "concreteWet",
          baseboardNeg: true
        },
        {
          id: "EXT_FAREWELL_WEST",
          axis: "z",
          pos: -12.80,
          start: -4.38,
          end: 4.38,
          negMat: "concreteWet",
          posMat: "darkWood",
          baseboardPos: true
        },
        {
          id: "EXT_FAREWELL_NORTH",
          axis: "x",
          pos: -4.50,
          start: -12.92,
          end: -6.92,
          negMat: "concreteWet",
          posMat: "darkWood",
          baseboardPos: true
        },
        {
          id: "EXT_WEST_UPPER",
          axis: "z",
          pos: -6.80,
          start: -7.68,
          end: -4.50,
          negMat: "concreteWet",
          posMat: "tileWallWet",
          baseboardPos: true
        },
        {
          id: "EXT_FURNACE_SOUTH_W",
          axis: "x",
          pos: -7.80,
          start: -9.72,
          end: -6.80,
          negMat: "furnaceBrick",
          posMat: "concreteWet"
        },
        {
          id: "EXT_FURNACE_WEST",
          axis: "z",
          pos: -9.60,
          start: -13.28,
          end: -7.92,
          negMat: "concreteWet",
          posMat: "furnaceBrick"
        },
        {
          id: "EXT_FURNACE_NORTH",
          axis: "x",
          pos: -13.40,
          start: -9.72,
          end: 0.92,
          negMat: "concreteWet",
          posMat: "furnaceBrick",
          openings: [
            { id: "D_STAIR_HATCH", kind: "door", start: -0.80, end: 0.50, yMin: 0, yMax: 2.10, frameMat: "rustedIron" }
          ]
        },
        {
          id: "EXT_FURNACE_EAST",
          axis: "z",
          pos: 0.80,
          start: -13.28,
          end: -7.92,
          negMat: "furnaceBrick",
          posMat: "concreteWet"
        },
        {
          id: "EXT_CNORTH_NE",
          axis: "x",
          pos: -7.80,
          start: 0.80,
          end: 6.92,
          negMat: "concreteWet",
          posMat: "tileWallWet",
          baseboardPos: true
        },
        {
          id: "EXT_EAST_FULL",
          axis: "z",
          pos: 6.80,
          start: -7.68,
          end: 7.68,
          negMat: "tileWallWet",
          posMat: "concreteWet",
          baseboardNeg: true,
          openings: [
            { id: "D_B2_STAIR", kind: "door", start: -7.50, end: -6.30, yMin: 0, yMax: 2.15, frameMat: "rustedIron" },
            { id: "D_ARCHIVE_DOOR", kind: "door", start: 0.60, end: 1.80, yMin: 0, yMax: 2.15, frameMat: "rustedIron" },
            { id: "D_B2_ELEVATOR", kind: "door", start: 5.60, end: 7.20, yMin: 0, yMax: 2.25, frameMat: "stainlessDark" }
          ]
        },
        {
          id: "EXT_ARCHIVE_NORTH",
          axis: "x",
          pos: -1.60,
          start: 6.92,
          end: 12.72,
          negMat: "concreteWet",
          posMat: "boothDado",
          baseboardPos: true
        },
        {
          id: "EXT_ARCHIVE_SOUTH",
          axis: "x",
          pos: 4.60,
          start: 6.92,
          end: 12.72,
          negMat: "boothDado",
          posMat: "concreteWet",
          baseboardNeg: true
        },
        {
          id: "EXT_ARCHIVE_EAST",
          axis: "z",
          pos: 12.60,
          start: -1.48,
          end: 4.48,
          negMat: "boothDado",
          posMat: "concreteWet",
          baseboardNeg: true
        },
        {
          id: "W_STAIR_WEST_GAP",
          axis: "z",
          pos: 6.80,
          start: -7.68,
          end: -2.12,
          yBase: -1.10,
          wallH: 1.10,
          negMat: "concreteWet",
          posMat: "concreteWet"
        },
        {
          id: "EXT_STAIR_NORTH",
          axis: "x",
          pos: -7.80,
          start: 6.92,
          end: 10.72,
          yBase: B3_FLOOR_Y,
          wallH: 7.30,
          negMat: "concreteWet",
          posMat: "concreteWet"
        },
        {
          id: "EXT_STAIR_SOUTH",
          axis: "x",
          pos: -2.00,
          start: 6.92,
          end: 10.72,
          yBase: B3_FLOOR_Y,
          wallH: 7.30,
          negMat: "concreteWet",
          posMat: "concreteWet"
        },
        {
          id: "EXT_STAIR_EAST",
          axis: "z",
          pos: 10.60,
          start: -7.68,
          end: -2.12,
          yBase: B3_FLOOR_Y,
          wallH: 7.30,
          negMat: "concreteWet",
          posMat: "concreteWet"
        },
        {
          id: "W_STAIR_SPINE",
          axis: "z",
          pos: 8.70,
          start: -6.10,
          end: -3.25,
          yBase: B3_FLOOR_Y,
          wallH: 7.30,
          negMat: "concreteWet",
          posMat: "concreteWet"
        },
        {
          id: "W_ELEV_WEST_GAP",
          axis: "z",
          pos: 6.80,
          start: 5.12,
          end: 7.68,
          yBase: -1.10,
          wallH: 1.10,
          negMat: "concreteWet",
          posMat: "concreteWet"
        },
        {
          id: "EXT_ELEV_NORTH",
          axis: "x",
          pos: 5.00,
          start: 6.92,
          end: 9.72,
          yBase: B3_FLOOR_Y,
          wallH: 7.30,
          negMat: "concreteWet",
          posMat: "stainlessDark"
        },
        {
          id: "EXT_ELEV_SOUTH",
          axis: "x",
          pos: 7.80,
          start: 6.92,
          end: 9.72,
          yBase: B3_FLOOR_Y,
          wallH: 7.30,
          negMat: "stainlessDark",
          posMat: "concreteWet"
        },
        {
          id: "EXT_ELEV_EAST",
          axis: "z",
          pos: 9.60,
          start: 5.12,
          end: 7.68,
          yBase: B3_FLOOR_Y,
          wallH: 7.30,
          negMat: "stainlessDark",
          posMat: "concreteWet"
        },
        {
          id: "EXT_B3_SOUTH",
          axis: "x",
          pos: 7.80,
          start: -6.92,
          end: 6.92,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "concreteWet",
          baseboardNeg: true
        },
        {
          id: "EXT_B3_NORTH",
          axis: "x",
          pos: -7.80,
          start: -6.92,
          end: 6.92,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "concreteWet",
          baseboardPos: true
        },
        {
          id: "EXT_B3_EAST_FULL",
          axis: "z",
          pos: 6.80,
          start: -7.68,
          end: 7.68,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "concreteWet",
          baseboardNeg: true,
          openings: [
            { id: "OPEN_B3_STAIR", kind: "door", start: -7.50, end: -6.30, yMin: 0, yMax: 2.25, frameMat: "rustedIron" },
            { id: "D_B3_ELEVATOR", kind: "door", start: 5.60, end: 7.20, yMin: 0, yMax: 2.25, frameMat: "stainlessDark" }
          ]
        },
        {
          id: "EXT_B3_WEST_LOWER",
          axis: "z",
          pos: -6.80,
          start: 3.60,
          end: 7.68,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "concreteWet",
          baseboardPos: true
        },
        {
          id: "W_B3_ASH_EAST",
          axis: "z",
          pos: -6.80,
          start: -4.80,
          end: 3.60,
          yBase: B3_FLOOR_Y,
          negMat: "furnaceBrick",
          posMat: "concreteWet",
          baseboardPos: true,
          openings: [
            { id: "D_B3_TUNNEL_EXIT", kind: "door", start: -4.00, end: -2.80, yMin: 0, yMax: 2.15, frameMat: "rustedIron" },
            { id: "D_B3_ASH_VAULT", kind: "door", start: 1.00, end: 2.20, yMin: 0, yMax: 2.15, frameMat: "rustedIron" }
          ]
        },
        {
          id: "EXT_B3_WEST_UPPER",
          axis: "z",
          pos: -6.80,
          start: -7.68,
          end: -4.80,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "concreteWet",
          baseboardPos: true
        },
        {
          id: "EXT_B3_ASH_SOUTH",
          axis: "x",
          pos: 3.60,
          start: -11.92,
          end: -6.92,
          yBase: B3_FLOOR_Y,
          negMat: "furnaceBrick",
          posMat: "concreteWet"
        },
        {
          id: "EXT_B3_ASH_NORTH",
          axis: "x",
          pos: -4.80,
          start: -11.92,
          end: -6.92,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "furnaceBrick"
        },
        {
          id: "EXT_B3_ASH_WEST",
          axis: "z",
          pos: -11.80,
          start: -4.68,
          end: 3.48,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "furnaceBrick"
        },
        {
          id: "W_B3_CORE_SOUTH",
          axis: "x",
          pos: 5.00,
          start: -4.12,
          end: 4.12,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "concreteWet",
          baseboardNeg: true,
          baseboardPos: true,
          openings: [
            { id: "D_B3_PUMP", kind: "door", start: -0.65, end: 0.65, yMin: 0, yMax: 2.15, frameMat: "rustedIron" }
          ]
        },
        {
          id: "W_B3_CORE_NORTH",
          axis: "x",
          pos: -5.00,
          start: -4.12,
          end: 4.12,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "tileWallWet",
          baseboardNeg: true,
          baseboardPos: true,
          openings: [
            { id: "D_B3_OLD_MORGUE", kind: "door", start: -0.70, end: 0.70, yMin: 0, yMax: 2.20, frameMat: "stainlessDark" }
          ]
        },
        {
          id: "W_B3_CORE_MID",
          axis: "x",
          pos: 0.40,
          start: -3.88,
          end: 3.88,
          yBase: B3_FLOOR_Y,
          negMat: "tileWallWet",
          posMat: "concreteWet",
          baseboardNeg: true,
          baseboardPos: true
        },
        {
          id: "W_B3_CORE_WEST",
          axis: "z",
          pos: -4.00,
          start: -4.88,
          end: 4.88,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "concreteWet",
          baseboardNeg: true,
          baseboardPos: true
        },
        {
          id: "W_B3_CORE_EAST",
          axis: "z",
          pos: 4.00,
          start: -4.88,
          end: 4.88,
          yBase: B3_FLOOR_Y,
          negMat: "concreteWet",
          posMat: "concreteWet",
          baseboardNeg: true,
          baseboardPos: true
        }
      ];

      for (let i = 0; i < partitionAndExterior.length; i++) {
        addWallWithOpenings(partitionAndExterior[i]);
      }

      for (let b = 0; b < 7; b++) {
        const slatGeo = new THREE.BoxGeometry(1.42, 0.018, 0.04);
        slatGeo.rotateX(b === 5 ? 0.62 : 0.35);
        if (b >= 4) {
          slatGeo.rotateZ(-0.04);
        }
        slatGeo.translate(-1.75, 2.02 - b * 0.085, 7.82);
        b2ArchBatcher.addGeo(slatGeo, M.stainlessDark, false, false);
      }

      const stairFloorGeo = new THREE.BoxGeometry(1.44, SLAB_THICK, 1.32);
      stairFloorGeo.translate(-0.15, -SLAB_THICK * 0.5, -14.19);
      b2ArchBatcher.addGeo(stairFloorGeo, M.concreteWet, false, true);

      const stairWallW = scaleGeometryUV(new THREE.BoxGeometry(0.16, 2.52, 1.30), 1.0, 1.5);
      stairWallW.translate(-0.90, 1.26, -14.18);
      b2ArchBatcher.addGeo(stairWallW, M.concreteWet, false, true);

      const stairWallE = scaleGeometryUV(new THREE.BoxGeometry(0.16, 2.52, 1.30), 1.0, 1.5);
      stairWallE.translate(0.60, 1.26, -14.18);
      b2ArchBatcher.addGeo(stairWallE, M.concreteWet, false, true);

      const stairCeil = scaleGeometryUV(new THREE.BoxGeometry(1.66, 0.12, 1.30), 1.0, 1.0);
      stairCeil.translate(-0.15, 2.58, -14.18);
      b2ArchBatcher.addGeo(stairCeil, M.concreteWet, false, true);

      const railSlope = Math.atan2(0.76, 1.06);
      const railSides = [-0.77, 0.47];
      for (let rs = 0; rs < railSides.length; rs++) {
        const railGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.32, 8);
        railGeo.rotateX(Math.PI * 0.5 - railSlope);
        railGeo.translate(railSides[rs], 1.22, -14.16);
        b2ArchBatcher.addGeo(railGeo, M.pipeGalvanized, false, true);
      }

      addCollider({
        id: "col_stair_west",
        minX: -1.04,
        maxX: -0.82,
        minY: 0,
        maxY: 2.52,
        minZ: -14.96,
        maxZ: -13.53,
        isWall: true,
        blocksLOS: true,
        blocksMove: true
      });
      addCollider({
        id: "col_stair_east",
        minX: 0.52,
        maxX: 0.74,
        minY: 0,
        maxY: 2.52,
        minZ: -14.96,
        maxZ: -13.53,
        isWall: true,
        blocksLOS: true,
        blocksMove: true
      });
      addCollider({
        id: "col_stair_back",
        minX: -1.04,
        maxX: 0.74,
        minY: 0,
        maxY: 2.52,
        minZ: -15.00,
        maxZ: -14.78,
        isWall: true,
        blocksLOS: true,
        blocksMove: true
      });

      const stairExitGroup = new THREE.Group();
      stairExitGroup.name = "StairwellDawnExit";
      const stairBack = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.52), M.dawnExitGlow);
      stairBack.position.set(-0.15, 1.26, -14.74);
      stairExitGroup.add(stairBack);

      const stairStepGeos = [];
      const stairNosingGeos = [];
      for (let s = 0; s < 5; s++) {
        const stepGeo = new THREE.BoxGeometry(1.34, 0.18, 0.28);
        stepGeo.translate(-0.15, 0.09 + s * 0.18, -13.70 - s * 0.24);
        stairStepGeos.push(stepGeo);

        const noseGeo = new THREE.BoxGeometry(1.30, 0.022, 0.036);
        noseGeo.translate(-0.15, 0.176 + s * 0.18, -13.568 - s * 0.24);
        stairNosingGeos.push(noseGeo);
      }
      const stairStepsMesh = new THREE.Mesh(mergeGeometryList(THREE, stairStepGeos, true), M.concreteWet);
      stairStepsMesh.receiveShadow = true;
      const stairNosingsMesh = new THREE.Mesh(mergeGeometryList(THREE, stairNosingGeos, true), M.dawnExitGlow);
      const stairDawnSign = new THREE.Mesh(
        new THREE.PlaneGeometry(0.96, 0.22),
        materials.createSignMaterial(["EXIT ↑ 破晓地面出口"], { width: 384, height: 96, bg: "#183a22", fg: "#fff6d6", borderColor: "#ffe494", fontSize: 32 })
      );
      stairDawnSign.position.set(-0.15, 2.24, -14.68);
      recordDecal("stair_dawn_sign", stairDawnSign, 0.020);
      stairExitGroup.add(stairStepsMesh, stairNosingsMesh, stairDawnSign);
      worldGroup.add(stairExitGroup);

      registerInteractable({
        interactId: "stair_exit",
        type: "exit",
        label: "B2 应急逃生步梯出口",
        promptText: "[E] 登阶离开地下二层 · 迎接破晓",
        maxDist: 3.40,
        enabled: false,
        ignoreColliderIds: ["col_stair_back"],
        mesh: stairExitGroup,
        auditTargetMesh: stairBack,
        roomId: "furnace_room",
        standPos: [-0.15, 1.62, -13.92]
      });

      b2ArchBatcher.flush();
      shaftArchBatcher.flush();
      b3ArchBatcher.flush();
    }

    let peepCoverMesh = null;
    let peepEyeMesh = null;
    let peepOpenTarget = 0;
    let peepOpenCurrent = 0;
    let boothMagLed = null;

    function buildDoors() {
      const doorGroup = new THREE.Group();
      doorGroup.name = "DoorsAndShutters";
      worldGroup.add(doorGroup);

      for (let i = 0; i < DOOR_SPECS.length; i++) {
        const spec = DOOR_SPECS[i];
        const baseY = typeof spec.y === "number" ? spec.y : 0;
        const colId = "col_door_" + spec.id;
        const leafMat = M[spec.matKey] || M.stainlessDark;

        let col;
        if (spec.axis === "x") {
          col = addCollider({
            id: colId,
            minX: spec.x - spec.width * 0.5,
            maxX: spec.x + spec.width * 0.5,
            minY: baseY,
            maxY: baseY + spec.height,
            minZ: spec.z - 0.10,
            maxZ: spec.z + 0.10,
            active: !spec.open,
            isDoor: true,
            doorId: spec.id,
            blocksLOS: true,
            blocksMove: true
          });
        } else {
          col = addCollider({
            id: colId,
            minX: spec.x - 0.10,
            maxX: spec.x + 0.10,
            minY: baseY,
            maxY: baseY + spec.height,
            minZ: spec.z - spec.width * 0.5,
            maxZ: spec.z + spec.width * 0.5,
            active: !spec.open,
            isDoor: true,
            doorId: spec.id,
            blocksLOS: true,
            blocksMove: true
          });
        }

        const rootObj = new THREE.Group();
        const isB3Door = baseY < -1.0 && spec.id !== "D_B3_ELEVATOR";
        (isB3Door ? b3DoorsGroup : doorGroup).add(rootObj);

        const state = {
          id: spec.id,
          spec: spec,
          collider: col,
          rootObj: rootObj,
          pivots: [],
          shutterCurtain: null,
          open: !!spec.open,
          locked: !!spec.locked,
          bolted: !!spec.bolted,
          progress: spec.open ? 1 : 0,
          targetProgress: spec.open ? 1 : 0,
          halfOpen: false
        };

        let hitTarget = rootObj;
        let auditTarget = null;

        if (spec.isShutter) {
          const isXAxis = spec.axis === "x";
          const housing = new THREE.Mesh(
            isXAxis
              ? new THREE.BoxGeometry(spec.width + 0.08, 0.36, 0.28)
              : new THREE.BoxGeometry(0.28, 0.36, spec.width + 0.08),
            M.rustedIron
          );
          housing.position.set(spec.x, baseY + spec.height + 0.18, spec.z);
          housing.castShadow = true;
          housing.receiveShadow = true;
          rootObj.add(housing);

          const curtain = new THREE.Mesh(
            isXAxis
              ? new THREE.BoxGeometry(spec.width - 0.04, spec.height, 0.06)
              : new THREE.BoxGeometry(0.06, spec.height, spec.width - 0.04),
            leafMat
          );
          curtain.position.set(spec.x, baseY + spec.height * 0.5, spec.z);
          curtain.castShadow = true;
          curtain.receiveShadow = true;
          const ribMat = M.stainlessDark;
          const ribGeos = [];
          for (let r = 0; r < 8; r++) {
            const rg = isXAxis
              ? new THREE.BoxGeometry(spec.width - 0.08, 0.025, 0.08)
              : new THREE.BoxGeometry(0.08, 0.025, spec.width - 0.08);
            rg.translate(0, -spec.height * 0.45 + r * (spec.height * 0.12), 0);
            ribGeos.push(rg);
          }
          const ribMesh = new THREE.Mesh(mergeGeometryList(THREE, ribGeos, true), ribMat);
          ribMesh.receiveShadow = true;
          curtain.add(ribMesh);
          if (isXAxis) {
            const bottomHazard = new THREE.Mesh(new THREE.BoxGeometry(spec.width - 0.06, 0.11, 0.085), M.hazardYellow || M.valveYellow);
            bottomHazard.position.set(0, -spec.height * 0.5 + 0.055, 0);
            curtain.add(bottomHazard);
          }
          rootObj.add(curtain);
          state.shutterCurtain = curtain;
          if (isXAxis) {
            const trackGeo = new THREE.BoxGeometry(0.06, spec.height, 0.14);
            const trackW = new THREE.Mesh(trackGeo, M.stainlessDark);
            trackW.position.set(spec.x - spec.width * 0.5, baseY + spec.height * 0.5, spec.z);
            const trackE = new THREE.Mesh(trackGeo, M.stainlessDark);
            trackE.position.set(spec.x + spec.width * 0.5, baseY + spec.height * 0.5, spec.z);
            const topFascia = new THREE.Mesh(new THREE.BoxGeometry(spec.width + 0.10, 0.30, 0.24), M.concreteWet);
            topFascia.position.set(spec.x, baseY + spec.height + 0.50, spec.z);
            rootObj.add(trackW, trackE, topFascia);

            const makePullStation = function (zOff) {
              const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.12), M.valveRed);
              box.position.set(spec.x + spec.width * 0.5 - 0.05, baseY + 1.38, spec.z + zOff);
              const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), M.crimsonBeacon);
              beacon.position.set(-0.04, 0.14, 0);
              const lever = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.20, 0.05), M.brassMetal);
              lever.position.set(-0.08, -0.04, zOff > 0 ? 0.04 : -0.04);
              box.add(beacon, lever);
              return box;
            };
            const pullBox = makePullStation(0.14);
            const pullBoxNorth = makePullStation(-0.14);
            rootObj.add(pullBox, pullBoxNorth);
            mergeGroupStaticMeshes(THREE, rootObj, new Set([curtain, pullBox]));
            hitTarget = rootObj;
            auditTarget = pullBox;
          } else {
            hitTarget = curtain;
          }
        } else if (spec.doubleLeaf) {
          const halfW = spec.width * 0.5;
          const pA = new THREE.Group();
          const pB = new THREE.Group();
          const leafGeo = spec.axis === "x"
            ? new THREE.BoxGeometry(halfW, spec.height - 0.02, 0.06)
            : new THREE.BoxGeometry(0.06, spec.height - 0.02, halfW);
          const leafA = new THREE.Mesh(leafGeo, leafMat);
          const leafB = new THREE.Mesh(leafGeo.clone(), leafMat);
          leafA.castShadow = true;
          leafA.receiveShadow = true;
          leafB.castShadow = true;
          leafB.receiveShadow = true;
          const astragalGeo = spec.axis === "x"
            ? new THREE.BoxGeometry(0.06, spec.height - 0.04, 0.08)
            : new THREE.BoxGeometry(0.08, spec.height - 0.04, 0.06);
          const astragal = new THREE.Mesh(astragalGeo, M.stainlessDark);
          const handleGeo = new THREE.BoxGeometry(0.04, 0.18, 0.12);
          const handleA = new THREE.Mesh(handleGeo, M.stainless);
          const handleB = new THREE.Mesh(handleGeo.clone(), M.stainless);
          const kickGeo = spec.axis === "x"
            ? new THREE.BoxGeometry(halfW - 0.08, 0.24, 0.072)
            : new THREE.BoxGeometry(0.072, 0.24, halfW - 0.08);
          const kickA = new THREE.Mesh(kickGeo, M.stainlessDark);
          const kickB = new THREE.Mesh(kickGeo.clone(), M.stainlessDark);

          if (spec.axis === "x") {
            pA.position.set(spec.x - spec.width * 0.5, baseY, spec.z);
            leafA.position.set(halfW * 0.5, spec.height * 0.5, 0);
            kickA.position.set(halfW * 0.5, 0.14, 0);
            astragal.position.set(halfW, spec.height * 0.5, 0);
            handleA.position.set(halfW - 0.10, 1.05, 0);
            pB.position.set(spec.x + spec.width * 0.5, baseY, spec.z);
            leafB.position.set(-halfW * 0.5, spec.height * 0.5, 0);
            kickB.position.set(-halfW * 0.5, 0.14, 0);
            handleB.position.set(-halfW + 0.10, 1.05, 0);
          } else {
            pA.position.set(spec.x, baseY, spec.z - spec.width * 0.5);
            leafA.position.set(0, spec.height * 0.5, halfW * 0.5);
            kickA.position.set(0, 0.14, halfW * 0.5);
            astragal.position.set(0, spec.height * 0.5, halfW);
            handleA.rotation.y = Math.PI * 0.5;
            handleA.position.set(0, 1.05, halfW - 0.10);
            pB.position.set(spec.x, baseY, spec.z + spec.width * 0.5);
            leafB.position.set(0, spec.height * 0.5, -halfW * 0.5);
            kickB.position.set(0, 0.14, -halfW * 0.5);
            handleB.rotation.y = Math.PI * 0.5;
            handleB.position.set(0, 1.05, -halfW + 0.10);
          }

          pA.add(leafA, astragal, handleA, kickA);
          pB.add(leafB, handleB, kickB);
          mergeGroupStaticMeshes(THREE, pA, null);
          mergeGroupStaticMeshes(THREE, pB, null);
          rootObj.add(pA, pB);
          state.pivots.push(
            { pivot: pA, openAngle: spec.swingDir * 1.48 },
            { pivot: pB, openAngle: -spec.swingDir * 1.48 }
          );
          hitTarget = rootObj;
        } else {
          const p = new THREE.Group();
          const leafGeo = spec.axis === "x"
            ? new THREE.BoxGeometry(spec.width - 0.02, spec.height - 0.02, 0.06)
            : new THREE.BoxGeometry(0.06, spec.height - 0.02, spec.width - 0.02);
          const leaf = new THREE.Mesh(leafGeo, leafMat);
          leaf.castShadow = true;
          leaf.receiveShadow = true;
          const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.12), M.brassMetal);
          const kickPlate = new THREE.Mesh(
            spec.axis === "x"
              ? new THREE.BoxGeometry(spec.width - 0.12, 0.22, 0.072)
              : new THREE.BoxGeometry(0.072, 0.22, spec.width - 0.12),
            M.stainlessDark
          );

          if (spec.axis === "x") {
            p.position.set(spec.x - spec.width * 0.5, baseY, spec.z);
            leaf.position.set(spec.width * 0.5, spec.height * 0.5, 0);
            kickPlate.position.set(spec.width * 0.5, 0.13, 0);
            handle.position.set(spec.width - 0.14, 1.04, 0);
          } else {
            p.position.set(spec.x, baseY, spec.z - spec.width * 0.5);
            leaf.position.set(0, spec.height * 0.5, spec.width * 0.5);
            kickPlate.position.set(0, 0.13, spec.width * 0.5);
            handle.rotation.y = Math.PI * 0.5;
            handle.position.set(0, 1.04, spec.width - 0.14);
          }
          p.add(leaf, handle, kickPlate);

          if (spec.hasPeepSlot) {
            const slotFrame = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.11, 0.085), M.rustedIron);
            slotFrame.position.set(spec.width * 0.5, 1.52, 0);
            p.add(slotFrame);

            peepCoverMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 0.024), M.stainless);
            peepCoverMesh.position.set(spec.width * 0.5, 1.52, 0.048);
            p.add(peepCoverMesh);

            peepEyeMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.09), M.peepSlotEye);
            peepEyeMesh.position.set(spec.width * 0.5, 1.52, 0.036);
            peepEyeMesh.visible = false;
            p.add(peepEyeMesh);
            recordDecal("peep_slot_eye", peepEyeMesh, 0.018);
            precompileTargets.push(peepEyeMesh);
            mergeGroupStaticMeshes(THREE, p, new Set([leaf, peepCoverMesh, peepEyeMesh]));
            hitTarget = leaf;
          } else {
            mergeGroupStaticMeshes(THREE, p, null);
            hitTarget = p;
          }

          rootObj.add(p);
          state.pivots.push({ pivot: p, openAngle: spec.swingDir * 1.48 });
        }

        if (spec.open) {
          applyDoorTransform(state);
        }

        registerInteractable({
          interactId: spec.id,
          label: spec.label,
          promptText: "[E] " + spec.label,
          maxDist: 2.35,
          ignoreColliderIds: [colId, "col_booth_door_frame"],
          mesh: hitTarget,
          auditTargetMesh: auditTarget || hitTarget,
          doorId: spec.id,
          roomId: spec.roomA,
          standPos: spec.standPos
        });

        doors[spec.id] = state;
        doorList.push(state);
      }

      if (peepCoverMesh) {
        registerInteractable({
          interactId: "booth_peepslot",
          label: "钢门滑动窥视槽",
          promptText: "[E] 拨开钢门窥视槽",
          maxDist: 2.20,
          ignoreColliderIds: ["col_door_D_BOOTH", "col_booth_door_frame"],
          mesh: peepCoverMesh,
          roomId: "guard_booth",
          standPos: [0.00, 1.62, 8.85]
        });
      }
    }

    let crtScreenCanvas = null;
    let crtScreenTexture = null;
    let crtScreenMesh = null;
    let breakerLevers = {};
    let breakerLeds = {};
    let coldTempReadout = null;
    let freonWheelMesh = null;
    let freonAngleTarget = 0;
    let furnacePressureReadout = null;
    let furnaceDoorPivot = null;
    let furnaceDoorOpenTarget = 0;
    let furnaceDoorCurrent = 0;
    let furnaceFireGlow = null;
    let furnaceReadyToIgnite = false;
    let furnaceIgnBeacon = null;
    let furnaceValveAWheel = null;
    let furnaceValveBWheel = null;
    let furnaceRevoltBody = null;
    let gurneyGroup = null;
    let gurneyBodyMesh = null;
    let gurneySealMesh = null;
    let gurneyCollider = null;
    let gurneyPos = { x: 0.35, z: -2.20, rotY: 0 };
    let uvCipherPanel = null;
    let uvCipherMesh = null;
    let uvLampPropMesh = null;
    let frostedPalmMesh = null;
    let frostedBloodStreakMesh = null;
    let frostedShadowRig = null;
    let farewellPortraitTearsMesh = null;
    let dustPoints = null;
    let dustBasePos = null;
    let dustPhases = null;
    let emberPoints = null;
    let emberSeeds = null;
    let hoverHighlightMesh = null;
    let hoveredInteractId = null;
    let guideGroup = null;
    let guideRibbonMesh = null;
    let guideRibbonMat = null;
    let guideRibbonTex = null;
    let guideTargetRing = null;
    let guideTargetBeam = null;
    let guideTargetMat = null;
    const GUIDE_MAX_SEGS = 48;
    const guideState = {
      visible: true,
      hasPath: false,
      urgent: false,
      chase: false
    };
    let scanPulseGroup = null;
    let scanPulseRingA = null;
    let scanPulseRingB = null;
    const scanPingPool = [];
    const scanPulseState = {
      active: false,
      elapsed: 0,
      duration: 1.45,
      originX: 0,
      originZ: 0
    };
    const crimsonState = {
      intensity: 0,
      alarmActive: false,
      nightmare: false
    };
    const baseFogColor = new THREE.Color(0x05090d);
    const crimsonFogColor = new THREE.Color(0x1f0509);
    const nightmareFogColor = new THREE.Color(0x280408);
    const tmpFogColor = new THREE.Color();
    const tmpHoverBox = new THREE.Box3();
    const tmpHoverSize = new THREE.Vector3();
    const tmpHoverCenter = new THREE.Vector3();
    const tmpStalkerEyeCold = new THREE.Color(0x3b585c);
    const tmpStalkerEyeRed = new THREE.Color(0xb8141e);

    function addCagedBeacon(parent, x, y, z, rotY) {
      const bGrp = new THREE.Group();
      bGrp.position.set(x, y, z);
      bGrp.rotation.y = rotY || 0;
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.036, 12), M.rustedIron);
      plate.rotation.x = Math.PI * 0.5;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65), M.crimsonBeacon);
      dome.rotation.x = Math.PI * 0.5;
      dome.position.set(0, 0, 0.018);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.010, 6, 14), M.rustedIron);
      collar.position.set(0, 0, 0.024);
      const archA = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.007, 6, 14, Math.PI), M.rustedIron);
      archA.rotation.y = Math.PI * 0.5;
      archA.position.set(0, 0, 0.022);
      const archB = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.007, 6, 14, Math.PI), M.rustedIron);
      archB.rotation.x = Math.PI * 0.5;
      archB.position.set(0, 0, 0.022);
      bGrp.add(plate, dome, collar, archA, archB);
      parent.add(bGrp);
    }

    function addCeilingVent(parent, x, y, z, w, d) {
      const vGrp = new THREE.Group();
      vGrp.position.set(x, y, z);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w, 0.036, d), M.rustedIron);
      const backing = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, 0.020, d - 0.06), M.mourningBlack);
      backing.position.set(0, 0.008, 0);
      vGrp.add(frame, backing);
      const slats = 4;
      for (let s = 0; s < slats; s++) {
        const sz = -d * 0.34 + (s / (slats - 1)) * (d * 0.68);
        const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, 0.014, 0.022), M.pipeGalvanized);
        slat.position.set(0, -0.008, sz);
        slat.rotation.x = 0.42;
        vGrp.add(slat);
      }
      parent.add(vGrp);
    }

    function addPipeHangers(parent, axis, fixedCoord, yPipe, yCeil, start, end, stepDist) {
      const rodH = Math.max(0.06, yCeil - yPipe);
      const rodY = yPipe + rodH * 0.5;
      for (let p = start; p <= end + 0.01; p += stepDist) {
        const strap = new THREE.Mesh(
          axis === "x" ? new THREE.BoxGeometry(0.032, 0.095, 0.11) : new THREE.BoxGeometry(0.11, 0.095, 0.032),
          M.rustedIron
        );
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, rodH, 5), M.rustedIron);
        if (axis === "x") {
          strap.position.set(p, yPipe, fixedCoord);
          stem.position.set(p, rodY, fixedCoord);
        } else {
          strap.position.set(fixedCoord, yPipe, p);
          stem.position.set(fixedCoord, rodY, p);
        }
        parent.add(strap, stem);
      }
    }

    const ALL_PLAQUE_SPECS = [
      { id: "plaque_booth", floor: 0, text: ["值班监控室"], pos: [0.00, 2.38, 7.66], ry: Math.PI, w: 0.76, h: 0.22, opts: { bg: "#142624", fg: "#dbe8e4", borderColor: "#6d8a86", fontSize: 40 } },
      { id: "plaque_cold", floor: 0, text: ["一号冷藏停尸库"], pos: [2.30, 2.48, -5.14], ry: Math.PI, w: 0.76, h: 0.22, opts: { bg: "#142624", fg: "#dbe8e4", borderColor: "#6d8a86", fontSize: 40 } },
      { id: "plaque_wash", floor: 0, text: ["解剖洗消间"], pos: [-2.20, 2.38, 5.14], ry: 0, w: 0.76, h: 0.22, opts: { bg: "#142624", fg: "#dbe8e4", borderColor: "#6d8a86", fontSize: 40 } },
      { id: "plaque_farewell", floor: 0, text: ["旧告别厅"], pos: [-6.66, 2.52, 2.40], ry: Math.PI * 0.5, w: 0.76, h: 0.22, opts: { bg: "#142624", fg: "#dbe8e4", borderColor: "#6d8a86", fontSize: 40 } },
      { id: "plaque_furnace", floor: 0, text: ["丙号焚化炉室"], pos: [-5.20, 2.56, -7.66], ry: 0, w: 0.76, h: 0.22, opts: { bg: "#142624", fg: "#dbe8e4", borderColor: "#6d8a86", fontSize: 40 } },
      { id: "plaque_archive", floor: 0, text: ["东翼旧档证物室"], pos: [6.66, 2.38, 1.20], ry: -Math.PI * 0.5, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } },
      { id: "plaque_b2_stair", floor: 0, text: ["↓ B3 检修步梯"], pos: [6.66, 2.38, -6.90], ry: -Math.PI * 0.5, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } },
      { id: "plaque_b2_elev", floor: 0, text: ["重型运尸货梯"], pos: [6.66, 2.48, 6.40], ry: -Math.PI * 0.5, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } },
      { id: "plaque_b3_stair", floor: 1, text: ["↑ B2 停尸区 / 焚化炉"], pos: [6.66, B3_FLOOR_Y + 2.42, -6.90], ry: -Math.PI * 0.5, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } },
      { id: "plaque_b3_elev", floor: 1, text: ["重型运尸货梯 · B3"], pos: [6.66, B3_FLOOR_Y + 2.48, 6.40], ry: -Math.PI * 0.5, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } },
      { id: "plaque_b3_pump", floor: 1, text: ["B3 深井排涝泵房"], pos: [0.00, B3_FLOOR_Y + 2.38, 5.14], ry: 0, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } },
      { id: "plaque_b3_old_morgue", floor: 1, text: ["1996 封存旧冷库 · 禁入"], pos: [0.00, B3_FLOOR_Y + 2.42, -5.14], ry: Math.PI, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } },
      { id: "plaque_b3_ash_s", floor: 1, text: ["地下骨灰窖 · 南口"], pos: [-6.66, B3_FLOOR_Y + 2.38, 1.60], ry: Math.PI * 0.5, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } },
      { id: "plaque_b3_ash_n", floor: 1, text: ["通风暗道 · 北口"], pos: [-6.66, B3_FLOOR_Y + 2.38, -3.40], ry: Math.PI * 0.5, w: 0.84, h: 0.24, opts: { bg: "#1c1816", fg: "#ebd8b8", borderColor: "#7c5840", fontSize: 34 } }
    ];
    const plaqueAtlas = materials.createSignAtlas
      ? materials.createSignAtlas(
        ALL_PLAQUE_SPECS.map(function (ps) {
          return { id: ps.id, lines: ps.text, opts: ps.opts };
        }),
        { cols: 2, cellW: 384, cellH: 112 }
      )
      : null;
    const frostedSlamState = { active: false, elapsed: 0 };
    let corridorRulesMesh = null;
    let corridorRulesNormalMat = null;
    let corridorRulesMutatedMat = null;
    let farewellPortraitMesh = null;
    let farewellBrazierEmbers = null;
    let farewellBrazierLit = false;
    let farewellIntercomHandset = null;
    let farewellIntercomRinging = false;
    let farewellWreathMeshes = [];
    let farewellWreathsBlocked = false;
    let medCabinetDoorPivot = null;
    let medCabinetOpen = false;
    let drainHairClump = null;
    let stalkerRig = null;
    let b3StokerRig = null;
    let b3StokerMesh = null;
    let elevatorCabGroup = null;
    let elevatorInnerGate = null;
    let elevatorCabLamp = null;
    let b2ElevCallLed = null;
    let b3ElevCallLed = null;
    let elevCabGateCol = null;
    let elevCabLightDef = null;
    let b3DieselFlywheel = null;
    let b3DieselLed = null;
    let b3LiftLed = null;
    let b3LiftLever = null;
    let b3OriginUrnMesh = null;
    let b3OriginUrnShards = null;
    let b3ZhouSilhouette = null;
    let b3ZhouLamp = null;
    let b3Drawer07Seal = null;
    let b3DieselRunning = false;
    let b3OriginUrnPurged = false;
    let doorPeekerRig = null;
    let apparitionMesh = null;
    let playerAvatarRig = null;
    let playerAvatar = null;
    let doorSliverEyeMesh = null;
    let uvFootprintMeshes = [];
    const cctvPropMeshes = [];
    const swayingBanners = [];
    const flickeringFlames = [];

    function buildGuardBoothProps() {
      const g = new THREE.Group();
      g.name = "GuardBoothProps";
      worldGroup.add(g);

      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.06, 0.84), M.stainlessDark);
      deskTop.position.set(-1.55, 0.78, 8.65);
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      const deskRim = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.025, 0.86), M.rustedIron);
      deskRim.position.set(-1.55, 0.75, 8.65);
      deskRim.receiveShadow = true;
      const legGeo = new THREE.BoxGeometry(0.06, 0.76, 0.74);
      const legL = new THREE.Mesh(legGeo, M.rustedIron);
      legL.position.set(-2.36, 0.38, 8.65);
      legL.castShadow = true;
      legL.receiveShadow = true;
      const legR = new THREE.Mesh(legGeo, M.rustedIron);
      legR.position.set(-0.74, 0.38, 8.65);
      legR.castShadow = true;
      legR.receiveShadow = true;
      const deskDrawerPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.72), M.stainlessDark);
      deskDrawerPedestal.position.set(-0.98, 0.40, 8.64);
      deskDrawerPedestal.castShadow = true;
      deskDrawerPedestal.receiveShadow = true;
      for (let dr = 0; dr < 3; dr++) {
        const face = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.17, 0.02), M.rustedIron);
        face.position.set(-0.98, 0.58 - dr * 0.21, 9.01);
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.025), M.brassMetal);
        pull.position.set(-0.98, 0.58 - dr * 0.21, 9.03);
        g.add(face, pull);
      }
      const deskModesty = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.60, 0.04), M.rustedIron);
      deskModesty.position.set(-1.55, 0.45, 8.28);
      deskModesty.castShadow = true;
      deskModesty.receiveShadow = true;
      const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.095, 12), M.wreathPaper);
      mugBody.position.set(-0.86, 0.858, 8.84);
      const mugRim = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.004, 6, 12), M.boothDado);
      mugRim.rotation.x = Math.PI * 0.5;
      mugRim.position.set(-0.86, 0.905, 8.84);
      g.add(deskTop, deskRim, legL, legR, deskDrawerPedestal, deskModesty, mugBody, mugRim);

      addCollider({
        id: "col_booth_desk",
        minX: -2.42,
        maxX: -0.68,
        minY: 0,
        maxY: 0.85,
        minZ: 8.22,
        maxZ: 9.08,
        blocksLOS: false,
        blocksMove: true
      });

      const crtGroup = new THREE.Group();
      crtGroup.position.set(-1.82, 0.81, 8.55);
      const crtStand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.34), M.rustedIron);
      crtStand.position.set(0, 0.02, 0.02);
      const crtFrontShell = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.22), M.crtHousing);
      crtFrontShell.position.set(0, 0.27, 0.08);
      crtFrontShell.castShadow = true;
      crtFrontShell.receiveShadow = true;
      const crtRearTube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.24), M.rustedIron);
      crtRearTube.position.set(0, 0.27, -0.14);
      crtRearTube.castShadow = true;
      crtRearTube.receiveShadow = true;
      const bezelTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.045, 0.04), M.rustedIron);
      bezelTop.position.set(0, 0.478, 0.20);
      const bezelBot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.085, 0.04), M.rustedIron);
      bezelBot.position.set(0, 0.082, 0.20);
      const bezelL = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.36, 0.04), M.rustedIron);
      bezelL.position.set(-0.256, 0.295, 0.20);
      const bezelR = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.36, 0.04), M.rustedIron);
      bezelR.position.set(0.256, 0.295, 0.20);
      for (let kb = 0; kb < 4; kb++) {
        const chBtn = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.024, 0.022), M.stainlessDark);
        chBtn.position.set(-0.18 + kb * 0.056, 0.082, 0.225);
        crtGroup.add(chBtn);
      }
      const pwrLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), M.lampRed);
      pwrLed.position.set(0.21, 0.082, 0.226);
      const knobA = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.022, 10), M.darkLeather);
      knobA.rotation.x = Math.PI * 0.5;
      knobA.position.set(0.11, 0.082, 0.226);
      const knobB = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.022, 10), M.darkLeather);
      knobB.rotation.x = Math.PI * 0.5;
      knobB.position.set(0.16, 0.082, 0.226);
      crtScreenCanvas = materials.makeCanvas(320, 240);
      const cctx = crtScreenCanvas.getContext("2d");
      cctx.fillStyle = "#081410";
      cctx.fillRect(0, 0, 320, 240);
      cctx.fillStyle = "#3ad884";
      cctx.font = "700 16px monospace";
      cctx.fillText("B2 CCTV 4-CH  1999-08-22", 26, 36);
      cctx.fillText("CAM-01  CAM-02", 42, 118);
      cctx.fillText("CAM-03  CAM-04 LIVE", 42, 174);
      crtScreenTexture = new THREE.CanvasTexture(crtScreenCanvas);
      if (materials.trackTexture) {
        materials.trackTexture(crtScreenTexture);
      }
      materials.applySRGB(crtScreenTexture);
      const crtScreenMat = materials.createStandardMaterial({
        map: crtScreenTexture,
        color: 0xffffff,
        emissive: 0x32c878,
        emissiveMap: crtScreenTexture,
        emissiveIntensity: 0.85,
        roughness: 0.24,
        metalness: 0.12
      });
      crtScreenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.455, 0.345), crtScreenMat);
      crtScreenMesh.position.set(0, 0.295, 0.208);
      recordDecal("booth_crt_screen", crtScreenMesh, 0.018);
      crtGroup.add(crtStand, crtFrontShell, crtRearTube, bezelTop, bezelBot, bezelL, bezelR, pwrLed, knobA, knobB, crtScreenMesh);
      mergeGroupStaticMeshes(THREE, crtGroup, new Set([crtScreenMesh]));
      g.add(crtGroup);

      registerInteractable({
        interactId: "booth_crt",
        label: "四路 CRT 安防监视器",
        promptText: "[E / C] 查看四路黑白监控 CRT",
        maxDist: 2.35,
        ignoreColliderIds: ["col_booth_desk"],
        mesh: crtGroup,
        roomId: "guard_booth",
        standPos: [-1.75, 1.62, 9.75]
      });

      const logbook = new THREE.Group();
      logbook.position.set(-1.12, 0.825, 8.76);
      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.028, 0.38), M.boothDado);
      const page = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.030, 0.34), M.wreathPaper);
      page.position.set(0, 0.004, 0);
      const clipBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.016, 0.03), M.brassMetal);
      clipBar.position.set(0, 0.022, -0.15);
      logbook.add(cover, page, clipBar);
      g.add(logbook);

      registerInteractable({
        interactId: "booth_logbook",
        label: "《B2 夜班交接台账》",
        promptText: "[E] 查阅《B2 夜班交接台账》与勘验夹板",
        maxDist: 2.30,
        ignoreColliderIds: ["col_booth_desk"],
        mesh: logbook,
        roomId: "guard_booth",
        standPos: [-1.10, 1.62, 9.70]
      });

      const deskLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.045, 14), M.rustedIron);
      deskLampBase.position.set(-2.24, 0.832, 8.48);
      const deskLampArmLower = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.28, 8), M.stainlessDark);
      deskLampArmLower.position.set(-2.24, 0.98, 8.48);
      deskLampArmLower.rotation.z = -0.16;
      const deskLampArmUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.24, 8), M.stainlessDark);
      deskLampArmUpper.position.set(-2.17, 1.18, 8.52);
      deskLampArmUpper.rotation.z = -0.58;
      const deskLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.145, 14, 1, true), M.boothDado);
      deskLampShade.position.set(-2.08, 1.24, 8.56);
      deskLampShade.rotation.z = -0.35;
      const deskLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), M.lampWarm);
      deskLampBulb.position.set(-2.07, 1.20, 8.56);
      g.add(deskLampBase, deskLampArmLower, deskLampArmUpper, deskLampShade, deskLampBulb);

      const chairGroup = new THREE.Group();
      chairGroup.position.set(BOOTH_CHAIR_POS_X, 0, BOOTH_CHAIR_POS_Z);
      chairGroup.rotation.y = BOOTH_CHAIR_YAW;
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.46), M.darkLeather);
      chairSeat.position.set(0, 0.405, 0);
      chairSeat.castShadow = true;
      chairSeat.receiveShadow = true;
      const chairBackPost = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.035), M.stainlessDark);
      chairBackPost.position.set(0, 0.565, 0.23);
      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.06), M.darkLeather);
      chairBack.position.set(0, 0.725, 0.21);
      chairBack.rotation.x = 0.12;
      chairBack.castShadow = true;
      chairBack.receiveShadow = true;
      const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 0.31, 10), M.stainlessDark);
      chairStem.position.set(0, 0.225, 0);
      chairGroup.add(chairSeat, chairBackPost, chairBack, chairStem);
      for (let cl = 0; cl < 5; cl++) {
        const a = (cl / 5) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.028, 0.28), M.rustedIron);
        spoke.position.set(Math.sin(a) * 0.14, 0.075, Math.cos(a) * 0.14);
        spoke.rotation.y = a;
        const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 8), M.darkLeather);
        caster.rotation.z = Math.PI * 0.5;
        caster.position.set(Math.sin(a) * 0.26, 0.03, Math.cos(a) * 0.26);
        chairGroup.add(spoke, caster);
      }
      g.add(chairGroup);

      const keyboxGroup = new THREE.Group();
      keyboxGroup.position.set(-2.86, 1.48, 7.98);
      const kbBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.12), M.stainlessDark);
      const kbFrameT = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.035, 0.14), M.rustedIron);
      kbFrameT.position.set(0, 0.22, 0.01);
      const kbFrameB = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.035, 0.14), M.rustedIron);
      kbFrameB.position.set(0, -0.22, 0.01);
      const kbGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(0.26, 0.32),
        materials.createStandardMaterial({ color: 0x3a2e1a, emissive: 0x7c5c26, emissiveIntensity: 0.72, roughness: 0.55, metalness: 0.05 })
      );
      kbGlow.position.set(0, 0, 0.062);
      const kbGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.34), M.wiredGlass);
      kbGlass.position.set(0, 0, 0.080);
      recordDecal("booth_keybox_glass", kbGlass, 0.018);
      const coldKeyProp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, 0.02), M.brassMetal);
      coldKeyProp.position.set(0, 0.01, 0.068);
      keyboxGroup.add(kbBody, kbFrameT, kbFrameB, kbGlow, kbGlass, coldKeyProp);
      mergeGroupStaticMeshes(THREE, keyboxGroup, new Set([kbGlass, coldKeyProp]));
      g.add(keyboxGroup);
      pickups.item_cold_key = coldKeyProp;

      registerInteractable({
        interactId: "booth_keybox",
        label: "值班室钥匙暗柜",
        promptText: "[E] 打开值班钥匙暗柜",
        maxDist: 2.30,
        ignoreColliderIds: ["col_booth_desk"],
        mesh: keyboxGroup,
        roomId: "guard_booth",
        standPos: [-2.65, 1.62, 9.55]
      });

      const breakerGroup = new THREE.Group();
      breakerGroup.position.set(2.98, 1.46, 9.60);
      breakerGroup.rotation.y = -Math.PI * 0.5;
      const bBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.16), M.rustedIron);
      const bConduitL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 8), M.pipeGalvanized);
      bConduitL.position.set(3.00, 2.48, 9.86);
      const bConduitR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.25, 8), M.pipeGalvanized);
      bConduitR.position.set(3.00, 2.48, 9.34);
      g.add(bConduitL, bConduitR);
      const bSign = new THREE.Mesh(
        new THREE.PlaneGeometry(0.70, 0.16),
        materials.createSignMaterial(["32A 应急四分路配电副箱"], { width: 512, height: 128, bg: "#2b2116", fg: "#f2c14e", borderColor: "#f2c14e" })
      );
      bSign.position.set(0, 0.28, 0.098);
      recordDecal("booth_breaker_sign", bSign, 0.018);
      breakerGroup.add(bBox, bSign);

      const branchNames = ["booth_lock_cctv", "cold_compressor", "aux_uv_furnace", "corridor_lighting"];
      const breakerSkip = new Set([bBox, bSign]);
      const leverGeo = new THREE.BoxGeometry(0.070, 0.17, 0.065);
      const bLedGeo = new THREE.SphereGeometry(0.014, 8, 8);
      for (let k = 0; k < 4; k++) {
        const bx = -0.27 + k * 0.18;
        const initOn = k !== 2;
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.03), M.crtHousing);
        slot.position.set(bx, -0.06, 0.085);
        const lever = new THREE.Mesh(leverGeo, M.valveRed);
        lever.position.set(bx, -0.06, 0.115);
        lever.rotation.x = initOn ? -0.35 : 0.35;
        const bLed = new THREE.Mesh(bLedGeo, initOn ? M.lampGreen : M.lampRed);
        bLed.position.set(bx, 0.11, 0.095);
        breakerGroup.add(slot, lever, bLed);
        breakerLevers[branchNames[k]] = lever;
        breakerLeds[branchNames[k]] = bLed;
        breakerSkip.add(lever);
        breakerSkip.add(bLed);
      }
      mergeGroupStaticMeshes(THREE, breakerGroup, breakerSkip);
      g.add(breakerGroup);

      addCollider({
        id: "col_booth_breaker",
        minX: 2.86,
        maxX: 3.08,
        minY: 1.00,
        maxY: 1.92,
        minZ: 9.16,
        maxZ: 10.04,
        blocksLOS: false,
        blocksMove: false
      });

      registerInteractable({
        interactId: "booth_breaker",
        label: "32A 四分路配电副箱",
        promptText: "[E] 操作 32A 四分路配电副箱",
        maxDist: 2.35,
        ignoreColliderIds: ["col_booth_breaker"],
        mesh: breakerGroup,
        auditTargetMesh: bBox,
        roomId: "guard_booth",
        standPos: [1.65, 1.62, 9.60]
      });

      const magLockGroup = new THREE.Group();
      magLockGroup.position.set(0.92, 1.36, 7.98);
      const mlBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.32, 0.08), M.stainlessDark);
      const mlBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 12), M.valveRed);
      mlBtn.rotation.x = Math.PI * 0.5;
      mlBtn.position.set(0, -0.05, 0.055);
      boothMagLed = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), M.lampGreen);
      boothMagLed.position.set(0, 0.08, 0.052);
      magLockGroup.add(mlBox, mlBtn, boothMagLed);
      g.add(magLockGroup);

      registerInteractable({
        interactId: "booth_mag_lock",
        label: "18秒限时电磁门锁",
        promptText: "[E] 启动值班室限时电磁锁 (18s)",
        maxDist: 2.30,
        ignoreColliderIds: ["col_booth_door_frame"],
        mesh: magLockGroup,
        roomId: "guard_booth",
        standPos: [0.92, 1.62, 9.05]
      });

      const extGroup = new THREE.Group();
      extGroup.position.set(2.86, 0.92, 8.38);
      const extTank = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.48, 12), M.valveRed);
      extTank.castShadow = true;
      extTank.receiveShadow = true;
      const extShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), M.valveRed);
      extShoulder.position.set(0, 0.24, 0);
      const extValve = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.08, 8), M.brassMetal);
      extValve.position.set(0, 0.34, 0);
      const extLever = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.024), M.stainlessDark);
      extLever.position.set(-0.04, 0.37, 0);
      extLever.rotation.z = 0.22;
      const extHose = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.38, 6), M.darkLeather);
      extHose.position.set(-0.075, 0.14, 0.04);
      extHose.rotation.z = 0.14;
      const extBracket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.16), M.stainlessDark);
      extBracket.position.set(0.07, 0.04, 0);
      extGroup.add(extTank, extShoulder, extValve, extLever, extHose, extBracket);
      g.add(extGroup);

      const boothTray = new THREE.Mesh(new THREE.BoxGeometry(4.80, 0.04, 0.24), M.pipeGalvanized);
      boothTray.position.set(0.10, 2.95, 9.60);
      const boothCableA = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 4.70, 6), M.crtHousing);
      boothCableA.rotation.z = Math.PI * 0.5;
      boothCableA.position.set(0.10, 2.98, 9.54);
      const boothCableB = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 4.70, 6), M.rustedIron);
      boothCableB.rotation.z = Math.PI * 0.5;
      boothCableB.position.set(0.10, 2.98, 9.65);
      const boothVent = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.20, 2.80), M.rustedIron);
      boothVent.position.set(2.68, 2.92, 9.80);
      g.add(boothTray, boothCableA, boothCableB, boothVent);

      addCagedBeacon(g, 0.00, 2.58, 7.98, 0);

      const crateGroup = new THREE.Group();
      crateGroup.position.set(2.38, 0, 10.95);
      crateGroup.rotation.y = -0.18;
      const crateBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.58), M.darkWood);
      crateBody.position.set(0, 0.27, 0);
      crateBody.castShadow = true;
      crateBody.receiveShadow = true;
      const crateBandA = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.045, 0.60), M.rustedIron);
      crateBandA.position.set(0, 0.08, 0);
      const crateBandB = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.045, 0.60), M.rustedIron);
      crateBandB.position.set(0, 0.46, 0);
      const crateJar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 10), M.specimenGlass);
      crateJar.position.set(-0.14, 0.63, 0.06);
      const crateJarFill = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.12, 10), M.crimsonLiquid);
      crateJarFill.position.set(-0.14, 0.60, 0.06);
      crateGroup.add(crateBody, crateBandA, crateBandB, crateJar, crateJarFill);
      g.add(crateGroup);

      const boothBloodSeep = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.52), M.arterialBlood);
      boothBloodSeep.rotation.x = -Math.PI * 0.5;
      boothBloodSeep.rotation.z = 0.42;
      boothBloodSeep.position.set(0.14, 0.019, 8.32);
      g.add(boothBloodSeep);
      recordDecal("booth_threshold_blood", boothBloodSeep, 0.019);

      addCeilingVent(g, -1.20, CEIL_H - 0.025, 10.60, 0.56, 0.36);

      const boothSkip = new Set([crtGroup, logbook, keyboxGroup, breakerGroup, magLockGroup]);
      mergeGroupStaticMeshes(THREE, g, boothSkip);
      b2StaticPropGroups.push({ group: g, skip: boothSkip });
    }

    function buildColdStorageProps() {
      const g = new THREE.Group();
      g.name = "ColdStorageProps";
      worldGroup.add(g);

      const bankBody = new THREE.Mesh(new THREE.BoxGeometry(2.08, 2.08, 4.24), M.stainlessDark);
      bankBody.position.set(-2.82, 1.04, -2.50);
      bankBody.castShadow = true;
      bankBody.receiveShadow = true;
      const bankCrown = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.14, 4.30), M.rustedIron);
      bankCrown.position.set(-2.82, 2.12, -2.50);
      bankCrown.castShadow = true;
      bankCrown.receiveShadow = true;
      const evapUnit = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.42, 2.20), M.pipeGalvanized);
      evapUnit.position.set(-2.40, 2.66, -2.50);
      for (let fn = 0; fn < 2; fn++) {
        const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 8, 16), M.rustedIron);
        fanRing.rotation.y = Math.PI * 0.5;
        fanRing.position.set(-1.84, 2.66, -3.00 + fn * 1.00);
        const fanCore = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 12), M.mourningBlack);
        fanCore.rotation.z = Math.PI * 0.5;
        fanCore.position.set(-1.85, 2.66, -3.00 + fn * 1.00);
        g.add(fanRing, fanCore);
      }
      const frostPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 4.40, 10), M.pipeGalvanized);
      frostPipe.rotation.x = Math.PI * 0.5;
      frostPipe.position.set(-1.82, 2.84, -2.50);
      g.add(bankBody, bankCrown, evapUnit, frostPipe);

      addCollider({
        id: "col_cold_bank",
        minX: -3.88,
        maxX: -1.78,
        minY: 0,
        maxY: 2.10,
        minZ: -4.64,
        maxZ: -0.36,
        blocksLOS: true,
        blocksMove: true
      });

      const drawerDefs = [
        { id: "#01", meshId: "drawer_01", y: 1.32, z: -3.80 },
        { id: "#02", meshId: "drawer_02", y: 1.32, z: -2.50 },
        { id: "#03", meshId: "drawer_03", y: 1.32, z: -1.20 },
        { id: "#04", meshId: "drawer_04", y: 0.58, z: -3.80 },
        { id: "#05", meshId: "drawer_05", y: 0.58, z: -2.50 },
        { id: "#06", meshId: "drawer_06", y: 0.58, z: -1.20 }
      ];

      const drawerDoorGeo = new THREE.BoxGeometry(1.06, 0.56, 0.05);
      const drawerHandleGeo = new THREE.BoxGeometry(0.32, 0.038, 0.06);
      const drawerSignAtlas = materials.createSignAtlas
        ? materials.createSignAtlas(
          drawerDefs.map(function (dd) {
            return {
              id: dd.meshId,
              lines: [dd.id],
              opts: { bg: "#121a1c", fg: "#d8ecea", borderColor: "#6e888a", fontSize: 64 }
            };
          }),
          { cols: 3, cellW: 256, cellH: 128 }
        )
        : null;
      const drawerSignGeoFallback = drawerSignAtlas ? null : new THREE.PlaneGeometry(0.26, 0.14);
      const drawerTrayBaseGeo = new THREE.BoxGeometry(0.86, 0.036, 1.92);

      const trimTGeo = new THREE.BoxGeometry(1.08, 0.03, 0.06);
      trimTGeo.translate(0, 0.275, 0.032);
      const trimBGeo = new THREE.BoxGeometry(1.08, 0.03, 0.06);
      trimBGeo.translate(0, -0.275, 0.032);
      const trayRailLGeo = new THREE.BoxGeometry(0.03, 0.08, 1.92);
      trayRailLGeo.translate(-0.42, -0.20, -0.96);
      const trayRailRGeo = new THREE.BoxGeometry(0.03, 0.08, 1.92);
      trayRailRGeo.translate(0.42, -0.20, -0.96);
      const drawerTrimRailGeo = mergeGeometryList(THREE, [trimTGeo, trimBGeo, trayRailLGeo, trayRailRGeo], true);

      const hingeLGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.12, 8);
      hingeLGeo.translate(-0.50, 0.14, 0.06);
      const hingeRGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.12, 8);
      hingeRGeo.translate(-0.50, -0.14, 0.06);
      const latchPlateGeo = new THREE.BoxGeometry(0.07, 0.14, 0.025);
      latchPlateGeo.translate(0.42, 0.0, 0.062);
      const handlePostLGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.045, 6);
      handlePostLGeo.rotateX(Math.PI * 0.5);
      handlePostLGeo.translate(-0.13, 0.02, 0.065);
      const handlePostRGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.045, 6);
      handlePostRGeo.rotateX(Math.PI * 0.5);
      handlePostRGeo.translate(0.13, 0.02, 0.065);
      const drawerHardwareGeo = mergeGeometryList(THREE, [hingeLGeo, hingeRGeo, latchPlateGeo, handlePostLGeo, handlePostRGeo], true);

      const coldSkip = new Set();

      for (let i = 0; i < drawerDefs.length; i++) {
        const d = drawerDefs[i];
        const cavityFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 1.14), M.rustedIron);
        cavityFrame.position.set(-1.80, d.y, d.z);
        g.add(cavityFrame);

        const assembly = new THREE.Group();
        assembly.position.set(-1.78, d.y, d.z);
        assembly.rotation.y = Math.PI * 0.5;
        g.add(assembly);
        coldSkip.add(assembly);

        const trayGroup = new THREE.Group();
        assembly.add(trayGroup);

        const doorPanel = new THREE.Mesh(drawerDoorGeo, M.stainless);
        doorPanel.position.set(0, 0, 0.03);
        doorPanel.castShadow = true;
        doorPanel.receiveShadow = true;
        const trimRailMesh = new THREE.Mesh(drawerTrimRailGeo, M.stainlessDark);
        const hardwareMesh = new THREE.Mesh(drawerHardwareGeo, M.rustedIron);
        const handle = new THREE.Mesh(drawerHandleGeo, M.stainlessDark);
        handle.position.set(0, 0.02, 0.085);

        const numSign = drawerSignAtlas
          ? new THREE.Mesh(
            applyAtlasUV(new THREE.PlaneGeometry(0.26, 0.14), drawerSignAtlas.uvRects[d.meshId]),
            drawerSignAtlas.material
          )
          : new THREE.Mesh(
            drawerSignGeoFallback,
            materials.createSignMaterial([d.id], { width: 256, height: 128, bg: "#121a1c", fg: "#d8ecea", borderColor: "#6e888a", fontSize: 64 })
          );
        numSign.position.set(0, 0.17, 0.072);
        recordDecal("drawer_sign_" + d.meshId, numSign, 0.017);

        const trayBase = new THREE.Mesh(drawerTrayBaseGeo, M.stainless);
        trayBase.position.set(0, -0.24, -0.96);

        const corpseRig = createShroudedBodyMesh(THREE, M.shroudCloth, M, sharedCorpseGeos);
        corpseRig.group.position.set(0, -0.22, -0.95);
        corpseRig.group.rotation.y = Math.PI;
        corpseRig.group.visible = false;
        precompileTargets.push(corpseRig.group);

        const rimFingers = create3DRimFingersRig(THREE, M, sharedRimFingersGeos);
        rimFingers.position.set(0.18, 0.275, 0.018);
        rimFingers.visible = false;
        precompileTargets.push(rimFingers);

        trayGroup.add(doorPanel, trimRailMesh, hardwareMesh, handle, numSign, trayBase, corpseRig.group, rimFingers);

        const shellColId = "col_drawer_shell_" + d.meshId.slice(-2);
        registerInteractable({
          interactId: d.meshId,
          drawerId: d.id,
          label: "冷藏停尸柜 " + d.id,
          promptText: "[E] 拉开 / 检视冷柜 " + d.id,
          maxDist: 2.35,
          ignoreColliderIds: ["col_cold_bank", shellColId],
          mesh: trayGroup,
          auditTargetMesh: doorPanel,
          roomId: "cold_storage",
          standPos: [-0.55, 1.62, d.z]
        });

        const drObj = {
          id: d.id,
          meshId: d.meshId,
          assembly: assembly,
          trayGroup: trayGroup,
          doorPanel: doorPanel,
          handle: handle,
          corpseRig: corpseRig,
          rimFingers: rimFingers,
          pullCurrent: 0,
          pullTarget: 0,
          bangShake: 0,
          breathPhase: i * 1.1,
          twitch: 0,
          headTiltDeg: 0,
          sitUpFactor: 0,
          worldDoorPos: new THREE.Vector3(-1.74, d.y, d.z)
        };
        drawers[d.meshId] = drObj;
        drawers[d.id] = drObj;
        drawerList.push(drObj);
      }

      const washKeyTray = new THREE.Group();
      washKeyTray.position.set(-1.68, 0.52, -4.62);
      const trayShelf = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.34), M.stainless);
      const washKeyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.12), M.brassMetal);
      washKeyMesh.position.set(0.02, 0.028, 0);
      washKeyTray.add(trayShelf, washKeyMesh);
      g.add(washKeyTray);
      pickups.item_wash_key = washKeyMesh;

      registerInteractable({
        interactId: "cold_wash_key",
        label: "洗消间门禁钥匙",
        promptText: "[E] 拾取老周遗落的洗消间门禁钥匙",
        maxDist: 2.25,
        ignoreColliderIds: ["col_cold_bank"],
        mesh: washKeyTray,
        roomId: "cold_storage",
        standPos: [-0.65, 1.62, -4.35]
      });

      gurneyGroup = new THREE.Group();
      gurneyGroup.position.set(gurneyPos.x, 0, gurneyPos.z);
      const gTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 1.88), M.stainless);
      gTop.position.set(0, 0.84, 0);
      gTop.castShadow = true;
      gTop.receiveShadow = true;
      const gRimL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 1.90), M.stainlessDark);
      gRimL.position.set(-0.37, 0.865, 0);
      const gRimR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 1.90), M.stainlessDark);
      gRimR.position.set(0.37, 0.865, 0);
      const gStrapA = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.016, 0.065), M.darkLeather);
      gStrapA.position.set(0, 0.87, -0.32);
      const gStrapB = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.016, 0.065), M.darkLeather);
      gStrapB.position.set(0, 0.87, 0.36);
      const gLower = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 1.72), M.stainlessDark);
      gLower.position.set(0, 0.26, 0);
      gLower.castShadow = true;
      gLower.receiveShadow = true;
      const gPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.56, 12), M.rustedIron);
      gPiston.position.set(0, 0.55, 0);
      const gScissorA = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.04), M.stainlessDark);
      gScissorA.position.set(0, 0.55, 0);
      gScissorA.rotation.x = 0.65;
      const gScissorB = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.72, 0.04), M.stainlessDark);
      gScissorB.position.set(0, 0.55, 0);
      gScissorB.rotation.x = -0.65;
      const legOffsets = [[-0.30, -0.82], [0.30, -0.82], [-0.30, 0.82], [0.30, 0.82]];
      for (let l = 0; l < legOffsets.length; l++) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.76, 8), M.stainlessDark);
        leg.position.set(legOffsets[l][0], 0.45, legOffsets[l][1]);
        const fork = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.08, 0.05), M.rustedIron);
        fork.position.set(legOffsets[l][0], 0.11, legOffsets[l][1]);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.034, 12), M.darkLeather);
        wheel.rotation.z = Math.PI * 0.5;
        wheel.position.set(legOffsets[l][0], 0.065, legOffsets[l][1]);
        gurneyGroup.add(leg, fork, wheel);
      }
      const gPushBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 10), M.stainless);
      gPushBar.rotation.z = Math.PI * 0.5;
      gPushBar.position.set(0, 0.98, 0.94);
      const gPushPostL = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.15, 8), M.stainless);
      gPushPostL.position.set(-0.34, 0.91, 0.94);
      const gPushPostR = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.15, 8), M.stainless);
      gPushPostR.position.set(0.34, 0.91, 0.94);
      gurneyGroup.add(gRimL, gRimR, gStrapA, gStrapB, gPiston, gScissorA, gScissorB, gPushPostL, gPushPostR);

      const probeKit = new THREE.Group();
      probeKit.position.set(0.18, 0.88, -0.35);
      const probeTray = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.34), M.stainlessDark);
      const probeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), M.brassMetal);
      probeRod.rotation.x = Math.PI * 0.5;
      probeRod.position.set(0, 0.03, 0);
      probeKit.add(probeTray, probeRod);
      gurneyGroup.add(probeKit);
      pickups.item_thermometer_stetho = probeKit;

      const gCorpse = createShroudedBodyMesh(THREE, M.shroudCloth, M, sharedCorpseGeos);
      gCorpse.group.position.set(0, 0.87, 0);
      gCorpse.group.visible = false;
      gurneyBodyMesh = gCorpse.group;
      precompileTargets.push(gurneyBodyMesh);

      gurneySealMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.16, 0.28),
        materials.createSignMaterial(["镇", "煞", "封"], { width: 128, height: 256, bg: "#c89b44", fg: "#7a1010", borderColor: "#7a1010", fontSize: 44 })
      );
      gurneySealMesh.rotation.x = -Math.PI * 0.5;
      gurneySealMesh.position.set(0, 1.15, -0.62);
      gurneySealMesh.visible = false;
      precompileTargets.push(gurneySealMesh);

      gurneyGroup.add(gTop, gLower, gPushBar, gurneyBodyMesh, gurneySealMesh);
      mergeGroupStaticMeshes(THREE, gurneyGroup, new Set([gTop, probeKit, gurneyBodyMesh, gurneySealMesh]));
      g.add(gurneyGroup);

      gurneyCollider = addCollider({
        id: "col_cold_gurney",
        minX: gurneyPos.x - 0.42,
        maxX: gurneyPos.x + 0.42,
        minY: 0,
        maxY: 1.00,
        minZ: gurneyPos.z - 0.98,
        maxZ: gurneyPos.z + 0.98,
        blocksLOS: false,
        blocksMove: true
      });

      registerInteractable({
        interactId: "cold_gurney",
        label: "液压升降接尸推车",
        promptText: "[E] 操作 / 推动接尸推车",
        maxDist: 2.35,
        ignoreColliderIds: ["col_cold_gurney"],
        mesh: gTop,
        roomId: "cold_storage",
        standPos: [1.55, 1.62, -2.20]
      });

      registerInteractable({
        interactId: "cold_probe_kit",
        label: "测温探针与听诊器",
        promptText: "[E] 拾取刺入式测温探针与胸腔听诊器",
        maxDist: 2.30,
        ignoreColliderIds: ["col_cold_gurney"],
        mesh: probeKit,
        roomId: "cold_storage",
        standPos: [1.45, 1.62, -2.55]
      });

      const freonGroup = new THREE.Group();
      freonGroup.position.set(-0.60, 1.42, -4.82);
      const fPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.80, 10), M.brassMetal);
      fPipe.position.set(0, 0.25, -0.02);
      freonWheelMesh = new THREE.Group();
      freonWheelMesh.position.set(0, 0, 0.075);
      const fRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 20), M.valveRed);
      const fSpokeH = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), M.valveRed);
      fSpokeH.rotation.z = Math.PI * 0.5;
      const fSpokeV = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), M.valveRed);
      freonWheelMesh.add(fRim, fSpokeH, fSpokeV);
      mergeGroupStaticMeshes(THREE, freonWheelMesh, null);
      const fHub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), M.rustedIron);
      fHub.rotation.x = Math.PI * 0.5;
      fHub.position.set(0, 0, 0.04);
      const fGaugeCase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 14), M.brassMetal);
      fGaugeCase.rotation.x = Math.PI * 0.5;
      fGaugeCase.position.set(-0.18, 0.24, 0.02);
      const fGaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.055, 14), M.pressureGauge);
      fGaugeFace.position.set(-0.18, 0.24, 0.045);

      coldTempReadout = materials.createDigitalReadout("+8.6°C", "#ff4438", "#0b0809");
      const tempScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.20), coldTempReadout.material);
      tempScreen.position.set(0.42, 0.26, 0.02);
      recordDecal("cold_temp_screen", tempScreen, 0.018);

      freonGroup.add(fPipe, freonWheelMesh, fHub, fGaugeCase, fGaugeFace, tempScreen);
      mergeGroupStaticMeshes(THREE, freonGroup, new Set([freonWheelMesh, fHub, fGaugeFace, tempScreen]));
      g.add(freonGroup);

      registerInteractable({
        interactId: "cold_freon_valve",
        label: "氟利昂膨胀阀",
        promptText: "[E] 拧紧氟利昂膨胀阀恢复制冷",
        maxDist: 2.35,
        ignoreColliderIds: [],
        mesh: freonGroup,
        auditTargetMesh: fHub,
        roomId: "cold_storage",
        standPos: [-0.60, 1.62, -3.55]
      });

      const coldBolt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, 0.08), M.stainless);
      coldBolt.position.set(1.12, 1.24, -4.84);
      g.add(coldBolt);
      registerInteractable({
        interactId: "cold_inner_bolt",
        label: "冷库防寒内插销",
        promptText: "[E] 落栓 / 拔开冷库防寒内插销",
        maxDist: 2.30,
        ignoreColliderIds: ["col_door_D_COLD_MAIN"],
        mesh: coldBolt,
        roomId: "cold_storage",
        standPos: [1.12, 1.62, -3.70]
      });

      const curtainScreen = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.85, 1.35), M.linenCloth);
      curtainScreen.position.set(1.65, 0.94, -0.55);
      curtainScreen.castShadow = true;
      curtainScreen.receiveShadow = true;
      g.add(curtainScreen);

      for (let vIdx = 0; vIdx < 4; vIdx++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.68), M.pipeGalvanized);
        louver.position.set(-1.76, 2.28, -4.05 + vIdx * 1.02);
        g.add(louver);
      }

      const ohPipeA = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 5.80, 10), M.pipeGalvanized);
      ohPipeA.rotation.z = Math.PI * 0.5;
      ohPipeA.position.set(0.60, 2.84, -2.75);
      const ohPipeB = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 5.80, 8), M.rustedIron);
      ohPipeB.rotation.z = Math.PI * 0.5;
      ohPipeB.position.set(0.60, 2.74, -2.55);
      g.add(ohPipeA, ohPipeB);
      for (let cp = 0; cp < 3; cp++) {
        const coupler = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.08, 10), M.rustedIron);
        coupler.rotation.z = Math.PI * 0.5;
        coupler.position.set(-1.20 + cp * 1.80, 2.84, -2.75);
        g.add(coupler);
      }
      for (let og = 0; og < 2; og++) {
        const gx = -0.45 + og * 1.90;
        const gStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), M.brassMetal);
        gStem.position.set(gx, 2.60, -2.55);
        const gCase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 12), M.brassMetal);
        gCase.rotation.x = Math.PI * 0.5;
        gCase.position.set(gx, 2.46, -2.55);
        const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.064, 12), M.pressureGauge);
        gFace.position.set(gx, 2.46, -2.526);
        g.add(gStem, gCase, gFace);
        coldSkip.add(gFace);
      }

      const trayStand = new THREE.Group();
      trayStand.position.set(2.96, 0, -3.72);
      trayStand.rotation.y = -0.35;
      const tsTop = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.03, 0.44), M.stainless);
      tsTop.position.set(0, 0.86, 0);
      tsTop.castShadow = true;
      tsTop.receiveShadow = true;
      const tsRim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.045, 0.46), M.stainlessDark);
      tsRim.position.set(0, 0.85, 0);
      const tsShelf = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.025, 0.38), M.stainlessDark);
      tsShelf.position.set(0, 0.32, 0);
      for (let tl = 0; tl < 4; tl++) {
        const lx = tl < 2 ? -0.27 : 0.27;
        const lz = tl % 2 === 0 ? -0.18 : 0.18;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.84, 6), M.stainlessDark);
        leg.position.set(lx, 0.42, lz);
        trayStand.add(leg);
      }
      for (let sc = 0; sc < 3; sc++) {
        const scalpel = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.008, 0.014), M.mirrorChrome);
        scalpel.position.set(-0.18 + sc * 0.045, 0.882, -0.06 + sc * 0.02);
        scalpel.rotation.y = 0.25 - sc * 0.12;
        trayStand.add(scalpel);
      }
      const kDish = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.032, 12), M.stainlessDark);
      kDish.scale.set(1.35, 1.0, 0.72);
      kDish.position.set(0.04, 0.89, 0.08);
      const kDishPool = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.012, 12), M.crimsonLiquid);
      kDishPool.scale.set(1.28, 1.0, 0.66);
      kDishPool.position.set(0.04, 0.902, 0.08);
      trayStand.add(tsTop, tsRim, tsShelf, kDish, kDishPool);
      for (let sj = 0; sj < 2; sj++) {
        const jx = 0.18 - sj * 0.11;
        const jz = -0.10 + sj * 0.04;
        const sJar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.15, 10), M.specimenGlass);
        sJar.position.set(jx, 0.955, jz);
        const sFill = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.10, 10), M.crimsonLiquid);
        sFill.position.set(jx, 0.935, jz);
        const sLid = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.022, 10), M.darkLeather);
        sLid.position.set(jx, 1.04, jz);
        trayStand.add(sJar, sFill, sLid);
      }
      g.add(trayStand);

      const trenchVoid = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 3.60), M.mourningBlack);
      trenchVoid.position.set(-1.16, 0.008, -2.50);
      g.add(trenchVoid);
      for (let tg = 0; tg < 16; tg++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.016, 0.032), M.rustedIron);
        bar.position.set(-1.16, 0.011, -4.22 + tg * 0.228);
        g.add(bar);
      }

      const coldBloodA = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.96), M.arterialBlood);
      coldBloodA.rotation.x = -Math.PI * 0.5;
      coldBloodA.rotation.z = 0.35;
      coldBloodA.position.set(-1.32, 0.019, -3.72);
      g.add(coldBloodA);
      recordDecal("cold_drawer04_blood", coldBloodA, 0.019);

      const coldBloodB = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.72), M.arterialBlood);
      coldBloodB.rotation.x = -Math.PI * 0.5;
      coldBloodB.rotation.z = -0.62;
      coldBloodB.position.set(-0.95, 0.019, -1.65);
      g.add(coldBloodB);
      recordDecal("cold_trench_blood", coldBloodB, 0.019);

      const coldWallStreak = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.45), M.bloodStreak);
      coldWallStreak.rotation.y = -Math.PI * 0.5;
      coldWallStreak.position.set(3.858, 1.05, -2.10);
      g.add(coldWallStreak);
      recordDecal("cold_east_blood_streak", coldWallStreak, 0.022);

      addCagedBeacon(g, 2.30, 2.58, -4.82, 0);
      addCeilingVent(g, 1.65, CEIL_H - 0.025, -2.20, 0.68, 0.42);
      addPipeHangers(g, "x", -2.75, 2.84, CEIL_H, -1.60, 2.80, 1.46);

      coldSkip.add(washKeyTray);
      coldSkip.add(gurneyGroup);
      coldSkip.add(freonGroup);
      coldSkip.add(coldBolt);
      mergeGroupStaticMeshes(THREE, g, coldSkip);
      b2StaticPropGroups.push({ group: g, skip: coldSkip });
    }

    function buildAutopsyWashProps() {
      const g = new THREE.Group();
      g.name = "AutopsyWashProps";
      worldGroup.add(g);

      const sinkCounter = new THREE.Mesh(new THREE.BoxGeometry(2.40, 0.12, 0.68), M.stainless);
      sinkCounter.position.set(-1.00, 0.82, 0.98);
      sinkCounter.castShadow = true;
      sinkCounter.receiveShadow = true;
      const sinkBackSplash = new THREE.Mesh(new THREE.BoxGeometry(2.40, 0.22, 0.04), M.stainlessDark);
      sinkBackSplash.position.set(-1.00, 0.96, 0.66);
      const sinkApron = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.26, 0.62), M.stainlessDark);
      sinkApron.position.set(-1.00, 0.64, 0.98);
      sinkApron.castShadow = true;
      sinkApron.receiveShadow = true;
      for (let sl = 0; sl < 4; sl++) {
        const sx = sl < 2 ? -2.10 : 0.10;
        const sz = sl % 2 === 0 ? 0.72 : 1.24;
        const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 8), M.stainlessDark);
        sLeg.position.set(sx, 0.28, sz);
        g.add(sLeg);
      }
      for (let fx = 0; fx < 2; fx++) {
        const fpx = fx === 0 ? -1.55 : -0.45;
        const basin = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.02, 0.44), M.rustedIron);
        basin.position.set(fpx, 0.882, 1.00);
        const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.26, 8), M.stainless);
        riser.position.set(fpx, 1.01, 0.75);
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.015, 8, 12, Math.PI), M.stainless);
        arch.rotation.y = Math.PI * 0.5;
        arch.position.set(fpx, 1.14, 0.835);
        const valveH = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.02), M.brassMetal);
        valveH.position.set(fpx + 0.09, 0.92, 0.75);
        const drainPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.42, 8), M.pipeGalvanized);
        drainPipe.position.set(fpx, 0.34, 0.96);
        g.add(basin, riser, arch, valveH, drainPipe);
      }
      const jarShelf = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.03, 0.22), M.stainlessDark);
      jarShelf.position.set(-2.90, 1.18, 0.74);
      g.add(sinkCounter, sinkBackSplash, sinkApron, jarShelf);
      for (let jr = 0; jr < 4; jr++) {
        const jx = -3.30 + jr * 0.26;
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.18 + (jr % 2) * 0.04, 12), M.specimenGlass);
        jar.position.set(jx, 1.29 + (jr % 2) * 0.02, 0.74);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.026, 12), M.darkLeather);
        lid.position.set(jx, 1.39 + (jr % 2) * 0.04, 0.74);
        g.add(jar, lid);
      }

      addCollider({
        id: "col_wash_sink",
        minX: -2.22,
        maxX: 0.22,
        minY: 0,
        maxY: 0.90,
        minZ: 0.62,
        maxZ: 1.34,
        blocksLOS: false,
        blocksMove: true
      });

      const uvDockGroup = new THREE.Group();
      uvDockGroup.position.set(-0.55, 0.92, 0.94);
      const dockBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.22), M.crtHousing);
      const dockLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.02), M.lampGreen);
      dockLed.position.set(0, 0.02, 0.115);
      uvLampPropMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.24, 10), M.rustedIron);
      uvLampPropMesh.position.set(0, 0.14, 0);
      const uvLens = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.025, 10), M.lampCold);
      uvLens.position.set(0, 0.128, 0);
      uvLampPropMesh.add(uvLens);
      uvDockGroup.add(dockBase, dockLed, uvLampPropMesh);
      g.add(uvDockGroup);
      pickups.item_uv_lamp = uvLampPropMesh;

      registerInteractable({
        interactId: "wash_uv_dock",
        label: "365nm 紫外灯快充座",
        promptText: "[E] 拾取 / 充能 365nm 紫外勘验灯",
        maxDist: 2.35,
        ignoreColliderIds: ["col_wash_sink"],
        mesh: uvDockGroup,
        roomId: "autopsy_wash",
        standPos: [-0.55, 1.62, 2.05]
      });

      const mirrorTray = new THREE.Group();
      mirrorTray.position.set(-1.45, 0.90, 0.94);
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.03, 14), M.stainlessDark);
      const mHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), M.stainless);
      mHandle.rotation.z = Math.PI * 0.5;
      mHandle.position.set(0, 0.025, 0);
      const mGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 12), M.mirrorChrome);
      mGlass.position.set(0.09, 0.025, 0);
      mirrorTray.add(dish, mHandle, mGlass);
      g.add(mirrorTray);
      pickups.item_laryngeal_mirror = mirrorTray;

      registerInteractable({
        interactId: "wash_mirror_tray",
        label: "不锈钢口咽反光小圆镜",
        promptText: "[E] 拾取不锈钢口咽反光小圆镜",
        maxDist: 2.35,
        ignoreColliderIds: ["col_wash_sink"],
        mesh: mirrorTray,
        roomId: "autopsy_wash",
        standPos: [-1.45, 1.62, 2.05]
      });

      frostedPalmMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 1.22), M.frostedPalms);
      frostedPalmMesh.position.set(-0.60, 1.72, 0.518);
      frostedPalmMesh.renderOrder = 3;
      frostedPalmMesh.visible = false;
      g.add(frostedPalmMesh);
      recordDecal("frosted_glass_palms", frostedPalmMesh, 0.018);
      precompileTargets.push(frostedPalmMesh);

      const frostedStreakGeo = new THREE.PlaneGeometry(1.62, 1.00);
      frostedStreakGeo.translate(0, -0.50, 0);
      frostedBloodStreakMesh = new THREE.Mesh(frostedStreakGeo, M.frostedBloodStreaks || M.bloodStreak);
      frostedBloodStreakMesh.position.set(-0.60, 2.08, 0.526);
      frostedBloodStreakMesh.renderOrder = 4;
      frostedBloodStreakMesh.visible = false;
      g.add(frostedBloodStreakMesh);
      recordDecal("frosted_glass_blood_streaks", frostedBloodStreakMesh, 0.026);
      precompileTargets.push(frostedBloodStreakMesh);

      frostedShadowRig = null;

      uvCipherPanel = materials.createUvCipherPanel(["老周消毒批号修正", "0822 + 2372", "3194"]);
      uvCipherMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), uvCipherPanel.material);
      uvCipherMesh.position.set(-2.95, 1.56, 0.642);
      g.add(uvCipherMesh);
      recordDecal("wash_uv_cipher", uvCipherMesh, 0.022);
      precompileTargets.push(uvCipherMesh);

      const cabGroup = new THREE.Group();
      cabGroup.position.set(-3.76, 1.46, 3.20);
      cabGroup.rotation.y = Math.PI * 0.5;

      const cabBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.86, 0.024), M.crtHousing);
      cabBack.position.set(0, 0, -0.108);
      cabBack.receiveShadow = true;
      const cabTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.024, 0.24), M.stainlessDark);
      cabTop.position.set(0, 0.418, 0);
      cabTop.castShadow = true;
      cabTop.receiveShadow = true;
      const cabBottom = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.024, 0.24), M.stainlessDark);
      cabBottom.position.set(0, -0.418, 0);
      cabBottom.castShadow = true;
      cabBottom.receiveShadow = true;
      const cabLeft = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.812, 0.24), M.stainlessDark);
      cabLeft.position.set(-0.328, 0, 0);
      cabLeft.castShadow = true;
      cabLeft.receiveShadow = true;
      const cabRight = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.812, 0.24), M.stainlessDark);
      cabRight.position.set(0.328, 0, 0);
      cabRight.castShadow = true;
      cabRight.receiveShadow = true;
      const cabLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.012, 0.024), M.lampCold);
      cabLedBar.position.set(0, 0.398, 0.06);

      const cabShelfTop = new THREE.Mesh(new THREE.BoxGeometry(0.632, 0.018, 0.20), M.stainless);
      cabShelfTop.position.set(0, 0.11, -0.005);
      const cabShelfBot = new THREE.Mesh(new THREE.BoxGeometry(0.632, 0.018, 0.20), M.stainless);
      cabShelfBot.position.set(0, -0.16, -0.005);
      cabGroup.add(cabBack, cabTop, cabBottom, cabLeft, cabRight, cabLedBar, cabShelfTop, cabShelfBot);

      const aidBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.14), M.wreathPaper);
      aidBox.position.set(-0.17, 0.19, 0.005);
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.022, 0.008), M.valveRed);
      crossH.position.set(-0.17, 0.195, 0.078);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.076, 0.008), M.valveRed);
      crossV.position.set(-0.17, 0.195, 0.078);
      cabGroup.add(aidBox, crossH, crossV);

      const topBottles = [
        { x: 0.03, h: 0.17, r: 0.034, liq: M.crimsonLiquid },
        { x: 0.13, h: 0.19, r: 0.036, liq: M.lampAmber },
        { x: 0.23, h: 0.15, r: 0.032, liq: M.waterPuddle }
      ];
      for (let tb = 0; tb < topBottles.length; tb++) {
        const b = topBottles[tb];
        const by = 0.12 + b.h * 0.5;
        const bGlass = new THREE.Mesh(new THREE.CylinderGeometry(b.r, b.r, b.h, 12), M.specimenGlass);
        bGlass.position.set(b.x, by, 0.01);
        const bLiq = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.78, b.r * 0.78, b.h * 0.62, 10), b.liq);
        bLiq.position.set(b.x, 0.125 + b.h * 0.31, 0.01);
        const bLbl = new THREE.Mesh(new THREE.BoxGeometry(b.r * 1.45, b.h * 0.34, 0.006), M.wreathPaper);
        bLbl.position.set(b.x, by, 0.01 + b.r + 0.002);
        const bCap = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.56, b.r * 0.56, 0.026, 10), M.darkLeather);
        bCap.position.set(b.x, 0.12 + b.h + 0.013, 0.01);
        cabGroup.add(bGlass, bLiq, bLbl, bCap);
      }

      const midTray = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.15), M.stainless);
      midTray.position.set(-0.18, -0.141, 0.008);
      const gauze1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.095, 10), M.shroudCloth);
      gauze1.rotation.z = Math.PI * 0.5;
      gauze1.position.set(-0.21, -0.103, 0.022);
      const gauze2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.095, 10), M.shroudCloth);
      gauze2.rotation.z = Math.PI * 0.5;
      gauze2.position.set(-0.14, -0.103, -0.024);
      const waxVial = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.11, 10), M.redWax);
      waxVial.position.set(-0.02, -0.095, -0.015);
      const waxCap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 8), M.brassMetal);
      waxCap.position.set(-0.02, -0.03, -0.015);
      const reagentPack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.11), M.valveYellow);
      reagentPack.position.set(0.10, -0.106, -0.018);
      const iodineBot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.15, 10), M.lampAmber);
      iodineBot.position.set(0.22, -0.076, 0.01);
      const iodineCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.026, 8), M.darkLeather);
      iodineCap.position.set(0.22, 0.012, 0.01);
      cabGroup.add(midTray, gauze1, gauze2, waxVial, waxCap, reagentPack, iodineBot, iodineCap);

      const sealProp = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.19, 0.022), M.lampAmber);
      sealProp.position.set(0.02, -0.055, 0.052);
      pickups.item_blank_seal = sealProp;

      const ethanolJug = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.19, 12), M.wreathPaper);
      ethanolJug.position.set(-0.20, -0.31, 0.00);
      const ethanolBand = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.042, 12), M.valveRed);
      ethanolBand.position.set(-0.20, -0.30, 0.00);
      const ethanolCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 10), M.darkLeather);
      ethanolCap.position.set(-0.20, -0.20, 0.00);
      cabGroup.add(ethanolJug, ethanolBand, ethanolCap);

      for (let cb = 0; cb < 3; cb++) {
        const bx = -0.06 + cb * 0.11;
        const cBot = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.16, 10), M.specimenGlass);
        cBot.position.set(bx, -0.325, 0.016);
        const cLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.10, 8), cb === 0 ? M.crimsonLiquid : (cb === 1 ? M.lampAmber : M.waterPuddle));
        cLiq.position.set(bx, -0.35, 0.016);
        const cLbl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 0.006), M.wreathPaper);
        cLbl.position.set(bx, -0.32, 0.052);
        const cCap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.022, 8), M.darkLeather);
        cCap.position.set(bx, -0.234, 0.016);
        cabGroup.add(cBot, cLiq, cLbl, cCap);
      }
      const brassCan = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.13, 10), M.brassMetal);
      brassCan.position.set(0.255, -0.34, 0.015);
      cabGroup.add(brassCan);

      medCabinetDoorPivot = new THREE.Group();
      medCabinetDoorPivot.position.set(-0.33, 0, 0.12);
      const cabDoor = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.82, 0.03), M.stainless);
      cabDoor.position.set(0.33, 0, 0.015);
      cabDoor.castShadow = true;
      cabDoor.receiveShadow = true;
      const cabDial = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.10, 0.04), M.crtHousing);
      cabDial.position.set(0.50, 0, 0.04);
      medCabinetDoorPivot.add(cabDoor, cabDial);
      mergeGroupStaticMeshes(THREE, medCabinetDoorPivot, null);

      cabGroup.add(medCabinetDoorPivot, sealProp);
      mergeGroupStaticMeshes(THREE, cabGroup, new Set([medCabinetDoorPivot, sealProp]));
      g.add(cabGroup);

      addCollider({
        id: "col_wash_cabinet",
        minX: -3.90,
        maxX: -3.58,
        minY: 1.00,
        maxY: 1.92,
        minZ: 2.84,
        maxZ: 3.56,
        blocksLOS: false,
        blocksMove: false
      });

      registerInteractable({
        interactId: "wash_med_cabinet",
        label: "四轮密码防腐镇煞药柜",
        promptText: "[E] 输入四位密码开启药柜",
        maxDist: 2.35,
        ignoreColliderIds: ["col_wash_cabinet"],
        mesh: cabGroup,
        roomId: "autopsy_wash",
        standPos: [-2.45, 1.62, 3.20]
      });

      const drainGroup = new THREE.Group();
      drainGroup.position.set(1.80, 0.018, 3.60);
      const drainFrame = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.022, 0.48), M.rustedIron);
      const drainVoid = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.024, 0.40), M.mourningBlack);
      drainGroup.add(drainFrame, drainVoid);
      for (let dg = -3; dg <= 3; dg++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.028, 0.022), M.rustedIron);
        bar.position.set(0, 0.002, dg * 0.056);
        drainGroup.add(bar);
      }
      drainHairClump = new THREE.Group();
      drainHairClump.position.set(0.02, 0.022, 0);
      const hairCore = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), M.stalkerHair);
      hairCore.scale.set(1.3, 0.30, 1.15);
      drainHairClump.add(hairCore);
      for (let hs = 0; hs < 8; hs++) {
        const ang = (hs / 8) * Math.PI * 2;
        const tendril = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.002, 0.24, 5), M.stalkerHair);
        tendril.rotation.z = Math.PI * 0.5;
        tendril.rotation.y = ang;
        tendril.position.set(Math.cos(ang) * 0.13, 0.004, Math.sin(ang) * 0.13);
        drainHairClump.add(tendril);
      }
      mergeGroupStaticMeshes(THREE, drainHairClump, null);
      const farewellKeyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.12), M.brassMetal);
      farewellKeyMesh.position.set(-0.04, 0.022, 0.05);
      const drainPuddle = new THREE.Mesh(new THREE.CircleGeometry(0.78, 20), M.waterPuddle);
      drainPuddle.rotation.x = -Math.PI * 0.5;
      drainPuddle.position.set(0, 0.002, 0);
      recordDecal("wash_drain_puddle", drainPuddle, 0.018);

      drainGroup.add(drainHairClump, farewellKeyMesh, drainPuddle);
      mergeGroupStaticMeshes(THREE, drainGroup, new Set([drainHairClump, farewellKeyMesh, drainPuddle]));
      g.add(drainGroup);
      pickups.item_farewell_key = farewellKeyMesh;

      registerInteractable({
        interactId: "wash_drain_grate",
        label: "堵塞排污地漏铁篦",
        promptText: "[E] 清理排污地漏黑发团",
        maxDist: 2.35,
        ignoreColliderIds: [],
        mesh: drainGroup,
        roomId: "autopsy_wash",
        standPos: [1.80, 1.62, 2.55]
      });

      const autopsyTable = new THREE.Group();
      autopsyTable.position.set(-0.55, 0, 3.35);
      const atPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.44), M.stainlessDark);
      atPedestal.position.set(0, 0.39, 0);
      atPedestal.castShadow = true;
      atPedestal.receiveShadow = true;
      const atBaseFoot = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.56), M.rustedIron);
      atBaseFoot.position.set(0, 0.03, 0);
      const atSlab = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.07, 0.76), M.stainless);
      atSlab.position.set(0, 0.82, 0);
      atSlab.castShadow = true;
      atSlab.receiveShadow = true;
      const atLipN = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.05, 0.03), M.stainlessDark);
      atLipN.position.set(0, 0.86, -0.37);
      const atLipS = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.05, 0.03), M.stainlessDark);
      atLipS.position.set(0, 0.86, 0.37);
      const atLipW = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.76), M.stainlessDark);
      atLipW.position.set(-0.86, 0.86, 0);
      const atLipE = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.76), M.stainlessDark);
      atLipE.position.set(0.86, 0.86, 0);
      const atHeadrest = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.32), M.darkLeather);
      atHeadrest.position.set(-0.62, 0.90, 0);
      for (let dc = -2; dc <= 2; dc++) {
        const chan = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.012, 0.026), M.stainlessDark);
        chan.position.set(-0.04, 0.858, dc * 0.13);
        autopsyTable.add(chan);
      }
      const atSinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.52), M.crimsonLiquid);
      atSinkBasin.position.set(0.68, 0.855, 0);
      const atFaucetRiser = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.34, 8), M.stainless);
      atFaucetRiser.position.set(0.76, 1.03, -0.26);
      const atFaucetNeck = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 8, 12, Math.PI), M.stainless);
      atFaucetNeck.position.set(0.67, 1.19, -0.26);
      const atHoseCoilA = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.012, 6, 14), M.darkLeather);
      atHoseCoilA.position.set(0.79, 0.72, -0.22);
      atHoseCoilA.rotation.y = Math.PI * 0.5;
      const atHoseCoilB = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 6, 14), M.darkLeather);
      atHoseCoilB.position.set(0.81, 0.69, -0.22);
      atHoseCoilB.rotation.y = Math.PI * 0.5;
      const atBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.125, 0.28, 14), M.stainlessDark);
      atBucket.position.set(0.64, 0.14, -0.26);
      atBucket.castShadow = true;
      atBucket.receiveShadow = true;
      const atBucketBlood = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 12), M.crimsonLiquid);
      atBucketBlood.position.set(0.64, 0.24, -0.26);
      autopsyTable.add(atPedestal, atBaseFoot, atSlab, atLipN, atLipS, atLipW, atLipE, atHeadrest, atSinkBasin, atFaucetRiser, atFaucetNeck, atHoseCoilA, atHoseCoilB, atBucket, atBucketBlood);
      g.add(autopsyTable);

      const tableBloodDecal = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.54), M.arterialBlood);
      tableBloodDecal.rotation.x = -Math.PI * 0.5;
      tableBloodDecal.position.set(-0.48, 0.876, 3.35);
      g.add(tableBloodDecal);
      recordDecal("autopsy_table_blood", tableBloodDecal, 0.018);

      addCollider({
        id: "col_wash_autopsy_table",
        minX: -1.44,
        maxX: 0.34,
        minY: 0,
        maxY: 0.92,
        minZ: 2.95,
        maxZ: 3.75,
        blocksLOS: false,
        blocksMove: true
      });

      const surgLamp = new THREE.Group();
      surgLamp.position.set(-0.55, 2.34, 3.35);
      const slMount = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 12), M.stainlessDark);
      slMount.position.set(0, 0.70, 0);
      const slArmA = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.56, 8), M.stainlessDark);
      slArmA.position.set(-0.14, 0.44, 0);
      slArmA.rotation.z = -0.46;
      const slJoint = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), M.rustedIron);
      slJoint.position.set(-0.26, 0.20, 0);
      const slArmB = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 8), M.stainlessDark);
      slArmB.position.set(-0.13, 0.11, 0);
      slArmB.rotation.z = 1.05;
      const slDome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), M.tileWashWhite);
      slDome.scale.set(1.0, 0.52, 1.0);
      slDome.position.set(0, -0.02, 0);
      const slRim = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.020, 8, 22), M.stainless);
      slRim.rotation.x = Math.PI * 0.5;
      slRim.position.set(0, -0.02, 0);
      const slHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.12, 8), M.stainlessDark);
      slHandle.position.set(0, -0.10, 0);
      surgLamp.add(slMount, slArmA, slJoint, slArmB, slDome, slRim, slHandle);
      for (let sb = 0; sb < 4; sb++) {
        const ba = (sb / 4) * Math.PI * 2 + Math.PI * 0.25;
        const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.018, 12), M.surgicalLampGlow);
        bulb.position.set(Math.cos(ba) * 0.18, -0.022, Math.sin(ba) * 0.18);
        surgLamp.add(bulb);
      }
      g.add(surgLamp);

      const washBloodDrainGroup = new THREE.Group();
      washBloodDrainGroup.position.set(0.56, 0.019, 3.35);
      const wbGrateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.024, 0.46), M.rustedIron);
      const wbGrateCore = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.032, 0.38), M.crimsonLiquid);
      for (let gb = -1; gb <= 1; gb++) {
        const gBar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.014, 0.022), M.stainless);
        gBar.position.set(0, 0.016, gb * 0.10);
        washBloodDrainGroup.add(gBar);
      }
      const wbPool = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.16), M.arterialBlood);
      wbPool.rotation.x = -Math.PI * 0.5;
      wbPool.position.set(0.02, 0.002, 0.03);
      const wbTrickle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.012, 12), M.crimsonLiquid);
      wbTrickle.scale.set(2.4, 1.0, 0.9);
      wbTrickle.position.set(-0.22, 0.008, -0.02);
      const wbPan = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.125, 0.06, 14), M.stainless);
      wbPan.position.set(0.28, 0.034, -0.24);
      wbPan.rotation.z = 0.42;
      washBloodDrainGroup.add(wbGrateFrame, wbGrateCore, wbPool, wbTrickle, wbPan);
      mergeGroupStaticMeshes(THREE, washBloodDrainGroup, new Set([wbPool]));
      g.add(washBloodDrainGroup);
      recordDecal("autopsy_drain_blood_pool", wbPool, 0.019);

      registerInteractable({
        interactId: "autopsy_drain_blood",
        type: "evidence",
        label: "溢流血污排水地漏",
        promptText: "[E] 勘验解剖台下暗红血污地漏",
        maxDist: 2.65,
        ignoreColliderIds: ["col_wash_autopsy_table"],
        mesh: washBloodDrainGroup,
        roomId: "autopsy_wash",
        standPos: [0.95, 1.62, 2.25]
      });

      addCagedBeacon(g, -2.20, 2.58, 4.82, Math.PI);
      addCeilingVent(g, 1.45, CEIL_H - 0.025, 2.80, 0.64, 0.42);

      const washSkip = new Set([uvDockGroup, mirrorTray, frostedPalmMesh, frostedBloodStreakMesh, uvCipherMesh, cabGroup, drainGroup, washBloodDrainGroup]);
      mergeGroupStaticMeshes(THREE, g, washSkip);
      b2StaticPropGroups.push({ group: g, skip: washSkip });
    }

    function buildFarewellHallProps() {
      const g = new THREE.Group();
      g.name = "FarewellHallProps";
      worldGroup.add(g);

      const bierGroup = new THREE.Group();
      bierGroup.position.set(-10.40, 0, 0.00);
      const bierPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.12, 2.42), M.darkWood);
      bierPlinth.position.set(0, 0.06, 0);
      bierPlinth.castShadow = true;
      bierPlinth.receiveShadow = true;
      const bierBase = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.78, 2.26), M.darkWood);
      bierBase.position.set(0, 0.50, 0);
      bierBase.castShadow = true;
      bierBase.receiveShadow = true;
      const bierTopCap = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 2.34), M.darkWood);
      bierTopCap.position.set(0, 0.90, 0);
      bierTopCap.castShadow = true;
      bierTopCap.receiveShadow = true;
      const bierClothTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 2.36), M.linenCloth);
      bierClothTop.position.set(0, 0.945, 0);
      bierClothTop.castShadow = true;
      bierClothTop.receiveShadow = true;
      const skirtGeom = new THREE.BoxGeometry(1.20, 0.28, 2.38, 12, 4, 24);
      const skPos = skirtGeom.attributes.position;
      for (let i = 0; i < skPos.count; i++) {
        const vx = skPos.getX(i);
        const vy = skPos.getY(i);
        const vz = skPos.getZ(i);
        if (vy < 0) {
          const wave = Math.sin(vz * 12.0 + vx * 9.0) * 0.022;
          skPos.setXYZ(i, vx + Math.sign(vx) * wave * 0.4, vy + wave * 0.5, vz + Math.sign(vz) * wave * 0.3);
        }
      }
      skirtGeom.computeVertexNormals();
      const bierSkirt = new THREE.Mesh(skirtGeom, M.linenCloth);
      bierSkirt.position.set(0, 0.80, 0);
      const stampDrawer = new THREE.Group();
      stampDrawer.position.set(0.55, 0.46, 0);
      const sdFace = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.16, 0.50), M.darkWood);
      const sdTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.52), M.brassMetal);
      sdTrim.position.set(-0.015, 0, 0);
      const sdPull = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 12), M.brassMetal);
      sdPull.rotation.y = Math.PI * 0.5;
      sdPull.position.set(0.065, -0.01, 0);
      stampDrawer.add(sdTrim, sdFace, sdPull);

      const bierSkip = new Set([stampDrawer]);
      const candleCoords = [[0.42, -0.88], [0.42, 0.88]];
      for (let cc = 0; cc < candleCoords.length; cc++) {
        const cPos = candleCoords[cc];
        const holderBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.04, 12), M.brassMetal);
        holderBase.position.set(cPos[0], 0.985, cPos[1]);
        const holderStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.14, 10), M.brassMetal);
        holderStem.position.set(cPos[0], 1.07, cPos[1]);
        const holderCup = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.024, 0.035, 12), M.brassMetal);
        holderCup.position.set(cPos[0], 1.15, cPos[1]);
        const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.24, 10), M.candleWax);
        wax.position.set(cPos[0], 1.28, cPos[1]);
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.065, 8), M.candleFlame);
        flame.position.set(cPos[0], 1.43, cPos[1]);
        bierGroup.add(holderBase, holderStem, holderCup, wax, flame);
        bierSkip.add(flame);
        flickeringFlames.push({ mesh: flame, baseY: 1.43, phase: cc * 2.4 });
      }

      const censer = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.11, 14), M.brassMetal);
      censer.position.set(0.36, 1.02, 0);
      const censerAsh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.02, 12), M.ashDark);
      censerAsh.position.set(0.36, 1.07, 0);
      bierGroup.add(censer, censerAsh);
      for (let j = -1; j <= 1; j++) {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.22, 5), M.darkWood);
        stick.position.set(0.36, 1.16, j * 0.022);
        stick.rotation.x = j * 0.10;
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), M.lampRed);
        tip.position.set(0.36, 1.27, j * 0.032);
        bierGroup.add(stick, tip);
      }

      bierGroup.add(bierPlinth, bierBase, bierTopCap, bierClothTop, bierSkirt, stampDrawer);
      mergeGroupStaticMeshes(THREE, bierGroup, bierSkip);
      g.add(bierGroup);

      addCollider({
        id: "col_farewell_bier",
        minX: -11.00,
        maxX: -9.80,
        minY: 0,
        maxY: 1.00,
        minZ: -1.20,
        maxZ: 1.20,
        blocksLOS: false,
        blocksMove: true
      });

      registerInteractable({
        interactId: "farewell_stamp_drawer",
        label: "灵台底盘暗屉（镇煞铜印）",
        promptText: "[E] 抽出灵台暗屉查验司炉镇煞铜印",
        maxDist: 2.35,
        ignoreColliderIds: ["col_farewell_bier"],
        mesh: stampDrawer,
        roomId: "farewell_hall",
        standPos: [-9.20, 1.62, 0.95]
      });

      const portraitGroup = new THREE.Group();
      portraitGroup.position.set(-12.64, 1.82, 0.00);
      portraitGroup.rotation.y = Math.PI * 0.5;
      const pBack = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.28, 0.04), M.darkWood);
      const pBarT = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.085, 0.075), M.darkWood);
      pBarT.position.set(0, 0.64, 0.015);
      const pBarB = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.085, 0.075), M.darkWood);
      pBarB.position.set(0, -0.64, 0.015);
      const pBarL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1.24, 0.075), M.darkWood);
      pBarL.position.set(-0.515, 0, 0.015);
      const pBarR = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1.24, 0.075), M.darkWood);
      pBarR.position.set(0.515, 0, 0.015);
      const pFilletT = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.022, 0.062), M.brassMetal);
      pFilletT.position.set(0, 0.585, 0.012);
      const pFilletB = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.022, 0.062), M.brassMetal);
      pFilletB.position.set(0, -0.585, 0.012);
      farewellPortraitMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.14), M.farewellPortrait);
      farewellPortraitMesh.position.set(0, 0, 0.038);
      recordDecal("farewell_portrait_canvas", farewellPortraitMesh, 0.018);

      farewellPortraitTearsMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.14), M.portraitCrimsonTears);
      farewellPortraitTearsMesh.position.set(0, 0, 0.006);
      farewellPortraitTearsMesh.visible = false;
      farewellPortraitMesh.add(farewellPortraitTearsMesh);
      precompileTargets.push(farewellPortraitTearsMesh);

      const rosetteCenter = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.045), M.mourningBlack);
      rosetteCenter.position.set(0, 0.655, 0.056);
      const valanceTop = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.075, 0.042), M.mourningBlack);
      valanceTop.position.set(0, 0.655, 0.048);
      const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.56, 0.035), M.mourningBlack);
      tailL.position.set(-0.545, 0.39, 0.052);
      const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.56, 0.035), M.mourningBlack);
      tailR.position.set(0.545, 0.39, 0.052);
      portraitGroup.add(pBack, pBarT, pBarB, pBarL, pBarR, pFilletT, pFilletB, farewellPortraitMesh, rosetteCenter, valanceTop, tailL, tailR);
      mergeGroupStaticMeshes(THREE, portraitGroup, new Set([farewellPortraitMesh]));
      g.add(portraitGroup);

      registerInteractable({
        interactId: "farewell_portrait",
        label: "黑纱遗像框",
        promptText: "[E] 细看黑纱遗像框与背面封炉口诀",
        maxDist: 2.35,
        ignoreColliderIds: ["col_farewell_bier"],
        mesh: portraitGroup,
        roomId: "farewell_hall",
        standPos: [-11.35, 1.62, 0.00]
      });

      const bannerSpecs = [
        { x: -11.45, z: -1.75, mat: M.funeralBannerLeft, phase: 0.0 },
        { x: -11.45, z: 1.75, mat: M.funeralBannerRight, phase: 1.8 }
      ];
      for (let bn = 0; bn < bannerSpecs.length; bn++) {
        const bs = bannerSpecs[bn];
        const bPivot = new THREE.Group();
        bPivot.position.set(bs.x, 2.74, bs.z);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 8), M.darkWood);
        rod.rotation.x = Math.PI * 0.5;
        const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 1.92, 2, 8), bs.mat);
        cloth.rotation.y = Math.PI * 0.5;
        cloth.position.set(0, -0.96, 0);
        const weightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.54, 8), M.darkWood);
        weightBar.rotation.x = Math.PI * 0.5;
        weightBar.position.set(0, -1.92, 0);
        bPivot.add(rod, cloth, weightBar);
        g.add(bPivot);
        swayingBanners.push({ pivot: bPivot, phase: bs.phase });
      }

      const brazierGroup = new THREE.Group();
      brazierGroup.position.set(-8.80, 0, 0.00);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.24, 0.26, 20), M.brassMetal);
      bowl.position.set(0, 0.72, 0);
      bowl.castShadow = true;
      bowl.receiveShadow = true;
      const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.028, 10, 24), M.brassMetal);
      bowlRim.rotation.x = Math.PI * 0.5;
      bowlRim.position.set(0, 0.85, 0);
      const bowlBelly = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.022, 8, 20), M.rustedIron);
      bowlBelly.rotation.x = Math.PI * 0.5;
      bowlBelly.position.set(0, 0.68, 0);
      for (let rh = -1; rh <= 1; rh += 2) {
        const ringH = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 8, 14), M.brassMetal);
        ringH.position.set(0, 0.73, rh * 0.37);
        brazierGroup.add(ringH);
      }
      const ashBed = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.30, 0.04, 18), M.ashDark);
      ashBed.position.set(0, 0.825, 0);
      const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.020, 8, 18), M.rustedIron);
      baseRing.rotation.x = Math.PI * 0.5;
      baseRing.position.set(0, 0.12, 0);
      brazierGroup.add(baseRing);
      for (let tl = 0; tl < 3; tl++) {
        const a = (tl / 3) * Math.PI * 2 + 0.3;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.64, 8), M.rustedIron);
        leg.position.set(Math.cos(a) * 0.22, 0.32, Math.sin(a) * 0.22);
        leg.rotation.z = -Math.cos(a) * 0.16;
        leg.rotation.x = Math.sin(a) * 0.16;
        brazierGroup.add(leg);
      }
      farewellBrazierEmbers = new THREE.Group();
      farewellBrazierEmbers.position.set(0, 0.848, 0);
      const emberDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.30, 0.025, 18), M.emberBed);
      farewellBrazierEmbers.add(emberDisk);
      for (let fl = 0; fl < 3; fl++) {
        const flameCone = new THREE.Mesh(new THREE.ConeGeometry(0.075 - fl * 0.014, 0.22 + fl * 0.04, 8), M.candleFlame);
        flameCone.position.set((fl - 1) * 0.07, 0.10, (fl % 2 === 0 ? 0.04 : -0.05));
        farewellBrazierEmbers.add(flameCone);
        flickeringFlames.push({ mesh: flameCone, baseY: 0.10, phase: fl * 1.9 + 0.8 });
      }
      farewellBrazierEmbers.visible = false;
      precompileTargets.push(farewellBrazierEmbers);

      const furnaceKeyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.14), M.brassMetal);
      furnaceKeyMesh.position.set(0.18, 0.45, 0);
      pickups.item_furnace_key = furnaceKeyMesh;

      brazierGroup.add(bowl, bowlRim, bowlBelly, ashBed, farewellBrazierEmbers, furnaceKeyMesh);
      mergeGroupStaticMeshes(THREE, brazierGroup, new Set([farewellBrazierEmbers, furnaceKeyMesh]));
      g.add(brazierGroup);

      addCollider({
        id: "col_farewell_brazier",
        minX: -9.20,
        maxX: -8.40,
        minY: 0,
        maxY: 0.92,
        minZ: -0.40,
        maxZ: 0.40,
        blocksLOS: false,
        blocksMove: true
      });

      registerInteractable({
        interactId: "farewell_brazier",
        label: "黄铜镇魂火盆",
        promptText: "[E] 点燃黄铜镇魂火盆 / 蘸朱砂开印封签",
        maxDist: 2.35,
        ignoreColliderIds: ["col_farewell_brazier"],
        mesh: brazierGroup,
        roomId: "farewell_hall",
        standPos: [-7.70, 1.62, 0.00]
      });

      const intercomGroup = new THREE.Group();
      intercomGroup.position.set(-6.96, 1.42, 0.20);
      intercomGroup.rotation.y = -Math.PI * 0.5;
      const phoneBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.12), M.valveRed);
      const bellL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), M.brassMetal);
      bellL.position.set(-0.052, 0.155, 0.01);
      const bellR = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), M.brassMetal);
      bellR.position.set(0.052, 0.155, 0.01);
      const crank = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 0.018), M.brassMetal);
      crank.position.set(0.135, -0.02, 0.0);
      const mouthCone = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.018, 0.04, 10), M.darkLeather);
      mouthCone.rotation.x = Math.PI * 0.5;
      mouthCone.position.set(0, -0.02, 0.075);
      farewellIntercomHandset = new THREE.Group();
      farewellIntercomHandset.position.set(0, 0.18, 0.035);
      const hsBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 8), M.valveRed);
      hsBar.rotation.z = Math.PI * 0.5;
      const hsCapL = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.04, 10), M.darkLeather);
      hsCapL.position.set(-0.12, -0.02, 0);
      const hsCapR = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.04, 10), M.darkLeather);
      hsCapR.position.set(0.12, -0.02, 0);
      farewellIntercomHandset.add(hsBar, hsCapL, hsCapR);
      mergeGroupStaticMeshes(THREE, farewellIntercomHandset, null);
      intercomGroup.add(phoneBox, bellL, bellR, crank, mouthCone, farewellIntercomHandset);
      mergeGroupStaticMeshes(THREE, intercomGroup, new Set([farewellIntercomHandset]));
      g.add(intercomGroup);

      registerInteractable({
        interactId: "farewell_intercom",
        label: "红色磁石内线分机",
        promptText: "[E] 接听红色磁石内线电话",
        maxDist: 2.35,
        ignoreColliderIds: [],
        mesh: intercomGroup,
        roomId: "farewell_hall",
        standPos: [-8.10, 1.62, 0.20]
      });

      const wreathCoords = [
        { x: -7.55, z: 3.70, blockX: -7.55, blockZ: 2.85 },
        { x: -8.35, z: 3.70, blockX: -7.55, blockZ: 2.00 },
        { x: -7.55, z: 1.05, blockX: -8.30, blockZ: 2.40 },
        { x: -7.55, z: -1.10, blockX: -7.55, blockZ: -1.10 },
        { x: -7.55, z: -1.90, blockX: -7.55, blockZ: -1.90 },
        { x: -8.45, z: -3.70, blockX: -8.45, blockZ: -3.70 }
      ];
      const dianMat = materials.createSignMaterial(["奠"], { width: 256, height: 256, bg: "#d0d4ce", fg: "#181c1e", borderColor: "#24282a", fontSize: 120 });

      const protoWreath = new THREE.Group();
      const legFL = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.78, 6), M.darkWood);
      legFL.position.set(0.08, 0.86, -0.22);
      legFL.rotation.x = 0.14;
      const legFR = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.78, 6), M.darkWood);
      legFR.position.set(0.08, 0.86, 0.22);
      legFR.rotation.x = -0.14;
      const legBack = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.78, 6), M.darkWood);
      legBack.position.set(-0.22, 0.86, 0);
      legBack.rotation.z = -0.18;
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.105, 10, 22), M.wreathPaper);
      outerRing.position.set(0.04, 1.42, 0);
      outerRing.rotation.y = Math.PI * 0.5;
      outerRing.castShadow = true;
      outerRing.receiveShadow = true;
      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 8, 18), M.mourningBlack);
      innerRing.position.set(0.06, 1.42, 0);
      innerRing.rotation.y = Math.PI * 0.5;
      for (let pt = 0; pt < 10; pt++) {
        const pa = (pt / 10) * Math.PI * 2;
        const rosette = new THREE.Mesh(new THREE.SphereGeometry(0.068, 7, 6), pt % 2 === 0 ? M.wreathPaper : M.linenCloth);
        rosette.scale.set(0.55, 1.0, 1.0);
        rosette.position.set(0.11, 1.42 + Math.sin(pa) * 0.44, Math.cos(pa) * 0.44);
        protoWreath.add(rosette);
      }
      const centerCard = new THREE.Mesh(new THREE.CircleGeometry(0.26, 16), dianMat);
      centerCard.position.set(0.10, 1.42, 0);
      centerCard.rotation.y = Math.PI * 0.5;
      const ribbonL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.92, 0.11), M.wreathPaper);
      ribbonL.position.set(0.11, 0.62, -0.14);
      ribbonL.rotation.x = 0.06;
      const ribbonR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.92, 0.11), M.wreathPaper);
      ribbonR.position.set(0.11, 0.62, 0.14);
      ribbonR.rotation.x = -0.06;
      protoWreath.add(legFL, legFR, legBack, outerRing, innerRing, centerCard, ribbonL, ribbonR);
      mergeGroupStaticMeshes(THREE, protoWreath, null);
      const wreathParts = protoWreath.children.slice();

      for (let w = 0; w < wreathCoords.length; w++) {
        const wc = wreathCoords[w];
        const wg = new THREE.Group();
        wg.position.set(wc.x, 0, wc.z);
        for (let wp = 0; wp < wreathParts.length; wp++) {
          const part = wreathParts[wp];
          const cloneMesh = new THREE.Mesh(part.geometry, part.material);
          cloneMesh.castShadow = part.castShadow;
          cloneMesh.receiveShadow = part.receiveShadow;
          wg.add(cloneMesh);
        }
        g.add(wg);
        if (wc.x !== wc.blockX || wc.z !== wc.blockZ) {
          farewellWreathMeshes.push({ mesh: wg, homeX: wc.x, homeZ: wc.z, blockX: wc.blockX, blockZ: wc.blockZ });
        }
      }

      const curtainGeom = new THREE.BoxGeometry(2.60, 2.74, 0.05, 22, 4, 1);
      const curPos = curtainGeom.attributes.position;
      for (let ci = 0; ci < curPos.count; ci++) {
        const cx = curPos.getX(ci);
        const cz = curPos.getZ(ci);
        const pleat = Math.sin(cx * 11.5) * 0.055 + Math.cos(cx * 23.0) * 0.018;
        curPos.setZ(ci, cz + pleat);
      }
      curtainGeom.computeVertexNormals();
      const curtainNorth = new THREE.Mesh(curtainGeom, M.linenCloth);
      curtainNorth.position.set(-10.10, 1.42, -3.70);
      curtainNorth.castShadow = true;
      curtainNorth.receiveShadow = true;
      const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 2.76, 8), M.darkWood);
      curtainRod.rotation.z = Math.PI * 0.5;
      curtainRod.position.set(-10.10, 2.82, -3.70);
      g.add(curtainNorth, curtainRod);

      const chairSpecs = [
        { x: -8.95, y: 0, z: 2.95, rx: 0, ry: -0.45, rz: 0 },
        { x: -9.80, y: 0.22, z: 3.35, rx: 1.44, ry: 0.62, rz: 0.20 },
        { x: -9.60, y: 0.22, z: -2.95, rx: -1.42, ry: -0.35, rz: -0.14 }
      ];
      for (let fc = 0; fc < chairSpecs.length; fc++) {
        const cs = chairSpecs[fc];
        const ch = new THREE.Group();
        ch.position.set(cs.x, cs.y, cs.z);
        ch.rotation.set(cs.rx, cs.ry, cs.rz);
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.032, 0.40), M.darkWood);
        seat.position.set(0, 0.44, 0);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.032), M.darkWood);
        back.position.set(0, 0.72, -0.18);
        for (let cl = 0; cl < 2; cl++) {
          const lx = cl === 0 ? -0.19 : 0.19;
          const legF = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.88, 0.03), M.darkWood);
          legF.position.set(lx, 0.44, 0.02);
          legF.rotation.x = 0.22;
          const legB = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.52, 0.03), M.darkWood);
          legB.position.set(lx, 0.24, 0.08);
          legB.rotation.x = -0.36;
          ch.add(legF, legB);
        }
        ch.add(seat, back);
        g.add(ch);
      }

      const bloodAltarGroup = new THREE.Group();
      bloodAltarGroup.position.set(-11.45, 0, 2.95);
      bloodAltarGroup.rotation.y = Math.PI * 0.5;
      const alTop = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.66), M.darkWood);
      alTop.position.set(0, 0.84, 0);
      alTop.castShadow = true;
      alTop.receiveShadow = true;
      const alApron = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.16, 0.56), M.darkWood);
      alApron.position.set(0, 0.74, 0);
      const alTrim = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.022, 0.68), M.brassMetal);
      alTrim.position.set(0, 0.875, 0);
      for (let al = 0; al < 4; al++) {
        const ax = al < 2 ? -0.50 : 0.50;
        const az = al % 2 === 0 ? -0.25 : 0.25;
        const aLeg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.82, 0.065), M.darkWood);
        aLeg.position.set(ax, 0.41, az);
        aLeg.castShadow = true;
        bloodAltarGroup.add(aLeg);
      }
      const alCloth = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.026, 0.72), M.linenCloth);
      alCloth.position.set(0, 0.885, 0);
      const alFrontRunner = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.50, 0.018), M.linenCloth);
      alFrontRunner.position.set(0, 0.63, 0.355);
      const alFrontBlood = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.44), M.bloodStreak);
      alFrontBlood.position.set(0, 0.64, 0.386);
      recordDecal("farewell_altar_runner_blood", alFrontBlood, 0.022);
      const alBloodStain = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.64), M.arterialBlood);
      alBloodStain.rotation.x = -Math.PI * 0.5;
      alBloodStain.position.set(0, 0.903, 0.02);
      recordDecal("farewell_altar_blood", alBloodStain, 0.018);
      const alBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.092, 0.10, 14), M.brassMetal);
      alBowl.position.set(0, 0.945, 0.02);
      const alBowlBlood = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.022, 14), M.crimsonLiquid);
      alBowlBlood.position.set(0, 0.992, 0.02);
      const altarHaloGeos = [];
      const ahA = new THREE.PlaneGeometry(0.96, 0.42);
      ahA.translate(0, 1.16, -0.06);
      altarHaloGeos.push(ahA);
      const ahB = new THREE.PlaneGeometry(0.68, 0.42);
      ahB.rotateY(Math.PI * 0.5);
      ahB.translate(0, 1.16, -0.06);
      altarHaloGeos.push(ahB);
      const alCandleHalo = new THREE.Mesh(mergeGeometryList(THREE, altarHaloGeos, true), M.candleHalo);
      bloodAltarGroup.add(alTop, alApron, alTrim, alCloth, alFrontRunner, alFrontBlood, alBloodStain, alBowl, alBowlBlood, alCandleHalo);

      const altarSkip = new Set([alBloodStain, alFrontBlood, alCandleHalo]);
      const redCandleSpecs = [
        [-0.36, -0.14, 0.24],
        [-0.26, -0.06, 0.17],
        [0.34, -0.15, 0.26],
        [0.24, -0.05, 0.16],
        [-0.08, -0.20, 0.21]
      ];
      for (let rc = 0; rc < redCandleSpecs.length; rc++) {
        const cs = redCandleSpecs[rc];
        const waxC = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, cs[2], 10), M.redWax);
        waxC.position.set(cs[0], 0.89 + cs[2] * 0.5, cs[1]);
        const waxPool = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.015, 10), M.redWax);
        waxPool.position.set(cs[0], 0.896, cs[1]);
        const flameC = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.088, 8), M.candleFlame);
        flameC.position.set(cs[0], 0.89 + cs[2] + 0.044, cs[1]);
        bloodAltarGroup.add(waxC, waxPool, flameC);
        altarSkip.add(flameC);
        flickeringFlames.push({ mesh: flameC, baseY: 0.89 + cs[2] + 0.044, phase: rc * 1.45 + 0.6 });
      }
      mergeGroupStaticMeshes(THREE, bloodAltarGroup, altarSkip);
      g.add(bloodAltarGroup);

      const altarFloorBlood = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.78), M.arterialBlood);
      altarFloorBlood.rotation.x = -Math.PI * 0.5;
      altarFloorBlood.position.set(-10.76, 0.019, 2.95);
      g.add(altarFloorBlood);
      recordDecal("farewell_altar_floor_blood", altarFloorBlood, 0.019);

      addCollider({
        id: "col_farewell_altar",
        minX: -11.95,
        maxX: -10.95,
        minY: 0,
        maxY: 0.94,
        minZ: 2.32,
        maxZ: 3.58,
        blocksLOS: false,
        blocksMove: true
      });

      registerInteractable({
        interactId: "farewell_blood_altar",
        type: "evidence",
        label: "血渍红烛供桌",
        promptText: "[E] 细查血渍祭坛与未熄红蜡烛",
        maxDist: 2.70,
        ignoreColliderIds: ["col_farewell_altar"],
        mesh: bloodAltarGroup,
        roomId: "farewell_hall",
        standPos: [-10.15, 1.62, 2.95]
      });

      addCagedBeacon(g, -6.98, 2.58, 2.40, -Math.PI * 0.5);

      const farewellSkip = new Set([bierGroup, portraitGroup, brazierGroup, intercomGroup, bloodAltarGroup]);
      for (let bn = 0; bn < swayingBanners.length; bn++) {
        farewellSkip.add(swayingBanners[bn].pivot);
      }
      for (let wr = 0; wr < farewellWreathMeshes.length; wr++) {
        const fw = farewellWreathMeshes[wr];
        if (fw.homeX !== fw.blockX || fw.homeZ !== fw.blockZ) {
          farewellSkip.add(fw.mesh);
        }
      }
      mergeGroupStaticMeshes(THREE, g, farewellSkip);
      b2StaticPropGroups.push({ group: g, skip: farewellSkip });
    }

    function buildFurnaceRoomProps() {
      const g = new THREE.Group();
      g.name = "FurnaceRoomProps";
      worldGroup.add(g);

      const furnaceBody = new THREE.Mesh(new THREE.BoxGeometry(2.64, 2.48, 1.70), M.furnaceBrick);
      furnaceBody.position.set(-5.20, 1.24, -12.35);
      furnaceBody.castShadow = true;
      furnaceBody.receiveShadow = true;
      const braceL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.50, 1.76), M.rustedIron);
      braceL.position.set(-6.50, 1.25, -12.35);
      const braceR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.50, 1.76), M.rustedIron);
      braceR.position.set(-3.90, 1.25, -12.35);
      const ironPlate = new THREE.Mesh(new THREE.BoxGeometry(2.24, 2.12, 0.12), M.rustedIron);
      ironPlate.position.set(-5.20, 1.16, -11.48);
      ironPlate.castShadow = true;
      ironPlate.receiveShadow = true;
      const archCrown = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.18, 0.18), M.stainlessDark);
      archCrown.position.set(-5.20, 1.68, -11.42);
      const fluePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.72, 16), M.rustedIron);
      fluePipe.position.set(-5.20, 2.68, -12.40);
      const flueFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 16), M.stainlessDark);
      flueFlange.position.set(-5.20, 2.50, -12.40);
      const flueHood = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.16, 1.78), M.stainlessDark);
      flueHood.position.set(-5.20, 2.48, -12.35);
      const ashPitFrame = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.30, 0.08), M.stainlessDark);
      ashPitFrame.position.set(-5.20, 0.24, -11.44);
      const ashPitGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.18), M.emberBed);
      ashPitGlow.position.set(-5.20, 0.24, -11.396);
      for (let al = 0; al < 4; al++) {
        const ashBar = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.018, 0.032), M.rustedIron);
        ashBar.position.set(-5.20, 0.15 + al * 0.056, -11.385);
        g.add(ashBar);
      }
      g.add(flueHood, ashPitFrame, ashPitGlow);

      furnaceDoorPivot = new THREE.Group();
      furnaceDoorPivot.position.set(-5.90, 1.05, -11.40);
      const fDoor = new THREE.Mesh(new THREE.BoxGeometry(1.40, 1.12, 0.10), M.rustedIron);
      fDoor.position.set(0.70, 0, 0);
      fDoor.castShadow = true;
      fDoor.receiveShadow = true;
      const fDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.46, 1.18, 0.06), M.stainlessDark);
      fDoorFrame.position.set(0.70, 0, -0.025);
      const lockWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.020, 8, 16), M.stainlessDark);
      lockWheel.position.set(1.14, -0.06, 0.085);
      const lockSpokeH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.022), M.stainlessDark);
      lockSpokeH.position.set(1.14, -0.06, 0.085);
      const lockSpokeV = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.26, 0.022), M.stainlessDark);
      lockSpokeV.position.set(1.14, -0.06, 0.085);
      const peepGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), M.emberBed);
      peepGlass.position.set(0.66, 0.22, 0.068);
      recordDecal("furnace_peep_glow", peepGlass, 0.018);
      const peepBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.025), M.rustedIron);
      peepBar.position.set(0.66, 0.22, 0.078);
      for (let rv = 0; rv < 10; rv++) {
        const rx = rv < 5 ? (0.10 + rv * 0.30) : (0.10 + (rv - 5) * 0.30);
        const ry = rv < 5 ? 0.48 : -0.48;
        const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 5), M.rustedIron);
        rivet.position.set(rx, ry, 0.056);
        furnaceDoorPivot.add(rivet);
      }
      for (let es = 0; es < 3; es++) {
        const emberSlot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.036, 0.028), M.crimsonEmber);
        emberSlot.position.set(0.56, -0.18 - es * 0.085, 0.052);
        furnaceDoorPivot.add(emberSlot);
      }
      furnaceDoorPivot.add(fDoorFrame, fDoor, lockWheel, lockSpokeH, lockSpokeV, peepGlass, peepBar);
      mergeGroupStaticMeshes(THREE, furnaceDoorPivot, new Set([peepGlass]));

      furnaceFireGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.95), M.emberBed);
      furnaceFireGlow.position.set(-5.20, 1.05, -11.44);
      furnaceFireGlow.visible = false;
      precompileTargets.push(furnaceFireGlow);

      g.add(furnaceBody, braceL, braceR, ironPlate, archCrown, fluePipe, flueFlange, furnaceDoorPivot, furnaceFireGlow);

      addCollider({
        id: "col_furnace_body",
        minX: -6.55,
        maxX: -3.85,
        minY: 0,
        maxY: 2.60,
        minZ: -13.25,
        maxZ: -11.38,
        blocksLOS: true,
        blocksMove: true
      });

      const railsGroup = new THREE.Group();
      const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.10), M.rustedIron);
      railL.position.set(-5.55, 0.04, -9.90);
      const railR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.10), M.rustedIron);
      railR.position.set(-4.85, 0.04, -9.90);
      const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 1.85), M.stainlessDark);
      cradle.position.set(-5.20, 0.42, -10.20);
      cradle.castShadow = true;
      cradle.receiveShadow = true;
      for (let rl = 0; rl < 5; rl++) {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.84, 10), M.pipeGalvanized);
        roller.rotation.z = Math.PI * 0.5;
        roller.position.set(-5.20, 0.495, -10.95 + rl * 0.375);
        railsGroup.add(roller);
      }
      const cradleLegs = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 1.60), M.rustedIron);
      cradleLegs.position.set(-5.20, 0.22, -10.20);
      railsGroup.add(railL, railR, cradle, cradleLegs);
      mergeGroupStaticMeshes(THREE, railsGroup, new Set([cradle]));

      const revoltRig = createShroudedBodyMesh(THREE, M.shroudCloth, M, sharedCorpseGeos);
      revoltRig.group.position.set(-5.20, 0.52, -10.20);
      revoltRig.upperPivot.visible = true;
      revoltRig.upperPivot.rotation.x = -0.85;
      revoltRig.group.visible = false;
      furnaceRevoltBody = revoltRig.group;
      precompileTargets.push(furnaceRevoltBody);

      g.add(railsGroup, furnaceRevoltBody);

      registerInteractable({
        interactId: "furnace_rails",
        label: "丙号焚化炉进尸导轨与炉门",
        promptText: "[E] 推车入轨 / 推入炉膛落闩",
        maxDist: 2.65,
        ignoreColliderIds: ["col_furnace_body"],
        mesh: cradle,
        auditTargetMesh: cradle,
        roomId: "furnace_room",
        standPos: [-5.20, 1.62, -8.80]
      });
      furnaceDoorPivot.userData.interactId = "furnace_rails";
      furnaceDoorPivot.userData.interactType = "device";
      furnaceDoorPivot.userData.label = "丙号焚化炉进尸导轨与炉门";
      furnaceDoorPivot.userData.ignoreColliderIds = ["col_furnace_body"];
      furnaceDoorPivot.traverse(function (ch) {
        ch.userData.interactId = "furnace_rails";
        ch.userData.interactType = "device";
        ch.userData.label = "丙号焚化炉进尸导轨与炉门";
        ch.userData.ignoreColliderIds = ["col_furnace_body"];
      });
      interactableMeshes.push(furnaceDoorPivot);

      const valveAGroup = new THREE.Group();
      valveAGroup.position.set(-9.25, 1.32, -10.40);
      valveAGroup.rotation.y = Math.PI * 0.5;
      const pipeA = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.30, 12), M.rustedIron);
      const flangeA = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 12), M.stainlessDark);
      flangeA.position.set(0, -0.35, 0);
      furnaceValveAWheel = new THREE.Group();
      furnaceValveAWheel.position.set(0, 0, 0.11);
      const rimA = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 20), M.valveRed);
      const spAH = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), M.valveRed);
      spAH.rotation.z = Math.PI * 0.5;
      const spAV = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), M.valveRed);
      furnaceValveAWheel.add(rimA, spAH, spAV);
      mergeGroupStaticMeshes(THREE, furnaceValveAWheel, null);
      const gaugeACase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 14), M.brassMetal);
      gaugeACase.rotation.x = Math.PI * 0.5;
      gaugeACase.position.set(0.24, 0.12, 0.04);
      const gaugeAFace = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), M.pressureGauge);
      gaugeAFace.position.set(0.24, 0.12, 0.065);
      const signA = new THREE.Mesh(
        new THREE.PlaneGeometry(0.42, 0.16),
        materials.createSignMaterial(["燃气主阀 A"], { width: 256, height: 96, bg: "#2c1412", fg: "#ffb099", borderColor: "#cc4438" })
      );
      signA.position.set(0, 0.34, 0.04);
      recordDecal("furnace_valve_a_sign", signA, 0.018);
      valveAGroup.add(pipeA, flangeA, furnaceValveAWheel, gaugeACase, gaugeAFace, signA);
      mergeGroupStaticMeshes(THREE, valveAGroup, new Set([furnaceValveAWheel, gaugeAFace, signA]));
      g.add(valveAGroup);

      registerInteractable({
        interactId: "furnace_valve_a",
        label: "燃气主阀 A",
        promptText: "[E] 拧动燃气主阀 A (+0.18 MPa)",
        maxDist: 2.35,
        ignoreColliderIds: [],
        mesh: valveAGroup,
        roomId: "furnace_room",
        standPos: [-8.00, 1.62, -10.40]
      });

      const valveBGroup = new THREE.Group();
      valveBGroup.position.set(0.45, 1.32, -10.40);
      valveBGroup.rotation.y = -Math.PI * 0.5;
      const pipeB = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.30, 12), M.rustedIron);
      const flangeB = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 12), M.stainlessDark);
      flangeB.position.set(0, -0.35, 0);
      furnaceValveBWheel = new THREE.Group();
      furnaceValveBWheel.position.set(0, 0, 0.11);
      const rimB = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 20), M.valveYellow);
      const spBH = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), M.valveYellow);
      spBH.rotation.z = Math.PI * 0.5;
      const spBV = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), M.valveYellow);
      furnaceValveBWheel.add(rimB, spBH, spBV);
      mergeGroupStaticMeshes(THREE, furnaceValveBWheel, null);
      const gaugeBCase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 14), M.brassMetal);
      gaugeBCase.rotation.x = Math.PI * 0.5;
      gaugeBCase.position.set(-0.24, 0.12, 0.04);
      const gaugeBFace = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), M.pressureGauge);
      gaugeBFace.position.set(-0.24, 0.12, 0.065);
      const signB = new THREE.Mesh(
        new THREE.PlaneGeometry(0.42, 0.16),
        materials.createSignMaterial(["排烟风门阀 B"], { width: 256, height: 96, bg: "#292212", fg: "#ffe28a", borderColor: "#c89e32" })
      );
      signB.position.set(0, 0.34, 0.04);
      recordDecal("furnace_valve_b_sign", signB, 0.018);
      valveBGroup.add(pipeB, flangeB, furnaceValveBWheel, gaugeBCase, gaugeBFace, signB);
      mergeGroupStaticMeshes(THREE, valveBGroup, new Set([furnaceValveBWheel, gaugeBFace, signB]));
      g.add(valveBGroup);

      registerInteractable({
        interactId: "furnace_valve_b",
        label: "排烟风门稳压阀 B",
        promptText: "[E] 调节排烟风门阀 B (-0.07 MPa)",
        maxDist: 2.35,
        ignoreColliderIds: [],
        mesh: valveBGroup,
        roomId: "furnace_room",
        standPos: [-0.85, 1.62, -10.40]
      });

      const ignGroup = new THREE.Group();
      ignGroup.position.set(-3.55, 0, -11.15);
      const ignFoot = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.38), M.rustedIron);
      ignFoot.position.set(0, 0.04, 0);
      ignFoot.castShadow = true;
      ignFoot.receiveShadow = true;
      const ignPost = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.02, 0.20), M.stainlessDark);
      ignPost.position.set(0, 0.56, -0.02);
      ignPost.castShadow = true;
      ignPost.receiveShadow = true;
      const ignBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.26), M.crtHousing);
      ignBox.position.set(0, 1.38, 0);
      ignBox.castShadow = true;
      ignBox.receiveShadow = true;
      const ignTrim = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.045, 0.30), M.brassMetal);
      ignTrim.position.set(0, 1.75, 0);
      const ignSign = new THREE.Mesh(
        new THREE.PlaneGeometry(0.52, 0.16),
        materials.createSignMaterial(["双联锁点火台 [E]"], { width: 320, height: 96, bg: "#320c0a", fg: "#ffca6a", borderColor: "#ff5a36", fontSize: 34 })
      );
      ignSign.position.set(0, 1.86, 0.06);
      recordDecal("furnace_ign_sign", ignSign, 0.018);
      furnacePressureReadout = materials.createDigitalReadout("0.00 MPa", "#ff8c42", "#0c0a09");
      const ignScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.20), furnacePressureReadout.material);
      ignScreen.position.set(0, 1.54, 0.148);
      recordDecal("furnace_pressure_screen", ignScreen, 0.018);
      const ignCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.098, 0.04, 14), M.valveYellow);
      ignCollar.rotation.x = Math.PI * 0.5;
      ignCollar.position.set(0, 1.22, 0.135);
      const ignKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.075, 14), M.ignitionReadyLed);
      ignKnob.rotation.x = Math.PI * 0.5;
      ignKnob.position.set(0, 1.22, 0.165);
      furnaceIgnBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), M.ignitionReadyLed);
      furnaceIgnBeacon.position.set(0, 2.02, 0);
      const ignBeaconCage = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 6, 14), M.rustedIron);
      ignBeaconCage.position.set(0, 2.02, 0);
      ignGroup.add(ignFoot, ignPost, ignBox, ignTrim, ignSign, ignScreen, ignCollar, ignKnob, furnaceIgnBeacon, ignBeaconCage);
      mergeGroupStaticMeshes(THREE, ignGroup, new Set([ignBox, ignSign, ignScreen, ignKnob, furnaceIgnBeacon]));
      g.add(ignGroup);

      addCollider({
        id: "col_furnace_ignition",
        minX: -3.84,
        maxX: -3.24,
        minY: 0,
        maxY: 2.08,
        minZ: -11.36,
        maxZ: -10.94,
        blocksLOS: false,
        blocksMove: true
      });

      registerInteractable({
        interactId: "furnace_ignition",
        label: "双联锁点火控制台",
        promptText: "[E] 操作丙号炉双联锁点火台",
        maxDist: 3.20,
        ignoreColliderIds: ["col_furnace_body", "col_furnace_ignition"],
        mesh: ignGroup,
        auditTargetMesh: ignBox,
        roomId: "furnace_room",
        standPos: [-3.55, 1.62, -10.05]
      });

      const boilerGroup = new THREE.Group();
      boilerGroup.position.set(-8.80, 0, -8.70);
      const boilerTank = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.85, 16), M.rustedIron);
      boilerTank.position.set(0, 0.96, 0);
      boilerTank.castShadow = true;
      boilerTank.receiveShadow = true;
      const boilerCap = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), M.rustedIron);
      boilerCap.position.set(0, 1.88, 0);
      boilerCap.castShadow = true;
      boilerCap.receiveShadow = true;
      const boilerBandA = new THREE.Mesh(new THREE.TorusGeometry(0.535, 0.022, 8, 20), M.stainlessDark);
      boilerBandA.rotation.x = Math.PI * 0.5;
      boilerBandA.position.set(0, 0.62, 0);
      const boilerBandB = new THREE.Mesh(new THREE.TorusGeometry(0.535, 0.022, 8, 20), M.stainlessDark);
      boilerBandB.rotation.x = Math.PI * 0.5;
      boilerBandB.position.set(0, 1.44, 0);
      const boilerFlue = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.85, 10), M.pipeGalvanized);
      boilerFlue.position.set(0, 2.55, 0);
      boilerGroup.add(boilerTank, boilerCap, boilerBandA, boilerBandB, boilerFlue);
      g.add(boilerGroup);
      addCollider({
        id: "col_furnace_boiler",
        minX: -9.38,
        maxX: -8.22,
        minY: 0,
        maxY: 2.00,
        minZ: -9.35,
        maxZ: -8.05,
        blocksLOS: false,
        blocksMove: true
      });

      const exitSign = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.20, 0.08),
        materials.createSignMaterial(["安全出口 EXIT"], { width: 256, height: 96, bg: "#0c3a1e", fg: "#58ff96", borderColor: "#58ff96" })
      );
      exitSign.position.set(-0.15, 2.48, -13.22);
      g.add(exitSign);

      const steamHeader = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 4.40, 10), M.rustedIron);
      steamHeader.rotation.z = Math.PI * 0.5;
      steamHeader.position.set(-6.90, 2.62, -12.35);
      const steamDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 3.65, 10), M.pipeGalvanized);
      steamDrop.rotation.x = Math.PI * 0.5;
      steamDrop.position.set(-8.80, 2.62, -10.52);
      const steamGaugeCase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 12), M.brassMetal);
      steamGaugeCase.rotation.x = Math.PI * 0.5;
      steamGaugeCase.position.set(-7.45, 2.38, -12.22);
      const steamGaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.064, 12), M.pressureGauge);
      steamGaugeFace.position.set(-7.45, 2.38, -12.196);
      g.add(steamHeader, steamDrop, steamGaugeCase, steamGaugeFace);

      const toolRack = new THREE.Group();
      toolRack.position.set(-3.55, 0, -12.35);
      const rackBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 0.055), M.rustedIron);
      rackBar.position.set(0, 1.38, -0.78);
      const rakeShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.56, 6), M.rustedIron);
      rakeShaft.position.set(-0.20, 0.78, -0.70);
      rakeShaft.rotation.x = 0.08;
      const rakeCross = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.025), M.rustedIron);
      rakeCross.position.set(-0.20, 0.05, -0.64);
      for (let rp = -1; rp <= 2; rp++) {
        const prong = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.08, 0.016), M.rustedIron);
        prong.position.set(-0.24 + rp * 0.065, 0.04, -0.60);
        prong.rotation.x = 0.55;
        toolRack.add(prong);
      }
      const shovelShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.32, 6), M.darkWood);
      shovelShaft.position.set(0.18, 0.76, -0.70);
      shovelShaft.rotation.x = 0.10;
      const shovelScoop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.032), M.stainlessDark);
      shovelScoop.position.set(0.18, 0.16, -0.63);
      shovelScoop.rotation.x = 0.12;
      const ashMound = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.14, 12), M.ashDark);
      ashMound.position.set(0.04, 0.07, -0.35);
      toolRack.add(rackBar, rakeShaft, rakeCross, shovelShaft, shovelScoop, ashMound);
      g.add(toolRack);

      addCagedBeacon(g, -5.20, 2.62, -7.98, Math.PI);
      addPipeHangers(g, "x", -12.35, 2.62, CEIL_H, -8.50, -5.10, 1.70);
      addCeilingVent(g, -2.40, CEIL_H - 0.025, -10.80, 0.72, 0.44);

      const emberCount = 48;
      const emberPositions = new Float32Array(emberCount * 3);
      const emberColors = new Float32Array(emberCount * 3);
      emberSeeds = new Float32Array(emberCount * 4);
      for (let e = 0; e < emberCount; e++) {
        const s1 = Math.sin(e * 12.9898 + 4.1414) * 43758.5453;
        const r1 = s1 - Math.floor(s1);
        const s2 = Math.sin(e * 78.233 + 1.919) * 24634.6345;
        const r2 = s2 - Math.floor(s2);
        const s3 = Math.sin(e * 39.425 + 7.777) * 19513.3141;
        const r3 = s3 - Math.floor(s3);
        const ex = -5.20 + (r1 - 0.5) * 2.10;
        const ey = 0.35 + r2 * 2.15;
        const ez = -11.30 + r3 * 2.05;
        emberPositions[e * 3] = ex;
        emberPositions[e * 3 + 1] = ey;
        emberPositions[e * 3 + 2] = ez;
        emberColors[e * 3] = 1.0;
        emberColors[e * 3 + 1] = 0.26 + r2 * 0.34;
        emberColors[e * 3 + 2] = 0.08;
        emberSeeds[e * 4] = ex;
        emberSeeds[e * 4 + 1] = 0.28 + r2 * 0.42;
        emberSeeds[e * 4 + 2] = ez;
        emberSeeds[e * 4 + 3] = r1 * Math.PI * 2;
      }
      const emberGeo = new THREE.BufferGeometry();
      emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPositions, 3));
      emberGeo.setAttribute("color", new THREE.BufferAttribute(emberColors, 3));
      emberPoints = new THREE.Points(emberGeo, M.emberParticle);
      emberPoints.frustumCulled = false;
      g.add(emberPoints);

      const furnSkip = new Set([furnaceDoorPivot, furnaceFireGlow, railsGroup, furnaceRevoltBody, valveAGroup, valveBGroup, ignGroup, exitSign, emberPoints]);
      mergeGroupStaticMeshes(THREE, g, furnSkip);
      b2StaticPropGroups.push({ group: g, skip: furnSkip });
    }

    function buildCorridorAndAtmosphereProps() {
      const g = new THREE.Group();
      g.name = "CorridorAndAtmosphere";
      worldGroup.add(g);

      const corSkip = new Set();

      const mirrorCorners = [
        { x: -6.38, y: 2.42, z: 7.38, ry: Math.PI * 0.25 },
        { x: 6.38, y: 2.42, z: -7.38, ry: -Math.PI * 0.25 }
      ];
      for (let m = 0; m < mirrorCorners.length; m++) {
        const mc = mirrorCorners[m];
        const mGroup = new THREE.Group();
        mGroup.position.set(mc.x, mc.y, mc.z);
        mGroup.rotation.y = mc.ry;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 8, 20), M.mourningBlack);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), M.mirrorChrome);
        dome.rotation.x = Math.PI * 0.5;
        dome.scale.set(1, 1, 0.35);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 6), M.rustedIron);
        arm.rotation.x = Math.PI * 0.5;
        arm.position.set(0, 0, -0.14);
        mGroup.add(rim, dome, arm);
        g.add(mGroup);
      }

      const northDuct = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.22, 0.36), M.pipeGalvanized);
      northDuct.position.set(0.0, 2.94, -7.42);
      northDuct.receiveShadow = true;
      const northPipeA = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 12.2, 10), M.rustedIron);
      northPipeA.rotation.z = Math.PI * 0.5;
      northPipeA.position.set(0.0, 2.86, -5.24);
      const northPipeB = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 12.2, 8), M.pipeGalvanized);
      northPipeB.rotation.z = Math.PI * 0.5;
      northPipeB.position.set(0.0, 2.74, -5.22);
      const westDuct = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.20, 9.6), M.pipeGalvanized);
      westDuct.position.set(-6.44, 2.94, 0.0);
      westDuct.receiveShadow = true;
      const westPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 9.6, 10), M.rustedIron);
      westPipe.rotation.x = Math.PI * 0.5;
      westPipe.position.set(-4.22, 2.84, 0.0);
      const southCableTray = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.045, 0.26), M.pipeGalvanized);
      southCableTray.position.set(0.0, 2.95, 7.36);
      const eastCableTray = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 9.4), M.pipeGalvanized);
      eastCableTray.position.set(6.42, 2.95, 0.0);
      g.add(northDuct, northPipeA, northPipeB, westDuct, westPipe, southCableTray, eastCableTray);
      addPipeHangers(g, "x", -5.24, 2.86, CEIL_H, -5.00, 5.00, 2.50);
      addPipeHangers(g, "z", -4.22, 2.84, CEIL_H, -4.00, 4.00, 2.66);
      addCeilingVent(g, -5.40, CEIL_H - 0.025, -6.40, 0.56, 0.56);
      addCeilingVent(g, 5.40, CEIL_H - 0.025, -6.40, 0.56, 0.56);
      addCeilingVent(g, -5.40, CEIL_H - 0.025, 6.40, 0.56, 0.56);

      addCagedBeacon(g, -4.18, 2.66, 6.40, -Math.PI * 0.5);
      addCagedBeacon(g, 3.60, 2.66, 7.64, Math.PI);
      addCagedBeacon(g, -6.64, 2.66, -6.40, Math.PI * 0.5);
      addCagedBeacon(g, 4.18, 2.66, -6.40, Math.PI * 0.5);

      const corGrateCoords = [
        [-5.35, -3.60],
        [-5.35, 3.60],
        [0.45, -6.45]
      ];
      for (let cg = 0; cg < corGrateCoords.length; cg++) {
        const gc = corGrateCoords[cg];
        const gFrame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.016, 0.46), M.rustedIron);
        gFrame.position.set(gc[0], 0.010, gc[1]);
        const gVoid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.38), M.mourningBlack);
        gVoid.position.set(gc[0], 0.011, gc[1]);
        g.add(gFrame, gVoid);
      }

      const corCrateSpecs = [
        { x: 6.02, z: 7.02, ry: 0.15 },
        { x: -6.08, z: -7.08, ry: -0.22 }
      ];
      for (let cc = 0; cc < corCrateSpecs.length; cc++) {
        const cr = corCrateSpecs[cc];
        const cGrp = new THREE.Group();
        cGrp.position.set(cr.x, 0, cr.z);
        cGrp.rotation.y = cr.ry;
        const cBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.62), M.darkWood);
        cBox.position.set(0, 0.28, 0);
        cBox.castShadow = true;
        cBox.receiveShadow = true;
        const cRim = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.05, 0.64), M.rustedIron);
        cRim.position.set(0, 0.52, 0);
        cGrp.add(cBox, cRim);
        g.add(cGrp);
      }

      const corBloodSplatters = [
        { x: 1.85, z: -5.45, w: 0.85, h: 0.66, rz: 0.4 },
        { x: -5.25, z: 1.55, w: 0.92, h: 0.72, rz: -0.5 },
        { x: -0.95, z: 6.45, w: 0.78, h: 0.58, rz: 1.1 }
      ];
      for (let bs = 0; bs < corBloodSplatters.length; bs++) {
        const sp = corBloodSplatters[bs];
        const bMesh = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.h), M.arterialBlood);
        bMesh.rotation.x = -Math.PI * 0.5;
        bMesh.rotation.z = sp.rz;
        bMesh.position.set(sp.x, 0.019, sp.z);
        g.add(bMesh);
        recordDecal("corridor_blood_splat_" + bs, bMesh, 0.019);
      }

      const bloodDragGroup = new THREE.Group();
      bloodDragGroup.position.set(-4.85, 0.019, -5.85);
      const dragPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.16), M.bloodDragTrail);
      dragPlane.rotation.x = -Math.PI * 0.5;
      dragPlane.rotation.z = Math.PI * 0.5;
      const dragHand = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), M.bloodHandprint);
      dragHand.rotation.x = -Math.PI * 0.5;
      dragHand.rotation.z = -0.55;
      dragHand.position.set(-0.44, 0.002, 0.28);
      const dragPoolCore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.008, 14), M.crimsonLiquid);
      dragPoolCore.scale.set(1.25, 1.0, 0.85);
      dragPoolCore.position.set(-0.12, 0.004, -0.22);
      const dragScrap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.030, 0.26), M.bloodHemShroud);
      dragScrap.position.set(0.26, 0.015, -0.14);
      dragScrap.rotation.y = 0.45;
      const dragTagClip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.07), M.stainless);
      dragTagClip.position.set(-0.22, 0.008, 0.34);
      dragTagClip.rotation.y = -0.32;
      bloodDragGroup.add(dragPlane, dragHand, dragPoolCore, dragScrap, dragTagClip);
      mergeGroupStaticMeshes(THREE, bloodDragGroup, new Set([dragPlane, dragHand]));
      g.add(bloodDragGroup);
      corSkip.add(bloodDragGroup);
      recordDecal("blood_drag_trail_decal", dragPlane, 0.019);

      registerInteractable({
        interactId: "blood_drag_trail",
        type: "evidence",
        label: "冷库西廊血色拖痕与血掌印",
        promptText: "[E] 勘验地面新鲜拖血痕与血掌印",
        maxDist: 2.65,
        ignoreColliderIds: [],
        mesh: bloodDragGroup,
        roomId: "corridor_b2",
        standPos: [-3.65, 1.62, -5.85]
      });

      const wallScratchGroup = new THREE.Group();
      wallScratchGroup.position.set(-4.142, 1.48, -2.35);
      wallScratchGroup.rotation.y = -Math.PI * 0.5;
      const scratchPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 1.14), M.wallScratches);
      const scratchHand = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.38), M.bloodHandprint);
      scratchHand.position.set(0.28, -0.34, 0.004);
      scratchHand.rotation.z = -0.24;
      const scratchStreak = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.92), M.bloodStreak);
      scratchStreak.position.set(0.04, -0.82, 0.002);
      wallScratchGroup.add(scratchPlane, scratchHand, scratchStreak);
      g.add(wallScratchGroup);
      corSkip.add(wallScratchGroup);
      recordDecal("wall_scratch_marks_decal", scratchPlane, 0.022);
      recordDecal("wall_scratch_drip_trail", scratchStreak, 0.020);

      const scratchDrip = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.68), M.arterialBlood);
      scratchDrip.rotation.x = -Math.PI * 0.5;
      scratchDrip.position.set(-4.44, 0.019, -2.35);
      g.add(scratchDrip);
      recordDecal("wall_scratch_floor_drip", scratchDrip, 0.019);

      registerInteractable({
        interactId: "wall_scratch_marks",
        type: "evidence",
        label: "带血指甲墙面抓痕",
        promptText: "[E] 勘验瓷砖墙面带血指甲抓痕",
        maxDist: 2.65,
        ignoreColliderIds: [],
        mesh: wallScratchGroup,
        roomId: "corridor_b2",
        standPos: [-5.35, 1.62, -2.35]
      });

      const corridorPuddles = [
        { x: -1.60, z: -6.30, rx: 0.95, rz: 0.52, seed: 1.2 },
        { x: 1.90, z: -6.10, rx: 0.72, rz: 0.44, seed: 3.1 },
        { x: -5.35, z: -1.80, rx: 0.58, rz: 0.88, seed: 5.4 }
      ];
      for (let cp = 0; cp < corridorPuddles.length; cp++) {
        const pdSpec = corridorPuddles[cp];
        const pGeom = new THREE.CircleGeometry(1.0, 22);
        const pp = pGeom.attributes.position;
        for (let vi = 1; vi < pp.count; vi++) {
          const vx = pp.getX(vi);
          const vy = pp.getY(vi);
          const a = Math.atan2(vy, vx);
          const jitter = 0.78 + 0.22 * Math.sin(a * 3.0 + pdSpec.seed) + 0.14 * Math.cos(a * 5.0 - pdSpec.seed * 1.4);
          pp.setXY(vi, vx * pdSpec.rx * jitter, vy * pdSpec.rz * jitter);
        }
        pGeom.computeVertexNormals();
        scaleGeometryUV(pGeom, Math.max(0.8, pdSpec.rx), Math.max(0.8, pdSpec.rz));
        const pd = new THREE.Mesh(pGeom, M.waterPuddle);
        pd.rotation.x = -Math.PI * 0.5;
        pd.position.set(pdSpec.x, 0.018, pdSpec.z);
        g.add(pd);
        recordDecal("corridor_puddle_" + cp, pd, 0.018);
      }

      corridorRulesNormalMat = materials.createSignMaterial(
        ["第四殡仪馆 B2 火化守则", "一、子夜入库须封七窍", "二、冷柜检视后须即刻落锁", "三、稳压罐余气仅够单炉"],
        { width: 512, height: 384, bg: "#c4c6b8", fg: "#1e2624", borderColor: "#2c3c36", fontSize: 30 }
      );
      corridorRulesMutatedMat = materials.createSignMaterial(
        ["回 头 数 数", "冷 柜 有 几 格", "#07  陈 默  04:00"],
        { width: 512, height: 384, bg: "#3a2220", fg: "#a81814", borderColor: "#541010", stains: true, fontSize: 44 }
      );
      corridorRulesMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.72), corridorRulesNormalMat);
      corridorRulesMesh.position.set(-4.142, 1.56, 0.20);
      corridorRulesMesh.rotation.y = -Math.PI * 0.5;
      g.add(corridorRulesMesh);
      corSkip.add(corridorRulesMesh);
      recordDecal("corridor_rules_poster", corridorRulesMesh, 0.022);

      const floodWaterGeo = scaleGeometryUV(new THREE.PlaneGeometry(2.42, 9.80), 1.4, 5.2);
      const floodWater = new THREE.Mesh(floodWaterGeo, M.waterPuddle);
      floodWater.rotation.x = -Math.PI * 0.5;
      floodWater.position.set(5.40, 0.022, 0.00);
      g.add(floodWater);
      recordDecal("corridor_east_floodwater", floodWater, 0.022);

      for (let p = 0; p < 3; p++) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, CEIL_H - 0.10, 10), M.rustedIron);
        pipe.position.set(6.46, CEIL_H * 0.5, -2.20 + p * 0.45);
        pipe.castShadow = true;
        pipe.receiveShadow = true;
        g.add(pipe);
      }

      for (let q = 0; q < ALL_PLAQUE_SPECS.length; q++) {
        const pl = ALL_PLAQUE_SPECS[q];
        const pGeo = plaqueAtlas
          ? applyAtlasUV(new THREE.PlaneGeometry(pl.w, pl.h), plaqueAtlas.uvRects[pl.id])
          : new THREE.PlaneGeometry(pl.w, pl.h);
        const pMat = plaqueAtlas
          ? plaqueAtlas.material
          : materials.createSignMaterial(pl.text, Object.assign({ width: 384, height: 112 }, pl.opts));
        const pm = new THREE.Mesh(pGeo, pMat);
        pm.position.set(pl.pos[0], pl.pos[1], pl.pos[2]);
        pm.rotation.y = pl.ry;
        if (pl.floor === 1) {
          b3PropsGroup.add(pm);
        } else {
          g.add(pm);
        }
        recordDecal(pl.id, pm, 0.020);
      }

      const camBodyGeo = new THREE.BoxGeometry(0.11, 0.095, 0.22);
      const camHoodGeo = new THREE.BoxGeometry(0.125, 0.024, 0.08);
      camHoodGeo.translate(0, 0.052, 0.12);
      const camBracketGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.18, 6);
      camBracketGeo.translate(0, 0.11, -0.04);
      const camMetalGeo = mergeGeometryList(THREE, [camHoodGeo, camBracketGeo], true);
      const camLensGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.05, 12);
      camLensGeo.rotateX(Math.PI * 0.5);
      camLensGeo.translate(0, -0.005, 0.12);
      const camLedGeo = new THREE.SphereGeometry(0.012, 6, 6);
      camLedGeo.translate(0.038, 0.025, 0.115);

      const camKeys = Object.keys(CAMERA_DEFS);
      for (let c = 0; c < camKeys.length; c++) {
        const cd = CAMERA_DEFS[camKeys[c]];
        const camProp = new THREE.Group();
        camProp.position.set(cd.pos[0], cd.pos[1], cd.pos[2]);
        camProp.lookAt(cd.lookAt[0], cd.lookAt[1], cd.lookAt[2]);
        const body = new THREE.Mesh(camBodyGeo, M.crtHousing);
        const metal = new THREE.Mesh(camMetalGeo, M.rustedIron);
        const lens = new THREE.Mesh(camLensGeo, M.darkLeather);
        const led = new THREE.Mesh(camLedGeo, M.lampRed);
        camProp.add(body, metal, lens, led);
        g.add(camProp);
        corSkip.add(camProp);
        cctvPropMeshes.push(camProp);
      }

      const tubeBuckets = new Map();
      for (let l = 0; l < VIRTUAL_LIGHT_DEFS.length; l++) {
        const ld = VIRTUAL_LIGHT_DEFS[l];
        if (ld.id === "L_ELEV_CAB") {
          elevCabLightDef = ld;
          continue;
        }
        if (ld.id === "L_STAIR_BOT" || ld.id === "L_STAIR_MID") {
          continue;
        }
        const isB3Lamp = ld.floor === 1;
        const ceilY = (isB3Lamp ? B3_FLOOR_Y : 0) + CEIL_H;
        if (ld.pos[1] < ceilY - 0.60) {
          continue;
        }
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.16), M.stainlessDark);
        housing.position.set(ld.pos[0], ceilY - 0.04, ld.pos[2]);
        (isB3Lamp ? b3PropsGroup : g).add(housing);

        const tubeMat = ld.branch === "alarm" || ld.branch === "b3_urn"
          ? M.lampRed
          : ld.branch === "exit"
            ? M.lampGreen
            : ld.branch === "emergency" || ld.branch === "b3_emergency"
              ? M.lampAmber
              : M.lampCold;
        const tGeo = new THREE.BoxGeometry(0.84, 0.03, 0.08);
        tGeo.translate(ld.pos[0], ceilY - 0.085, ld.pos[2]);
        const bKey = (isB3Lamp ? "1|" : "0|") + ld.branch + "|" + tubeMat.uuid;
        let bucket = tubeBuckets.get(bKey);
        if (!bucket) {
          bucket = { isB3: isB3Lamp, def: ld, defIdx: l, defIndices: [], mat: tubeMat, geoms: [] };
          tubeBuckets.set(bKey, bucket);
        }
        bucket.defIndices.push(l);
        bucket.geoms.push(tGeo);
      }
      tubeBuckets.forEach(function (bucket) {
        const mergedGeo = mergeGeometryList(THREE, bucket.geoms, true);
        if (!mergedGeo) {
          return;
        }
        const tube = new THREE.Mesh(mergedGeo, bucket.mat);
        if (bucket.isB3) {
          b3PropsGroup.add(tube);
          b3PropsSkip.add(tube);
        } else {
          g.add(tube);
          corSkip.add(tube);
        }
        lampFixtures.push({ def: bucket.def, defIdx: bucket.defIdx, defIndices: bucket.defIndices, tube: tube });
      });

      stalkerRig = create3DStalkerRig(THREE, M);
      apparitionMesh = stalkerRig.group;
      apparitionMesh.rotation.order = "YXZ";
      apparitionMesh.position.set(-5.40, 0.0, -5.80);
      apparitionMesh.visible = false;
      g.add(apparitionMesh);
      corSkip.add(apparitionMesh);
      precompileTargets.push(apparitionMesh);
      if (stalkerRig.standingGroup) {
        precompileTargets.push(stalkerRig.standingGroup);
      }
      if (stalkerRig.lungeGroup) {
        precompileTargets.push(stalkerRig.lungeGroup);
      }

      b3StokerRig = createB3StokerRig(THREE, M);
      b3StokerMesh = b3StokerRig.group;
      b3StokerMesh.rotation.order = "YXZ";
      b3StokerMesh.position.set(-5.40, B3_FLOOR_Y, -3.20);
      b3StokerMesh.visible = false;
      g.add(b3StokerMesh);
      corSkip.add(b3StokerMesh);
      precompileTargets.push(b3StokerMesh);

      playerAvatarRig = createPlayerAvatarRig(THREE, M);
      playerAvatar = playerAvatarRig.group;
      playerAvatar.position.set(0.0, 0.0, 9.80);
      playerAvatar.rotation.y = Math.PI;
      playerAvatar.visible = false;
      g.add(playerAvatar);
      corSkip.add(playerAvatar);
      precompileTargets.push(playerAvatar);

      doorPeekerRig = create3DDoorPeekerRig(THREE, M);
      doorSliverEyeMesh = doorPeekerRig.group;
      doorSliverEyeMesh.position.set(-6.66, 1.68, 2.40);
      doorSliverEyeMesh.rotation.y = Math.PI * 0.5;
      doorSliverEyeMesh.visible = false;
      g.add(doorSliverEyeMesh);
      corSkip.add(doorSliverEyeMesh);
      precompileTargets.push(doorSliverEyeMesh);

      const footPath = [
        [2.20, -4.40, 0],
        [2.42, -5.45, 0.15],
        [1.55, -6.20, 1.35],
        [0.45, -6.42, 1.55],
        [-0.75, -6.22, 1.57],
        [-1.95, -6.44, 1.57],
        [-3.20, -6.20, 1.57],
        [-4.50, -6.42, 1.65],
        [-5.35, -5.65, 2.35],
        [-5.55, -4.45, 2.98]
      ];
      const footprintGeo = new THREE.PlaneGeometry(0.19, 0.36);
      for (let f = 0; f < footPath.length; f++) {
        const fp = footPath[f];
        const isLeft = f % 2 === 0;
        const fMesh = new THREE.Mesh(
          footprintGeo,
          isLeft ? M.uvFootprintLeft : M.uvFootprintRight
        );
        fMesh.rotation.x = -Math.PI * 0.5;
        fMesh.rotation.z = fp[2];
        fMesh.position.set(fp[0], 0.018, fp[1]);
        fMesh.visible = false;
        g.add(fMesh);
        corSkip.add(fMesh);
        recordDecal("uv_footprint_" + f, fMesh, 0.018);
        uvFootprintMeshes.push(fMesh);
        precompileTargets.push(fMesh);
      }

      const dustCount = 180;
      const dustPosArr = new Float32Array(dustCount * 3);
      const dustColArr = new Float32Array(dustCount * 3);
      dustBasePos = new Float32Array(dustCount * 3);
      dustPhases = new Float32Array(dustCount * 2);
      for (let d = 0; d < dustCount; d++) {
        const s1 = Math.sin(d * 17.31 + 0.7) * 43758.5453;
        const r1 = s1 - Math.floor(s1);
        const s2 = Math.sin(d * 53.71 + 2.3) * 29431.2173;
        const r2 = s2 - Math.floor(s2);
        const s3 = Math.sin(d * 91.17 + 5.1) * 18371.7191;
        const r3 = s3 - Math.floor(s3);
        const isB3Mote = d >= 120;
        const px = isB3Mote ? (-11.2 + r1 * 17.6) : (-12.0 + r1 * 18.4);
        const py = isB3Mote ? (B3_FLOOR_Y + 0.25 + r2 * 2.50) : (0.28 + r2 * 2.52);
        const pz = isB3Mote ? (-7.4 + r3 * 14.8) : (-12.6 + r3 * 23.6);
        dustPosArr[d * 3] = px;
        dustPosArr[d * 3 + 1] = py;
        dustPosArr[d * 3 + 2] = pz;
        dustBasePos[d * 3] = px;
        dustBasePos[d * 3 + 1] = py;
        dustBasePos[d * 3 + 2] = pz;
        dustPhases[d * 2] = r1 * Math.PI * 2;
        dustPhases[d * 2 + 1] = 0.35 + r2 * 0.55;
        const isCrimsonSpore = d % 4 === 0;
        dustColArr[d * 3] = isB3Mote ? (isCrimsonSpore ? 0.92 : 0.62) : (isCrimsonSpore ? 0.85 : 0.72);
        dustColArr[d * 3 + 1] = isB3Mote ? (isCrimsonSpore ? 0.24 : 0.56) : (isCrimsonSpore ? 0.14 : 0.82);
        dustColArr[d * 3 + 2] = isB3Mote ? (isCrimsonSpore ? 0.14 : 0.50) : (isCrimsonSpore ? 0.18 : 0.86);
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPosArr, 3));
      dustGeo.setAttribute("color", new THREE.BufferAttribute(dustColArr, 3));
      dustPoints = new THREE.Points(dustGeo, M.dustParticle);
      dustPoints.frustumCulled = false;
      g.add(dustPoints);
      corSkip.add(dustPoints);

      const hoverMat = new THREE.MeshBasicMaterial({
        color: 0xe64a52,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      hoverHighlightMesh = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.215, 24), hoverMat);
      hoverHighlightMesh.visible = false;
      hoverHighlightMesh.renderOrder = 6;
      g.add(hoverHighlightMesh);
      corSkip.add(hoverHighlightMesh);
      precompileTargets.push(hoverHighlightMesh);

      scanPulseGroup = new THREE.Group();
      scanPulseRingA = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), M.scanPulseRing);
      scanPulseRingA.rotation.x = -Math.PI * 0.5;
      scanPulseRingB = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.0, 48), M.scanPulseRing);
      scanPulseRingB.rotation.x = -Math.PI * 0.5;
      scanPulseRingB.position.y = 0.85;
      scanPulseGroup.add(scanPulseRingA, scanPulseRingB);
      scanPulseGroup.visible = false;
      scanPulseGroup.renderOrder = 7;
      g.add(scanPulseGroup);
      corSkip.add(scanPulseGroup);
      precompileTargets.push(scanPulseGroup);

      const pingGeo = new THREE.RingGeometry(0.08, 0.125, 16);
      const pingMat = new THREE.MeshBasicMaterial({
        color: 0xff5a66,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      for (let sp = 0; sp < 4; sp++) {
        const slotMat = sp === 0 ? pingMat : pingMat.clone();
        const pMesh = new THREE.Mesh(pingGeo, slotMat);
        pMesh.visible = false;
        pMesh.renderOrder = 7;
        g.add(pMesh);
        corSkip.add(pMesh);
        precompileTargets.push(pMesh);
        scanPingPool.push({ mesh: pMesh, active: false, dist: 0, life: 0 });
      }

      const gCanvas = document.createElement("canvas");
      gCanvas.width = 64;
      gCanvas.height = 128;
      const gCtx = gCanvas.getContext("2d");
      if (gCtx) {
        gCtx.clearRect(0, 0, 64, 128);
        const railGrad = gCtx.createLinearGradient(0, 0, 64, 0);
        railGrad.addColorStop(0.0, "rgba(68,232,200,0)");
        railGrad.addColorStop(0.28, "rgba(68,232,200,0.22)");
        railGrad.addColorStop(0.5, "rgba(180,255,240,0.48)");
        railGrad.addColorStop(0.72, "rgba(68,232,200,0.22)");
        railGrad.addColorStop(1.0, "rgba(68,232,200,0)");
        gCtx.fillStyle = railGrad;
        gCtx.fillRect(0, 0, 64, 128);
        gCtx.strokeStyle = "rgba(218,255,248,0.95)";
        gCtx.lineWidth = 4.5;
        gCtx.lineCap = "round";
        gCtx.lineJoin = "round";
        for (let cy = 24; cy < 128; cy += 42) {
          gCtx.beginPath();
          gCtx.moveTo(14, cy + 16);
          gCtx.lineTo(32, cy);
          gCtx.lineTo(50, cy + 16);
          gCtx.stroke();
        }
      }
      guideRibbonTex = new THREE.CanvasTexture(gCanvas);
      guideRibbonTex.wrapS = THREE.ClampToEdgeWrapping;
      guideRibbonTex.wrapT = THREE.RepeatWrapping;
      guideRibbonMat = new THREE.MeshBasicMaterial({
        map: guideRibbonTex,
        color: 0x44e8c8,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
      });
      const guidePosArr = new Float32Array(GUIDE_MAX_SEGS * 4 * 3);
      const guideUvArr = new Float32Array(GUIDE_MAX_SEGS * 4 * 2);
      const guideIdxArr = new Uint16Array(GUIDE_MAX_SEGS * 6);
      for (let gi = 0; gi < GUIDE_MAX_SEGS; gi++) {
        const vBase = gi * 4;
        const iBase = gi * 6;
        guideIdxArr[iBase] = vBase;
        guideIdxArr[iBase + 1] = vBase + 1;
        guideIdxArr[iBase + 2] = vBase + 2;
        guideIdxArr[iBase + 3] = vBase + 1;
        guideIdxArr[iBase + 4] = vBase + 3;
        guideIdxArr[iBase + 5] = vBase + 2;
      }
      const guideGeo = new THREE.BufferGeometry();
      guideGeo.setAttribute("position", new THREE.BufferAttribute(guidePosArr, 3));
      guideGeo.setAttribute("uv", new THREE.BufferAttribute(guideUvArr, 2));
      guideGeo.setIndex(new THREE.BufferAttribute(guideIdxArr, 1));
      guideGeo.setDrawRange(0, 0);
      guideRibbonMesh = new THREE.Mesh(guideGeo, guideRibbonMat);
      guideRibbonMesh.frustumCulled = false;
      guideRibbonMesh.renderOrder = 5;

      guideTargetMat = new THREE.MeshBasicMaterial({
        color: 0x44e8c8,
        transparent: true,
        opacity: 0.56,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      guideTargetRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.31, 28), guideTargetMat);
      guideTargetRing.rotation.x = -Math.PI * 0.5;
      guideTargetRing.renderOrder = 6;
      guideTargetBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.048, 0.72, 12, 1, true), guideTargetMat);
      guideTargetBeam.renderOrder = 6;

      guideGroup = new THREE.Group();
      guideGroup.add(guideRibbonMesh, guideTargetRing, guideTargetBeam);
      guideGroup.visible = false;
      g.add(guideGroup);
      corSkip.add(guideGroup);
      precompileTargets.push(guideGroup);

      mergeGroupStaticMeshes(THREE, g, corSkip);
      b2StaticPropGroups.push({ group: g, skip: corSkip });
    }

    function buildB2ArchiveAndB3Props() {
      const g = new THREE.Group();
      g.name = "B2ArchiveProps";
      worldGroup.add(g);
      const skip = new Set();

      const gShaft = new THREE.Group();
      gShaft.name = "ShaftAndElevatorProps";
      worldGroup.add(gShaft);
      const shaftSkip = new Set();

      const gB3 = b3PropsGroup;
      const b3Skip = b3PropsSkip;

      const cabMat = M.b3ArchiveSteel || M.stainlessDark;
      const cabPositions = [
        [7.60, 0.98, -1.16, 0],
        [8.45, 0.98, -1.16, 0],
        [11.30, 0.98, -1.16, 0],
        [7.70, 0.98, 4.16, Math.PI],
        [8.60, 0.98, 4.16, Math.PI],
        [9.50, 0.98, 4.16, Math.PI]
      ];
      for (let c = 0; c < cabPositions.length; c++) {
        const cp = cabPositions[c];
        const cabGrp = new THREE.Group();
        cabGrp.position.set(cp[0], cp[1], cp[2]);
        cabGrp.rotation.y = cp[3];
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.92, 0.54), cabMat);
        cab.castShadow = true;
        cab.receiveShadow = true;
        cabGrp.add(cab);
        for (let dr = 0; dr < 4; dr++) {
          const dy = -0.68 + dr * 0.45;
          const face = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.024), M.stainlessDark);
          face.position.set(0, dy, 0.275);
          const pull = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.032), M.brassMetal);
          pull.position.set(0, dy + 0.08, 0.295);
          const tag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.012), M.parchmentPaper);
          tag.position.set(0, dy - 0.05, 0.290);
          cabGrp.add(face, pull, tag);
        }
        g.add(cabGrp);
      }
      addCollider({ id: "col_arch_cabs_nw", minX: 7.18, maxX: 8.88, minY: 0, maxY: 1.95, minZ: -1.48, maxZ: -0.84, isWall: false, blocksLOS: true, blocksMove: true });
      addCollider({ id: "col_arch_cabs_ne", minX: 10.88, maxX: 11.72, minY: 0, maxY: 1.95, minZ: -1.48, maxZ: -0.84, isWall: false, blocksLOS: true, blocksMove: true });
      addCollider({ id: "col_arch_cabs_s", minX: 7.25, maxX: 9.95, minY: 0, maxY: 1.95, minZ: 3.84, maxZ: 4.48, isWall: false, blocksLOS: true, blocksMove: true });

      const archBoardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.96, 0.04), M.darkWood);
      archBoardFrame.position.set(9.80, 1.66, -1.46);
      const archBoardSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.34, 0.84),
        materials.createSignMaterial(["1996 丙号井封存证物索引", "A-07 停尸井原始底档", "B-14 排涝泵房值班磁带", "C-03 骨灰窖封签存根"], { width: 512, height: 320, bg: "#2b241d", fg: "#e6d4b2", borderColor: "#7c5840", fontSize: 30 })
      );
      archBoardSign.position.set(9.80, 1.66, -1.436);
      g.add(archBoardFrame, archBoardSign);
      skip.add(archBoardSign);
      recordDecal("archive_evidence_board", archBoardSign, 0.022);

      const tapeDeskTop = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.07, 0.76), M.darkWood);
      tapeDeskTop.position.set(9.80, 0.785, -0.25);
      tapeDeskTop.castShadow = true;
      tapeDeskTop.receiveShadow = true;
      const tapeDeskBack = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.66, 0.04), M.darkWood);
      tapeDeskBack.position.set(9.80, 0.42, -0.58);
      const tapeDeskDrawerL = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.74, 0.68), M.darkWood);
      tapeDeskDrawerL.position.set(9.28, 0.37, -0.25);
      const tapeDeskDrawerR = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.74, 0.68), M.darkWood);
      tapeDeskDrawerR.position.set(10.32, 0.37, -0.25);
      const deskLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.03, 10), M.rustedIron);
      deskLampBase.position.set(9.26, 0.835, -0.44);
      const deskLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.36, 8), M.brassMetal);
      deskLampStem.position.set(9.26, 1.02, -0.44);
      const deskLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.12, 12), M.b3DieselGreen || M.rustedIron);
      deskLampShade.position.set(9.30, 1.18, -0.40);
      deskLampShade.rotation.z = -0.35;
      const deskLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), M.lampWarm);
      deskLampBulb.position.set(9.31, 1.14, -0.39);
      const deskStackA = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.06, 0.24), M.parchmentPaper);
      deskStackA.position.set(10.28, 0.85, -0.34);
      deskStackA.rotation.y = 0.18;
      g.add(tapeDeskTop, tapeDeskBack, tapeDeskDrawerL, tapeDeskDrawerR, deskLampBase, deskLampStem, deskLampShade, deskLampBulb, deskStackA);
      addCollider({ id: "col_arch_tape_desk", minX: 9.04, maxX: 10.56, minY: 0, maxY: 0.82, minZ: -0.64, maxZ: 0.14, isWall: false, blocksLOS: false, blocksMove: true });

      const tapeDeckGroup = new THREE.Group();
      tapeDeckGroup.position.set(9.80, 0.88, -0.25);
      const deckBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.28), M.crtHousing);
      const deckReelL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.024, 12), M.stainless);
      deckReelL.position.set(-0.08, 0.08, 0.02);
      const deckReelR = deckReelL.clone();
      deckReelR.position.set(0.08, 0.08, 0.02);
      const deckLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), M.lampAmber);
      deckLed.position.set(0.16, 0.05, 0.14);
      tapeDeckGroup.add(deckBody, deckReelL, deckReelR, deckLed);
      mergeGroupStaticMeshes(THREE, tapeDeckGroup, null);
      g.add(tapeDeckGroup);
      skip.add(tapeDeckGroup);
      registerInteractable({
        interactId: "archive_tape_deck",
        type: "evidence",
        label: "1996 封井旧案磁带录音机",
        promptText: "[E] 播放证物室老式磁带《1996 封井笔录》",
        maxDist: 2.35,
        ignoreColliderIds: ["col_arch_tape_desk"],
        mesh: tapeDeckGroup,
        roomId: "archive_room",
        standPos: [9.80, 1.62, 0.95]
      });

      const dossierTop = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.06, 2.94), M.stainlessDark);
      dossierTop.position.set(11.78, 0.81, 2.35);
      dossierTop.castShadow = true;
      dossierTop.receiveShadow = true;
      const dossierShelf = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 2.82), M.rustedIron);
      dossierShelf.position.set(11.78, 0.24, 2.35);
      g.add(dossierTop, dossierShelf);
      const dLegCoords = [
        [11.38, 0.94],
        [12.18, 0.94],
        [11.38, 3.76],
        [12.18, 3.76]
      ];
      for (let dl = 0; dl < dLegCoords.length; dl++) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.80, 0.06), M.rustedIron);
        leg.position.set(dLegCoords[dl][0], 0.40, dLegCoords[dl][1]);
        g.add(leg);
      }
      const bankerBoxCoords = [
        [11.76, 0.40, 1.35, 0.08],
        [11.78, 0.40, 2.40, -0.05],
        [11.72, 0.40, 3.25, 0.12],
        [11.80, 0.95, 2.42, -0.14]
      ];
      for (let bb = 0; bb < bankerBoxCoords.length; bb++) {
        const bc = bankerBoxCoords[bb];
        const bBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.50), M.parchmentPaper);
        bBox.position.set(bc[0], bc[1], bc[2]);
        bBox.rotation.y = bc[3];
        const bLid = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.52), M.darkWood);
        bLid.position.set(bc[0], bc[1] + 0.14, bc[2]);
        bLid.rotation.y = bc[3];
        g.add(bBox, bLid);
      }
      const archBlood = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.68), M.arterialBlood);
      archBlood.rotation.x = -Math.PI * 0.5;
      archBlood.rotation.z = 0.42;
      archBlood.position.set(10.55, 0.019, 1.95);
      g.add(archBlood);
      recordDecal("archive_floor_stain", archBlood, 0.019);
      addCeilingVent(g, 9.70, CEIL_H - 0.025, 1.50, 0.60, 0.40);
      addCollider({ id: "col_arch_east_table", minX: 11.32, maxX: 12.30, minY: 0, maxY: 0.84, minZ: 0.88, maxZ: 3.85, isWall: false, blocksLOS: false, blocksMove: true });

      const dossierBox = new THREE.Group();
      dossierBox.position.set(11.65, 0.90, 1.50);
      const dossierFolder = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.46), M.parchmentPaper);
      const dossierSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 10), M.redWax);
      dossierSeal.position.set(0, 0.06, 0);
      const dossierTag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.12), M.brassMetal);
      dossierTag.position.set(-0.04, 0.06, -0.14);
      dossierBox.add(dossierFolder, dossierSeal, dossierTag);
      mergeGroupStaticMeshes(THREE, dossierBox, null);
      g.add(dossierBox);
      skip.add(dossierBox);
      registerInteractable({
        interactId: "archive_dossier_box",
        type: "evidence",
        label: "1996 封井火化原始密封卷宗",
        promptText: "[E] 拆封取出 1996 原始替命档案",
        maxDist: 2.35,
        ignoreColliderIds: ["col_arch_east_table"],
        mesh: dossierBox,
        roomId: "archive_room",
        standPos: [10.35, 1.62, 1.50]
      });

      const sideClueBook = new THREE.Group();
      sideClueBook.position.set(11.62, 0.89, 3.35);
      const bookCover = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.40), M.darkLeather);
      const bookPage = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.36), M.parchmentPaper);
      bookPage.position.set(0.01, 0.01, 0);
      sideClueBook.add(bookCover, bookPage);
      mergeGroupStaticMeshes(THREE, sideClueBook, null);
      g.add(sideClueBook);
      skip.add(sideClueBook);
      registerInteractable({
        interactId: "archive_side_clue",
        type: "evidence",
        label: "老周 1996 值班备忘残页",
        promptText: "[E] 查阅老周手写 1996 值班残页",
        maxDist: 2.35,
        ignoreColliderIds: ["col_arch_east_table"],
        mesh: sideClueBook,
        roomId: "archive_room",
        standPos: [10.35, 1.62, 3.35]
      });

      const stairUpperLanding = new THREE.Mesh(new THREE.BoxGeometry(1.78, SLAB_THICK, 1.60), M.concreteWet);
      stairUpperLanding.position.set(7.81, -SLAB_THICK * 0.5, -6.90);
      stairUpperLanding.receiveShadow = true;
      const stairMidLanding = new THREE.Mesh(new THREE.BoxGeometry(3.56, SLAB_THICK, 1.18), M.concreteWet);
      stairMidLanding.position.set(8.70, -2.10 - SLAB_THICK * 0.5, -2.68);
      stairMidLanding.receiveShadow = true;
      const stairLowerLanding = new THREE.Mesh(new THREE.BoxGeometry(3.56, SLAB_THICK, 1.62), M.concreteWet);
      stairLowerLanding.position.set(8.70, B3_FLOOR_Y - SLAB_THICK * 0.5, -6.90);
      stairLowerLanding.receiveShadow = true;
      const stairCeilSlab = new THREE.Mesh(new THREE.BoxGeometry(3.64, SLAB_THICK, 5.64), M.concreteWet);
      stairCeilSlab.position.set(8.70, CEIL_H + SLAB_THICK * 0.5, -4.90);
      const stairUnderF1Bulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.06, 3.98), M.concreteWet);
      stairUnderF1Bulkhead.position.set(7.75, B3_FLOOR_Y + 1.03, -4.11);
      stairUnderF1Bulkhead.receiveShadow = true;
      const stairUnderF1FrontWall = new THREE.Mesh(new THREE.BoxGeometry(1.66, 4.12, 0.14), M.concreteWet);
      stairUnderF1FrontWall.position.set(7.75, B3_FLOOR_Y + 2.06, -6.03);
      stairUnderF1FrontWall.receiveShadow = true;
      const stairUnderMidWall = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.06, 1.14), M.concreteWet);
      stairUnderMidWall.position.set(9.65, B3_FLOOR_Y + 1.03, -2.69);
      stairUnderMidWall.receiveShadow = true;
      gShaft.add(stairUpperLanding, stairMidLanding, stairLowerLanding, stairCeilSlab, stairUnderF1Bulkhead, stairUnderF1FrontWall, stairUnderMidWall);

      addCollider({
        id: "col_stair_under_f1",
        minX: 6.92,
        maxX: 8.60,
        minY: B3_FLOOR_Y,
        maxY: -2.15,
        minZ: -6.12,
        maxZ: -2.12,
        isWall: false,
        blocksLOS: true,
        blocksMove: true
      });

      const stairRailTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.58), M.pipeGalvanized);
      stairRailTop.position.set(8.70, 0.98, -6.89);
      const stairRailMid = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 1.58), M.pipeGalvanized);
      stairRailMid.position.set(8.70, 0.52, -6.89);
      const stairRailKick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 1.58), M.rustedIron);
      stairRailKick.position.set(8.70, 0.07, -6.89);
      gShaft.add(stairRailTop, stairRailMid, stairRailKick);
      for (let rp = 0; rp < 4; rp++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.98, 0.05), M.rustedIron);
        post.position.set(8.70, 0.49, -7.60 + rp * 0.49);
        gShaft.add(post);
      }
      addCollider({
        id: "col_stair_upper_rail",
        minX: 8.58,
        maxX: 8.82,
        minY: -0.60,
        maxY: 2.20,
        minZ: -7.72,
        maxZ: -6.08,
        isWall: false,
        blocksLOS: false,
        blocksMove: true
      });

      const stepCount = 12;
      const flight1Len = 2.85;
      const stepD = flight1Len / stepCount;
      const stepH = 2.10 / stepCount;
      const stepGeos = [];
      const nosingGeos = [];
      for (let s = 0; s < stepCount; s++) {
        const sg1 = new THREE.BoxGeometry(1.66, stepH + 0.10, stepD + 0.02);
        sg1.translate(7.75, -stepH * (s + 0.5) - 0.05, -6.10 + stepD * (s + 0.5));
        stepGeos.push(sg1);

        const ng1 = new THREE.BoxGeometry(1.60, 0.018, 0.036);
        ng1.translate(7.75, -stepH * s + 0.004, -6.10 + stepD * (s + 1) - 0.018);
        nosingGeos.push(ng1);

        const sg2 = new THREE.BoxGeometry(1.66, stepH + 0.10, stepD + 0.02);
        sg2.translate(9.65, -2.10 - stepH * (s + 0.5) - 0.05, -3.25 - stepD * (s + 0.5));
        stepGeos.push(sg2);

        const ng2 = new THREE.BoxGeometry(1.60, 0.018, 0.036);
        ng2.translate(9.65, -2.10 - stepH * s + 0.004, -3.25 - stepD * (s + 1) + 0.018);
        nosingGeos.push(ng2);
      }
      const flightPitch = Math.atan2(2.10, flight1Len);
      const flightHyp = Math.hypot(2.10, flight1Len);
      const f1Waist = new THREE.BoxGeometry(1.66, 0.16, flightHyp + 0.10);
      f1Waist.rotateX(flightPitch);
      f1Waist.translate(7.75, -1.16, -4.675);
      stepGeos.push(f1Waist);
      const f2Waist = new THREE.BoxGeometry(1.66, 0.16, flightHyp + 0.10);
      f2Waist.rotateX(-flightPitch);
      f2Waist.translate(9.65, -3.26, -4.675);
      stepGeos.push(f2Waist);

      const stairFlightsMesh = new THREE.Mesh(mergeGeometryList(THREE, stepGeos, true), M.concreteWet);
      stairFlightsMesh.receiveShadow = true;
      const stairNosingMesh = new THREE.Mesh(mergeGeometryList(THREE, nosingGeos, true), M.hazardYellow || M.valveYellow);
      stairNosingMesh.receiveShadow = true;
      gShaft.add(stairFlightsMesh, stairNosingMesh);

      const f1RailGeo = new THREE.CylinderGeometry(0.020, 0.020, flightHyp, 8);
      f1RailGeo.rotateX(Math.PI * 0.5 + flightPitch);
      f1RailGeo.translate(6.98, -0.18, -4.675);
      const f2RailGeo = new THREE.CylinderGeometry(0.020, 0.020, flightHyp, 8);
      f2RailGeo.rotateX(Math.PI * 0.5 - flightPitch);
      f2RailGeo.translate(10.42, -2.28, -4.675);
      const stairHandrails = new THREE.Mesh(mergeGeometryList(THREE, [f1RailGeo, f2RailGeo], true), M.pipeGalvanized);
      gShaft.add(stairHandrails);

      const addStairWallBulkhead = function (x, y, z, rotY) {
        const grp = new THREE.Group();
        grp.position.set(x, y, z);
        grp.rotation.y = rotY;
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), M.rustedIron);
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.05), M.lampAmber);
        lens.position.set(0, 0, 0.04);
        const barA = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.014, 0.018), M.rustedIron);
        barA.position.set(0, 0.028, 0.068);
        const barB = barA.clone();
        barB.position.set(0, -0.028, 0.068);
        grp.add(base, lens, barA, barB);
        gShaft.add(grp);
      };
      addStairWallBulkhead(8.70, -0.35, -2.16, Math.PI);
      addStairWallBulkhead(8.70, B3_FLOOR_Y + 2.42, -7.64, 0);

      const elevShaftBottom = new THREE.Mesh(new THREE.BoxGeometry(2.60, SLAB_THICK, 2.60), M.stainlessDark);
      elevShaftBottom.position.set(8.20, B3_FLOOR_Y - SLAB_THICK * 0.5 - 0.06, 6.40);
      const elevShaftTop = new THREE.Mesh(new THREE.BoxGeometry(2.60, SLAB_THICK, 2.60), M.concreteWet);
      elevShaftTop.position.set(8.20, CEIL_H + SLAB_THICK * 0.5, 6.40);
      gShaft.add(elevShaftBottom, elevShaftTop);
      const shaftRailCoords = [
        [9.42, 5.20],
        [9.42, 7.60],
        [7.02, 5.20],
        [7.02, 7.60]
      ];
      for (let sr = 0; sr < shaftRailCoords.length; sr++) {
        const sRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 7.26, 0.08), M.rustedIron);
        sRail.position.set(shaftRailCoords[sr][0], B3_FLOOR_Y + 3.63, shaftRailCoords[sr][1]);
        gShaft.add(sRail);
      }

      elevCabGateCol = addCollider({
        id: "col_elev_cab_gate",
        minX: 6.72,
        maxX: 7.06,
        minY: B3_FLOOR_Y,
        maxY: CEIL_H,
        minZ: 5.00,
        maxZ: 7.80,
        active: false,
        isWall: false,
        blocksLOS: false,
        blocksMove: true
      });
      addCollider({ id: "col_elev_cab_e", minX: 9.32, maxX: 9.52, minY: B3_FLOOR_Y, maxY: CEIL_H, minZ: 5.12, maxZ: 7.68, isWall: false, blocksLOS: false, blocksMove: true });
      addCollider({ id: "col_elev_cab_n", minX: 6.96, maxX: 9.48, minY: B3_FLOOR_Y, maxY: CEIL_H, minZ: 5.10, maxZ: 5.28, isWall: false, blocksLOS: false, blocksMove: true });
      addCollider({ id: "col_elev_cab_s", minX: 6.96, maxX: 9.48, minY: B3_FLOOR_Y, maxY: CEIL_H, minZ: 7.52, maxZ: 7.70, isWall: false, blocksLOS: false, blocksMove: true });

      elevatorCabGroup = new THREE.Group();
      elevatorCabGroup.name = "FreightElevatorCab";
      elevatorCabGroup.position.set(8.20, elevatorState.cabY, 6.40);
      const cabShell = new THREE.Group();
      const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.08, 2.44), M.stainlessDark);
      cabFloor.position.set(0, -0.04, 0);
      cabFloor.receiveShadow = true;
      const cabSill = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.016, 1.64), M.hazardYellow || M.valveYellow);
      cabSill.position.set(-1.16, 0.009, 0);
      const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.08, 2.44), M.rustedIron);
      cabRoof.position.set(0, 2.42, 0);
      const cabWallE = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.44, 2.44), M.rustedIron);
      cabWallE.position.set(1.18, 1.22, 0);
      const cabWallN = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.44, 0.08), M.rustedIron);
      cabWallN.position.set(0, 1.22, -1.18);
      const cabWallS = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.44, 0.08), M.rustedIron);
      cabWallS.position.set(0, 1.22, 1.18);
      const cabRailE = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.10, 8), M.pipeGalvanized);
      cabRailE.rotation.x = Math.PI * 0.5;
      cabRailE.position.set(1.08, 0.96, 0);
      const cabRailN = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.00, 8), M.pipeGalvanized);
      cabRailN.rotation.z = Math.PI * 0.5;
      cabRailN.position.set(0, 0.96, -1.08);
      const cabRailS = cabRailN.clone();
      cabRailS.position.set(0, 0.96, 1.08);
      const cabFrameW1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.44, 0.44), M.stainlessDark);
      cabFrameW1.position.set(-1.18, 1.22, -1.00);
      const cabFrameW2 = cabFrameW1.clone();
      cabFrameW2.position.set(-1.18, 1.22, 1.00);
      const cabHeaderW = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 1.62), M.stainlessDark);
      cabHeaderW.position.set(-1.18, 2.32, 0);
      cabShell.add(cabFloor, cabSill, cabRoof, cabWallE, cabWallN, cabWallS, cabRailE, cabRailN, cabRailS, cabFrameW1, cabFrameW2, cabHeaderW);
      mergeGroupStaticMeshes(THREE, cabShell, null);

      elevatorCabLamp = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.14), M.lampRed);
      elevatorCabLamp.position.set(0, 2.35, 0);

      const cabSign = new THREE.Mesh(
        new THREE.PlaneGeometry(0.68, 0.24),
        materials.createSignMaterial(["重型运尸货梯 · 限载 1200KG", "B2 停尸层  ⇄  B3 深井层"], { width: 384, height: 128, bg: "#1c1914", fg: "#ecc98a", borderColor: "#8c6430", fontSize: 26 })
      );
      cabSign.rotation.y = -Math.PI * 0.5;
      cabSign.position.set(1.118, 1.88, 0);
      recordDecal("elev_cab_placard", cabSign, 0.022);

      elevatorInnerGate = new THREE.Group();
      elevatorInnerGate.position.set(-1.14, 1.12, 0);
      const gateTopBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.06, 1.56), M.stainlessDark);
      gateTopBar.position.set(0, 1.02, 0);
      const gateBotBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.06, 1.56), M.hazardYellow || M.valveYellow);
      gateBotBar.position.set(0, -1.02, 0);
      elevatorInnerGate.add(gateTopBar, gateBotBar);
      for (let gb = -3; gb <= 3; gb++) {
        const gBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 2.04, 0.032), M.rustedIron);
        gBar.position.set(0, 0, gb * 0.22);
        elevatorInnerGate.add(gBar);
      }
      mergeGroupStaticMeshes(THREE, elevatorInnerGate, null);
      elevatorInnerGate.scale.z = 0.08;
      elevatorInnerGate.position.z = -0.74;

      const elevCtrlBox = new THREE.Group();
      elevCtrlBox.position.set(1.02, 1.35, -0.80);
      const ctrlBody = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.24), M.stainlessDark);
      const ctrlBtnUp = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 10), M.lampGreen);
      ctrlBtnUp.rotation.z = Math.PI * 0.5;
      ctrlBtnUp.position.set(-0.08, 0.08, 0);
      const ctrlBtnDn = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 10), M.lampAmber);
      ctrlBtnDn.rotation.z = Math.PI * 0.5;
      ctrlBtnDn.position.set(-0.08, -0.08, 0);
      elevCtrlBox.add(ctrlBody, ctrlBtnUp, ctrlBtnDn);
      mergeGroupStaticMeshes(THREE, elevCtrlBox, null);

      elevatorCabGroup.add(cabShell, elevatorCabLamp, cabSign, elevatorInnerGate, elevCtrlBox);
      gShaft.add(elevatorCabGroup);
      shaftSkip.add(elevatorCabGroup);

      registerInteractable({
        interactId: "elevator_controls",
        type: "device",
        label: "重型运尸货梯轿厢控制盘",
        promptText: "[E] 启动重型货梯往返 B2 / B3",
        maxDist: 2.35,
        ignoreColliderIds: ["col_door_D_B2_ELEVATOR", "col_door_D_B3_ELEVATOR"],
        mesh: elevCtrlBox,
        roomId: "b2_b3_elevator",
        standPos: [8.10, B3_FLOOR_Y + 1.62, 6.20]
      });

      const b2CallBox = new THREE.Group();
      b2CallBox.position.set(6.64, 1.38, 5.36);
      b2ElevCallLed = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), M.lampRed);
      b2ElevCallLed.position.set(-0.048, 0, 0);
      b2CallBox.add(
        new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.16), M.stainlessDark),
        b2ElevCallLed
      );
      gShaft.add(b2CallBox);
      shaftSkip.add(b2CallBox);
      registerInteractable({
        interactId: "b2_elev_call",
        type: "device",
        label: "B2 货梯外呼按钮盒",
        promptText: "[E] 呼叫重型运尸货梯至 B2 层",
        maxDist: 2.35,
        ignoreColliderIds: [],
        mesh: b2CallBox,
        roomId: "corridor_b2",
        standPos: [5.55, 1.62, 5.45]
      });

      const b3CallBox = new THREE.Group();
      b3CallBox.position.set(6.64, B3_FLOOR_Y + 1.38, 5.36);
      b3ElevCallLed = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), M.lampRed);
      b3ElevCallLed.position.set(-0.048, 0, 0);
      b3CallBox.add(
        new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.16), M.stainlessDark),
        b3ElevCallLed
      );
      gShaft.add(b3CallBox);
      shaftSkip.add(b3CallBox);
      registerInteractable({
        interactId: "b3_elev_call",
        type: "device",
        label: "B3 货梯外呼按钮盒",
        promptText: "[E] 呼叫重型运尸货梯至 B3 层",
        maxDist: 2.35,
        ignoreColliderIds: [],
        mesh: b3CallBox,
        roomId: "b3_corridor",
        standPos: [5.55, B3_FLOOR_Y + 1.62, 5.45]
      });

      const pumpWaterGeo = scaleGeometryUV(new THREE.PlaneGeometry(7.72, 4.32), 7.72 * 0.42, 4.32 * 0.42);
      const pumpWater = new THREE.Mesh(pumpWaterGeo, M.b3FloodWater || M.waterPuddle);
      pumpWater.rotation.x = -Math.PI * 0.5;
      pumpWater.position.set(0.00, B3_FLOOR_Y + 0.025, 2.70);
      gB3.add(pumpWater);
      recordDecal("b3_pump_floodwater", pumpWater, 0.025);

      const pumpPipeMain = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.40, 10), M.rustedIron);
      pumpPipeMain.rotation.z = Math.PI * 0.5;
      pumpPipeMain.position.set(0.00, B3_FLOOR_Y + 2.68, 0.72);
      const pumpPipeSub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 7.40, 8), M.pipeGalvanized);
      pumpPipeSub.rotation.z = Math.PI * 0.5;
      pumpPipeSub.position.set(0.00, B3_FLOOR_Y + 2.42, 0.68);
      const pumpRiserW = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.68, 10), M.rustedIron);
      pumpRiserW.position.set(-3.68, B3_FLOOR_Y + 1.34, 2.90);
      const pumpValveW = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 14), M.valveRed);
      pumpValveW.rotation.y = Math.PI * 0.5;
      pumpValveW.position.set(-3.54, B3_FLOOR_Y + 1.38, 2.90);
      gB3.add(pumpPipeMain, pumpPipeSub, pumpRiserW, pumpValveW);
      addPipeHangers(gB3, "x", 0.72, B3_FLOOR_Y + 2.68, B3_FLOOR_Y + CEIL_H, -3.00, 3.00, 2.00);
      addCeilingVent(gB3, 0.00, B3_FLOOR_Y + CEIL_H - 0.025, 2.70, 0.72, 0.48);

      const waterlineW = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.22, 4.10), M.ashDark);
      waterlineW.position.set(-3.86, B3_FLOOR_Y + 0.12, 2.70);
      const waterlineE = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.22, 2.60), M.ashDark);
      waterlineE.position.set(3.86, B3_FLOOR_Y + 0.12, 1.95);
      gB3.add(waterlineW, waterlineE);

      const zhouGrateGroup = new THREE.Group();
      zhouGrateGroup.position.set(-2.50, B3_FLOOR_Y, 0.76);
      const grateFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.22, 0.44), M.rustedIron);
      grateFrameL.position.set(-0.76, 1.11, -0.06);
      const grateFrameR = grateFrameL.clone();
      grateFrameR.position.set(0.76, 1.11, -0.06);
      const grateTop = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.16, 0.46), M.rustedIron);
      grateTop.position.set(0, 2.18, -0.06);
      zhouGrateGroup.add(grateFrameL, grateFrameR, grateTop);
      for (let gb = -3; gb <= 3; gb++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.14, 8), M.stainlessDark);
        bar.position.set(gb * 0.20, 1.07, 0.05);
        zhouGrateGroup.add(bar);
      }
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 8, 16), M.brassMetal);
      wheel.position.set(0.52, 1.12, 0.14);
      const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 12), M.brassMetal);
      wheelHub.rotation.x = Math.PI * 0.5;
      wheelHub.position.set(0.52, 1.12, 0.14);
      const wheelSpokeA = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.028, 0.024), M.brassMetal);
      wheelSpokeA.position.set(0.52, 1.12, 0.14);
      const wheelSpokeB = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.34, 0.024), M.brassMetal);
      wheelSpokeB.position.set(0.52, 1.12, 0.14);
      zhouGrateGroup.add(wheel, wheelHub, wheelSpokeA, wheelSpokeB);
      b3ZhouSilhouette = new THREE.Group();
      b3ZhouSilhouette.position.set(-0.18, 0.0, -0.16);
      const zAlcoveBack = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.16, 0.05), M.mourningBlack);
      zAlcoveBack.position.set(0.18, 1.08, -0.04);
      const zLanternCage = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.19, 10), M.rustedIron);
      zLanternCage.position.set(0.0, 1.18, 0.10);
      const zLanternHook = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 6), M.rustedIron);
      zLanternHook.position.set(0.0, 1.34, 0.10);
      b3ZhouLamp = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), M.lampAmber);
      b3ZhouLamp.position.set(0.0, 1.16, 0.10);
      const zSillWater = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.24, 0.24), M.b3FloodWater || M.waterPuddle);
      zSillWater.position.set(0.18, 0.12, 0.04);
      b3ZhouSilhouette.add(zAlcoveBack, zLanternCage, zLanternHook, b3ZhouLamp, zSillWater);
      mergeGroupStaticMeshes(THREE, b3ZhouSilhouette, new Set([b3ZhouLamp]));
      zhouGrateGroup.add(b3ZhouSilhouette);
      mergeGroupStaticMeshes(THREE, zhouGrateGroup, new Set([wheelHub, b3ZhouSilhouette]));
      gB3.add(zhouGrateGroup);
      b3Skip.add(zhouGrateGroup);
      addCollider({ id: "col_b3_zhou_grate", minX: -3.32, maxX: -1.68, minY: B3_FLOOR_Y, maxY: B3_FLOOR_Y + 2.25, minZ: 0.52, maxZ: 0.94, isWall: false, blocksLOS: false, blocksMove: true });
      registerInteractable({
        interactId: "b3_zhou_grate",
        type: "device",
        label: "水密排污隔栅（被困老周）",
        promptText: "[E] 贴近水密隔栅查看被困的老周",
        maxDist: 2.35,
        ignoreColliderIds: ["col_b3_zhou_grate"],
        mesh: zhouGrateGroup,
        auditTargetMesh: wheelHub,
        roomId: "b3_pump_room",
        standPos: [-2.50, B3_FLOOR_Y + 1.62, 2.05]
      });

      const dieselGroup = new THREE.Group();
      dieselGroup.position.set(2.45, B3_FLOOR_Y, 2.35);
      const dieselBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.18, 1.44), M.b3DieselGreen || M.rustedIron);
      dieselBody.position.set(0, 0.62, 0);
      dieselBody.castShadow = true;
      dieselBody.receiveShadow = true;
      const dieselBase = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.12, 1.56), M.concreteWet);
      dieselBase.position.set(0, 0.06, 0);
      const dieselTank = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.16, 12), M.rustedIron);
      dieselTank.rotation.x = Math.PI * 0.5;
      dieselTank.position.set(0.18, 1.38, 0);
      const dieselExhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.80, 10), M.pipeGalvanized);
      dieselExhaust.position.set(0.42, 2.15, -0.42);
      b3DieselFlywheel = new THREE.Group();
      b3DieselFlywheel.position.set(-0.74, 0.72, 0.25);
      const fwDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.10, 16), M.stainlessDark);
      fwDisc.rotation.z = Math.PI * 0.5;
      const fwSpokeA = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.56, 0.05), M.hazardYellow || M.valveYellow);
      const fwSpokeB = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.56), M.hazardYellow || M.valveYellow);
      b3DieselFlywheel.add(fwDisc, fwSpokeA, fwSpokeB);
      mergeGroupStaticMeshes(THREE, b3DieselFlywheel, null);
      const dieselConsole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.42), M.stainlessDark);
      dieselConsole.position.set(-0.74, 1.08, -0.22);
      b3DieselLed = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), M.lampRed);
      b3DieselLed.position.set(-0.84, 1.20, -0.22);
      dieselGroup.add(dieselBody, dieselBase, dieselTank, dieselExhaust, b3DieselFlywheel, dieselConsole, b3DieselLed);
      mergeGroupStaticMeshes(THREE, dieselGroup, new Set([b3DieselFlywheel, dieselConsole, b3DieselLed]));
      gB3.add(dieselGroup);
      b3Skip.add(dieselGroup);
      addCollider({ id: "col_b3_diesel_gen", minX: 1.68, maxX: 3.24, minY: B3_FLOOR_Y, maxY: B3_FLOOR_Y + 1.70, minZ: 1.58, maxZ: 3.12, isWall: false, blocksLOS: true, blocksMove: true });
      registerInteractable({
        interactId: "b3_diesel_gen",
        type: "device",
        label: "B3 备用柴油发电机组",
        promptText: "[E] 拉动备用柴油发电机启动拉柄",
        maxDist: 2.35,
        ignoreColliderIds: ["col_b3_diesel_gen"],
        mesh: dieselConsole,
        roomId: "b3_pump_room",
        standPos: [0.60, B3_FLOOR_Y + 1.62, 2.35]
      });

      const liftBreakerGroup = new THREE.Group();
      liftBreakerGroup.position.set(3.80, B3_FLOOR_Y + 1.45, 3.85);
      const lbBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.38), M.rustedIron);
      const lbTrim = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.06, 0.36), M.hazardYellow || M.valveYellow);
      lbTrim.position.set(0, -0.22, 0);
      b3LiftLever = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.24), M.brassMetal);
      b3LiftLever.position.set(-0.10, -0.04, 0);
      b3LiftLever.rotation.z = -0.45;
      b3LiftLed = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), M.lampRed);
      b3LiftLed.position.set(-0.09, 0.16, 0);
      liftBreakerGroup.add(lbBox, lbTrim, b3LiftLever, b3LiftLed);
      gB3.add(liftBreakerGroup);
      b3Skip.add(liftBreakerGroup);
      registerInteractable({
        interactId: "b3_lift_breaker",
        type: "device",
        label: "重型货梯主供电合闸箱",
        promptText: "[E] 合上重型运尸货梯主供电闸刀",
        maxDist: 2.35,
        ignoreColliderIds: [],
        mesh: liftBreakerGroup,
        roomId: "b3_pump_room",
        standPos: [2.60, B3_FLOOR_Y + 1.62, 3.85]
      });

      const oldMorgueBank = new THREE.Group();
      oldMorgueBank.position.set(-3.40, B3_FLOOR_Y, -2.30);
      const bankFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.25, 2.40), M.stainlessDark);
      bankFrame.position.set(0, 1.125, 0);
      bankFrame.castShadow = true;
      bankFrame.receiveShadow = true;
      oldMorgueBank.add(bankFrame);
      const cellZs = [-0.78, 0, 0.78];
      const cellYs = [0.42, 1.15, 1.84];
      for (let cz = 0; cz < cellZs.length; cz++) {
        for (let cy = 0; cy < cellYs.length; cy++) {
          if (cz === 1 && cy === 1) {
            continue;
          }
          const cellPlate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.68), M.stainless);
          cellPlate.position.set(0.47, cellYs[cy], cellZs[cz]);
          const cellHandle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.24), M.rustedIron);
          cellHandle.position.set(0.505, cellYs[cy], cellZs[cz]);
          oldMorgueBank.add(cellPlate, cellHandle);
        }
      }
      const d07Plate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.78), M.rustedIron);
      d07Plate.position.set(0.48, 1.15, 0);
      const d07Sign = new THREE.Mesh(
        new THREE.PlaneGeometry(0.56, 0.24),
        materials.createSignMaterial(["#07  1996 焊封"], { width: 256, height: 96, bg: "#2e0d0d", fg: "#f2c2a2", borderColor: "#9c2020", fontSize: 34 })
      );
      d07Sign.rotation.y = Math.PI * 0.5;
      d07Sign.position.set(0.525, 1.24, 0);
      recordDecal("b3_drawer07_sign", d07Sign, 0.020);
      b3Drawer07Seal = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.76), M.redWax);
      b3Drawer07Seal.position.set(0.515, 1.00, 0);
      oldMorgueBank.add(d07Plate, d07Sign, b3Drawer07Seal);
      mergeGroupStaticMeshes(THREE, oldMorgueBank, new Set([d07Plate, d07Sign, b3Drawer07Seal]));
      gB3.add(oldMorgueBank);
      b3Skip.add(oldMorgueBank);
      addCollider({ id: "col_b3_drawer07_bank", minX: -3.90, maxX: -2.86, minY: B3_FLOOR_Y, maxY: B3_FLOOR_Y + 2.30, minZ: -3.55, maxZ: -1.05, isWall: false, blocksLOS: true, blocksMove: true });
      registerInteractable({
        interactId: "b3_drawer_07",
        type: "evidence",
        label: "1996 焊封第七格冷柜 #07",
        promptText: "[E] 撬开 1996 封存的第七格冷柜 #07",
        maxDist: 2.35,
        ignoreColliderIds: ["col_b3_drawer07_bank"],
        mesh: d07Plate,
        roomId: "b3_old_morgue",
        standPos: [-1.55, B3_FLOOR_Y + 1.62, -2.30]
      });

      const oldMorgueTop = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 1.88), M.stainless);
      oldMorgueTop.position.set(2.55, B3_FLOOR_Y + 0.81, -2.30);
      oldMorgueTop.castShadow = true;
      oldMorgueTop.receiveShadow = true;
      const oldMorguePedestal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.76, 1.12), M.stainlessDark);
      oldMorguePedestal.position.set(2.55, B3_FLOOR_Y + 0.39, -2.30);
      const oldMorgueEvap = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.36, 0.48), M.stainlessDark);
      oldMorgueEvap.position.set(0.00, B3_FLOOR_Y + 2.74, -0.02);
      const oldMorguePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.80, 8), M.pipeGalvanized);
      oldMorguePipe.rotation.z = Math.PI * 0.5;
      oldMorguePipe.position.set(0.00, B3_FLOOR_Y + 2.86, -4.52);
      gB3.add(oldMorgueTop, oldMorguePedestal, oldMorgueEvap, oldMorguePipe);
      addPipeHangers(gB3, "x", -4.52, B3_FLOOR_Y + 2.86, B3_FLOOR_Y + CEIL_H, -2.80, 2.80, 1.86);
      addCeilingVent(gB3, 0.20, B3_FLOOR_Y + CEIL_H - 0.025, -2.30, 0.68, 0.44);
      const oldMorgueBlood = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.96), M.arterialBlood);
      oldMorgueBlood.rotation.x = -Math.PI * 0.5;
      oldMorgueBlood.rotation.z = -0.35;
      oldMorgueBlood.position.set(-1.95, B3_FLOOR_Y + 0.019, -2.25);
      gB3.add(oldMorgueBlood);
      recordDecal("b3_old_morgue_blood", oldMorgueBlood, 0.019);
      addCollider({ id: "col_b3_morgue_table", minX: 2.02, maxX: 3.08, minY: B3_FLOOR_Y, maxY: B3_FLOOR_Y + 0.85, minZ: -3.26, maxZ: -1.34, isWall: false, blocksLOS: false, blocksMove: true });

      const tapeZhouGroup = new THREE.Group();
      tapeZhouGroup.position.set(2.45, B3_FLOOR_Y + 0.90, -2.30);
      const tzBody = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.24), M.crtHousing);
      const tzCassette = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.10), M.redWax);
      tzCassette.position.set(0, 0.08, 0);
      tapeZhouGroup.add(tzBody, tzCassette);
      mergeGroupStaticMeshes(THREE, tapeZhouGroup, null);
      gB3.add(tapeZhouGroup);
      b3Skip.add(tapeZhouGroup);
      registerInteractable({
        interactId: "b3_tape_zhou",
        type: "evidence",
        label: "老周忏悔磁带《替命自白》",
        promptText: "[E] 播放老周藏在旧冷库的忏悔磁带",
        maxDist: 2.35,
        ignoreColliderIds: ["col_b3_morgue_table"],
        mesh: tapeZhouGroup,
        roomId: "b3_old_morgue",
        standPos: [1.20, B3_FLOOR_Y + 1.62, -2.30]
      });

      const urnMat = M.b3UrnClay || M.darkWood;
      const shelfZs = [-3.90, -2.10, 1.00, 2.40];
      for (let sh = 0; sh < shelfZs.length; sh++) {
        const sz = shelfZs[sh];
        const rackBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.02, 1.08), M.darkWood);
        rackBack.position.set(-11.58, B3_FLOOR_Y + 1.01, sz);
        const rackSideN = new THREE.Mesh(new THREE.BoxGeometry(0.54, 2.02, 0.05), M.darkWood);
        rackSideN.position.set(-11.34, B3_FLOOR_Y + 1.01, sz - 0.51);
        const rackSideS = rackSideN.clone();
        rackSideS.position.set(-11.34, B3_FLOOR_Y + 1.01, sz + 0.51);
        gB3.add(rackBack, rackSideN, rackSideS);
        const plankYs = [0.52, 1.24, 1.98];
        for (let py = 0; py < plankYs.length; py++) {
          const plank = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.045, 1.04), M.darkWood);
          plank.position.set(-11.34, B3_FLOOR_Y + plankYs[py], sz);
          plank.receiveShadow = true;
          gB3.add(plank);
        }
        for (let row = 0; row < 2; row++) {
          const uy = B3_FLOOR_Y + plankYs[row] + 0.15;
          for (let col = 0; col < 2; col++) {
            const uz = sz - 0.24 + col * 0.48;
            const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.26, 10), urnMat);
            urn.position.set(-11.28, uy, uz);
            const uLid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.105, 0.04, 10), urnMat);
            uLid.position.set(-11.28, uy + 0.145, uz);
            const uTag = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.14, 0.055), M.parchmentPaper);
            uTag.position.set(-11.16, uy, uz);
            gB3.add(urn, uLid, uTag);
          }
        }
      }
      addCollider({ id: "col_b3_urn_shelves_n", minX: -11.68, maxX: -10.98, minY: B3_FLOOR_Y, maxY: B3_FLOOR_Y + 2.05, minZ: -4.50, maxZ: -1.52, isWall: false, blocksLOS: true, blocksMove: true });
      addCollider({ id: "col_b3_urn_shelves_s", minX: -11.68, maxX: -10.98, minY: B3_FLOOR_Y, maxY: B3_FLOOR_Y + 2.05, minZ: 0.42, maxZ: 3.00, isWall: false, blocksLOS: true, blocksMove: true });

      const ashBeamZs = [-3.40, -1.60, 0.40, 2.20];
      for (let ab = 0; ab < ashBeamZs.length; ab++) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(4.64, 0.16, 0.18), M.darkWood);
        beam.position.set(-9.30, B3_FLOOR_Y + CEIL_H - 0.10, ashBeamZs[ab]);
        gB3.add(beam);
      }
      const ashChainCoords = [[-10.20, -1.60], [-10.20, 0.40], [-8.30, -1.60], [-8.30, 0.40]];
      for (let ac = 0; ac < ashChainCoords.length; ac++) {
        const dropChain = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.56, 6), M.rustedIron);
        dropChain.position.set(ashChainCoords[ac][0], B3_FLOOR_Y + CEIL_H - 0.46, ashChainCoords[ac][1]);
        gB3.add(dropChain);
      }
      const scatteredSlips = [
        [-10.12, -1.24, 0.35],
        [-10.05, 0.08, -0.52],
        [-9.82, -0.58, 0.94],
        [-10.25, -0.82, -0.18]
      ];
      for (let ss = 0; ss < scatteredSlips.length; ss++) {
        const slip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.008, 0.24), M.parchmentPaper);
        slip.position.set(scatteredSlips[ss][0], B3_FLOOR_Y + 0.006, scatteredSlips[ss][1]);
        slip.rotation.y = scatteredSlips[ss][2];
        gB3.add(slip);
      }

      const urnPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 1.12), M.concreteWet);
      urnPlinth.position.set(-10.95, B3_FLOOR_Y + 0.44, -0.60);
      urnPlinth.castShadow = true;
      urnPlinth.receiveShadow = true;
      const urnPlinthCap = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.05, 1.18), M.ashDark);
      urnPlinthCap.position.set(-10.95, B3_FLOOR_Y + 0.885, -0.60);
      const incenseBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.09, 12), M.brassMetal);
      incenseBowl.position.set(-10.60, B3_FLOOR_Y + 0.95, -0.60);
      gB3.add(urnPlinth, urnPlinthCap, incenseBowl);
      const vaultCandleZs = [-1.04, -0.16];
      for (let vc = 0; vc < vaultCandleZs.length; vc++) {
        const cz = vaultCandleZs[vc];
        const cWax = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.16, 8), M.redWax);
        cWax.position.set(-10.64, B3_FLOOR_Y + 0.98, cz);
        gB3.add(cWax);
        const cFlame = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.055, 6), M.candleFlame);
        cFlame.position.set(-10.64, B3_FLOOR_Y + 1.09, cz);
        gB3.add(cFlame);
        b3Skip.add(cFlame);
        flickeringFlames.push({ mesh: cFlame, phase: vc * 2.7 + 1.3 });
      }
      addCollider({ id: "col_b3_urn_plinth", minX: -11.46, maxX: -10.44, minY: B3_FLOOR_Y, maxY: B3_FLOOR_Y + 0.90, minZ: -1.20, maxZ: 0.00, isWall: false, blocksLOS: false, blocksMove: true });

      const originUrnGroup = new THREE.Group();
      originUrnGroup.position.set(-10.85, B3_FLOOR_Y + 1.08, -0.60);
      b3OriginUrnMesh = new THREE.Group();
      const urnBody = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.46, 14), urnMat);
      const urnLid = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), urnMat);
      urnLid.position.set(0, 0.22, 0);
      const urnTalisman = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.02), M.parchmentPaper);
      urnTalisman.rotation.y = Math.PI * 0.5;
      urnTalisman.position.set(0.23, 0.02, 0);
      const urnChain = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 8, 16), M.crimsonEmber);
      urnChain.rotation.x = Math.PI * 0.5;
      urnChain.position.set(0, 0.05, 0);
      b3OriginUrnMesh.add(urnBody, urnLid, urnTalisman, urnChain);
      b3OriginUrnShards = new THREE.Group();
      for (let shI = 0; shI < 5; shI++) {
        const shard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.11), urnMat);
        shard.position.set((shI - 2) * 0.09, -0.16, ((shI % 2) - 0.5) * 0.14);
        shard.rotation.y = shI * 0.9;
        b3OriginUrnShards.add(shard);
      }
      mergeGroupStaticMeshes(THREE, b3OriginUrnShards, null);
      b3OriginUrnShards.visible = false;
      originUrnGroup.add(b3OriginUrnMesh, b3OriginUrnShards);
      gB3.add(originUrnGroup);
      b3Skip.add(originUrnGroup);
      precompileTargets.push(b3OriginUrnShards);
      registerInteractable({
        interactId: "b3_origin_urn",
        type: "evidence",
        label: "1996 封井源头怨匣（替命骨灰坛）",
        promptText: "[E] 勘验并决断 1996 源头替命怨匣",
        maxDist: 2.35,
        ignoreColliderIds: ["col_b3_urn_plinth"],
        mesh: originUrnGroup,
        auditTargetMesh: urnBody,
        roomId: "b3_ash_vault",
        standPos: [-9.50, B3_FLOOR_Y + 1.62, -0.60]
      });

      const ashStand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.84, 0.72), M.darkWood);
      ashStand.position.set(-10.55, B3_FLOOR_Y + 0.42, -3.10);
      gB3.add(ashStand);
      addCollider({ id: "col_b3_ash_stand", minX: -10.86, maxX: -10.22, minY: B3_FLOOR_Y, maxY: B3_FLOOR_Y + 0.86, minZ: -3.48, maxZ: -2.72, isWall: false, blocksLOS: false, blocksMove: true });

      const ashNoteMesh = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.06, 0.40), M.parchmentPaper);
      ashNoteMesh.position.set(-10.52, B3_FLOOR_Y + 0.89, -3.10);
      gB3.add(ashNoteMesh);
      b3Skip.add(ashNoteMesh);
      registerInteractable({
        interactId: "b3_ash_note",
        type: "evidence",
        label: "1996 司炉工封井日志残卷",
        promptText: "[E] 阅读 1996 司炉工封井日志",
        maxDist: 2.35,
        ignoreColliderIds: ["col_b3_ash_stand"],
        mesh: ashNoteMesh,
        roomId: "b3_ash_vault",
        standPos: [-9.35, B3_FLOOR_Y + 1.62, -3.10]
      });

      const b3PipeN = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 12.6, 10), M.rustedIron);
      b3PipeN.rotation.z = Math.PI * 0.5;
      b3PipeN.position.set(0.0, B3_FLOOR_Y + 2.86, -7.42);
      const b3DuctN = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 0.28), M.pipeGalvanized);
      b3DuctN.position.set(0.0, B3_FLOOR_Y + 2.94, -5.26);
      const b3PipeS = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 12.6, 10), M.rustedIron);
      b3PipeS.rotation.z = Math.PI * 0.5;
      b3PipeS.position.set(0.0, B3_FLOOR_Y + 2.86, 7.42);
      const b3DuctS = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 0.28), M.pipeGalvanized);
      b3DuctS.position.set(0.0, B3_FLOOR_Y + 2.94, 5.26);
      const b3PipeW = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 10.0, 10), M.rustedIron);
      b3PipeW.rotation.x = Math.PI * 0.5;
      b3PipeW.position.set(-6.44, B3_FLOOR_Y + 2.86, 0.0);
      const b3PipeE = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 10.0, 10), M.rustedIron);
      b3PipeE.rotation.x = Math.PI * 0.5;
      b3PipeE.position.set(6.44, B3_FLOOR_Y + 2.86, 0.0);
      gB3.add(b3PipeN, b3DuctN, b3PipeS, b3DuctS, b3PipeW, b3PipeE);
      addPipeHangers(gB3, "x", -7.42, B3_FLOOR_Y + 2.86, B3_FLOOR_Y + CEIL_H, -4.80, 4.80, 2.40);
      addPipeHangers(gB3, "x", 7.42, B3_FLOOR_Y + 2.86, B3_FLOOR_Y + CEIL_H, -4.80, 4.80, 2.40);
      addCeilingVent(gB3, -5.40, B3_FLOOR_Y + CEIL_H - 0.025, -6.40, 0.56, 0.56);
      addCeilingVent(gB3, 5.40, B3_FLOOR_Y + CEIL_H - 0.025, 6.40, 0.56, 0.56);

      const b3Standpipes = [
        [-6.56, -7.56],
        [-6.56, 7.56],
        [4.16, -4.76],
        [4.16, 4.76]
      ];
      for (let sp = 0; sp < b3Standpipes.length; sp++) {
        const stPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, CEIL_H - 0.10, 8), M.rustedIron);
        stPipe.position.set(b3Standpipes[sp][0], B3_FLOOR_Y + CEIL_H * 0.5, b3Standpipes[sp][1]);
        gB3.add(stPipe);
      }

      const b3GrateCoords = [
        [2.20, 6.40],
        [-5.40, 2.20],
        [-2.20, -6.40],
        [5.40, -1.60]
      ];
      for (let bg = 0; bg < b3GrateCoords.length; bg++) {
        const bc = b3GrateCoords[bg];
        const bFrame = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.016, 0.50), M.rustedIron);
        bFrame.position.set(bc[0], B3_FLOOR_Y + 0.010, bc[1]);
        const bVoid = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.018, 0.40), M.mourningBlack);
        bVoid.position.set(bc[0], B3_FLOOR_Y + 0.011, bc[1]);
        gB3.add(bFrame, bVoid);
      }

      const b3Puddles = [
        { x: 3.10, z: 6.35, w: 2.10, d: 1.35 },
        { x: -5.40, z: 3.20, w: 1.75, d: 2.40 },
        { x: -1.80, z: -6.35, w: 2.20, d: 1.30 },
        { x: 5.40, z: 0.60, w: 1.65, d: 2.60 }
      ];
      for (let bp = 0; bp < b3Puddles.length; bp++) {
        const pd = b3Puddles[bp];
        const pGeo = scaleGeometryUV(new THREE.PlaneGeometry(pd.w, pd.d), pd.w * 0.42, pd.d * 0.42);
        const pm = new THREE.Mesh(pGeo, M.b3FloodWater || M.waterPuddle);
        pm.rotation.x = -Math.PI * 0.5;
        pm.position.set(pd.x, B3_FLOOR_Y + 0.019, pd.z);
        gB3.add(pm);
        recordDecal("b3_corridor_puddle_" + bp, pm, 0.019);
      }

      const b3DragMark = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.92), M.bloodDragTrail);
      b3DragMark.rotation.x = -Math.PI * 0.5;
      b3DragMark.rotation.z = 0.08;
      b3DragMark.position.set(-5.40, B3_FLOOR_Y + 0.020, -4.55);
      gB3.add(b3DragMark);
      recordDecal("b3_stoker_drag_mark", b3DragMark, 0.020);

      addCagedBeacon(gB3, -5.40, B3_FLOOR_Y + 2.65, -7.65, 0);
      addCagedBeacon(gB3, 5.40, B3_FLOOR_Y + 2.65, 7.65, Math.PI);
      addCagedBeacon(gB3, -6.65, B3_FLOOR_Y + 2.55, -1.00, Math.PI * 0.5);
      addCagedBeacon(g, 9.70, 2.65, -1.45, 0);

      mergeGroupStaticMeshes(THREE, g, skip);
      b2StaticPropGroups.push({ group: g, skip: skip });
      mergeGroupStaticMeshes(THREE, gShaft, shaftSkip);
      mergeGroupStaticMeshes(THREE, gB3, b3Skip);
    }

    const ambientLight = new THREE.AmbientLight(0x080f14, 0.045);
    const hemiLight = new THREE.HemisphereLight(0x101c24, 0x030507, 0.035);
    scene.add(ambientLight);
    scene.add(hemiLight);

    const pointLightPool = [];
    for (let i = 0; i < POINT_LIGHT_POOL_SIZE; i++) {
      const pl = new THREE.PointLight(0xd2e8f0, 0.0, 10.0, 2);
      pl.castShadow = false;
      pl.position.set(0, -999, 0);
      scene.add(pl);
      pointLightPool.push(pl);
    }

    const powerState = {
      booth_lock_cctv: true,
      cold_compressor: true,
      aux_uv_furnace: false,
      corridor_lighting: true,
      corridor: true,
      emergencyRed: false,
      blackout: false,
      coldAlarm: true,
      furnaceLit: false,
      b3DieselOn: false,
      b3LiftPowered: false,
      originUrnPurged: false
    };

    let voltageDipTimer = 0;
    let voltageDipDuration = 0.38;
    let clockTime = 0;

    function computeVirtualIntensity(ld) {
      if (powerState.blackout && ld.branch !== "brazier" && ld.branch !== "exit" && ld.branch !== "emergency" && ld.branch !== "b3_emergency" && ld.branch !== "b3_urn") {
        return 0.0;
      }
      if (ld.branch === "booth_lock_cctv") {
        return powerState.booth_lock_cctv ? ld.intensity : 0.02;
      }
      if (ld.branch === "cold_compressor") {
        return powerState.cold_compressor ? ld.intensity : 0.03;
      }
      if (ld.branch === "aux_uv_furnace") {
        return powerState.aux_uv_furnace ? ld.intensity : 0.02;
      }
      if (ld.branch === "corridor" || ld.branch === "farewell" || ld.branch === "archive") {
        const corOn = powerState.corridor_lighting && powerState.corridor;
        if (powerState.emergencyRed) {
          return ld.intensity * (corOn ? 0.65 : 0.30);
        }
        return corOn ? ld.intensity : ld.intensity * 0.22;
      }
      if (ld.branch === "b3_power") {
        return powerState.b3DieselOn ? ld.intensity : ld.intensity * 0.26;
      }
      if (ld.branch === "b3_emergency") {
        return powerState.b3DieselOn ? ld.intensity * 1.15 : ld.intensity;
      }
      if (ld.branch === "b3_lift") {
        return powerState.b3LiftPowered ? ld.intensity : 0.12;
      }
      if (ld.branch === "b3_urn") {
        return powerState.originUrnPurged ? 0.08 : ld.intensity * (0.85 + 0.15 * Math.sin(clockTime * 3.1));
      }
      if (ld.branch === "alarm") {
        return powerState.coldAlarm ? ld.intensity * (0.65 + 0.35 * Math.sin(clockTime * 3.8)) : 0.0;
      }
      if (ld.branch === "brazier") {
        return farewellBrazierLit ? 1.38 * (0.93 + 0.07 * Math.sin(clockTime * 7.2)) : 0.0;
      }
      if (ld.branch === "furnace") {
        return powerState.furnaceLit ? 2.15 : ld.intensity;
      }
      if (ld.branch === "exit") {
        const hatchOpen = Boolean(powerState.furnaceLit || (doors.D_STAIR_HATCH && doors.D_STAIR_HATCH.open));
        return hatchOpen ? 1.85 : ld.intensity;
      }
      return ld.intensity;
    }

    function evalDyingTubeWave(t, phaseOffset) {
      const s1 = Math.sin(t * 1.9 + phaseOffset);
      const s2 = Math.sin(t * 4.7 + phaseOffset * 1.6);
      const sag = Math.max(0, s1 - 0.55) * (0.5 - 0.5 * s2);
      return Math.max(0.58, 0.96 + 0.04 * s2 - sag * 0.72);
    }

    const cachedVirtualIntensities = new Float32Array(VIRTUAL_LIGHT_DEFS.length);
    const scoredLightPool = [];
    for (let i = 0; i < VIRTUAL_LIGHT_DEFS.length; i++) {
      scoredLightPool.push({ def: VIRTUAL_LIGHT_DEFS[i], intensity: 0, score: 0, idx: i });
    }
    const activeScoredLights = [];
    function compareScoredLights(a, b) {
      return b.score - a.score;
    }

    function updateLightPool(dt, playerPos, playerForward) {
      clockTime += dt;
      let dipMul = 1.0;
      if (voltageDipTimer > 0) {
        voltageDipTimer = Math.max(0, voltageDipTimer - dt);
        const u = 1.0 - voltageDipTimer / voltageDipDuration;
        dipMul = evalVoltageDipEnvelope(u);
      }

      const ballastBreath = 1.0 + 0.03 * Math.sin(clockTime * Math.PI * 2 * 0.35);
      const px = playerPos ? playerPos.x : 0;
      const py = playerPos && typeof playerPos.y === "number" ? playerPos.y : 1.62;
      const pz = playerPos ? playerPos.z : 9.8;
      const curRoom = getRoomAt(px, pz, py - 1.62);

      const targetAmbient = powerState.blackout ? 0.012 : powerState.emergencyRed ? 0.030 : 0.045;
      const targetHemi = powerState.blackout ? 0.008 : powerState.emergencyRed ? 0.022 : 0.035;
      ambientLight.intensity += (targetAmbient * dipMul - ambientLight.intensity) * Math.min(1, dt * 6);
      hemiLight.intensity += (targetHemi * dipMul - hemiLight.intensity) * Math.min(1, dt * 6);

      activeScoredLights.length = 0;
      for (let i = 0; i < VIRTUAL_LIGHT_DEFS.length; i++) {
        const ld = VIRTUAL_LIGHT_DEFS[i];
        const baseI = computeVirtualIntensity(ld);
        cachedVirtualIntensities[i] = baseI;
        if (baseI <= 0.005) {
          continue;
        }
        const dx = ld.pos[0] - px;
        const dy = ld.pos[1] - py;
        const dz = ld.pos[2] - pz;
        const distSq = dx * dx + dz * dz + dy * dy * 6.5;
        let score = 100.0 / (1.0 + distSq * 0.14);
        if (ld.zoneId === curRoom.zoneId) {
          score += 22.0;
        }
        if (playerForward) {
          const invD = 1 / Math.max(0.1, Math.sqrt(dx * dx + dz * dz));
          const dot = (dx * playerForward.x + dz * playerForward.z) * invD;
          if (dot > 0) {
            score += dot * 6.0;
          }
        }
        const slot = scoredLightPool[i];
        slot.intensity = baseI;
        slot.score = score;
        activeScoredLights.push(slot);
      }

      activeScoredLights.sort(compareScoredLights);

      for (let s = 0; s < POINT_LIGHT_POOL_SIZE; s++) {
        const pl = pointLightPool[s];
        if (s < activeScoredLights.length) {
          const item = activeScoredLights[s];
          const ld = item.def;
          pl.position.set(ld.pos[0], ld.pos[1], ld.pos[2]);
          const isCorBranch = ld.branch === "corridor" || ld.branch === "farewell";
          const corDimRed = isCorBranch && !(powerState.corridor_lighting && powerState.corridor) && !powerState.blackout;
          const useRed = powerState.emergencyRed && (isCorBranch || ld.branch === "cold_compressor");
          const exitDawn = ld.branch === "exit" && Boolean(powerState.furnaceLit || (doors.D_STAIR_HATCH && doors.D_STAIR_HATCH.open));
          pl.color.setHex(exitDawn ? 0xfff0cc : (useRed ? 0xd62420 : (corDimRed ? 0x961418 : ld.color)));
          pl.distance = exitDawn ? 8.8 : ld.distance;
          let env = (ld.branch === "brazier" || ld.branch === "exit") ? 1.0 : ballastBreath * dipMul;
          if (ld.dyingTube && !powerState.blackout) {
            env *= evalDyingTubeWave(clockTime, item.idx * 2.1);
          }
          pl.intensity = item.intensity * env;
        } else {
          pl.intensity = 0.0;
          pl.position.set(0, -999, 0);
        }
      }

      const corOnNow = powerState.corridor_lighting && powerState.corridor;
      for (let f = 0; f < lampFixtures.length; f++) {
        const lf = lampFixtures[f];
        const b = lf.def.branch;
        if ((b === "corridor" || b === "farewell") && !corOnNow) {
          lf.tube.visible = false;
        } else if (lf.defIndices && lf.defIndices.length > 1) {
          let lit = false;
          for (let di = 0; di < lf.defIndices.length; di++) {
            if (cachedVirtualIntensities[lf.defIndices[di]] > 0.05) {
              lit = true;
              break;
            }
          }
          lf.tube.visible = lit;
        } else {
          lf.tube.visible = cachedVirtualIntensities[lf.defIdx] > 0.05;
        }
      }
    }

    function subtreeHasInteractable(obj) {
      if (obj.userData && obj.userData.interactId) {
        return true;
      }
      for (let i = 0; i < obj.children.length; i++) {
        if (subtreeHasInteractable(obj.children[i])) {
          return true;
        }
      }
      return false;
    }

    function consolidateB2StaticProps() {
      const b2StaticGroup = new THREE.Group();
      b2StaticGroup.name = "B2StaticProps";
      worldGroup.add(b2StaticGroup);
      worldGroup.updateMatrixWorld(true);

      const precompileSet = new Set(precompileTargets);
      const buckets = new Map();
      const toRemove = [];
      const candidateGeoms = new Set();

      for (let gIdx = 0; gIdx < b2StaticPropGroups.length; gIdx++) {
        const entry = b2StaticPropGroups[gIdx];
        const grp = entry.group;
        const skip = entry.skip;
        const children = grp.children.slice();
        for (let c = 0; c < children.length; c++) {
          const child = children[c];
          if (!child.isMesh || !child.visible) {
            continue;
          }
          if (child.children && child.children.length > 0) {
            continue;
          }
          if (Array.isArray(child.material) || !child.material || !child.geometry) {
            continue;
          }
          if (subtreeContainsSkipped(child, skip) || subtreeContainsSkipped(child, precompileSet) || subtreeHasInteractable(child)) {
            continue;
          }
          const cloned = child.geometry.clone();
          cloned.applyMatrix4(child.matrixWorld);
          let matMap = buckets.get(child.material);
          if (!matMap) {
            matMap = {};
            buckets.set(child.material, matMap);
          }
          const bKey = ((child.castShadow ? 2 : 0) | (child.receiveShadow ? 1 : 0)) + "|" + (child.renderOrder || 0);
          if (!matMap[bKey]) {
            matMap[bKey] = {
              mat: child.material,
              castShadow: !!child.castShadow,
              receiveShadow: !!child.receiveShadow,
              renderOrder: child.renderOrder || 0,
              geoms: []
            };
          }
          matMap[bKey].geoms.push(cloned);
          candidateGeoms.add(child.geometry);
          toRemove.push({ parent: grp, child: child });
        }
      }

      for (let r = 0; r < toRemove.length; r++) {
        toRemove[r].parent.remove(toRemove[r].child);
      }

      const stillUsedGeoms = new Set();
      worldGroup.traverse(function (node) {
        if (node.geometry) {
          stillUsedGeoms.add(node.geometry);
        }
      });
      candidateGeoms.forEach(function (geo) {
        if (geo && geo.dispose && !stillUsedGeoms.has(geo)) {
          geo.dispose();
        }
      });

      buckets.forEach(function (matMap) {
        const keys = Object.keys(matMap);
        for (let i = 0; i < keys.length; i++) {
          const b = matMap[keys[i]];
          if (b.geoms.length === 0) {
            continue;
          }
          const merged = mergeGeometryList(THREE, b.geoms, true);
          if (!merged) {
            continue;
          }
          const mesh = new THREE.Mesh(merged, b.mat);
          mesh.castShadow = b.castShadow;
          mesh.receiveShadow = b.receiveShadow;
          mesh.renderOrder = b.renderOrder;
          b2StaticGroup.add(mesh);
        }
      });
    }

    buildRoomSlabsAndThresholds();
    buildWalls();
    buildDoors();
    buildGuardBoothProps();
    buildColdStorageProps();
    buildAutopsyWashProps();
    buildFarewellHallProps();
    buildFurnaceRoomProps();
    buildCorridorAndAtmosphereProps();
    buildB2ArchiveAndB3Props();
    consolidateB2StaticProps();

    worldGroup.updateMatrixWorld(true);
    const interKeys = Object.keys(interactables);
    const tmpBox = new THREE.Box3();
    for (let i = 0; i < interKeys.length; i++) {
      const entry = interactables[interKeys[i]];
      const targetRef = entry.auditTargetMesh || entry.mesh;
      tmpBox.setFromObject(targetRef);
      if (!tmpBox.isEmpty()) {
        tmpBox.getCenter(entry.worldPos);
      } else {
        targetRef.getWorldPosition(entry.worldPos);
      }
    }
    updateFloorVisibility(0.0, 0.0, 9.80);

    const apparitionState = {
      visible: false,
      targetX: -5.40,
      targetY: 0.0,
      targetZ: -5.80,
      opacity: 0.0,
      targetOpacity: 0.0,
      tiltRad: 0.38,
      scale: 1.0,
      targetScale: 1.0,
      lunge: 0.0,
      targetLunge: 0.0,
      lungeBurst: 0.0,
      form: "standing",
      twitch: 0.0,
      targetTwitch: 0.0,
      crouch: 0.0,
      targetCrouch: 0.0,
      flicker: 0.0,
      targetFlicker: 0.0,
      teleportCount: 0,
      teleportTwitch: 0.0,
      walkPhase: 0.0,
      lookAtOverride: null,
      headPitchBias: 0.0
    };
    let sliverDoorId = null;
    const doorSliverState = {
      visible: false,
      retracting: false,
      retractElapsed: 0.0,
      retractDuration: 0.28,
      twitch: 0.0,
      opacity: 1.0
    };
    let portraitGazeState = { active: false, intensity: 0, yaw: 0, pitch: 0 };
    const lastPlayerPos = { x: 0.0, y: 1.62, z: 9.80 };
    const avatarState = {
      x: 0.0,
      y: 0.0,
      z: 9.80,
      yaw: 0.0,
      pitch: 0.0,
      speed: 0.0,
      lightMode: "HALOGEN_ON",
      holdingBreath: false,
      viewingCctv: false,
      breathPhase: 0.0,
      walkPhase: 0.0,
      walkBlend: 0.0,
      lastLensMode: ""
    };

    const b3StokerState = {
      visible: false,
      targetX: -5.40,
      targetY: B3_FLOOR_Y,
      targetZ: -3.20,
      opacity: 0.0,
      targetOpacity: 0.0,
      lunge: 0.0,
      targetLunge: 0.0,
      tiltRad: 0.14,
      walkPhase: 0.0
    };

    const EMPTY_OBJ = {};
    const EMPTY_ARR = [];
    const _lookAtOverrideBuf = { x: 0, y: 1.62, z: 0 };
    const _penDeepest = { collider: null, ox: 0, oz: 0, pen: 0 };
    const _penResult = { total: 0, deepest: null };
    const _ejectResult = { x: 0, z: 0, ejected: false };
    const _overlapCands = [
      { x: 0, z: 0 },
      { x: 0, z: 0 },
      { x: 0, z: 0 },
      { x: 0, z: 0 }
    ];
    const _overlapResult = { x: 0, z: 0, ejected: false };
    const _moveTrials = [
      { x: 0, z: 0 },
      { x: 0, z: 0 },
      { x: 0, z: 0 },
      { x: 0, z: 0 }
    ];
    const _moveStepResult = { x: 0, z: 0, collided: false, ejected: false };
    const _resolveMoveResult = { x: 0, z: 0, collided: false, ejected: false };
    const _guideRawPool = [];
    const _guideTrimPool = [];
    let _crimsonLastIntensity = -1;
    let _crimsonLastAlarm = false;
    let _crimsonLastNightmare = false;

    function applyAvatarPose() {
      if (!playerAvatarRig || !playerAvatar) {
        return;
      }
      const curRoom = getRoomAt(avatarState.x, avatarState.z, avatarState.y);
      const inGuardBooth = Boolean(curRoom && (curRoom.zoneId === "guard_booth" || curRoom.id === "guard_booth"));
      const seatedAtBoothCctv = Boolean(avatarState.viewingCctv && inGuardBooth);

      if (seatedAtBoothCctv) {
        const seatBreathAmp = avatarState.holdingBreath ? 0.002 : 0.0055;
        const seatBreath = Math.sin(avatarState.breathPhase) * seatBreathAmp;
        const torsoLean = (avatarState.holdingBreath ? 0.23 : 0.16) + seatBreath * 1.6;
        const seatHeadPitch = avatarState.holdingBreath ? -0.02 : 0.06;
        const seatHeadYaw = Math.sin(avatarState.breathPhase * 0.45) * (avatarState.holdingBreath ? 0.008 : 0.022);
        const rightArmPitch = (avatarState.holdingBreath ? -0.86 : -0.84) - torsoLean;
        const leftArmPitch = (avatarState.holdingBreath ? -1.00 : -0.96) - torsoLean;

        playerAvatar.position.set(BOOTH_CHAIR_POS_X, BOOTH_SEATED_Y_OFFSET, BOOTH_CHAIR_POS_Z);
        playerAvatar.rotation.y = BOOTH_CHAIR_YAW + Math.PI;

        playerAvatarRig.upperBodyPivot.position.set(0, 0.92 + seatBreath, 0);
        playerAvatarRig.upperBodyPivot.rotation.set(torsoLean, 0, 0);

        playerAvatarRig.headPivot.rotation.set(seatHeadPitch, seatHeadYaw, 0);

        playerAvatarRig.rightArmPivot.rotation.set(rightArmPitch, 0.06, avatarState.holdingBreath ? -0.29 : -0.27);
        playerAvatarRig.leftArmPivot.rotation.set(leftArmPitch, -0.16, avatarState.holdingBreath ? -0.06 : -0.04);

        playerAvatarRig.leftLegPivot.rotation.set(-1.50, 0.06, 0);
        playerAvatarRig.rightLegPivot.rotation.set(-1.50, -0.06, 0);
        playerAvatarRig.leftKneePivot.rotation.set(1.50, 0, 0);
        playerAvatarRig.rightKneePivot.rotation.set(1.50, 0, 0);
      } else {
        playerAvatar.position.set(avatarState.x, avatarState.y || 0.0, avatarState.z);
        playerAvatar.rotation.y = avatarState.yaw + Math.PI;

        const wb = avatarState.walkBlend;
        const stride = Math.sin(avatarState.walkPhase);
        const bob = Math.abs(stride) * 0.018 * wb;
        const breathAmp = avatarState.holdingBreath ? 0.002 : 0.006;
        const breath = Math.sin(avatarState.breathPhase) * breathAmp;

        const hunch = avatarState.holdingBreath ? 0.16 : (avatarState.viewingCctv ? 0.10 : 0.02);
        playerAvatarRig.upperBodyPivot.position.set(0, 0.92 + breath + bob, 0);
        playerAvatarRig.upperBodyPivot.rotation.set(hunch + wb * 0.05, -stride * 0.045 * wb, 0);

        const headPitch = -avatarState.pitch * 0.55 + (avatarState.viewingCctv ? 0.12 : 0.0) - (avatarState.holdingBreath ? 0.06 : 0.0);
        playerAvatarRig.headPivot.rotation.set(Math.max(-0.72, Math.min(0.68, headPitch)), Math.sin(avatarState.breathPhase * 0.45) * 0.025, 0);

        if (avatarState.viewingCctv) {
          playerAvatarRig.rightArmPivot.rotation.set(-0.48, 0.12, -0.06);
          playerAvatarRig.leftArmPivot.rotation.set(-0.46, -0.14, 0.10);
        } else if (avatarState.lightMode !== "OFF") {
          const aimX = Math.max(-1.45, Math.min(-0.22, -0.78 - avatarState.pitch * 0.48));
          playerAvatarRig.rightArmPivot.rotation.set(aimX + stride * 0.05 * wb, 0.14, -0.08);
          if (avatarState.holdingBreath) {
            playerAvatarRig.leftArmPivot.rotation.set(-0.62, -0.22, 0.18);
          } else {
            playerAvatarRig.leftArmPivot.rotation.set(-0.10 - stride * 0.42 * wb, -0.04, 0.06);
          }
        } else {
          playerAvatarRig.rightArmPivot.rotation.set(-0.12 + stride * 0.40 * wb, 0.04, -0.06);
          if (avatarState.holdingBreath) {
            playerAvatarRig.leftArmPivot.rotation.set(-0.62, -0.22, 0.18);
          } else {
            playerAvatarRig.leftArmPivot.rotation.set(-0.10 - stride * 0.42 * wb, -0.04, 0.06);
          }
        }

        playerAvatarRig.leftLegPivot.rotation.set(stride * 0.48 * wb, 0, 0);
        playerAvatarRig.rightLegPivot.rotation.set(-stride * 0.48 * wb, 0, 0);
        playerAvatarRig.leftKneePivot.rotation.set(0, 0, 0);
        playerAvatarRig.rightKneePivot.rotation.set(0, 0, 0);
      }

      if (M.avatarTorchLens && avatarState.lastLensMode !== avatarState.lightMode) {
        avatarState.lastLensMode = avatarState.lightMode;
        if (avatarState.lightMode === "UV_ON") {
          M.avatarTorchLens.color.setHex(0xdcb8ff);
          M.avatarTorchLens.emissive.setHex(0x9b56ff);
          M.avatarTorchLens.emissiveIntensity = 2.05;
        } else if (avatarState.lightMode === "OFF") {
          M.avatarTorchLens.color.setHex(0x282d32);
          M.avatarTorchLens.emissive.setHex(0x0a0c0e);
          M.avatarTorchLens.emissiveIntensity = 0.08;
        } else {
          M.avatarTorchLens.color.setHex(0xfff2cc);
          M.avatarTorchLens.emissive.setHex(0xffd892);
          M.avatarTorchLens.emissiveIntensity = 1.85;
        }
      }
    }

    function setPlayerAvatarPose(pose) {
      if (!pose) {
        return;
      }
      if (typeof pose.x === "number") {
        avatarState.x = pose.x;
      }
      if (typeof pose.y === "number") {
        avatarState.y = pose.y;
      }
      if (typeof pose.z === "number") {
        avatarState.z = pose.z;
      }
      if (typeof pose.yaw === "number") {
        avatarState.yaw = pose.yaw;
      }
      if (typeof pose.pitch === "number") {
        avatarState.pitch = Math.max(-1.15, Math.min(1.15, pose.pitch));
      }
      if (typeof pose.speed === "number") {
        avatarState.speed = Math.max(0, pose.speed);
      }
      if (typeof pose.lightMode === "string") {
        avatarState.lightMode = pose.lightMode;
      }
      if (typeof pose.holdingBreath === "boolean") {
        avatarState.holdingBreath = pose.holdingBreath;
      }
      if (typeof pose.viewingCctv === "boolean") {
        avatarState.viewingCctv = pose.viewingCctv;
      }
      applyAvatarPose();
      updateFloorVisibility(avatarState.x, avatarState.y || 0, avatarState.z);
    }

    function setDoorState(doorId, patch) {
      const d = doors[doorId];
      if (!d) {
        return null;
      }
      const p = patch || {};
      if (typeof p.locked === "boolean") {
        d.locked = p.locked;
      }
      if (typeof p.bolted === "boolean") {
        d.bolted = p.bolted;
      }
      if (typeof p.halfOpen === "boolean") {
        d.halfOpen = p.halfOpen;
      }
      if (typeof p.open === "boolean") {
        d.open = p.open;
        if (d.open || p.halfOpen !== true) {
          d.halfOpen = false;
        }
        d.targetProgress = d.open ? 1.0 : d.halfOpen ? 0.45 : 0.0;
        d.collider.active = !d.open;
      } else if (d.halfOpen) {
        d.targetProgress = 0.45;
      }
      if (p.instant) {
        d.progress = d.targetProgress;
        applyDoorTransform(d);
      }
      if (doorId === "D_STAIR_HATCH" && interactables.stair_exit) {
        interactables.stair_exit.enabled = Boolean(d.open || !d.locked);
      }
      return d;
    }

    function applyDoorTransform(d) {
      const baseY = typeof d.spec.y === "number" ? d.spec.y : 0;
      if (d.spec.isShutter && d.shutterCurtain) {
        const sy = Math.max(0.06, 1.0 - d.progress * 0.94);
        d.shutterCurtain.scale.y = sy;
        d.shutterCurtain.position.y = baseY + d.spec.height - d.spec.height * sy * 0.5;
      } else {
        let crackRad = 0;
        if (!d.open && d.progress < 0.05 && sliverDoorId === d.id) {
          if (doorSliverState.retracting) {
            const ru = Math.min(1, doorSliverState.retractElapsed / Math.max(0.01, doorSliverState.retractDuration));
            crackRad = 0.14 * Math.max(0, 1.0 - ru);
          } else {
            crackRad = 0.14;
          }
        }
        for (let k = 0; k < d.pivots.length; k++) {
          const sign = d.pivots[k].openAngle >= 0 ? 1 : -1;
          d.pivots[k].pivot.rotation.y = d.pivots[k].openAngle * d.progress + (k === 0 ? sign * crackRad : 0);
        }
      }
      if ((d.id === "D_B2_ELEVATOR" || d.id === "D_B3_ELEVATOR") && (elevatorState.moving || d.locked)) {
        d.collider.active = true;
      } else {
        d.collider.active = d.progress < 0.62;
      }
    }

    function toggleDoor(doorId) {
      const d = doors[doorId];
      if (!d || d.locked || d.bolted) {
        return false;
      }
      setDoorState(doorId, { open: !d.open });
      return true;
    }

    function getDoorState(doorId) {
      const d = doors[doorId];
      if (!d) {
        return null;
      }
      return {
        id: d.id,
        open: d.open,
        locked: d.locked,
        bolted: d.bolted,
        progress: d.progress
      };
    }

    function setDrawerPull(drawerId, targetPull, instant) {
      const d = drawers[drawerId];
      if (!d) {
        return;
      }
      const clamped = Math.max(0, Math.min(1.38, targetPull));
      d.pullTarget = clamped;
      if (instant) {
        d.pullCurrent = clamped;
        d.trayGroup.position.z = clamped;
        if (d.corpseRig && !inPrecompileMode) {
          d.corpseRig.group.visible = clamped > 0.01 || d.sitUpFactor > 0.01;
        }
      }
    }

    function getDrawer(drawerId) {
      return drawers[drawerId] || null;
    }

    function setDrawerCorpseState(drawerId, stateObj) {
      const d = drawers[drawerId];
      if (!d || !stateObj) {
        return;
      }
      if (typeof stateObj.breathPhase === "number") {
        d.breathPhase = stateObj.breathPhase;
      }
      if (typeof stateObj.twitch === "number") {
        d.twitch = stateObj.twitch;
      }
      if (typeof stateObj.headTiltDeg === "number") {
        d.headTiltDeg = stateObj.headTiltDeg;
      }
      if (typeof stateObj.sitUpFactor === "number") {
        d.sitUpFactor = Math.max(0, Math.min(1, stateObj.sitUpFactor));
      }
      if (typeof stateObj.bangShake === "number") {
        d.bangShake = Math.max(0, stateObj.bangShake);
      }
    }

    function triggerDrawerRimScare(drawerId, active) {
      const d = drawers[drawerId];
      if (!d || !d.rimFingers) {
        return;
      }
      d.rimFingers.visible = !!active;
    }

    function setPeepSlotOpen(open, showEye) {
      peepOpenTarget = open ? 1 : 0;
      if (peepEyeMesh) {
        peepEyeMesh.visible = !!showEye;
      }
    }

    function triggerStalkerLunge(strength) {
      const amp = typeof strength === "number" ? Math.max(0.2, Math.min(1.5, strength)) : 1.0;
      apparitionState.lungeBurst = Math.max(apparitionState.lungeBurst, amp);
    }

    function setApparitionState(cfg) {
      if (!apparitionMesh || !cfg) {
        return;
      }
      const wasVisible = apparitionState.visible;
      if (typeof cfg.visible === "boolean") {
        apparitionState.visible = cfg.visible;
        apparitionMesh.visible = cfg.visible;
      }
      const rawScale = typeof cfg.lungeScale === "number" ? cfg.lungeScale : (typeof cfg.scale === "number" ? cfg.scale : 1.0);
      const sc = Math.max(0.82, Math.min(1.22, rawScale));
      apparitionState.targetScale = sc;
      if (!wasVisible || cfg.instant) {
        apparitionState.scale = sc;
        apparitionMesh.scale.setScalar(sc);
      }
      const posObj = cfg.position || cfg.pos;
      const nextX = typeof cfg.x === "number" ? cfg.x : (posObj && typeof posObj.x === "number" ? posObj.x : apparitionState.targetX);
      const nextY = typeof cfg.y === "number" ? cfg.y : (posObj && typeof posObj.y === "number" ? posObj.y : 0.0);
      const nextZ = typeof cfg.z === "number" ? cfg.z : (posObj && typeof posObj.z === "number" ? posObj.z : apparitionState.targetZ);
      apparitionState.targetX = nextX;
      apparitionState.targetY = nextY;
      apparitionState.targetZ = nextZ;
      if (!wasVisible || cfg.instant) {
        apparitionMesh.position.set(nextX, nextY, nextZ);
      }
      if (typeof cfg.opacity === "number") {
        const clamped = Math.max(0, Math.min(1, cfg.opacity));
        apparitionState.targetOpacity = clamped;
        if (!wasVisible || cfg.instant || clamped === 0) {
          apparitionState.opacity = clamped;
        }
        if (clamped <= 0.02 && cfg.visible !== true) {
          apparitionState.visible = false;
          apparitionMesh.visible = false;
        }
      }
      if (typeof cfg.lunge === "number") {
        apparitionState.targetLunge = Math.max(0, Math.min(1.2, cfg.lunge));
        if (!wasVisible || cfg.instant) {
          apparitionState.lunge = apparitionState.targetLunge;
        }
      } else if (rawScale > 1.05) {
        apparitionState.targetLunge = Math.min(1.0, (rawScale - 1.0) * 4.5);
        if (!wasVisible || cfg.instant) {
          apparitionState.lunge = apparitionState.targetLunge;
        }
      } else if (!wasVisible) {
        apparitionState.targetLunge = 0;
        apparitionState.lunge = 0;
      }
      if (cfg.form === "lunge" || cfg.form === "standing") {
        apparitionState.form = cfg.form;
      } else if (!wasVisible || cfg.visible === false) {
        apparitionState.form = "standing";
      }
      if (typeof cfg.twitch === "number") {
        const tw = Math.max(0, Math.min(1, cfg.twitch));
        apparitionState.targetTwitch = tw;
        if (!wasVisible || cfg.instant || tw > apparitionState.twitch) {
          apparitionState.twitch = tw;
        }
      } else if (!wasVisible || cfg.visible === false) {
        apparitionState.targetTwitch = 0;
        apparitionState.twitch = 0;
      }
      if (typeof cfg.crouch === "number") {
        const cr = Math.max(0, Math.min(1, cfg.crouch));
        apparitionState.targetCrouch = cr;
        if (!wasVisible || cfg.instant) {
          apparitionState.crouch = cr;
        }
      } else if (!wasVisible || cfg.visible === false) {
        apparitionState.targetCrouch = 0;
        apparitionState.crouch = 0;
      }
      if (typeof cfg.flicker === "number") {
        const fl = Math.max(0, Math.min(1, cfg.flicker));
        apparitionState.targetFlicker = fl;
        if (!wasVisible || cfg.instant) {
          apparitionState.flicker = fl;
        }
      } else if (!wasVisible || cfg.visible === false) {
        apparitionState.targetFlicker = 0;
        apparitionState.flicker = 0;
      }
      if (typeof cfg.teleportCount === "number") {
        if (cfg.teleportCount > 0 && cfg.teleportCount !== apparitionState.teleportCount) {
          apparitionState.teleportTwitch = 0.28;
        }
        apparitionState.teleportCount = cfg.teleportCount;
      } else if (cfg.visible === false) {
        apparitionState.teleportCount = 0;
        apparitionState.teleportTwitch = 0;
      }
      if (typeof cfg.tiltRad === "number") {
        apparitionState.tiltRad = Math.max(-0.58, Math.min(0.58, cfg.tiltRad));
      } else if (typeof cfg.tiltDeg === "number") {
        apparitionState.tiltRad = Math.max(-0.58, Math.min(0.58, (cfg.tiltDeg * Math.PI) / 180));
      }
      if (cfg.lookAtLock && cfg.lookAtPos && typeof cfg.lookAtPos.x === "number" && typeof cfg.lookAtPos.z === "number") {
        _lookAtOverrideBuf.x = cfg.lookAtPos.x;
        _lookAtOverrideBuf.y = typeof cfg.lookAtPos.y === "number" ? cfg.lookAtPos.y : 1.62;
        _lookAtOverrideBuf.z = cfg.lookAtPos.z;
        apparitionState.lookAtOverride = _lookAtOverrideBuf;
      } else if (cfg.lookAtLock === false || cfg.visible === false || !cfg.lookAtLock) {
        apparitionState.lookAtOverride = null;
      }
      apparitionState.headPitchBias = typeof cfg.headPitchBias === "number" ? Math.max(-0.65, Math.min(0.45, cfg.headPitchBias)) : 0.0;
      const aimPos = apparitionState.lookAtOverride || cfg.lookAtPos || lastPlayerPos;
      if (aimPos && typeof aimPos.x === "number" && typeof aimPos.z === "number") {
        apparitionMesh.rotation.y = Math.atan2(aimPos.x - apparitionMesh.position.x, aimPos.z - apparitionMesh.position.z);
        apparitionMesh.rotation.z = 0;
      }
      if (stalkerRig) {
        if (stalkerRig.upperPivot && !apparitionState.visible) {
          stalkerRig.upperPivot.visible = true;
          stalkerRig.upperPivot.position.set(0, 0, 0);
        }
        if (stalkerRig.standingGroup && stalkerRig.lungeGroup && !inPrecompileMode) {
          const useLungeNow = apparitionState.form === "lunge" || Math.max(apparitionState.lunge, apparitionState.targetLunge) > 0.25;
          stalkerRig.standingGroup.visible = !useLungeNow;
          stalkerRig.lungeGroup.visible = useLungeNow;
        }
        if (stalkerRig.headPivot) {
          stalkerRig.headPivot.rotation.z = apparitionState.tiltRad;
          stalkerRig.headPivot.rotation.x = apparitionState.headPitchBias;
        }
      }
    }

    function setB3StokerState(cfg) {
      if (!b3StokerMesh || !cfg) {
        return;
      }
      const wasVisible = b3StokerState.visible;
      if (typeof cfg.visible === "boolean") {
        b3StokerState.visible = cfg.visible;
        b3StokerMesh.visible = cfg.visible;
      }
      const posObj = cfg.position || cfg.pos;
      const nx = typeof cfg.x === "number" ? cfg.x : (posObj && typeof posObj.x === "number" ? posObj.x : b3StokerState.targetX);
      const ny = typeof cfg.y === "number" ? cfg.y : (posObj && typeof posObj.y === "number" ? posObj.y : b3StokerState.targetY);
      const nz = typeof cfg.z === "number" ? cfg.z : (posObj && typeof posObj.z === "number" ? posObj.z : b3StokerState.targetZ);
      b3StokerState.targetX = nx;
      b3StokerState.targetY = ny;
      b3StokerState.targetZ = nz;
      if (!wasVisible || cfg.instant) {
        b3StokerMesh.position.set(nx, ny, nz);
      }
      if (typeof cfg.opacity === "number") {
        const cl = Math.max(0, Math.min(1, cfg.opacity));
        b3StokerState.targetOpacity = cl;
        if (!wasVisible || cfg.instant || cl === 0) {
          b3StokerState.opacity = cl;
        }
        if (cl <= 0.02 && cfg.visible !== true) {
          b3StokerState.visible = false;
          b3StokerMesh.visible = false;
        }
      }
      if (typeof cfg.lunge === "number") {
        b3StokerState.targetLunge = Math.max(0, Math.min(1.2, cfg.lunge));
        if (!wasVisible || cfg.instant) {
          b3StokerState.lunge = b3StokerState.targetLunge;
        }
      }
      if (typeof cfg.tiltRad === "number") {
        b3StokerState.tiltRad = Math.max(-0.45, Math.min(0.45, cfg.tiltRad));
      }
      const aimPos = cfg.lookAtPos || lastPlayerPos;
      if (aimPos && typeof aimPos.x === "number" && typeof aimPos.z === "number") {
        b3StokerMesh.rotation.y = Math.atan2(aimPos.x - b3StokerMesh.position.x, aimPos.z - b3StokerMesh.position.z);
      }
    }

    function syncElevatorVisuals() {
      if (elevCabGateCol) {
        elevCabGateCol.active = Boolean(elevatorState.moving);
      }
      if (elevCabLightDef) {
        elevCabLightDef.pos[1] = elevatorState.cabY + 2.25;
      }
      if (elevatorCabLamp) {
        elevatorCabLamp.material = elevatorState.powered ? M.lampAmber : M.lampRed;
      }
      if (b3LiftLever) {
        b3LiftLever.rotation.z = elevatorState.powered ? 0.45 : -0.45;
      }
      if (b2ElevCallLed) {
        b2ElevCallLed.material = !elevatorState.powered
          ? M.lampRed
          : (!elevatorState.moving && elevatorState.currentFloor === 0 ? M.lampGreen : M.lampAmber);
      }
      if (b3ElevCallLed) {
        b3ElevCallLed.material = !elevatorState.powered
          ? M.lampRed
          : (!elevatorState.moving && elevatorState.currentFloor === 1 ? M.lampGreen : M.lampAmber);
      }
      if (elevatorInnerGate) {
        const gScale = 0.08 + elevatorState.innerGateProgress * 0.92;
        elevatorInnerGate.scale.z = gScale;
        elevatorInnerGate.position.z = -0.74 * (1.0 - elevatorState.innerGateProgress);
      }
    }

    function setElevatorFloor(targetFloor, instant) {
      const fl = targetFloor === 0 ? 0 : 1;
      elevatorState.targetFloor = fl;
      elevatorState.targetY = fl === 0 ? 0.0 : B3_FLOOR_Y;
      if (instant) {
        elevatorState.currentFloor = fl;
        elevatorState.cabY = elevatorState.targetY;
        elevatorState.moving = false;
        elevatorState.departDelay = 0;
        elevatorState.innerGateProgress = 0;
        if (elevatorCabGroup) {
          elevatorCabGroup.position.y = elevatorState.cabY;
          elevatorCabGroup.updateMatrixWorld(true);
        }
        if (interactables.elevator_controls) {
          interactables.elevator_controls.worldPos.y = elevatorState.cabY + 1.35;
          interactables.elevator_controls.viewStandPos.y = elevatorState.cabY + 1.62;
        }
        if (elevatorState.powered) {
          if (fl === 0) {
            setDoorState("D_B2_ELEVATOR", { locked: false, open: true, instant: true });
            setDoorState("D_B3_ELEVATOR", { locked: true, open: false, instant: true });
          } else {
            setDoorState("D_B3_ELEVATOR", { locked: false, open: true, instant: true });
            setDoorState("D_B2_ELEVATOR", { locked: true, open: false, instant: true });
          }
        } else {
          setDoorState("D_B2_ELEVATOR", { locked: true, open: false, instant: true });
          setDoorState("D_B3_ELEVATOR", { locked: true, open: false, instant: true });
        }
      } else {
        elevatorState.moving = Math.abs(elevatorState.targetY - elevatorState.cabY) > 0.02;
        if (elevatorState.moving) {
          elevatorState.departDelay = 0.20;
          setDoorState("D_B2_ELEVATOR", { open: false, locked: true });
          setDoorState("D_B3_ELEVATOR", { open: false, locked: true });
        }
      }
      syncElevatorVisuals();
      updateFloorVisibility(lastPlayerPos.x, (lastPlayerPos.y || 1.62) - 1.62, lastPlayerPos.z);
      return getElevatorState();
    }

    function setElevatorPowered(powered) {
      elevatorState.powered = !!powered;
      powerState.b3LiftPowered = !!powered;
      if (b3LiftLed) {
        b3LiftLed.material = powered ? M.lampGreen : M.lampRed;
      }
      if (!powered) {
        elevatorState.moving = false;
        elevatorState.departDelay = 0;
        elevatorState.innerGateProgress = 0;
        setDoorState("D_B2_ELEVATOR", { locked: true, open: false, instant: true });
        setDoorState("D_B3_ELEVATOR", { locked: true, open: false, instant: true });
      } else if (!elevatorState.moving) {
        if (elevatorState.currentFloor === 0) {
          setDoorState("D_B2_ELEVATOR", { locked: false, open: true });
          setDoorState("D_B3_ELEVATOR", { locked: true, open: false });
        } else {
          setDoorState("D_B3_ELEVATOR", { locked: false, open: true });
          setDoorState("D_B2_ELEVATOR", { locked: true, open: false });
        }
      }
      syncElevatorVisuals();
    }

    function getElevatorState() {
      return {
        powered: elevatorState.powered,
        currentFloor: elevatorState.currentFloor,
        targetFloor: elevatorState.targetFloor,
        cabY: elevatorState.cabY,
        moving: elevatorState.moving
      };
    }

    function setB3DieselRunning(running) {
      b3DieselRunning = !!running;
      powerState.b3DieselOn = b3DieselRunning;
      if (b3DieselLed) {
        b3DieselLed.material = b3DieselRunning ? M.lampGreen : M.lampRed;
      }
    }

    function setOriginUrnPurged(purged) {
      b3OriginUrnPurged = !!purged;
      powerState.originUrnPurged = b3OriginUrnPurged;
      if (b3OriginUrnMesh) {
        b3OriginUrnMesh.visible = !b3OriginUrnPurged;
      }
      if (b3OriginUrnShards && !inPrecompileMode) {
        b3OriginUrnShards.visible = b3OriginUrnPurged;
      }
    }

    function setZhouRescuedVisual(rescued) {
      if (b3ZhouSilhouette) {
        b3ZhouSilhouette.visible = !rescued;
      }
    }

    function setDrawer07OpenedVisual(opened) {
      if (b3Drawer07Seal) {
        b3Drawer07Seal.visible = !opened;
      }
    }

    function setDoorSliverEye(cfg) {
      if (!doorSliverEyeMesh || !cfg) {
        return;
      }
      const prevDoorId = sliverDoorId;
      const hasVisible = typeof cfg.visible === "boolean";
      const show = hasVisible ? cfg.visible : doorSliverState.visible;
      const wantRetract = Boolean(cfg.retract || cfg.closedShut);
      const targetId = cfg.doorId || prevDoorId || "D_FAREWELL_SOUTH";
      if (typeof cfg.twitch === "number") {
        doorSliverState.twitch = Math.max(0, Math.min(1, cfg.twitch));
      }
      if (typeof cfg.opacity === "number") {
        doorSliverState.opacity = Math.max(0, Math.min(1, cfg.opacity));
      }

      if (wantRetract && (doorSliverEyeMesh.visible || show)) {
        if (!doorSliverEyeMesh.visible && doors[targetId]) {
          sliverDoorId = targetId;
          const dR = doors[targetId];
          const spR = dR.spec;
          if (spR.axis === "z") {
            const sideSignR = spR.x < 0 ? 1 : -1;
            const sliverZR = spR.doubleLeaf ? spR.z + 0.04 : spR.z + spR.width * 0.34;
            doorSliverEyeMesh.position.set(spR.x + sideSignR * 0.14, 1.68, sliverZR);
            doorSliverEyeMesh.rotation.y = sideSignR > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
          } else {
            const sideSignR = spR.z < 0 ? 1 : -1;
            const sliverXR = spR.doubleLeaf ? spR.x + 0.04 : spR.x + spR.width * 0.34;
            doorSliverEyeMesh.position.set(sliverXR, 1.68, spR.z + sideSignR * 0.14);
            doorSliverEyeMesh.rotation.y = sideSignR > 0 ? 0 : Math.PI;
          }
          doorSliverEyeMesh.visible = true;
        }
        doorSliverState.visible = true;
        doorSliverState.retracting = true;
        doorSliverState.retractElapsed = 0.0;
        doorSliverState.retractDuration = 0.28;
        return;
      }

      doorSliverState.retracting = false;
      doorSliverState.retractElapsed = 0.0;
      doorSliverState.visible = show;
      doorSliverEyeMesh.visible = show;
      if (doorPeekerRig && doorPeekerRig.contentPivot) {
        doorPeekerRig.contentPivot.position.set(0, 0, 0);
        doorPeekerRig.contentPivot.rotation.set(0, 0, 0);
      }
      if (M.doorSliverHalfFace) {
        M.doorSliverHalfFace.opacity = doorSliverState.opacity;
      }

      if (show && doors[targetId]) {
        sliverDoorId = targetId;
        const d = doors[targetId];
        const sp = d.spec;
        applyDoorTransform(d);
        if (sp.axis === "z") {
          const sideSign = sp.x < 0 ? 1 : -1;
          const sliverZ = sp.doubleLeaf ? sp.z + 0.04 : sp.z + sp.width * 0.34;
          doorSliverEyeMesh.position.set(sp.x + sideSign * 0.14, 1.68, sliverZ);
          doorSliverEyeMesh.rotation.y = sideSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        } else {
          const sideSign = sp.z < 0 ? 1 : -1;
          const sliverX = sp.doubleLeaf ? sp.x + 0.04 : sp.x + sp.width * 0.34;
          doorSliverEyeMesh.position.set(sliverX, 1.68, sp.z + sideSign * 0.14);
          doorSliverEyeMesh.rotation.y = sideSign > 0 ? 0 : Math.PI;
        }
      } else {
        sliverDoorId = null;
        if (prevDoorId && doors[prevDoorId]) {
          applyDoorTransform(doors[prevDoorId]);
        }
      }
    }

    function setFrostedGlassPalms(cfg) {
      if (!frostedPalmMesh || !cfg) {
        return;
      }
      if (typeof cfg.visible === "boolean") {
        const wasVisible = frostedPalmMesh.visible;
        frostedPalmMesh.visible = cfg.visible;
        if (frostedShadowRig) {
          frostedShadowRig.visible = cfg.visible;
        }
        if (cfg.visible && !wasVisible) {
          frostedSlamState.active = true;
          frostedSlamState.elapsed = 0;
          frostedPalmMesh.position.set(-0.60, 1.72, 0.518);
          frostedPalmMesh.scale.set(1.24, 1.24, 1.0);
          if (frostedBloodStreakMesh) {
            frostedBloodStreakMesh.visible = true;
            frostedBloodStreakMesh.position.set(-0.60, 2.08, 0.526);
            frostedBloodStreakMesh.scale.set(1.0, 0.38, 1.0);
          }
          if (M.frostedBloodStreaks) {
            M.frostedBloodStreaks.opacity = 0.0;
          }
        } else if (!cfg.visible) {
          frostedSlamState.active = false;
          frostedSlamState.elapsed = 0;
          frostedPalmMesh.position.set(-0.60, 1.72, 0.518);
          frostedPalmMesh.scale.set(1.0, 1.0, 1.0);
          if (frostedBloodStreakMesh) {
            frostedBloodStreakMesh.visible = false;
            frostedBloodStreakMesh.position.set(-0.60, 2.08, 0.526);
            frostedBloodStreakMesh.scale.set(1.0, 0.38, 1.0);
          }
          if (M.frostedBloodStreaks) {
            M.frostedBloodStreaks.opacity = 0.0;
          }
        }
      }
      if (typeof cfg.opacity === "number") {
        M.frostedPalms.opacity = Math.max(0, Math.min(1, cfg.opacity));
      }
    }

    function setPortraitMutation(levelOrObj) {
      const isObj = typeof levelOrObj === "object" && levelOrObj !== null;
      let v = 0;
      if (isObj) {
        if (levelOrObj.active === false) {
          v = 0;
        } else if (typeof levelOrObj.intensity === "number") {
          v = levelOrObj.intensity;
        } else if (typeof levelOrObj.level === "number") {
          v = levelOrObj.level <= 0 ? 0 : (levelOrObj.level >= 2 ? 1 : 0.5);
        } else {
          v = 1;
        }
      } else {
        const num = Number(levelOrObj) || 0;
        v = num > 1 ? 1 : num;
      }
      const clamped = Math.max(0, Math.min(1, v));
      portraitGazeState.active = clamped > 0.01;
      portraitGazeState.intensity = clamped;
      if (clamped <= 0.01) {
        portraitGazeState.yaw = 0;
        portraitGazeState.pitch = 0;
        M.farewellPortrait.color.setHex(0xd4d8d4);
        if (farewellPortraitTearsMesh) {
          farewellPortraitTearsMesh.visible = false;
        }
        if (M.portraitCrimsonTears) {
          M.portraitCrimsonTears.opacity = 0.0;
        }
        if (farewellPortraitMesh) {
          farewellPortraitMesh.rotation.set(0, 0, 0);
          if (M.farewellPortrait.map && M.farewellPortrait.map.offset) {
            M.farewellPortrait.map.offset.set(0, 0);
          }
        }
        return;
      }
      if (isObj) {
        if (typeof levelOrObj.gazeYaw === "number") {
          portraitGazeState.yaw = Math.max(-0.45, Math.min(0.45, levelOrObj.gazeYaw));
        }
        if (typeof levelOrObj.gazePitch === "number") {
          portraitGazeState.pitch = Math.max(-0.30, Math.min(0.30, levelOrObj.gazePitch));
        }
      }
      const shade = 0.85 - clamped * 0.35;
      M.farewellPortrait.color.setRGB(shade, shade * (1 - clamped * 0.12), shade * (1 - clamped * 0.15));
      if (farewellPortraitTearsMesh) {
        farewellPortraitTearsMesh.visible = true;
      }
      if (M.portraitCrimsonTears) {
        M.portraitCrimsonTears.opacity = Math.min(0.95, 0.25 + clamped * 0.70);
      }
      if (farewellPortraitMesh) {
        farewellPortraitMesh.rotation.y = portraitGazeState.yaw * 0.18;
        farewellPortraitMesh.rotation.x = portraitGazeState.pitch * 0.14;
        if (M.farewellPortrait.map && M.farewellPortrait.map.offset) {
          M.farewellPortrait.map.offset.set(portraitGazeState.yaw * 0.04, portraitGazeState.pitch * 0.04);
        }
      }
    }

    function setCorridorRulesMutated(mutated) {
      if (corridorRulesMesh) {
        corridorRulesMesh.material = mutated ? corridorRulesMutatedMat : corridorRulesNormalMat;
      }
    }

    function setCorridorMutation(level) {
      const lv = Number(level) || 0;
      setCorridorRulesMutated(lv >= 2);
      if (lv >= 3) {
        powerState.emergencyRed = true;
      }
    }

    function setCorridorSilhouette(cfg) {
      if (!cfg) {
        return;
      }
      const pos = cfg.pos || cfg.position;
      setApparitionState({
        visible: typeof cfg.visible === "boolean" ? cfg.visible : !!cfg.active,
        x: typeof cfg.x === "number" ? cfg.x : (pos ? pos.x : undefined),
        y: 0.0,
        z: typeof cfg.z === "number" ? cfg.z : (pos ? pos.z : undefined),
        lookAtPos: cfg.lookAtPos || cfg.lookAt,
        opacity: typeof cfg.opacity === "number" ? cfg.opacity : (cfg.visible === false ? 0 : 0.96),
        tiltRad: typeof cfg.tiltRad === "number" ? cfg.tiltRad : undefined,
        tiltDeg: typeof cfg.tiltDeg === "number" ? cfg.tiltDeg : (typeof cfg.tiltRad === "number" ? undefined : 26),
        lungeScale: typeof cfg.lungeScale === "number" ? cfg.lungeScale : cfg.scale,
        lunge: typeof cfg.lunge === "number" ? cfg.lunge : undefined,
        form: typeof cfg.form === "string" ? cfg.form : undefined,
        twitch: typeof cfg.twitch === "number" ? cfg.twitch : undefined,
        crouch: typeof cfg.crouch === "number" ? cfg.crouch : undefined,
        flicker: typeof cfg.flicker === "number" ? cfg.flicker : undefined,
        teleportCount: typeof cfg.teleportCount === "number" ? cfg.teleportCount : undefined,
        instant: !!cfg.instant
      });
    }

    function triggerRoomBallastDip(roomId, durationSec) {
      triggerVoltageDip(durationSec);
    }

    function setDoorSliver(cfg) {
      if (!cfg) {
        return;
      }
      setDoorSliverEye({
        visible: typeof cfg.visible === "boolean" ? cfg.visible : !!cfg.active,
        doorId: cfg.doorId,
        opacity: typeof cfg.opacity === "number" ? cfg.opacity : 1.0,
        retract: Boolean(cfg.retract),
        closedShut: Boolean(cfg.closedShut),
        twitch: typeof cfg.twitch === "number" ? cfg.twitch : undefined
      });
    }

    function setFrostedPalms(cfg) {
      if (typeof cfg === "boolean") {
        setFrostedGlassPalms({
          visible: cfg,
          opacity: cfg ? 0.94 : 0
        });
        return;
      }
      if (!cfg) {
        setFrostedGlassPalms({ visible: false, opacity: 0 });
        return;
      }
      setFrostedGlassPalms({
        visible: typeof cfg.visible === "boolean" ? cfg.visible : !!cfg.active,
        opacity: typeof cfg.opacity === "number" ? cfg.opacity : (cfg.active === false || cfg.visible === false ? 0 : 0.94)
      });
    }

    function spawnUvFootprints(cfg) {
      if (!cfg) {
        return;
      }
      const active = typeof cfg.active === "boolean" ? cfg.active : true;
      if (!active) {
        setUvFootprintsVisible(false, 0);
        return;
      }
      if (cfg.playerPos && cfg.playerForward) {
        placeUvFootprintsBehind(cfg.playerPos, cfg.playerForward);
      } else if (Array.isArray(cfg.points) && cfg.points.length > 0) {
        const pts = cfg.points;
        for (let i = 0; i < uvFootprintMeshes.length; i++) {
          const m = uvFootprintMeshes[i];
          if (i < pts.length) {
            const pt = pts[i];
            m.position.set(pt.x, 0.018, pt.z);
            if (typeof pt.yaw === "number") {
              m.rotation.z = pt.yaw + Math.PI;
            } else if (pts.length > 1) {
              const refA = i < pts.length - 1 ? pt : pts[i - 1];
              const refB = i < pts.length - 1 ? pts[i + 1] : pt;
              const vx = refB.x - refA.x;
              const vz = refB.z - refA.z;
              if (Math.hypot(vx, vz) > 1e-4) {
                m.rotation.z = Math.atan2(-vx, -vz);
              }
            }
            m.visible = true;
          } else {
            m.visible = false;
          }
        }
      } else {
        setUvFootprintsVisible(true, 0.95);
      }
    }

    function setColdFrostOverload(active) {
      if (active) {
        setColdTempDisplay(9.9, true);
      } else {
        setColdTempDisplay(-4.0, false);
      }
    }

    function animateDrawerBang(drawerId) {
      setDrawerCorpseState(drawerId || "#04", { bangShake: 1.0 });
    }

    function setSixDrawersGape(active) {
      const target = active ? 0.30 : 0.0;
      const ids = ["drawer_01", "drawer_02", "drawer_03", "drawer_04", "drawer_05", "drawer_06"];
      for (let i = 0; i < ids.length; i++) {
        setDrawerPull(ids[i], target, false);
      }
    }

    function setFurnaceRevoltVisual(cfg) {
      if (!cfg) {
        return;
      }
      setFurnaceState({
        revoltActive: !!cfg.active,
        pilotLit: !!cfg.active || cfg.phase === "IGNITED",
        roaring: cfg.phase === "IGNITED"
      });
    }

    const BREAKER_BRANCH_KEYS = ["booth_lock_cctv", "cold_compressor", "aux_uv_furnace", "corridor_lighting"];

    function syncBreakerLedVisuals() {
      for (let i = 0; i < BREAKER_BRANCH_KEYS.length; i++) {
        const k = BREAKER_BRANCH_KEYS[i];
        if (breakerLeds[k]) {
          breakerLeds[k].material = powerState.blackout
            ? M.lampAmber
            : (powerState[k] ? M.lampGreen : M.lampRed);
        }
      }
    }

    function setBlackout(active) {
      powerState.blackout = !!active;
      syncBreakerLedVisuals();
    }

    function setWreathsBlocked(blocked) {
      farewellWreathsBlocked = !!blocked;
    }

    function setBrazierLit(lit) {
      farewellBrazierLit = !!lit;
      if (farewellBrazierEmbers) {
        farewellBrazierEmbers.visible = farewellBrazierLit;
      }
    }

    function setIntercomRinging(ringing) {
      farewellIntercomRinging = !!ringing;
    }

    function setMedCabinetOpen(open) {
      medCabinetOpen = !!open;
    }

    function setDrainCleared(cleared) {
      if (drainHairClump) {
        drainHairClump.visible = !cleared;
      }
    }

    function setBoothMagLockVisual(active, cooling) {
      if (!boothMagLed) {
        return;
      }
      boothMagLed.material = active ? M.lampRed : cooling ? M.lampAmber : M.lampGreen;
    }

    function setBreakerSwitches(stateObj) {
      if (!stateObj) {
        return;
      }
      for (let i = 0; i < BREAKER_BRANCH_KEYS.length; i++) {
        const k = BREAKER_BRANCH_KEYS[i];
        if (typeof stateObj[k] === "boolean") {
          powerState[k] = stateObj[k];
          if (breakerLevers[k]) {
            breakerLevers[k].rotation.x = stateObj[k] ? -0.35 : 0.35;
          }
        }
      }
      if (typeof stateObj.corridor_lighting === "boolean") {
        powerState.corridor = stateObj.corridor_lighting;
      } else if (typeof stateObj.corridor === "boolean") {
        powerState.corridor_lighting = stateObj.corridor;
        powerState.corridor = stateObj.corridor;
        if (breakerLevers.corridor_lighting) {
          breakerLevers.corridor_lighting.rotation.x = stateObj.corridor ? -0.35 : 0.35;
        }
      }
      if (typeof stateObj.overloaded === "boolean") {
        powerState.blackout = stateObj.overloaded;
      }
      syncBreakerLedVisuals();
    }

    function setPowerState(patch) {
      if (!patch) {
        return;
      }
      const keys = Object.keys(patch);
      for (let i = 0; i < keys.length; i++) {
        if (keys[i] in powerState) {
          powerState[keys[i]] = patch[keys[i]];
        }
      }
      if (typeof patch.corridor_lighting === "boolean") {
        powerState.corridor = patch.corridor_lighting;
      } else if (typeof patch.corridor === "boolean") {
        powerState.corridor_lighting = patch.corridor;
      }
      syncBreakerLedVisuals();
    }

    function setColdTempDisplay(tempC, alarm) {
      powerState.coldAlarm = !!alarm;
      if (coldTempReadout) {
        const sign = tempC >= 0 ? "+" : "";
        coldTempReadout.update(sign + tempC.toFixed(1) + "°C", alarm ? "#ff4438" : "#58ffd8", alarm ? "WARN" : "NORM");
      }
    }

    function spinFreonValve() {
      freonAngleTarget += Math.PI * 1.5;
    }

    function setGurneyPosition(x, z, rotY) {
      if (!gurneyGroup) {
        return;
      }
      gurneyPos.x = x;
      gurneyPos.z = z;
      if (typeof rotY === "number") {
        gurneyPos.rotY = rotY;
      }
      gurneyGroup.position.set(x, 0, z);
      gurneyGroup.rotation.y = gurneyPos.rotY;
      if (gurneyCollider) {
        const halfX = Math.abs(Math.cos(gurneyPos.rotY)) * 0.42 + Math.abs(Math.sin(gurneyPos.rotY)) * 0.96;
        const halfZ = Math.abs(Math.sin(gurneyPos.rotY)) * 0.42 + Math.abs(Math.cos(gurneyPos.rotY)) * 0.96;
        gurneyCollider.minX = x - halfX;
        gurneyCollider.maxX = x + halfX;
        gurneyCollider.minZ = z - halfZ;
        gurneyCollider.maxZ = z + halfZ;
      }
      if (interactables.cold_gurney) {
        interactables.cold_gurney.worldPos.set(x, 0.90, z);
        interactables.cold_gurney.viewStandPos.set(x, 1.62, z);
        const gRoom = getRoomAt(x, z);
        if (gRoom && gRoom.zoneId) {
          interactables.cold_gurney.roomId = gRoom.zoneId;
        }
      }
    }

    function setGurneyLoaded(loaded, drawerId, hasSeal) {
      if (gurneyBodyMesh) {
        gurneyBodyMesh.visible = !!loaded;
      }
      if (gurneySealMesh) {
        gurneySealMesh.visible = !!(loaded && hasSeal);
      }
    }

    function setFurnaceState(cfg) {
      if (!cfg) {
        return;
      }
      if (typeof cfg.doorOpen === "boolean") {
        furnaceDoorOpenTarget = cfg.doorOpen ? 1 : 0;
      }
      if (typeof cfg.pressureMPa === "number" && furnacePressureReadout) {
        const ok = cfg.pressureMPa >= 0.40 && cfg.pressureMPa <= 0.48;
        const sub = typeof cfg.tempC === "number" ? Math.round(cfg.tempC) + "°C" : (ok ? "READY" : "PRESS");
        furnacePressureReadout.update(cfg.pressureMPa.toFixed(2) + " MPa", ok ? "#48ff8a" : "#ff8c42", sub);
        if (typeof cfg.readyToIgnite !== "boolean" && !powerState.furnaceLit) {
          furnaceReadyToIgnite = ok;
        }
      }
      if (typeof cfg.readyToIgnite === "boolean") {
        furnaceReadyToIgnite = cfg.readyToIgnite;
      }
      if (typeof cfg.roaring === "boolean") {
        powerState.furnaceLit = cfg.roaring;
        if (cfg.roaring) {
          furnaceReadyToIgnite = false;
        }
        if (furnaceFireGlow) {
          furnaceFireGlow.visible = cfg.roaring || !!cfg.pilotLit;
        }
      } else if (typeof cfg.pilotLit === "boolean" && furnaceFireGlow) {
        furnaceFireGlow.visible = cfg.pilotLit;
      }
      if (typeof cfg.revoltActive === "boolean" && furnaceRevoltBody) {
        furnaceRevoltBody.visible = cfg.revoltActive;
      }
      if (cfg.spinValveA && furnaceValveAWheel) {
        furnaceValveAWheel.rotation.z += Math.PI * 0.75;
      }
      if (cfg.spinValveB && furnaceValveBWheel) {
        furnaceValveBWheel.rotation.z -= Math.PI * 0.75;
      }
    }

    function setUvCipherText(lines) {
      if (uvCipherPanel) {
        uvCipherPanel.update(lines);
      }
    }

    function setUvFootprintsVisible(visible, opacity) {
      for (let i = 0; i < uvFootprintMeshes.length; i++) {
        uvFootprintMeshes[i].visible = !!visible;
      }
      if (typeof opacity === "number") {
        M.uvFootprintLeft.uniforms.uOpacity.value = opacity;
        M.uvFootprintRight.uniforms.uOpacity.value = opacity;
      }
    }

    function placeUvFootprintsBehind(playerPos, forwardDir) {
      if (!playerPos || !forwardDir || uvFootprintMeshes.length < 2) {
        return;
      }
      const len = Math.hypot(forwardDir.x, forwardDir.z) || 1;
      const fx = forwardDir.x / len;
      const fz = forwardDir.z / len;
      const rx = -fz;
      const rz = fx;
      const angle = Math.atan2(-fx, -fz);
      const count = Math.min(6, uvFootprintMeshes.length);
      for (let i = 0; i < count; i++) {
        const m = uvFootprintMeshes[uvFootprintMeshes.length - 1 - i];
        const distBack = 0.25 + i * 0.42;
        const side = (i % 2 === 0 ? -1 : 1) * 0.12;
        m.position.set(playerPos.x - fx * distBack + rx * side, 0.018, playerPos.z - fz * distBack + rz * side);
        m.rotation.z = angle;
        m.visible = true;
      }
    }

    function updateUvReveal(pos, dir, active, range) {
      const u = materials.sharedUvUniforms;
      if (pos) {
        u.uUvLightPos.value.copy(pos);
      }
      if (dir) {
        u.uUvLightDir.value.copy(dir).normalize();
      }
      if (typeof active === "boolean") {
        u.uUvActive.value = active ? 1.0 : 0.0;
      } else if (typeof active === "number") {
        u.uUvActive.value = active;
      }
      if (typeof range === "number") {
        u.uUvRange.value = range;
      }
    }

    function triggerVoltageDip(durationSec) {
      voltageDipDuration = typeof durationSec === "number" && durationSec > 0.05 ? durationSec : 0.38;
      voltageDipTimer = voltageDipDuration;
    }

    function setPickupVisible(itemId, visible) {
      if (pickups[itemId]) {
        pickups[itemId].visible = !!visible;
      }
    }

    function setInteractableEnabled(interactId, enabled, promptText) {
      const entry = interactables[interactId];
      if (!entry) {
        return;
      }
      entry.enabled = !!enabled;
      if (typeof promptText === "string") {
        entry.promptText = promptText;
      }
    }

    function resolveInteractableMeta(obj) {
      let cur = obj;
      while (cur) {
        if (cur.userData && cur.userData.interactId && interactables[cur.userData.interactId]) {
          return interactables[cur.userData.interactId];
        }
        cur = cur.parent;
      }
      return null;
    }

    function hasLineOfSight(origin, target, ignoreColliderIds) {
      const dx = target.x - origin.x;
      const dy = target.y - origin.y;
      const dz = target.z - origin.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < 1e-5) {
        return true;
      }
      const ndx = dx / dist;
      const ndy = dy / dist;
      const ndz = dz / dist;
      const ignore = ignoreColliderIds || EMPTY_ARR;

      for (let i = 0; i < losColliders.length; i++) {
        const c = losColliders[i];
        if (!c.active || !c.blocksLOS) {
          continue;
        }
        if (ignore.length > 0 && ignore.indexOf(c.id) !== -1) {
          continue;
        }
        if (rayIntersectsAABB(origin.x, origin.y, origin.z, ndx, ndy, ndz, dist, c)) {
          return false;
        }
      }
      return true;
    }

    function collidesAt(x, z, radius, feetY) {
      const fy = typeof feetY === "number" ? feetY : 0;
      for (let i = 0; i < moveColliders.length; i++) {
        const c = moveColliders[i];
        if (!c.active || !c.blocksMove) {
          continue;
        }
        if (c.maxY < fy + 0.25 || c.minY > fy + 1.75) {
          continue;
        }
        if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ) {
          return true;
        }
      }
      return false;
    }

    function computePenetration(x, z, radius, feetY) {
      const fy = typeof feetY === "number" ? feetY : 0;
      let total = 0;
      let hasDeepest = false;
      let deepestVal = 0;
      for (let i = 0; i < moveColliders.length; i++) {
        const c = moveColliders[i];
        if (!c.active || !c.blocksMove) {
          continue;
        }
        if (c.maxY < fy + 0.25 || c.minY > fy + 1.75) {
          continue;
        }
        const ox = Math.min(x + radius, c.maxX) - Math.max(x - radius, c.minX);
        const oz = Math.min(z + radius, c.maxZ) - Math.max(z - radius, c.minZ);
        if (ox > 0 && oz > 0) {
          const pen = Math.min(ox, oz);
          total += pen;
          if (pen > deepestVal) {
            deepestVal = pen;
            hasDeepest = true;
            _penDeepest.collider = c;
            _penDeepest.ox = ox;
            _penDeepest.oz = oz;
            _penDeepest.pen = pen;
          }
        }
      }
      _penResult.total = total;
      _penResult.deepest = hasDeepest ? _penDeepest : null;
      return _penResult;
    }

    function ejectFromDoor(doorId, x, z, radius, feetY) {
      const r = typeof radius === "number" ? radius : 0.28;
      const fy = typeof feetY === "number" ? feetY : 0;
      const d = doors[doorId];
      if (!d || !d.collider || !d.collider.active) {
        _ejectResult.x = x;
        _ejectResult.z = z;
        _ejectResult.ejected = false;
        return _ejectResult;
      }
      const c = d.collider;
      if (c.maxY < fy + 0.25 || c.minY > fy + 1.75) {
        _ejectResult.x = x;
        _ejectResult.z = z;
        _ejectResult.ejected = false;
        return _ejectResult;
      }
      if (!(x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ)) {
        _ejectResult.x = x;
        _ejectResult.z = z;
        _ejectResult.ejected = false;
        return _ejectResult;
      }
      const offset = Math.max(0.42, r + 0.14);
      const sp = d.spec;
      if (sp.axis === "x") {
        const side = z >= sp.z ? 1 : -1;
        const candA = sp.z + side * offset;
        const candB = sp.z - side * offset;
        _ejectResult.x = x;
        _ejectResult.ejected = true;
        if (!collidesAt(x, candA, r, fy)) {
          _ejectResult.z = candA;
          return _ejectResult;
        }
        if (!collidesAt(x, candB, r, fy)) {
          _ejectResult.z = candB;
          return _ejectResult;
        }
        _ejectResult.z = candA;
        return _ejectResult;
      }
      const sideX = x >= sp.x ? 1 : -1;
      const candXA = sp.x + sideX * offset;
      const candXB = sp.x - sideX * offset;
      _ejectResult.z = z;
      _ejectResult.ejected = true;
      if (!collidesAt(candXA, z, r, fy)) {
        _ejectResult.x = candXA;
        return _ejectResult;
      }
      if (!collidesAt(candXB, z, r, fy)) {
        _ejectResult.x = candXB;
        return _ejectResult;
      }
      _ejectResult.x = candXA;
      return _ejectResult;
    }

    function resolveOverlap(x, z, radius, feetY) {
      const r = typeof radius === "number" ? radius : 0.28;
      const fy = typeof feetY === "number" ? feetY : 0;
      let cx = x;
      let cz = z;
      let moved = false;

      for (let iter = 0; iter < 5; iter++) {
        const info = computePenetration(cx, cz, r, fy);
        if (info.total <= 1e-6 || !info.deepest) {
          break;
        }
        const infoTotal = info.total;
        const c = info.deepest.collider;
        if (c.isDoor && c.doorId) {
          const ej = ejectFromDoor(c.doorId, cx, cz, r, fy);
          if (ej.ejected) {
            cx = ej.x;
            cz = ej.z;
            moved = true;
            continue;
          }
        }
        const pad = 0.02;
        _overlapCands[0].x = c.minX - r - pad;
        _overlapCands[0].z = cz;
        _overlapCands[1].x = c.maxX + r + pad;
        _overlapCands[1].z = cz;
        _overlapCands[2].x = cx;
        _overlapCands[2].z = c.minZ - r - pad;
        _overlapCands[3].x = cx;
        _overlapCands[3].z = c.maxZ + r + pad;
        let bestIdx = -1;
        let bestScore = Infinity;
        for (let k = 0; k < 4; k++) {
          const cand = _overlapCands[k];
          const p = computePenetration(cand.x, cand.z, r, fy).total;
          const dist = Math.hypot(cand.x - cx, cand.z - cz);
          const score = p * 100 + dist;
          if (p < infoTotal - 1e-5 && score < bestScore) {
            bestScore = score;
            bestIdx = k;
          }
        }
        if (bestIdx === -1) {
          break;
        }
        cx = _overlapCands[bestIdx].x;
        cz = _overlapCands[bestIdx].z;
        moved = true;
      }
      _overlapResult.x = cx;
      _overlapResult.z = cz;
      _overlapResult.ejected = moved;
      return _overlapResult;
    }

    function resolveMoveStep(x, z, dx, dz, r, fy) {
      let nx = x + dx;
      let nz = z + dz;
      if (!collidesAt(nx, nz, r, fy)) {
        _moveStepResult.x = nx;
        _moveStepResult.z = nz;
        _moveStepResult.collided = false;
        _moveStepResult.ejected = false;
        return _moveStepResult;
      }
      const curPen = computePenetration(x, z, r, fy).total;
      if (curPen > 1e-6) {
        const ej = resolveOverlap(x, z, r, fy);
        const ejX = ej.x;
        const ejZ = ej.z;
        const ejPen = computePenetration(ejX, ejZ, r, fy).total;
        if (ejPen <= 1e-6) {
          _moveStepResult.collided = true;
          _moveStepResult.ejected = true;
          if (!collidesAt(ejX + dx, ejZ + dz, r, fy)) {
            _moveStepResult.x = ejX + dx;
            _moveStepResult.z = ejZ + dz;
            return _moveStepResult;
          }
          if (!collidesAt(ejX + dx, ejZ, r, fy)) {
            _moveStepResult.x = ejX + dx;
            _moveStepResult.z = ejZ;
            return _moveStepResult;
          }
          if (!collidesAt(ejX, ejZ + dz, r, fy)) {
            _moveStepResult.x = ejX;
            _moveStepResult.z = ejZ + dz;
            return _moveStepResult;
          }
          _moveStepResult.x = ejX;
          _moveStepResult.z = ejZ;
          return _moveStepResult;
        }
        _moveTrials[0].x = x + dx;
        _moveTrials[0].z = z + dz;
        _moveTrials[1].x = x + dx;
        _moveTrials[1].z = z;
        _moveTrials[2].x = x;
        _moveTrials[2].z = z + dz;
        _moveTrials[3].x = ejX;
        _moveTrials[3].z = ejZ;
        let bestX = x;
        let bestZ = z;
        let bestPen = curPen;
        for (let t = 0; t < 4; t++) {
          const tp = computePenetration(_moveTrials[t].x, _moveTrials[t].z, r, fy).total;
          if (tp < bestPen - 1e-6) {
            bestPen = tp;
            bestX = _moveTrials[t].x;
            bestZ = _moveTrials[t].z;
          }
        }
        _moveStepResult.x = bestX;
        _moveStepResult.z = bestZ;
        _moveStepResult.collided = true;
        _moveStepResult.ejected = bestPen < curPen - 1e-6;
        return _moveStepResult;
      }
      if (!collidesAt(x + dx, z, r, fy)) {
        nx = x + dx;
        nz = z;
      } else if (!collidesAt(x, z + dz, r, fy)) {
        nx = x;
        nz = z + dz;
      } else {
        nx = x;
        nz = z;
      }
      _moveStepResult.x = nx;
      _moveStepResult.z = nz;
      _moveStepResult.collided = true;
      _moveStepResult.ejected = false;
      return _moveStepResult;
    }

    function resolveMove(x, z, dx, dz, radius, feetY) {
      const r = typeof radius === "number" ? radius : 0.28;
      const fy = typeof feetY === "number" ? feetY : 0;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.22) {
        return resolveMoveStep(x, z, dx, dz, r, fy);
      }
      const steps = Math.ceil(dist / 0.18);
      const sdx = dx / steps;
      const sdz = dz / steps;
      let cx = x;
      let cz = z;
      let anyCollided = false;
      let anyEjected = false;
      for (let s = 0; s < steps; s++) {
        const res = resolveMoveStep(cx, cz, sdx, sdz, r, fy);
        if (res.collided) {
          anyCollided = true;
        }
        if (res.ejected) {
          anyEjected = true;
        }
        const moved = Math.hypot(res.x - cx, res.z - cz);
        cx = res.x;
        cz = res.z;
        if (moved < 1e-5 && res.collided) {
          break;
        }
      }
      _resolveMoveResult.x = cx;
      _resolveMoveResult.z = cz;
      _resolveMoveResult.collided = anyCollided;
      _resolveMoveResult.ejected = anyEjected;
      return _resolveMoveResult;
    }

    const savedPrecompileStates = [];
    function setPrecompileMode(active) {
      inPrecompileMode = !!active;
      if (active) {
        savedPrecompileStates.length = 0;
        for (let i = 0; i < precompileTargets.length; i++) {
          const m = precompileTargets[i];
          savedPrecompileStates.push({ mesh: m, visible: m.visible, frustumCulled: m.frustumCulled });
          m.visible = true;
          m.frustumCulled = false;
        }
      } else {
        for (let i = 0; i < savedPrecompileStates.length; i++) {
          const s = savedPrecompileStates[i];
          s.mesh.visible = s.visible;
          s.mesh.frustumCulled = s.frustumCulled;
        }
        savedPrecompileStates.length = 0;
      }
      updateFloorVisibility(lastPlayerPos.x, (lastPlayerPos.y || 1.62) - 1.62, lastPlayerPos.z);
    }

    function update(dt, context) {
      const step = Math.min(dt || 0.016, 0.05);
      const ctx = context || EMPTY_OBJ;
      if (ctx.playerPos) {
        lastPlayerPos.x = ctx.playerPos.x;
        lastPlayerPos.y = typeof ctx.playerPos.y === "number" ? ctx.playerPos.y : 1.62;
        lastPlayerPos.z = ctx.playerPos.z;
      }
      updateFloorVisibility(lastPlayerPos.x, (lastPlayerPos.y || 1.62) - 1.62, lastPlayerPos.z);

      for (let i = 0; i < doorList.length; i++) {
        const d = doorList[i];
        if (Math.abs(d.progress - d.targetProgress) > 0.001) {
          const diff = d.targetProgress - d.progress;
          const doorSpeed = (d.id === "D_B2_ELEVATOR" || d.id === "D_B3_ELEVATOR") ? 5.2 : 2.8;
          d.progress += Math.sign(diff) * Math.min(Math.abs(diff), step * doorSpeed);
          applyDoorTransform(d);
        }
      }

      if (peepCoverMesh && Math.abs(peepOpenCurrent - peepOpenTarget) > 0.001) {
        peepOpenCurrent += (peepOpenTarget - peepOpenCurrent) * Math.min(1, step * 10);
        peepCoverMesh.position.x = 0.60 + peepOpenCurrent * 0.20;
      }

      if (freonWheelMesh && Math.abs(freonAngleTarget - freonWheelMesh.rotation.z) > 1e-4) {
        freonWheelMesh.rotation.z += (freonAngleTarget - freonWheelMesh.rotation.z) * Math.min(1, step * 6);
      }

      if (medCabinetDoorPivot) {
        const cabTarget = medCabinetOpen ? -1.45 : 0;
        if (Math.abs(cabTarget - medCabinetDoorPivot.rotation.y) > 1e-4) {
          medCabinetDoorPivot.rotation.y += (cabTarget - medCabinetDoorPivot.rotation.y) * Math.min(1, step * 7);
        }
      }

      if (furnaceDoorPivot && Math.abs(furnaceDoorOpenTarget - furnaceDoorCurrent) > 1e-4) {
        furnaceDoorCurrent += (furnaceDoorOpenTarget - furnaceDoorCurrent) * Math.min(1, step * 4.2);
        furnaceDoorPivot.rotation.y = -furnaceDoorCurrent * 1.45;
      }

      if (farewellIntercomHandset) {
        if (farewellIntercomRinging) {
          farewellIntercomHandset.rotation.z = Math.sin(clockTime * 48) * 0.08;
        } else if (farewellIntercomHandset.rotation.z !== 0) {
          farewellIntercomHandset.rotation.z = 0;
        }
      }

      for (let w = 0; w < farewellWreathMeshes.length; w++) {
        const wm = farewellWreathMeshes[w];
        const tx = farewellWreathsBlocked ? wm.blockX : wm.homeX;
        const tz = farewellWreathsBlocked ? wm.blockZ : wm.homeZ;
        if (Math.abs(tx - wm.mesh.position.x) > 1e-4) {
          wm.mesh.position.x += (tx - wm.mesh.position.x) * Math.min(1, step * 4.5);
        }
        if (Math.abs(tz - wm.mesh.position.z) > 1e-4) {
          wm.mesh.position.z += (tz - wm.mesh.position.z) * Math.min(1, step * 4.5);
        }
      }

      for (let i = 0; i < drawerList.length; i++) {
        const dr = drawerList[i];
        if (Math.abs(dr.pullCurrent - dr.pullTarget) > 0.001) {
          dr.pullCurrent += (dr.pullTarget - dr.pullCurrent) * Math.min(1, step * 6.5);
          dr.trayGroup.position.z = dr.pullCurrent;
        }
        if (dr.bangShake > 0.001) {
          dr.bangShake = Math.max(0, dr.bangShake - step * 2.2);
          dr.doorPanel.position.z = 0.03 + Math.sin(clockTime * 68) * 0.012 * dr.bangShake;
          dr.handle.position.z = 0.085 + Math.sin(clockTime * 68) * 0.014 * dr.bangShake;
        } else if (dr.doorPanel.position.z !== 0.03) {
          dr.doorPanel.position.z = 0.03;
          dr.handle.position.z = 0.085;
        }

        const rig = dr.corpseRig;
        const showCorpse = dr.pullCurrent > 0.01 || dr.sitUpFactor > 0.01;
        if (!inPrecompileMode && rig.group.visible !== showCorpse) {
          rig.group.visible = showCorpse;
        }
        if (dr.pullCurrent > 0.05 || dr.sitUpFactor > 0.01) {
          dr.breathPhase += step * 1.4;
          const breathScale = 1.0 + Math.sin(dr.breathPhase) * 0.035 + (dr.twitch > 0 ? Math.sin(clockTime * 35) * 0.025 * dr.twitch : 0);
          rig.shroudMesh.scale.y = breathScale;
          rig.headWrap.rotation.y = (dr.headTiltDeg * Math.PI) / 180;
          if (dr.sitUpFactor > 0.02) {
            rig.upperPivot.visible = true;
            rig.upperPivot.rotation.x = -dr.sitUpFactor * 1.35;
          } else {
            rig.upperPivot.visible = false;
          }
        }
      }

      if (apparitionMesh && apparitionMesh.visible && stalkerRig) {
        const glide = Math.min(1, step * 7.5);
        const prevX = apparitionMesh.position.x;
        const prevY = apparitionMesh.position.y;
        const prevZ = apparitionMesh.position.z;
        apparitionMesh.position.x += (apparitionState.targetX - prevX) * glide;
        apparitionMesh.position.y += (apparitionState.targetY - prevY) * glide;
        apparitionMesh.position.z += (apparitionState.targetZ - prevZ) * glide;
        const moved = Math.hypot(apparitionMesh.position.x - prevX, apparitionMesh.position.z - prevZ);
        apparitionState.walkPhase += step * (2.2 + Math.min(8.0, moved * 26.0));
        apparitionState.opacity += (apparitionState.targetOpacity - apparitionState.opacity) * Math.min(1, step * 9.0);
        apparitionState.scale += (apparitionState.targetScale - apparitionState.scale) * Math.min(1, step * 10.0);
        apparitionState.lungeBurst = Math.max(0, apparitionState.lungeBurst - step * 1.65);
        apparitionState.teleportTwitch = Math.max(0, apparitionState.teleportTwitch - step * 1.4);
        apparitionState.twitch += (apparitionState.targetTwitch - apparitionState.twitch) * Math.min(1, step * 14.0);
        apparitionState.crouch += (apparitionState.targetCrouch - apparitionState.crouch) * Math.min(1, step * 8.5);
        apparitionState.flicker += (apparitionState.targetFlicker - apparitionState.flicker) * Math.min(1, step * 12.0);
        const pDist = Math.hypot(lastPlayerPos.x - apparitionMesh.position.x, lastPlayerPos.z - apparitionMesh.position.z);
        const proxLunge = pDist < 3.8 ? Math.max(0, Math.min(1, (3.8 - pDist) / 2.2)) : 0;
        const desiredLunge = Math.max(apparitionState.targetLunge, proxLunge, apparitionState.lungeBurst);
        apparitionState.lunge += (desiredLunge - apparitionState.lunge) * Math.min(1, step * 12.0);
        apparitionMesh.scale.setScalar(apparitionState.scale);
        const aimNow = apparitionState.lookAtOverride || lastPlayerPos;
        const stalkerTargetYaw = Math.atan2(aimNow.x - apparitionMesh.position.x, aimNow.z - apparitionMesh.position.z);
        apparitionMesh.rotation.y = lerpAngleY(apparitionMesh.rotation.y, stalkerTargetYaw, Math.min(1, step * 11.0));
        apparitionMesh.rotation.z = 0;

        const wSin = Math.sin(apparitionState.walkPhase);
        const lungeVal = Math.min(1.2, apparitionState.lunge);
        const useLungeForm = apparitionState.form === "lunge" || lungeVal > 0.25;
        if (stalkerRig.standingGroup && stalkerRig.lungeGroup && !inPrecompileMode) {
          stalkerRig.standingGroup.visible = !useLungeForm;
          stalkerRig.lungeGroup.visible = useLungeForm;
        }

        const tw = Math.max(0, Math.min(1, Math.max(apparitionState.twitch, apparitionState.teleportTwitch)));
        const cr = Math.max(0, Math.min(1, apparitionState.crouch));
        const fl = Math.max(0, Math.min(1, apparitionState.flicker));

        const swaySlow = Math.sin(clockTime * 1.9) * 0.022;
        const jitterX = swaySlow;
        const jitterZ = Math.cos(clockTime * 1.5) * 0.010;
        const headSnap = Math.sin(clockTime * 2.4) * (0.045 + lungeVal * 0.04);
        const bodySnap = headSnap * 0.35;

        const strobeDim = 1.0;
        if (!inPrecompileMode) {
          stalkerRig.upperPivot.visible = true;
        }

        const crouchDrop = cr * 0.24;
        const baseYBob = Math.sin(clockTime * 2.1) * 0.012 + (moved > 0.002 ? Math.abs(wSin) * 0.010 : 0);
        stalkerRig.upperPivot.position.set(jitterX, baseYBob - crouchDrop, jitterZ);
        stalkerRig.upperPivot.rotation.x = 0.03 + lungeVal * 0.16 + cr * 0.36 + (useLungeForm ? 0.10 : 0);
        stalkerRig.upperPivot.rotation.z = bodySnap + Math.sin(clockTime * 1.3) * 0.014;

        const breathe = 1.0 + Math.sin(clockTime * 1.8) * 0.018;
        if (stalkerRig.gownMesh) {
          stalkerRig.gownMesh.scale.set(breathe, 1.0, 1.0 + lungeVal * 0.14);
        }
        if (stalkerRig.lungeMesh) {
          const lungePulse = 1.0 + Math.sin(clockTime * 3.2) * 0.018 + lungeVal * 0.08;
          stalkerRig.lungeMesh.scale.set(lungePulse, 1.0, 1.0 + lungeVal * 0.22);
        }

        const billow = Math.sin(clockTime * 2.0) * 0.035;
        const veilSpread = 0.025;
        const veilPhaseZ = -0.045;
        if (stalkerRig.veilL && stalkerRig.veilR) {
          stalkerRig.veilL.position.set(-veilSpread, 0.922, veilPhaseZ);
          stalkerRig.veilR.position.set(veilSpread, 0.922, veilPhaseZ);
          stalkerRig.veilL.rotation.y = 0.29 + billow;
          stalkerRig.veilR.rotation.y = -0.29 - billow;
          stalkerRig.veilL.rotation.z = 0;
          stalkerRig.veilR.rotation.z = 0;
        }
        if (stalkerRig.lungeVeilL && stalkerRig.lungeVeilR) {
          const lSpread = veilSpread + 0.015;
          stalkerRig.lungeVeilL.position.set(-lSpread, 0.908, veilPhaseZ + 0.01);
          stalkerRig.lungeVeilR.position.set(lSpread, 0.908, veilPhaseZ + 0.01);
          stalkerRig.lungeVeilL.rotation.y = 0.32 + billow;
          stalkerRig.lungeVeilR.rotation.y = -0.32 - billow;
          stalkerRig.lungeVeilL.rotation.z = 0;
          stalkerRig.lungeVeilR.rotation.z = 0;
        }
        stalkerRig.headPivot.rotation.z = apparitionState.tiltRad + headSnap;
        stalkerRig.headPivot.rotation.x = apparitionState.headPitchBias;
        const showPinpoint = lungeVal > 0.35 || crimsonState.intensity > 0.45 || useLungeForm;
        if (stalkerRig.leftEye && stalkerRig.rightEye) {
          stalkerRig.leftEye.visible = showPinpoint;
          stalkerRig.rightEye.visible = showPinpoint;
        }
        if (stalkerRig.mistPoints && stalkerRig.mistSeeds) {
          const mp = stalkerRig.mistPoints.geometry.attributes.position;
          const mArr = mp.array;
          const mSeeds = stalkerRig.mistSeeds;
          const mCnt = mSeeds.length >> 2;
          for (let mi = 0; mi < mCnt; mi++) {
            const m4 = mi * 4;
            const m3 = mi * 3;
            let my = mArr[m3 + 1] - mSeeds[m4 + 1] * step * 0.55;
            if (my < 0.04) {
              my = 1.12;
            }
            mArr[m3] = mSeeds[m4] + Math.sin(clockTime * 1.9 + mSeeds[m4 + 3]) * 0.06;
            mArr[m3 + 1] = my;
            mArr[m3 + 2] = mSeeds[m4 + 2] + Math.cos(clockTime * 1.6 + mSeeds[m4 + 3]) * 0.05;
          }
          mp.needsUpdate = true;
        }
        const effOp = Math.max(0.02, Math.min(1, apparitionState.opacity * strobeDim));
        const veilOp = Math.min(0.76, (0.38 + tw * 0.26) * effOp);
        if (M.corridorApparition) {
          M.corridorApparition.opacity = effOp;
          M.corridorApparition.emissiveIntensity = 0.28 + crimsonState.intensity * 0.22 + tw * 0.16;
        }
        if (M.corridorApparitionVeil) {
          M.corridorApparitionVeil.opacity = veilOp;
        }
        if (M.corridorApparitionLunge) {
          M.corridorApparitionLunge.opacity = effOp;
          M.corridorApparitionLunge.emissiveIntensity = 0.34 + crimsonState.intensity * 0.26 + lungeVal * 0.16 + tw * 0.18;
        }
        if (M.corridorApparitionLungeVeil) {
          M.corridorApparitionLungeVeil.opacity = veilOp;
        }
        if (M.stalkerEye) {
          M.stalkerEye.emissiveIntensity = showPinpoint ? (0.35 + lungeVal * 0.45) : 0.12;
          M.stalkerEye.emissive.copy(tmpStalkerEyeCold).lerp(tmpStalkerEyeRed, Math.min(1, crimsonState.intensity * 0.85 + lungeVal * 0.55));
        }
        if (M.stalkerShadowPool) {
          M.stalkerShadowPool.opacity = 0.85 * apparitionState.opacity;
        }
      }

      const targetInnerGate = elevatorState.moving ? 1.0 : 0.0;
      if (Math.abs(elevatorState.innerGateProgress - targetInnerGate) > 0.001) {
        const gDiff = targetInnerGate - elevatorState.innerGateProgress;
        elevatorState.innerGateProgress += Math.sign(gDiff) * Math.min(Math.abs(gDiff), step * 6.0);
        if (elevatorInnerGate) {
          elevatorInnerGate.scale.z = 0.08 + elevatorState.innerGateProgress * 0.92;
          elevatorInnerGate.position.z = -0.74 * (1.0 - elevatorState.innerGateProgress);
        }
      }

      if (elevatorState.moving && elevatorCabGroup) {
        if (elevatorState.departDelay > 0) {
          elevatorState.departDelay = Math.max(0, elevatorState.departDelay - step);
        } else {
          const diffY = elevatorState.targetY - elevatorState.cabY;
          const moveStep = elevatorState.speed * step;
          if (Math.abs(diffY) <= moveStep) {
            elevatorState.cabY = elevatorState.targetY;
            elevatorState.currentFloor = elevatorState.targetFloor;
            elevatorState.moving = false;
            if (elevatorState.powered) {
              if (elevatorState.currentFloor === 0) {
                setDoorState("D_B2_ELEVATOR", { locked: false, open: true });
                setDoorState("D_B3_ELEVATOR", { locked: true, open: false });
              } else {
                setDoorState("D_B3_ELEVATOR", { locked: false, open: true });
                setDoorState("D_B2_ELEVATOR", { locked: true, open: false });
              }
            }
            syncElevatorVisuals();
          } else {
            elevatorState.cabY += Math.sign(diffY) * moveStep;
          }
          elevatorCabGroup.position.y = elevatorState.cabY;
          if (elevCabLightDef) {
            elevCabLightDef.pos[1] = elevatorState.cabY + 2.25;
          }
          if (interactables.elevator_controls) {
            interactables.elevator_controls.worldPos.y = elevatorState.cabY + 1.35;
            interactables.elevator_controls.viewStandPos.y = elevatorState.cabY + 1.62;
          }
        }
      }

      if (b3DieselRunning && b3DieselFlywheel) {
        b3DieselFlywheel.rotation.x += step * 8.5;
      }

      if (b3StokerMesh && b3StokerMesh.visible && b3StokerRig) {
        const sGlide = Math.min(1, step * 6.8);
        const spx = b3StokerMesh.position.x;
        const spy = b3StokerMesh.position.y;
        const spz = b3StokerMesh.position.z;
        b3StokerMesh.position.x += (b3StokerState.targetX - spx) * sGlide;
        b3StokerMesh.position.y += (b3StokerState.targetY - spy) * sGlide;
        b3StokerMesh.position.z += (b3StokerState.targetZ - spz) * sGlide;
        const sMoved = Math.hypot(b3StokerMesh.position.x - spx, b3StokerMesh.position.z - spz);
        b3StokerState.walkPhase += step * (2.4 + Math.min(7.5, sMoved * 22.0));
        b3StokerState.opacity += (b3StokerState.targetOpacity - b3StokerState.opacity) * Math.min(1, step * 8.5);
        b3StokerState.lunge += (b3StokerState.targetLunge - b3StokerState.lunge) * Math.min(1, step * 9.0);
        const stokerTargetYaw = Math.atan2(lastPlayerPos.x - b3StokerMesh.position.x, lastPlayerPos.z - b3StokerMesh.position.z);
        b3StokerMesh.rotation.y = lerpAngleY(b3StokerMesh.rotation.y, stokerTargetYaw, Math.min(1, step * 8.5));
        const limpWave = Math.sin(b3StokerState.walkPhase);
        const limpBob = Math.max(0, limpWave) * 0.036 + Math.abs(Math.sin(b3StokerState.walkPhase * 0.5)) * 0.012;
        const limpSway = limpWave * 0.048 + Math.sin(clockTime * 1.4) * 0.012;
        b3StokerRig.bodyPivot.position.set(limpSway * 0.42, limpBob, 0);
        b3StokerRig.bodyPivot.rotation.set(0.05 + b3StokerState.lunge * 0.15, 0, b3StokerState.tiltRad * 0.30 + limpSway);
        if (b3StokerRig.chainPivot) {
          b3StokerRig.chainPivot.rotation.z = -limpSway * 1.45 + Math.sin(clockTime * 2.5) * 0.04;
          b3StokerRig.chainPivot.rotation.x = 0.05 + b3StokerState.lunge * 0.18;
        }
        const sBillow = Math.sin(clockTime * 2.2) * 0.035;
        if (b3StokerRig.veilL && b3StokerRig.veilR) {
          b3StokerRig.veilL.rotation.y = 0.28 + sBillow;
          b3StokerRig.veilR.rotation.y = -0.28 - sBillow;
        }
        const showStokerEyes = b3StokerState.lunge > 0.18 || crimsonState.intensity > 0.35;
        if (b3StokerRig.emberEyeL && b3StokerRig.emberEyeR) {
          b3StokerRig.emberEyeL.visible = showStokerEyes;
          b3StokerRig.emberEyeR.visible = showStokerEyes;
          if (showStokerEyes) {
            const stokerEyeScale = 0.92 + 0.08 * Math.sin(clockTime * 3.1);
            b3StokerRig.emberEyeL.scale.setScalar(stokerEyeScale);
            b3StokerRig.emberEyeR.scale.setScalar(stokerEyeScale);
          }
        }
        const sEffOp = Math.max(0.02, Math.min(1, b3StokerState.opacity));
        if (M.b3StokerCutout) {
          M.b3StokerCutout.opacity = sEffOp;
          M.b3StokerCutout.emissiveIntensity = 0.24 + crimsonState.intensity * 0.26 + b3StokerState.lunge * 0.18;
        }
        if (M.b3StokerVeil) {
          M.b3StokerVeil.opacity = Math.min(0.62, 0.36 * sEffOp);
        }
        if (b3StokerRig.dripPoints && b3StokerRig.dripSeeds) {
          const dp = b3StokerRig.dripPoints.geometry.attributes.position;
          const dArr = dp.array;
          const dSeeds = b3StokerRig.dripSeeds;
          const dCnt = dSeeds.length >> 2;
          for (let di = 0; di < dCnt; di++) {
            const d4 = di * 4;
            const d3 = di * 3;
            let dy = dArr[d3 + 1] - dSeeds[d4 + 1] * step * 0.72;
            if (dy < 0.05) {
              dy = 1.55;
            }
            dArr[d3] = dSeeds[d4] + Math.sin(clockTime * 2.1 + dSeeds[d4 + 3]) * 0.05;
            dArr[d3 + 1] = dy;
            dArr[d3 + 2] = dSeeds[d4 + 2] + Math.cos(clockTime * 1.8 + dSeeds[d4 + 3]) * 0.05;
          }
          dp.needsUpdate = true;
        }
      }

      if (b3VisibleCached && materials.b3WaterColorTex) {
        materials.b3WaterColorTex.offset.x = (clockTime * 0.018) % 1.0;
        materials.b3WaterColorTex.offset.y = (clockTime * 0.012 + Math.sin(clockTime * 0.45) * 0.008) % 1.0;
        if (M.b3FloodWater && M.b3FloodWater.normalScale) {
          const wRipple = 0.42 + 0.06 * Math.sin(clockTime * 1.4);
          M.b3FloodWater.normalScale.set(wRipple, wRipple * 0.88);
        }
      } else if (!b3VisibleCached && materials.puddleWaterColorTex) {
        materials.puddleWaterColorTex.offset.x = (clockTime * 0.006) % 1.0;
        materials.puddleWaterColorTex.offset.y = (Math.sin(clockTime * 0.35) * 0.005) % 1.0;
      }

      if (M.crimsonBeacon) {
        const alarmOn = crimsonState.alarmActive || powerState.emergencyRed || crimsonState.nightmare || !powerState.corridor_lighting;
        const cInt = crimsonState.intensity;
        const bFreq = alarmOn ? 3.2 : 1.4;
        const bWave = 0.5 + 0.5 * Math.sin(clockTime * bFreq);
        M.crimsonBeacon.emissiveIntensity = alarmOn
          ? (0.68 + bWave * (1.42 + cInt * 0.82))
          : (0.18 + cInt * 0.85 + bWave * (0.16 + cInt * 0.42));
      }

      if (M.ignitionReadyLed) {
        if (furnaceReadyToIgnite && !powerState.furnaceLit) {
          const iPulse = 0.5 + 0.5 * Math.sin(clockTime * 4.8);
          M.ignitionReadyLed.emissiveIntensity = 1.35 + iPulse * 1.35;
        } else if (powerState.furnaceLit) {
          M.ignitionReadyLed.emissiveIntensity = 1.10;
        } else {
          M.ignitionReadyLed.emissiveIntensity = 0.32;
        }
      }

      if (M.crimsonEmber) {
        const eBase = powerState.furnaceLit ? 2.45 : (1.15 + crimsonState.intensity * 0.95);
        M.crimsonEmber.emissiveIntensity = eBase + 0.28 * Math.sin(clockTime * 4.2);
      }

      if (M.dawnExitGlow) {
        const exitOpen = Boolean(powerState.furnaceLit || (doors.D_STAIR_HATCH && doors.D_STAIR_HATCH.open));
        M.dawnExitGlow.emissiveIntensity = exitOpen ? (1.85 + 0.25 * Math.sin(clockTime * 2.6)) : 1.25;
      }

      if (M.candleHalo) {
        M.candleHalo.opacity = 0.38 + 0.09 * Math.sin(clockTime * 5.4);
      }

      if (playerAvatarRig) {
        avatarState.breathPhase += step * (avatarState.holdingBreath ? 0.55 : 2.15);
        if (avatarState.speed > 0.1) {
          avatarState.walkPhase += step * Math.min(11.5, 4.2 + avatarState.speed * 2.6);
          const targetWb = Math.min(1.0, avatarState.speed / 2.6);
          avatarState.walkBlend += (targetWb - avatarState.walkBlend) * Math.min(1, step * 10.0);
        } else if (avatarState.walkBlend > 0.001) {
          avatarState.walkBlend = Math.max(0, avatarState.walkBlend - step * 6.5);
        }
        if (playerAvatar.visible || avatarState.viewingCctv) {
          applyAvatarPose();
        }
      }

      if (scene.fog && scene.fog.color) {
        const fogBlend = Math.min(1, crimsonState.intensity * (crimsonState.nightmare ? 1.0 : 0.78) + (crimsonState.alarmActive ? 0.22 : 0));
        if (fogBlend > 0.005) {
          tmpFogColor.copy(baseFogColor).lerp(crimsonState.nightmare ? nightmareFogColor : crimsonFogColor, fogBlend);
          scene.fog.color.lerp(tmpFogColor, Math.min(1, step * 3.5));
        }
      }

      if (dustPoints && dustBasePos && dustPhases) {
        const posAttr = dustPoints.geometry.attributes.position;
        const arr = posAttr.array;
        const count = dustPhases.length >> 1;
        const pFeetY = (lastPlayerPos.y || 1.62) - 1.62;
        const dStart = pFeetY < -2.10 ? 120 : 0;
        const dEnd = !b3VisibleCached ? Math.min(120, count) : count;
        const driftScale = 1.0 + crimsonState.intensity * 0.65;
        for (let d = dStart; d < dEnd; d++) {
          const ph = dustPhases[d * 2];
          const spd = dustPhases[d * 2 + 1] * driftScale;
          const idx3 = d * 3;
          arr[idx3] = dustBasePos[idx3] + Math.sin(clockTime * spd * 0.6 + ph) * 0.24;
          arr[idx3 + 1] = dustBasePos[idx3 + 1] + Math.sin(clockTime * spd * 0.45 + ph * 1.3) * 0.16;
          arr[idx3 + 2] = dustBasePos[idx3 + 2] + Math.cos(clockTime * spd * 0.52 + ph * 0.8) * 0.24;
        }
        posAttr.needsUpdate = true;
      }

      if (emberPoints && emberSeeds) {
        const pEmberRoom = getRoomAt(lastPlayerPos.x, lastPlayerPos.z, (lastPlayerPos.y || 1.62) - 1.62);
        const nearFurnace = !pEmberRoom || pEmberRoom.zoneId === "furnace_room" || pEmberRoom.zoneId === "corridor_b2";
        if (nearFurnace) {
          const ePosAttr = emberPoints.geometry.attributes.position;
          const eArr = ePosAttr.array;
          const eCount = emberSeeds.length >> 2;
          const riseSpeed = (powerState.furnaceLit ? 1.65 : 0.65) + crimsonState.intensity * 0.55;
          for (let e = 0; e < eCount; e++) {
            const idx4 = e * 4;
            const idx3 = e * 3;
            let y = eArr[idx3 + 1] + emberSeeds[idx4 + 1] * riseSpeed * step;
            if (y > 2.55) {
              y = 0.32 + (y - 2.55) * 0.2;
            }
            const ph = emberSeeds[idx4 + 3];
            eArr[idx3] = emberSeeds[idx4] + Math.sin(clockTime * 2.4 + ph + y * 1.8) * 0.16;
            eArr[idx3 + 1] = y;
            eArr[idx3 + 2] = emberSeeds[idx4 + 2] + Math.cos(clockTime * 2.1 + ph) * 0.14;
          }
          ePosAttr.needsUpdate = true;
        }
      }

      if (guideGroup && guideGroup.visible && !inPrecompileMode) {
        if (guideRibbonTex) {
          const scrollRate = guideState.chase ? 3.10 : 1.45;
          guideRibbonTex.offset.y = (guideRibbonTex.offset.y - step * scrollRate) % 1.0;
        }
        if (guideTargetRing) {
          const gScale = 1.0 + (guideState.chase ? 0.14 : 0.08) * Math.sin(clockTime * (guideState.chase ? 6.2 : 2.8));
          guideTargetRing.scale.setScalar(gScale);
        }
      }

      if (hoverHighlightMesh && hoverHighlightMesh.visible && !inPrecompileMode) {
        const dxH = lastPlayerPos.x - hoverHighlightMesh.position.x;
        const dzH = lastPlayerPos.z - hoverHighlightMesh.position.z;
        hoverHighlightMesh.rotation.y = Math.atan2(dxH, dzH);
        const hPulse = 1.0 + 0.08 * Math.sin(clockTime * 5.6);
        const baseS = hoverHighlightMesh.userData.baseScale || 1.0;
        hoverHighlightMesh.scale.setScalar(baseS * hPulse);
        hoverHighlightMesh.material.opacity = 0.28 + 0.16 * Math.sin(clockTime * 5.6);
      }

      if (scanPulseState.active && scanPulseGroup) {
        scanPulseState.elapsed += step;
        const u = scanPulseState.elapsed / scanPulseState.duration;
        if (u >= 1.0) {
          scanPulseState.active = false;
          if (!inPrecompileMode) {
            scanPulseGroup.visible = false;
            for (let sp = 0; sp < scanPingPool.length; sp++) {
              scanPingPool[sp].active = false;
              scanPingPool[sp].mesh.visible = false;
            }
          }
          M.scanPulseRing.opacity = 0.0;
        } else {
          const rad = 0.35 + u * 10.6;
          const fade = Math.pow(1.0 - u, 1.35) * 0.72;
          scanPulseGroup.visible = true;
          scanPulseRingA.scale.setScalar(rad);
          scanPulseRingB.scale.setScalar(Math.max(0.25, rad * 0.82));
          scanPulseRingB.position.y = 0.45 + u * 1.25;
          M.scanPulseRing.opacity = fade;

          let anyPing = false;
          for (let sp = 0; sp < scanPingPool.length; sp++) {
            const slot = scanPingPool[sp];
            if (!slot.active) {
              continue;
            }
            if (rad >= slot.dist) {
              slot.life += step;
              const pu = slot.life / 0.95;
              if (pu >= 1.0) {
                slot.active = false;
                slot.mesh.visible = false;
              } else {
                slot.mesh.visible = true;
                slot.mesh.rotation.y = Math.atan2(lastPlayerPos.x - slot.mesh.position.x, lastPlayerPos.z - slot.mesh.position.z);
                slot.mesh.scale.setScalar(0.85 + pu * 1.35);
                slot.mesh.material.opacity = (1.0 - pu) * 0.82;
                anyPing = true;
              }
            }
          }
          if (!anyPing && scanPingPool.length > 0 && !scanPingPool[0].active) {
            scanPingPool[0].mesh.material.opacity = 0.0;
          }
        }
      }

      if (doorPeekerRig && doorSliverEyeMesh && doorSliverEyeMesh.visible) {
        if (doorSliverState.retracting) {
          doorSliverState.retractElapsed += step;
          const u = Math.min(1.0, doorSliverState.retractElapsed / Math.max(0.01, doorSliverState.retractDuration));
          const yank = 1.0 - Math.pow(1.0 - u, 2.6);
          if (doorPeekerRig.contentPivot) {
            doorPeekerRig.contentPivot.position.set(-0.20 * yank, -0.04 * yank, -0.36 * yank);
            doorPeekerRig.contentPivot.rotation.set(0.08 * yank, -0.35 * yank, -0.14 * yank);
          }
          if (M.doorSliverHalfFace) {
            const fade = u > 0.55 ? Math.max(0, 1.0 - (u - 0.55) / 0.45) : 1.0;
            M.doorSliverHalfFace.opacity = doorSliverState.opacity * fade;
          }
          if (sliverDoorId && doors[sliverDoorId]) {
            applyDoorTransform(doors[sliverDoorId]);
          }
          if (u >= 1.0) {
            const finishedDoorId = sliverDoorId;
            doorSliverState.retracting = false;
            doorSliverState.visible = false;
            doorSliverEyeMesh.visible = false;
            sliverDoorId = null;
            if (doorPeekerRig.contentPivot) {
              doorPeekerRig.contentPivot.position.set(0, 0, 0);
              doorPeekerRig.contentPivot.rotation.set(0, 0, 0);
            }
            if (M.doorSliverHalfFace) {
              M.doorSliverHalfFace.opacity = 1.0;
            }
            if (finishedDoorId && doors[finishedDoorId]) {
              applyDoorTransform(doors[finishedDoorId]);
            }
          }
        } else {
          const dx = lastPlayerPos.x - doorSliverEyeMesh.position.x;
          const dy = (lastPlayerPos.y || 1.62) - doorSliverEyeMesh.position.y;
          const dz = lastPlayerPos.z - doorSliverEyeMesh.position.z;
          const worldYaw = Math.atan2(dx, dz);
          let relYaw = worldYaw - doorSliverEyeMesh.rotation.y;
          while (relYaw > Math.PI) relYaw -= Math.PI * 2;
          while (relYaw < -Math.PI) relYaw += Math.PI * 2;
          const twD = doorSliverState.twitch;
          const creepY = Math.sin(clockTime * 1.9) * 0.008;
          const creepZ = Math.sin(clockTime * 1.2) * 0.006;
          const jx = twD > 0.01 ? (Math.sin(clockTime * 67.0) * 0.022 + Math.cos(clockTime * 103.0) * 0.014) * twD : 0;
          const jy = twD > 0.01 ? Math.sin(clockTime * 83.0) * 0.016 * twD : 0;
          const snapR = twD > 0.01 ? Math.sin(Math.floor(clockTime * 18.0) * 91.7) * 0.16 * twD : 0;
          if (doorPeekerRig.contentPivot) {
            doorPeekerRig.contentPivot.position.set(jx, creepY + jy, creepZ);
            doorPeekerRig.contentPivot.rotation.set(0, Math.max(-0.14, Math.min(0.14, relYaw * 0.25)), snapR);
          }
          if (doorPeekerRig.eyeballPivot) {
            doorPeekerRig.eyeballPivot.rotation.y = Math.max(-0.55, Math.min(0.55, relYaw));
            doorPeekerRig.eyeballPivot.rotation.x = Math.max(-0.35, Math.min(0.35, -Math.atan2(dy, Math.hypot(dx, dz) || 1)));
          }
        }
      }

      if (portraitGazeState.active && farewellPortraitMesh && ctx.playerPos) {
        const dz = ctx.playerPos.z;
        const dx = Math.max(0.6, ctx.playerPos.x - (-12.64));
        const autoYaw = Math.max(-0.45, Math.min(0.45, Math.atan2(dz, dx) * 0.55));
        const targetYaw = portraitGazeState.yaw !== 0 ? portraitGazeState.yaw : autoYaw;
        farewellPortraitMesh.rotation.y += (targetYaw * 0.18 - farewellPortraitMesh.rotation.y) * Math.min(1, step * 4.5);
        if (M.farewellPortrait.map && M.farewellPortrait.map.offset) {
          M.farewellPortrait.map.offset.x = targetYaw * 0.04;
          M.farewellPortrait.map.offset.y = portraitGazeState.pitch * 0.04;
        }
      }

      for (let sb = 0; sb < swayingBanners.length; sb++) {
        const b = swayingBanners[sb];
        b.pivot.rotation.z = Math.sin(clockTime * 1.15 + b.phase) * 0.038 + Math.sin(clockTime * 2.7 + b.phase) * 0.012;
      }
      for (let fl = 0; fl < flickeringFlames.length; fl++) {
        const f = flickeringFlames[fl];
        const flicker = 0.90 + 0.11 * Math.sin(clockTime * 6.5 + f.phase) + 0.05 * Math.sin(clockTime * 11.2 + f.phase * 1.7);
        f.mesh.scale.set(0.93 + (flicker - 0.90) * 0.35, flicker, 0.93 + (flicker - 0.90) * 0.35);
      }

      if (frostedSlamState.active && frostedPalmMesh && frostedPalmMesh.visible) {
        frostedSlamState.elapsed += step;
        const t = frostedSlamState.elapsed;
        const slamT = Math.min(1, t / 0.24);
        const punchEase = 1.0 - Math.pow(1.0 - slamT, 3);
        const sc = 1.24 - 0.24 * punchEase;
        const shudder = t < 0.55 ? Math.sin(t * 84.0) * 0.022 * (1 - t / 0.55) : 0;
        const slideFrac = Math.max(0, Math.min(1, (t - 0.16) / 3.5));
        const slideEase = slideFrac * slideFrac * (3.0 - 2.0 * slideFrac);
        const slide = 0.30 * (0.40 * slideFrac + 0.60 * slideEase);
        frostedPalmMesh.scale.set(sc, sc, 1.0);
        frostedPalmMesh.position.set(-0.60 + shudder, 1.72 - slide, 0.518);
        if (frostedBloodStreakMesh) {
          frostedBloodStreakMesh.visible = true;
          frostedBloodStreakMesh.position.set(-0.60 + shudder * 0.45, 2.08, 0.526);
          frostedBloodStreakMesh.scale.set(1.0 + (sc - 1.0) * 0.45, 0.42 + slideFrac * 0.72, 1.0);
          if (M.frostedBloodStreaks) {
            const impactAlpha = t < 0.14 ? (t / 0.14) * 0.60 : (0.60 + slideFrac * 0.36);
            M.frostedBloodStreaks.opacity = Math.min(0.96, impactAlpha);
            M.frostedBloodStreaks.emissiveIntensity = 0.44 + crimsonState.intensity * 0.36;
          }
        }
        if (frostedShadowRig) {
          frostedShadowRig.position.set(-0.60 + shudder * 0.6, -slide * 0.90, 0.08 + slamT * 0.12);
        }
      }

      updateLightPool(step, ctx.playerPos, ctx.playerForward);
    }

    function runAntiFlickerAudit() {
      let pointLights = 0;
      let spotLights = 0;
      let materialsMissingDummyMaps = 0;
      const checkedMats = new Set();

      scene.traverse(function (obj) {
        if (obj.isPointLight) {
          pointLights++;
        } else if (obj.isSpotLight) {
          spotLights++;
        }
        if (obj.isMesh && obj.material) {
          const list = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (let i = 0; i < list.length; i++) {
            const m = list[i];
            if (!m || checkedMats.has(m)) {
              continue;
            }
            checkedMats.add(m);
            if (m.isMeshStandardMaterial && (!m.normalMap || !m.roughnessMap)) {
              materialsMissingDummyMaps++;
            }
          }
        }
      });

      let overlappingRoomSlabs = 0;
      let overlapAreaM2 = 0;
      let minSlabInset = Infinity;
      for (let i = 0; i < auditFloorSlabs.length; i++) {
        minSlabInset = Math.min(minSlabInset, auditFloorSlabs[i].minInset);
        for (let j = i + 1; j < auditFloorSlabs.length; j++) {
          if (auditFloorSlabs[i].floor !== auditFloorSlabs[j].floor) {
            continue;
          }
          const area = boxOverlap2D(auditFloorSlabs[i], auditFloorSlabs[j], 1e-4);
          if (area > 0) {
            overlappingRoomSlabs++;
            overlapAreaM2 += area;
          }
        }
      }

      let overlappingWallBoxes = 0;
      const wallOverlapPairs = [];
      for (let i = 0; i < auditWallBoxes.length; i++) {
        for (let j = i + 1; j < auditWallBoxes.length; j++) {
          const vol = boxOverlap3D(auditWallBoxes[i], auditWallBoxes[j], 1e-4);
          if (vol > 0) {
            overlappingWallBoxes++;
            wallOverlapPairs.push([auditWallBoxes[i].id, auditWallBoxes[j].id, vol]);
          }
        }
      }

      let minDecalOffset = Infinity;
      for (let i = 0; i < auditDecals.length; i++) {
        minDecalOffset = Math.min(minDecalOffset, auditDecals[i].offset);
      }
      if (!isFinite(minDecalOffset)) {
        minDecalOffset = DECAL_BASE_OFFSET;
      }

      const interactableIds = Object.keys(interactables);
      const doorIds = Object.keys(doors);
      const passed =
        pointLights === POINT_LIGHT_POOL_SIZE &&
        overlappingRoomSlabs === 0 &&
        overlappingWallBoxes === 0 &&
        minSlabInset >= 0.04 - 1e-5 &&
        minDecalOffset >= 0.015 - 1e-5 &&
        materialsMissingDummyMaps === 0;

      return {
        passed: passed,
        pointLights: pointLights,
        spotLights: spotLights,
        roomRectCount: ROOM_BOUNDS.length,
        overlappingRoomSlabs: overlappingRoomSlabs,
        overlapAreaM2: Number(overlapAreaM2.toFixed(6)),
        overlappingWallBoxes: overlappingWallBoxes,
        wallOverlapPairs: wallOverlapPairs,
        minSlabInset: Number(minSlabInset.toFixed(4)),
        minDecalOffset: Number(minDecalOffset.toFixed(4)),
        decalCount: auditDecals.length,
        materialsMissingDummyMaps: materialsMissingDummyMaps,
        interactableCount: interactableIds.length,
        interactableIds: interactableIds,
        colliderCount: colliders.length,
        doorCount: doorIds.length,
        doorIds: doorIds
      };
    }

    function runInteractableRaycastAudit() {
      const prevForceFloors = forceAllFloorsVisible;
      forceAllFloorsVisible = true;
      updateFloorVisibility(0, 0, 0);
      worldGroup.updateMatrixWorld(true);
      const raycaster = new THREE.Raycaster();
      raycaster.far = 2.50;
      const keys = Object.keys(interactables);
      const misses = [];
      let hitCount = 0;
      const dir = new THREE.Vector3();
      const targetCenter = new THREE.Vector3();
      const box = new THREE.Box3();

      for (let i = 0; i < keys.length; i++) {
        const entry = interactables[keys[i]];
        const targetRef = entry.auditTargetMesh || entry.mesh;
        const probeTarget = function (refObj) {
          box.setFromObject(refObj);
          if (!box.isEmpty()) {
            box.getCenter(targetCenter);
          } else {
            refObj.getWorldPosition(targetCenter);
          }
          dir.subVectors(targetCenter, entry.viewStandPos).normalize();
          raycaster.set(entry.viewStandPos, dir);
          const hits = raycaster.intersectObjects(interactableMeshes, true);
          for (let h = 0; h < hits.length; h++) {
            const hit = hits[h];
            const meta = resolveInteractableMeta(hit.object);
            if (!meta || meta.interactId !== entry.interactId) {
              continue;
            }
            if (hit.distance <= entry.maxDist && hasLineOfSight(entry.viewStandPos, hit.point, entry.ignoreColliderIds)) {
              return true;
            }
          }
          return false;
        };
        let matched = probeTarget(targetRef);
        if (!matched && entry.doorId && doors[entry.doorId] && doors[entry.doorId].pivots && doors[entry.doorId].pivots.length > 0) {
          matched = probeTarget(doors[entry.doorId].pivots[0].pivot);
        }
        if (matched) {
          hitCount++;
        } else {
          misses.push(entry.interactId);
        }
      }

      const throughWallProbes = [
        { from: new THREE.Vector3(-5.40, 1.62, -3.80), toId: "drawer_04" },
        { from: new THREE.Vector3(-1.60, 1.62, 6.40), toId: "booth_crt" },
        { from: new THREE.Vector3(2.30, 1.62, -6.20), toId: "cold_freon_valve" },
        { from: new THREE.Vector3(-5.40, 1.62, 2.40), toId: "farewell_brazier" },
        { from: new THREE.Vector3(-5.20, 1.62, -6.40), toId: "furnace_ignition" }
      ];
      let throughWallHits = 0;
      for (let t = 0; t < throughWallProbes.length; t++) {
        const probe = throughWallProbes[t];
        const entry = interactables[probe.toId];
        if (!entry) {
          continue;
        }
        const targetRef = entry.auditTargetMesh || entry.mesh;
        box.setFromObject(targetRef);
        box.getCenter(targetCenter);
        if (hasLineOfSight(probe.from, targetCenter, entry.ignoreColliderIds)) {
          throughWallHits++;
        }
      }

      forceAllFloorsVisible = prevForceFloors;
      updateFloorVisibility(lastPlayerPos.x, (lastPlayerPos.y || 1.62) - 1.62, lastPlayerPos.z);

      return {
        total: keys.length,
        hitCount: hitCount,
        hitRate: keys.length > 0 ? Number((hitCount / keys.length).toFixed(4)) : 1,
        misses: misses,
        throughWallTests: throughWallProbes.length,
        throughWallHits: throughWallHits,
        passed: misses.length === 0 && throughWallHits === 0
      };
    }

    function setCrimsonAtmosphere(cfg) {
      const c = cfg || EMPTY_OBJ;
      if (typeof c.intensity === "number") {
        crimsonState.intensity = Math.max(0, Math.min(1, c.intensity));
      }
      if (typeof c.alarmActive === "boolean") {
        crimsonState.alarmActive = c.alarmActive;
      }
      if (typeof c.nightmare === "boolean") {
        crimsonState.nightmare = c.nightmare;
      }
      const ci = crimsonState.intensity;
      if (
        Math.abs(ci - _crimsonLastIntensity) < 1e-4 &&
        crimsonState.alarmActive === _crimsonLastAlarm &&
        crimsonState.nightmare === _crimsonLastNightmare
      ) {
        return;
      }
      _crimsonLastIntensity = ci;
      _crimsonLastAlarm = crimsonState.alarmActive;
      _crimsonLastNightmare = crimsonState.nightmare;
      const sheenBoost = ci * (crimsonState.nightmare ? 0.42 : 0.28);
      if (M.arterialBlood) {
        M.arterialBlood.emissiveIntensity = 0.34 + sheenBoost;
      }
      if (M.bloodDragTrail) {
        M.bloodDragTrail.emissiveIntensity = 0.38 + sheenBoost;
      }
      if (M.wallScratches) {
        M.wallScratches.emissiveIntensity = 0.36 + sheenBoost;
      }
      if (M.bloodHandprint) {
        M.bloodHandprint.emissiveIntensity = 0.34 + sheenBoost;
      }
      if (M.bloodStreak) {
        M.bloodStreak.emissiveIntensity = 0.28 + sheenBoost;
      }
      if (M.crimsonLiquid) {
        M.crimsonLiquid.emissiveIntensity = 0.38 + sheenBoost;
      }
      if (M.redWax) {
        M.redWax.emissiveIntensity = 0.42 + sheenBoost * 0.65;
      }
      if (M.dustParticle) {
        M.dustParticle.opacity = 0.28 + ci * 0.24;
      }
      if (M.emberParticle) {
        M.emberParticle.opacity = 0.58 + ci * 0.36;
      }
      if (scene.fog && scene.fog.color) {
        const fogBlend = Math.min(1, ci * (crimsonState.nightmare ? 1.0 : 0.78) + (crimsonState.alarmActive ? 0.22 : 0));
        if (fogBlend <= 0.005) {
          scene.fog.color.copy(baseFogColor);
        } else {
          scene.fog.color.copy(baseFogColor).lerp(crimsonState.nightmare ? nightmareFogColor : crimsonFogColor, fogBlend);
        }
      }
    }

    function setGuideVisible(visible) {
      guideState.visible = Boolean(visible);
      if (guideGroup && !inPrecompileMode) {
        guideGroup.visible = guideState.visible && guideState.hasPath;
      }
    }

    function setGuidePath(points, opts) {
      if (!guideGroup || !guideRibbonMesh) {
        return;
      }
      const cfg = opts || EMPTY_OBJ;
      if (typeof cfg.visible === "boolean") {
        guideState.visible = cfg.visible;
      }
      const urgent = Boolean(cfg.urgent);
      const chase = Boolean(cfg.chase);
      if (guideState.urgent !== urgent || guideState.chase !== chase) {
        guideState.urgent = urgent;
        guideState.chase = chase;
        const hex = chase ? 0xff2c3a : (urgent ? 0xffbc52 : 0x44e8c8);
        if (guideRibbonMat) {
          guideRibbonMat.color.setHex(hex);
          guideRibbonMat.opacity = chase ? 0.94 : 0.78;
        }
        if (guideTargetMat) {
          guideTargetMat.color.setHex(hex);
          guideTargetMat.opacity = chase ? 0.78 : 0.56;
        }
      }

      if (!Array.isArray(points) || points.length < 2) {
        guideState.hasPath = false;
        guideRibbonMesh.geometry.setDrawRange(0, 0);
        if (!inPrecompileMode) {
          guideGroup.visible = false;
        }
        return;
      }

      let rawLen = 0;
      let totalLen = 0;
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        if (!pt || typeof pt.x !== "number" || typeof pt.z !== "number") continue;
        const py = typeof pt.y === "number" ? pt.y : 0;
        if (rawLen > 0) {
          const prev = _guideRawPool[rawLen - 1];
          const segL = Math.hypot(pt.x - prev.x, pt.z - prev.z);
          if (segL < 0.05 && Math.abs(py - prev.y) < 0.08) continue;
          totalLen += Math.hypot(segL, py - prev.y);
        }
        let slot = _guideRawPool[rawLen];
        if (!slot) {
          slot = { x: 0, y: 0, z: 0 };
          _guideRawPool[rawLen] = slot;
        }
        slot.x = pt.x;
        slot.y = py;
        slot.z = pt.z;
        rawLen++;
      }

      if (rawLen < 2 || totalLen < 1.35) {
        guideState.hasPath = false;
        guideRibbonMesh.geometry.setDrawRange(0, 0);
        if (!inPrecompileMode) {
          guideGroup.visible = false;
        }
        return;
      }

      const startTrim = Math.min(0.65, totalLen * 0.25);
      let trimLen = 0;
      let accum = 0;
      let started = false;
      for (let i = 1; i < rawLen; i++) {
        const a = _guideRawPool[i - 1];
        const b = _guideRawPool[i];
        const seg = Math.hypot(b.x - a.x, b.z - a.z);
        if (!started) {
          if (accum + seg >= startTrim) {
            const t = seg > 1e-4 ? (startTrim - accum) / seg : 0;
            let s0 = _guideTrimPool[trimLen];
            if (!s0) {
              s0 = { x: 0, y: 0, z: 0 };
              _guideTrimPool[trimLen] = s0;
            }
            s0.x = a.x + (b.x - a.x) * t;
            s0.y = a.y + (b.y - a.y) * t;
            s0.z = a.z + (b.z - a.z) * t;
            trimLen++;
            let s1 = _guideTrimPool[trimLen];
            if (!s1) {
              s1 = { x: 0, y: 0, z: 0 };
              _guideTrimPool[trimLen] = s1;
            }
            s1.x = b.x;
            s1.y = b.y;
            s1.z = b.z;
            trimLen++;
            started = true;
          }
          accum += seg;
        } else {
          let sb = _guideTrimPool[trimLen];
          if (!sb) {
            sb = { x: 0, y: 0, z: 0 };
            _guideTrimPool[trimLen] = sb;
          }
          sb.x = b.x;
          sb.y = b.y;
          sb.z = b.z;
          trimLen++;
        }
      }

      const usePts = trimLen >= 2 ? _guideTrimPool : _guideRawPool;
      const useLen = trimLen >= 2 ? trimLen : rawLen;
      const segCount = Math.min(GUIDE_MAX_SEGS, useLen - 1);
      const posAttr = guideRibbonMesh.geometry.attributes.position;
      const uvAttr = guideRibbonMesh.geometry.attributes.uv;
      const posArr = posAttr.array;
      const uvArr = uvAttr.array;
      const halfW = chase ? 0.17 : 0.14;
      let vDist = 0;

      for (let s = 0; s < segCount; s++) {
        const p0 = usePts[s];
        const p1 = usePts[s + 1];
        const dx = p1.x - p0.x;
        const dz = p1.z - p0.z;
        const len = Math.hypot(dx, dz) || 1e-4;
        const nx = -dz / len;
        const nz = dx / len;
        const y0 = (typeof p0.y === "number" ? p0.y : 0) + 0.038;
        const y1 = (typeof p1.y === "number" ? p1.y : 0) + 0.038;
        const v0 = vDist * 1.15;
        vDist += len;
        const v1 = vDist * 1.15;

        const vo = s * 12;
        posArr[vo] = p0.x - nx * halfW;
        posArr[vo + 1] = y0;
        posArr[vo + 2] = p0.z - nz * halfW;
        posArr[vo + 3] = p0.x + nx * halfW;
        posArr[vo + 4] = y0;
        posArr[vo + 5] = p0.z + nz * halfW;
        posArr[vo + 6] = p1.x - nx * halfW;
        posArr[vo + 7] = y1;
        posArr[vo + 8] = p1.z - nz * halfW;
        posArr[vo + 9] = p1.x + nx * halfW;
        posArr[vo + 10] = y1;
        posArr[vo + 11] = p1.z + nz * halfW;

        const uo = s * 8;
        uvArr[uo] = 0;
        uvArr[uo + 1] = v0;
        uvArr[uo + 2] = 1;
        uvArr[uo + 3] = v0;
        uvArr[uo + 4] = 0;
        uvArr[uo + 5] = v1;
        uvArr[uo + 6] = 1;
        uvArr[uo + 7] = v1;
      }

      posAttr.needsUpdate = true;
      uvAttr.needsUpdate = true;
      guideRibbonMesh.geometry.setDrawRange(0, segCount * 6);

      const endPt = usePts[useLen - 1];
      const tp = cfg.targetPos || null;
      const ringX = tp && typeof tp.standX === "number" ? tp.standX : (endPt ? endPt.x : 0);
      const ringZ = tp && typeof tp.standZ === "number" ? tp.standZ : (endPt ? endPt.z : 0);
      const ringY = tp && typeof tp.standY === "number" ? tp.standY : (endPt && typeof endPt.y === "number" ? endPt.y : 0);
      if (guideTargetRing && guideTargetBeam) {
        guideTargetRing.position.set(ringX, ringY + 0.044, ringZ);
        guideTargetBeam.position.set(ringX, ringY + 0.42, ringZ);
      }

      guideState.hasPath = segCount > 0;
      if (!inPrecompileMode) {
        guideGroup.visible = guideState.visible && guideState.hasPath;
      }
    }

    function setHoveredInteractable(idOrNull) {
      const nextId = typeof idOrNull === "string" && interactables[idOrNull] && interactables[idOrNull].enabled ? idOrNull : null;
      if (nextId === hoveredInteractId) {
        return;
      }
      hoveredInteractId = nextId;
      if (!hoverHighlightMesh) {
        return;
      }
      if (!nextId) {
        if (!inPrecompileMode) {
          hoverHighlightMesh.visible = false;
        }
        return;
      }
      const entry = interactables[nextId];
      const refObj = entry.auditTargetMesh || entry.mesh;
      tmpHoverBox.setFromObject(refObj);
      if (!tmpHoverBox.isEmpty()) {
        tmpHoverBox.getCenter(tmpHoverCenter);
        tmpHoverBox.getSize(tmpHoverSize);
      } else {
        tmpHoverCenter.copy(entry.worldPos);
        tmpHoverSize.set(0.3, 0.3, 0.3);
      }
      const radius = Math.max(0.16, Math.min(0.55, Math.max(tmpHoverSize.x, tmpHoverSize.y, tmpHoverSize.z) * 0.42));
      const hoverFloorBase = tmpHoverCenter.y < -2.10 ? B3_FLOOR_Y : 0;
      hoverHighlightMesh.position.set(tmpHoverCenter.x, Math.max(hoverFloorBase + 0.14, tmpHoverCenter.y), tmpHoverCenter.z);
      hoverHighlightMesh.userData.baseScale = radius / 0.20;
      hoverHighlightMesh.scale.setScalar(hoverHighlightMesh.userData.baseScale);
      if (entry.type === "evidence") {
        hoverHighlightMesh.material.color.setHex(0xff3a4a);
      } else if (entry.type === "exit") {
        hoverHighlightMesh.material.color.setHex(0xffe8a6);
      } else if (entry.type === "door" || entry.type === "drawer") {
        hoverHighlightMesh.material.color.setHex(0xf0b26c);
      } else {
        hoverHighlightMesh.material.color.setHex(0x88e6d4);
      }
      hoverHighlightMesh.visible = true;
    }

    function triggerScanPulse(originPos) {
      if (!scanPulseGroup) {
        return;
      }
      const ox = originPos && typeof originPos.x === "number" ? originPos.x : lastPlayerPos.x;
      const oz = originPos && typeof originPos.z === "number" ? originPos.z : lastPlayerPos.z;
      const oy = originPos && typeof originPos.y === "number" ? originPos.y : ((lastPlayerPos.y || 1.62) - 1.62);
      scanPulseState.active = true;
      scanPulseState.elapsed = 0;
      scanPulseState.originX = ox;
      scanPulseState.originZ = oz;
      scanPulseGroup.position.set(ox, oy + 0.05, oz);
      scanPulseRingA.scale.setScalar(0.35);
      scanPulseRingB.scale.setScalar(0.28);
      scanPulseGroup.visible = true;
      M.scanPulseRing.opacity = 0.72;

      for (let sp = 0; sp < scanPingPool.length; sp++) {
        scanPingPool[sp].active = false;
        scanPingPool[sp].dist = Infinity;
        scanPingPool[sp].life = 0;
        scanPingPool[sp].mesh.visible = false;
      }
      for (let i = 0; i < interKeys.length; i++) {
        const entry = interactables[interKeys[i]];
        if (!entry || !entry.enabled) {
          continue;
        }
        if (Math.abs(entry.worldPos.y - (oy + 1.15)) > 2.60) {
          continue;
        }
        const dist = Math.hypot(entry.worldPos.x - ox, entry.worldPos.z - oz);
        if (dist > 11.2 || dist < 0.25) {
          continue;
        }
        let worstIdx = -1;
        let worstDist = -1;
        for (let k = 0; k < scanPingPool.length; k++) {
          if (!scanPingPool[k].active) {
            worstIdx = k;
            break;
          }
          if (scanPingPool[k].dist > worstDist) {
            worstDist = scanPingPool[k].dist;
            worstIdx = k;
          }
        }
        if (worstIdx !== -1 && (!scanPingPool[worstIdx].active || dist < scanPingPool[worstIdx].dist)) {
          const slot = scanPingPool[worstIdx];
          slot.active = true;
          slot.dist = dist;
          slot.life = 0;
          const pingBase = entry.worldPos.y < -2.10 ? B3_FLOOR_Y : 0;
          slot.mesh.position.set(entry.worldPos.x, Math.max(pingBase + 0.22, entry.worldPos.y), entry.worldPos.z);
          slot.mesh.visible = false;
        }
      }
    }

    function resetTransientVisuals() {
      frostedSlamState.active = false;
      frostedSlamState.elapsed = 0;
      if (frostedPalmMesh) {
        frostedPalmMesh.visible = false;
        frostedPalmMesh.position.set(-0.60, 1.72, 0.518);
        frostedPalmMesh.scale.set(1.0, 1.0, 1.0);
      }
      if (frostedBloodStreakMesh) {
        frostedBloodStreakMesh.visible = false;
        frostedBloodStreakMesh.position.set(-0.60, 2.08, 0.526);
        frostedBloodStreakMesh.scale.set(1.0, 0.38, 1.0);
      }
      if (M.frostedBloodStreaks) {
        M.frostedBloodStreaks.opacity = 0.0;
      }
      if (frostedShadowRig) {
        frostedShadowRig.visible = false;
        frostedShadowRig.position.set(-0.60, 0.0, 0.14);
      }
      if (M.frostedPalms) {
        M.frostedPalms.opacity = 0.86;
      }

      apparitionState.visible = false;
      apparitionState.targetX = -5.40;
      apparitionState.targetY = 0.0;
      apparitionState.targetZ = -5.80;
      apparitionState.opacity = 0.0;
      apparitionState.targetOpacity = 0.0;
      apparitionState.tiltRad = 0.38;
      apparitionState.scale = 1.0;
      apparitionState.targetScale = 1.0;
      apparitionState.lunge = 0.0;
      apparitionState.targetLunge = 0.0;
      apparitionState.lungeBurst = 0.0;
      apparitionState.form = "standing";
      apparitionState.twitch = 0.0;
      apparitionState.targetTwitch = 0.0;
      apparitionState.crouch = 0.0;
      apparitionState.targetCrouch = 0.0;
      apparitionState.flicker = 0.0;
      apparitionState.targetFlicker = 0.0;
      apparitionState.teleportCount = 0;
      apparitionState.teleportTwitch = 0.0;
      apparitionState.walkPhase = 0.0;
      apparitionState.lookAtOverride = null;
      apparitionState.headPitchBias = 0.0;
      if (apparitionMesh) {
        apparitionMesh.visible = false;
        apparitionMesh.position.set(-5.40, 0.0, -5.80);
        apparitionMesh.scale.setScalar(1.0);
        apparitionMesh.rotation.set(0, 0, 0);
      }
      if (stalkerRig) {
        if (stalkerRig.upperPivot) {
          stalkerRig.upperPivot.visible = true;
          stalkerRig.upperPivot.position.set(0, 0, 0);
          stalkerRig.upperPivot.rotation.set(0, 0, 0);
        }
        if (stalkerRig.standingGroup && !inPrecompileMode) {
          stalkerRig.standingGroup.visible = true;
        }
        if (stalkerRig.lungeGroup && !inPrecompileMode) {
          stalkerRig.lungeGroup.visible = false;
        }
      }
      if (M.stalkerEye) {
        M.stalkerEye.emissiveIntensity = 0.72;
        M.stalkerEye.emissive.copy(tmpStalkerEyeCold);
      }
      if (M.stalkerShadowPool) {
        M.stalkerShadowPool.opacity = 0.85;
      }

      const prevSliverDoor = sliverDoorId;
      sliverDoorId = null;
      doorSliverState.visible = false;
      doorSliverState.retracting = false;
      doorSliverState.retractElapsed = 0.0;
      doorSliverState.twitch = 0.0;
      doorSliverState.opacity = 1.0;
      if (doorSliverEyeMesh) {
        doorSliverEyeMesh.visible = false;
      }
      if (doorPeekerRig && doorPeekerRig.contentPivot) {
        doorPeekerRig.contentPivot.position.set(0, 0, 0);
        doorPeekerRig.contentPivot.rotation.set(0, 0, 0);
      }
      if (M.doorSliverHalfFace) {
        M.doorSliverHalfFace.opacity = 1.0;
      }
      if (prevSliverDoor && doors[prevSliverDoor]) {
        applyDoorTransform(doors[prevSliverDoor]);
      }

      peepOpenTarget = 0;
      peepOpenCurrent = 0;
      if (peepCoverMesh) {
        peepCoverMesh.position.x = 0.60;
      }
      if (peepEyeMesh) {
        peepEyeMesh.visible = false;
      }
      if (M.peepSlotEye) {
        M.peepSlotEye.opacity = 1.0;
      }

      setUvFootprintsVisible(false, 0.92);
      setPortraitMutation(0);
      _crimsonLastIntensity = -1;
      setCrimsonAtmosphere({ intensity: 0, alarmActive: false, nightmare: false });
      setHoveredInteractable(null);
      scanPulseState.active = false;
      scanPulseState.elapsed = 0;
      if (scanPulseGroup) {
        scanPulseGroup.visible = false;
      }
      if (M.scanPulseRing) {
        M.scanPulseRing.opacity = 0.0;
      }
      for (let sp = 0; sp < scanPingPool.length; sp++) {
        scanPingPool[sp].active = false;
        scanPingPool[sp].mesh.visible = false;
      }
      voltageDipTimer = 0;
      farewellIntercomRinging = false;
      if (farewellIntercomHandset) {
        farewellIntercomHandset.rotation.z = 0;
      }
      if (furnaceRevoltBody) {
        furnaceRevoltBody.visible = false;
      }
      furnaceReadyToIgnite = false;
      if (M.ignitionReadyLed) {
        M.ignitionReadyLed.emissiveIntensity = 0.35;
      }
      if (interactables.stair_exit) {
        interactables.stair_exit.enabled = Boolean(doors.D_STAIR_HATCH && (doors.D_STAIR_HATCH.open || !doors.D_STAIR_HATCH.locked));
      }
      avatarState.x = 0.0;
      avatarState.y = 0.0;
      avatarState.z = 9.80;
      b3StokerState.visible = false;
      b3StokerState.opacity = 0.0;
      b3StokerState.targetOpacity = 0.0;
      b3StokerState.lunge = 0.0;
      b3StokerState.targetLunge = 0.0;
      if (b3StokerMesh) {
        b3StokerMesh.visible = false;
        b3StokerMesh.position.set(-5.40, B3_FLOOR_Y, -3.20);
      }
      if (M.b3StokerCutout) {
        M.b3StokerCutout.opacity = 0.98;
      }
      if (M.b3StokerVeil) {
        M.b3StokerVeil.opacity = 0.36;
      }
      if (b3StokerRig && b3StokerRig.emberEyeL && b3StokerRig.emberEyeR) {
        b3StokerRig.emberEyeL.visible = false;
        b3StokerRig.emberEyeR.visible = false;
      }
      if (b3StokerRig && b3StokerRig.chainPivot) {
        b3StokerRig.chainPivot.rotation.set(0, 0, 0);
      }
      setB3DieselRunning(false);
      setElevatorPowered(false);
      setElevatorFloor(1, true);
      setOriginUrnPurged(false);
      setZhouRescuedVisual(false);
      setDrawer07OpenedVisual(false);
      lastPlayerPos.x = 0.0;
      lastPlayerPos.y = 1.62;
      lastPlayerPos.z = 9.80;
      avatarState.yaw = 0.0;
      avatarState.pitch = 0.0;
      avatarState.speed = 0.0;
      avatarState.lightMode = "HALOGEN_ON";
      avatarState.holdingBreath = false;
      avatarState.viewingCctv = false;
      avatarState.walkBlend = 0.0;
      avatarState.lastLensMode = "";
      if (playerAvatar && !inPrecompileMode) {
        playerAvatar.visible = false;
      }
      applyAvatarPose();
      updateFloorVisibility(0.0, 0.0, 9.80);
      if (M.corridorApparition) {
        M.corridorApparition.opacity = 0.98;
      }
      if (M.corridorApparitionVeil) {
        M.corridorApparitionVeil.opacity = 0.38;
      }
      if (M.corridorApparitionLunge) {
        M.corridorApparitionLunge.opacity = 0.98;
      }
      if (M.corridorApparitionLungeVeil) {
        M.corridorApparitionLungeVeil.opacity = 0.38;
      }
      if (stalkerRig && stalkerRig.leftEye && stalkerRig.rightEye) {
        stalkerRig.leftEye.visible = false;
        stalkerRig.rightEye.visible = false;
      }

      for (let i = 0; i < drawerList.length; i++) {
        const dr = drawerList[i];
        dr.bangShake = 0;
        dr.twitch = 0;
        dr.headTiltDeg = 0;
        dr.sitUpFactor = 0;
        dr.doorPanel.position.z = 0.03;
        dr.handle.position.z = 0.085;
        if (dr.rimFingers) {
          dr.rimFingers.visible = false;
        }
        if (dr.corpseRig) {
          dr.corpseRig.shroudMesh.scale.y = 1.0;
          dr.corpseRig.headWrap.rotation.y = 0;
          dr.corpseRig.upperPivot.visible = false;
          dr.corpseRig.upperPivot.rotation.x = 0;
          if (!inPrecompileMode) {
            dr.corpseRig.group.visible = dr.pullCurrent > 0.01;
          }
        }
      }
    }

    function dispose(disposeMaterials) {
      const disposedGeos = new Set();
      worldGroup.traverse(function (obj) {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
      });
      if (worldGroup.parent) {
        worldGroup.parent.remove(worldGroup);
      }
      if (ambientLight.parent) {
        ambientLight.parent.remove(ambientLight);
      }
      if (hemiLight.parent) {
        hemiLight.parent.remove(hemiLight);
      }
      for (let i = 0; i < pointLightPool.length; i++) {
        if (pointLightPool[i].parent) {
          pointLightPool[i].parent.remove(pointLightPool[i]);
        }
      }
      if (hoverHighlightMesh && hoverHighlightMesh.material && typeof hoverHighlightMesh.material.dispose === "function") {
        hoverHighlightMesh.material.dispose();
      }
      if (guideRibbonTex && typeof guideRibbonTex.dispose === "function") {
        guideRibbonTex.dispose();
      }
      if (guideRibbonMat && typeof guideRibbonMat.dispose === "function") {
        guideRibbonMat.dispose();
      }
      if (guideTargetMat && typeof guideTargetMat.dispose === "function") {
        guideTargetMat.dispose();
      }
      for (let sp = 0; sp < scanPingPool.length; sp++) {
        const spMat = scanPingPool[sp].mesh && scanPingPool[sp].mesh.material;
        if (spMat && typeof spMat.dispose === "function") {
          spMat.dispose();
        }
      }
      if ((disposeMaterials || !matLib) && crtScreenTexture && typeof crtScreenTexture.dispose === "function") {
        crtScreenTexture.dispose();
      }
      if ((disposeMaterials || !matLib) && materials && typeof materials.dispose === "function") {
        materials.dispose();
      }
    }

    function getCameraDefs() {
      return CAMERA_DEFS;
    }

    function getHideSpots() {
      return HIDE_SPOTS;
    }

    function getRoomBounds() {
      return ROOM_BOUNDS;
    }

    if (opts.autoUpgradeAssets !== false) {
      materials.upgradeAsyncAssets();
    }

    return {
      group: worldGroup,
      materials: materials,
      uvUniforms: materials.sharedUvUniforms,
      pointLightPool: pointLightPool,
      ambientLight: ambientLight,
      hemiLight: hemiLight,
      colliders: colliders,
      colliderMap: colliderMap,
      interactables: interactables,
      interactableMeshes: interactableMeshes,
      doors: doors,
      drawers: drawers,
      pickups: pickups,
      crtScreenCanvas: crtScreenCanvas,
      crtScreenTexture: crtScreenTexture,
      crtScreenMesh: crtScreenMesh,
      apparitionMesh: apparitionMesh,
      b3StokerMesh: b3StokerMesh,
      B3_FLOOR_Y: B3_FLOOR_Y,
      playerAvatar: playerAvatar,
      doorSliverEyeMesh: doorSliverEyeMesh,
      frostedPalmMesh: frostedPalmMesh,
      peepEyeMesh: peepEyeMesh,
      uvFootprintMeshes: uvFootprintMeshes,
      cctvPropMeshes: cctvPropMeshes,
      getRoomAt: getRoomAt,
      getFloorHeightAt: getFloorHeightAt,
      getRoomBounds: getRoomBounds,
      STAIR_EXIT_ZONE: STAIR_EXIT_ZONE,
      getCameraDefs: getCameraDefs,
      getHideSpots: getHideSpots,
      resolveInteractableMeta: resolveInteractableMeta,
      hasLineOfSight: hasLineOfSight,
      resolveMove: resolveMove,
      resolveOverlap: resolveOverlap,
      ejectFromDoor: ejectFromDoor,
      setDoorState: setDoorState,
      getDoorState: getDoorState,
      toggleDoor: toggleDoor,
      setDrawerPull: setDrawerPull,
      getDrawer: getDrawer,
      setDrawerCorpseState: setDrawerCorpseState,
      triggerDrawerRimScare: triggerDrawerRimScare,
      setPeepSlotOpen: setPeepSlotOpen,
      setApparitionState: setApparitionState,
      setB3StokerState: setB3StokerState,
      setElevatorFloor: setElevatorFloor,
      setElevatorPowered: setElevatorPowered,
      getElevatorState: getElevatorState,
      setB3DieselRunning: setB3DieselRunning,
      setOriginUrnPurged: setOriginUrnPurged,
      setZhouRescuedVisual: setZhouRescuedVisual,
      setDrawer07OpenedVisual: setDrawer07OpenedVisual,
      setPlayerAvatarPose: setPlayerAvatarPose,
      triggerStalkerLunge: triggerStalkerLunge,
      setDoorSliverEye: setDoorSliverEye,
      setFrostedGlassPalms: setFrostedGlassPalms,
      setPortraitMutation: setPortraitMutation,
      setCorridorRulesMutated: setCorridorRulesMutated,
      setCorridorMutation: setCorridorMutation,
      setCorridorSilhouette: setCorridorSilhouette,
      triggerRoomBallastDip: triggerRoomBallastDip,
      setDoorSliver: setDoorSliver,
      setFrostedPalms: setFrostedPalms,
      spawnUvFootprints: spawnUvFootprints,
      setColdFrostOverload: setColdFrostOverload,
      animateDrawerBang: animateDrawerBang,
      setSixDrawersGape: setSixDrawersGape,
      setFurnaceRevoltVisual: setFurnaceRevoltVisual,
      setBlackout: setBlackout,
      setWreathsBlocked: setWreathsBlocked,
      setBrazierLit: setBrazierLit,
      setIntercomRinging: setIntercomRinging,
      setMedCabinetOpen: setMedCabinetOpen,
      setDrainCleared: setDrainCleared,
      setBoothMagLockVisual: setBoothMagLockVisual,
      setBreakerSwitches: setBreakerSwitches,
      setPowerState: setPowerState,
      setColdTempDisplay: setColdTempDisplay,
      spinFreonValve: spinFreonValve,
      setGurneyPosition: setGurneyPosition,
      setGurneyLoaded: setGurneyLoaded,
      setFurnaceState: setFurnaceState,
      setUvCipherText: setUvCipherText,
      setUvFootprintsVisible: setUvFootprintsVisible,
      placeUvFootprintsBehind: placeUvFootprintsBehind,
      updateUvReveal: updateUvReveal,
      triggerVoltageDip: triggerVoltageDip,
      setPickupVisible: setPickupVisible,
      setInteractableEnabled: setInteractableEnabled,
      setPrecompileMode: setPrecompileMode,
      setCrimsonAtmosphere: setCrimsonAtmosphere,
      setHoveredInteractable: setHoveredInteractable,
      setGuidePath: setGuidePath,
      setGuideVisible: setGuideVisible,
      triggerScanPulse: triggerScanPulse,
      resetTransientVisuals: resetTransientVisuals,
      dispose: dispose,
      update: update,
      runAntiFlickerAudit: runAntiFlickerAudit,
      runInteractableRaycastAudit: runInteractableRaycastAudit
    };
  }

  root.World = {
    ROOM_BOUNDS: ROOM_BOUNDS,
    STAIR_EXIT_ZONE: STAIR_EXIT_ZONE,
    CAMERA_DEFS: CAMERA_DEFS,
    HIDE_SPOTS: HIDE_SPOTS,
    DOOR_SPECS: DOOR_SPECS,
    VIRTUAL_LIGHT_DEFS: VIRTUAL_LIGHT_DEFS,
    POINT_LIGHT_POOL_SIZE: POINT_LIGHT_POOL_SIZE,
    buildWorld: buildWorld
  };
})(typeof window !== "undefined" ? window : globalThis);
