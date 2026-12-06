// input.js — mouse, touch and keyboard. One job: turn a click into a walk,
// a use, or a word, and make the cursor say what answers back.
var LK = window.LK || (window.LK = {});

LK.hotspotAt = function hotspotAt(x, y) {
  for (var i = 0; i < LK.HOTSPOTS.length; i++) {
    var h = LK.HOTSPOTS[i];
    var dx = x - h.x, dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
};

LK.inventoryIndexAt = function inventoryIndexAt(x, y) {
  for (var i = 0; i < 4; i++) {
    var r = LK.inventorySlotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
};

// The keeper walks to the hotspot first, then the action fires on arrival.
LK.walkToAndAct = function walkToAndAct(hotspot, action) {
  var state = LK.state;
  var dx = Math.abs(state.keeper.x - hotspot.walkX);
  state.keeper.targetX = hotspot.walkX;
  state.pendingAction = action;
  if (dx < 48) {
    state.keeper.walking = false;
    state.pendingAction = null;
    action();
  } else {
    state.keeper.walking = true;
  }
};

LK.runPendingAction = function runPendingAction() {
  var state = LK.state;
  if (state.pendingAction) {
    var action = state.pendingAction;
    state.pendingAction = null;
    action();
  }
};

LK.handleSceneClick = function handleSceneClick(x, y) {
  var state = LK.state;
  var hotspot = LK.hotspotAt(x, y);
  if (hotspot) {
    var item = state.selectedItem;
    LK.walkToAndAct(hotspot, function () {
      if (item) LK.useItemOnHotspot(item, hotspot.id, state);
      else LK.inspectHotspot(hotspot.id, state);
    });
    return;
  }
  // Empty ground: just walk there.
  state.keeper.targetX = Math.max(60, Math.min(1220, x));
  state.keeper.walking = true;
  state.pendingAction = null;
};

LK.handleInventoryClick = function handleInventoryClick(index) {
  var state = LK.state;
  var itemId = state.inventory[index];
  if (!itemId) return;
  LK.playClickSound();
  if (state.selectedItem === itemId) {
    state.selectedItem = null;
    LK.setHint('Click an item, then click where it belongs.');
  } else {
    state.selectedItem = itemId;
    LK.setHint(LK.ITEMS[itemId].name + ' selected — click a lantern, the stall, or Grandmother Mei. (Esc to put it away.)');
  }
};

LK.handlePointerMove = function handlePointerMove(x, y) {
  var state = LK.state;
  state.mouseX = x;
  state.mouseY = y;
  var hotspot = y < LK.CFG.SCENE_H ? LK.hotspotAt(x, y) : null;
  state.hoverHotspot = hotspot ? hotspot.id : null;
  LK.updateCursor();
};

LK.updateCursor = function updateCursor() {
  var canvas = LK.canvas;
  if (!canvas) return;
  var state = LK.state;
  if (state.win && LK.winButtonRect) {
    var b = LK.winButtonRect;
    if (state.mouseX >= b.x && state.mouseX <= b.x + b.w && state.mouseY >= b.y && state.mouseY <= b.y + b.h) {
      canvas.style.cursor = 'pointer';
      return;
    }
  }
  if (state.mouseY >= LK.CFG.INV_Y) {
    canvas.style.cursor = LK.inventoryIndexAt(state.mouseX, state.mouseY) >= 0 &&
      state.inventory[LK.inventoryIndexAt(state.mouseX, state.mouseY)] ? 'pointer' : 'default';
    return;
  }
  canvas.style.cursor = state.hoverHotspot ? 'pointer' : 'default';
};

LK.handlePointerDown = function handlePointerDown(x, y) {
  var state = LK.state;
  LK.ensureAudio();
  if (state.win && LK.winButtonRect) {
    var b = LK.winButtonRect;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      LK.playClickSound();
      LK.resetGame();
      return;
    }
  }
  if (y >= LK.CFG.INV_Y) {
    var index = LK.inventoryIndexAt(x, y);
    if (index >= 0) LK.handleInventoryClick(index);
    return;
  }
  if (y >= LK.CFG.DIALOGUE_Y) return;
  LK.handleSceneClick(x, y);
};

LK.handleKeyDown = function handleKeyDown(key) {
  var state = LK.state;
  if (key >= '1' && key <= '4') {
    var index = Number(key) - 1;
    if (state.inventory[index]) LK.handleInventoryClick(index);
    return;
  }
  if (key === 'Escape') {
    state.selectedItem = null;
    LK.setHint('Click an item, then click where it belongs.');
    return;
  }
  if (key === 'm' || key === 'M') {
    LK.ensureAudio();
    LK.toggleMute();
    return;
  }
  if ((key === 'r' || key === 'R') && state.win) {
    LK.resetGame();
  }
};

LK.attachInput = function attachInput(canvas) {
  LK.canvas = canvas;
  function canvasPos(e) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (LK.CFG.W / rect.width),
      y: (e.clientY - rect.top) * (LK.CFG.H / rect.height)
    };
  }
  canvas.addEventListener('pointermove', function (e) {
    var p = canvasPos(e);
    LK.handlePointerMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', function (e) {
    var p = canvasPos(e);
    LK.handlePointerDown(p.x, p.y);
  });
  window.addEventListener('keydown', function (e) {
    LK.handleKeyDown(e.key);
  });
};
