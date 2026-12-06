// puzzles.js — the story's puzzles: oil, spark, gift, key, light.
// One job: decide what happens when the keeper looks at, or uses an item on,
// a hotspot, and when the festival begins.
var LK = window.LK || (window.LK = {});

LK.takeOilFromStall = function takeOilFromStall(state) {
  if (state.oilTaken) {
    LK.setDialogue('Oil Stall', 'The keeper smiles. "Take what the festival needs, young one. The oil will not run out tonight."');
    return;
  }
  state.oilTaken = true;
  state.inventory.push('oil');
  LK.playPickupSound();
  LK.setDialogue('Oil Stall', 'You take a flask of lamp oil. The keeper nods. "For the lanterns — the festival comes first, payment later."');
  LK.setHint('Oil Flask added. Click it, then click a dark lantern to oil its wick.');
};

// Talking to a hotspot with empty hands: look, remember, or take.
LK.inspectHotspot = function inspectHotspot(id, state) {
  if (id === 'mei') {
    state.metMei = true;
    LK.playTalkSound();
    LK.setDialogue('Grandmother Mei', LK.meiDialogue(state));
    if (!state.craneGiven) LK.setHint('Grandmother Mei loves paper cranes. Try giving her yours.');
    return;
  }
  if (id === 'oilStall') {
    LK.takeOilFromStall(state);
    return;
  }
  LK.playClickSound();
  LK.setDialogue(LK.hotspotName(id), LK.describeHotspot(id, state));
};

LK.hotspotName = function hotspotName(id) {
  for (var i = 0; i < LK.HOTSPOTS.length; i++) {
    if (LK.HOTSPOTS[i].id === id) return LK.HOTSPOTS[i].name;
  }
  return id;
};

function lightLantern(which, state) {
  if (which === 'stone') state.stoneLit = true;
  if (which === 'stall') state.stallLit = true;
  if (which === 'shrine') state.shrineLit = true;
  LK.playLightSound();
  LK.checkWin(state);
}

// Using an inventory item on a hotspot. The story decides, not brute force:
// oil only oils, flint only sparks a ready wick, the crane is a gift for Mei,
// the key opens one lock.
LK.useItemOnHotspot = function useItemOnHotspot(itemId, hotspotId, state) {
  var name = LK.hotspotName(hotspotId);
  if (hotspotId === 'mei') {
    if (itemId === 'crane' && !state.craneGiven) {
      state.craneGiven = true;
      state.inventory.splice(state.inventory.indexOf('crane'), 1);
      state.inventory.push('key');
      state.selectedItem = null;
      LK.playPickupSound();
      LK.setDialogue('Grandmother Mei', '"A paper crane... for luck." Her eyes shine. "Here, child — the brass key to the shrine lantern. It has waited years for you."');
      LK.setHint('Brass Key added. Click it, then click the Shrine Lantern to unlock it.');
      return;
    }
    if (itemId === 'crane') {
      LK.setDialogue('Grandmother Mei', '"You already gave me your crane, dear. It sits above my door, watching over the square."');
      return;
    }
    LK.setDialogue('Grandmother Mei', LK.wrongUseLine(itemId, hotspotId));
    return;
  }

  if (hotspotId === 'stoneLantern' || hotspotId === 'stallLantern' || hotspotId === 'shrineLantern') {
    var which = hotspotId === 'stoneLantern' ? 'stone' : hotspotId === 'stallLantern' ? 'stall' : 'shrine';
    var lit = which === 'stone' ? state.stoneLit : which === 'stall' ? state.stallLit : state.shrineLit;
    var oiled = which === 'stone' ? state.stoneOiled : which === 'stall' ? state.stallOiled : state.shrineOiled;
    if (lit) {
      LK.setDialogue(name, 'It already burns bright. Leave it to its work.');
      return;
    }
    if (which === 'shrine' && !state.shrineUnlocked) {
      if (itemId === 'key') {
        state.shrineUnlocked = true;
        state.selectedItem = null;
        LK.playUnlockSound();
        LK.setDialogue('Shrine Lantern', 'The brass key turns with a soft click. The little door swings open — the wick inside is dry and waiting.');
        LK.setHint('The shrine lantern is open. Oil its wick, then strike your flint.');
        return;
      }
      LK.setDialogue('Shrine Lantern', 'A brass padlock holds the little door shut. It wants a key, not ' + LK.ITEMS[itemId].name.toLowerCase() + '.');
      return;
    }
    if (itemId === 'oil') {
      if (oiled) {
        LK.setDialogue(name, 'Already slick with oil. It only wants a spark now.');
        return;
      }
      if (which === 'stone') state.stoneOiled = true;
      if (which === 'stall') state.stallOiled = true;
      if (which === 'shrine') state.shrineOiled = true;
      state.selectedItem = null;
      LK.playPourSound();
      LK.setDialogue(name, 'You tip the flask. The wick drinks the oil and glistens. Now it only wants a spark.');
      LK.setHint('Wick oiled. Click the Flint, then click this lantern to light it.');
      return;
    }
    if (itemId === 'flint') {
      if (!oiled) {
        LK.setDialogue(name, 'You strike the flint — sparks fall on a dry wick and die. Oil it first.');
        LK.playStrikeSound();
        return;
      }
      state.selectedItem = null;
      LK.playStrikeSound();
      lightLantern(which, state);
      LK.setHint('Click an item, then click where it belongs.');
      if (!state.win) LK.setDialogue(name, 'The spark catches! The ' + name.toLowerCase() + ' blooms with warm light. ' + (LK.litCount(state)) + ' of 3 lanterns burn.');
      return;
    }
    LK.setDialogue(name, LK.wrongUseLine(itemId, hotspotId));
    return;
  }

  if (hotspotId === 'oilStall') {
    if (itemId === 'oil') {
      LK.setDialogue('Oil Stall', 'You already carry a flask. The keeper laughs: "One flask lights a whole festival, young one."');
      return;
    }
    LK.setDialogue('Oil Stall', LK.wrongUseLine(itemId, hotspotId));
    return;
  }
  LK.setDialogue(name, LK.wrongUseLine(itemId, hotspotId));
};

// The festival begins the moment the third lantern is lit.
LK.checkWin = function checkWin(state) {
  if (state.win) return;
  if (state.stoneLit && state.stallLit && state.shrineLit) {
    state.win = true;
    state.selectedItem = null;
    LK.playWinSound();
    LK.setDialogue('Narrator', 'All three lanterns burn! The square glows gold, the drums begin, and the Lantern Festival opens over Stonebridge village.');
    LK.setHint('The festival begins! Click "Play again" to light the lanterns once more.');
    LK.launchFireworks(state);
  }
};

LK.launchFireworks = function launchFireworks(state) {
  state.fireworks = [];
  var colors = ['#ffd166', '#ff6b6b', '#7bd389', '#7ec8ff', '#f9a8d4'];
  for (var i = 0; i < 90; i++) {
    var angle = Math.random() * Math.PI * 2;
    var speed = 60 + Math.random() * 220;
    state.fireworks.push({
      x: 300 + Math.random() * 680,
      y: 120 + Math.random() * 180,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0,
      maxLife: 1.2 + Math.random() * 0.8,
      color: colors[i % colors.length],
      size: 2 + Math.random() * 3
    });
  }
};
