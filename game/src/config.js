// config.js — every fixed number and name of The Lantern Keeper.
// One job: hold the constants the other files read. No logic lives here.
var LK = window.LK || (window.LK = {});

LK.CFG = {
  W: 1280,
  H: 800,
  SCENE_H: 600,
  DIALOGUE_Y: 600,
  DIALOGUE_H: 100,
  INV_Y: 700,
  INV_H: 100,
  GROUND_Y: 545,
  WALK_SPEED: 520,
  LANTERN_COUNT: 3
};

// What the keeper carries. icon is drawn by art.js drawItemIcon.
LK.ITEMS = {
  flint: { name: 'Flint', blurb: 'A sharp grey flint. It throws sparks when struck.' },
  crane: { name: 'Paper Crane', blurb: 'A white paper crane, folded for luck.' },
  oil: { name: 'Oil Flask', blurb: 'Lamp oil, warm from the stall.' },
  key: { name: 'Brass Key', blurb: 'A small brass key, polished by many hands.' }
};

// The clickable places of the square. walkX is where the keeper stops on the ground.
LK.HOTSPOTS = [
  { id: 'stoneLantern', name: 'Stone Lantern', x: 300, y: 445, r: 74, walkX: 400 },
  { id: 'shrineLantern', name: 'Shrine Lantern', x: 730, y: 400, r: 58, walkX: 625 },
  { id: 'mei', name: 'Grandmother Mei', x: 832, y: 468, r: 56, walkX: 730 },
  { id: 'oilStall', name: 'Oil Stall', x: 1000, y: 478, r: 78, walkX: 878 },
  { id: 'stallLantern', name: 'Stall Lantern', x: 1046, y: 372, r: 56, walkX: 905 }
];

LK.KEEPER_START_X = 560;
LK.SHRINE_X = 600;
LK.MEI_X = 832;
