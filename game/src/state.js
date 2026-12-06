// state.js — the game's memory: what the keeper carries, what is lit,
// what Grandmother Mei remembers. One job: hold and reset that state.
var LK = window.LK || (window.LK = {});

LK.freshState = function freshState() {
  return {
    // The keeper starts with two objects, so the cover already shows a full strip.
    inventory: ['flint', 'crane'],
    selectedItem: null,
    hoverHotspot: null,
    mouseX: 0,
    mouseY: 0,
    // Puzzle flags. Mei remembers each of these; her lines change with them.
    oilTaken: false,
    stoneOiled: false,
    stoneLit: false,
    stallOiled: false,
    stallLit: false,
    craneGiven: false,
    keyTaken: false,
    shrineUnlocked: false,
    shrineOiled: false,
    shrineLit: false,
    metMei: false,
    // The keeper walks before he acts, so a click answers with movement.
    keeper: { x: LK.KEEPER_START_X, y: LK.CFG.GROUND_Y, targetX: LK.KEEPER_START_X, walking: false },
    pendingAction: null,
    // What the dialogue bar shows right now.
    dialogue: {
      speaker: 'Narrator',
      text: 'Dusk settles over Stonebridge village. Tonight is the Lantern Festival — and all three lanterns stand dark. Light them before nightfall!'
    },
    hint: 'Click a glowing spot to walk there. Click an item, then a lantern, to use it.',
    win: false,
    fireworks: [],
    muted: false,
    time: 0
  };
};

LK.state = LK.freshState();

LK.litCount = function litCount(state) {
  return (state.stoneLit ? 1 : 0) + (state.stallLit ? 1 : 0) + (state.shrineLit ? 1 : 0);
};

LK.resetGame = function resetGame() {
  var muted = LK.state.muted;
  LK.state = LK.freshState();
  LK.state.muted = muted;
};
