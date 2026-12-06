// render.js — one frame of the game: the painted scene, then the dialogue
// bar, the inventory strip, and whatever overlay the moment needs.
// One job: turn state into pixels.
var LK = window.LK || (window.LK = {});

function wrapText(ctx, text, maxWidth) {
  var words = text.split(' ');
  var lines = [];
  var line = '';
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

LK.renderObjective = function renderObjective(ctx, state) {
  var lit = LK.litCount(state);
  var text = 'Light the festival lanterns: ' + lit + ' / ' + LK.CFG.LANTERN_COUNT + ' lit';
  ctx.font = 'bold 17px Georgia, serif';
  var textW = ctx.measureText(text).width;
  // The pill holds the text plus the three lantern pips that follow it.
  var w = textW + 28 + LK.CFG.LANTERN_COUNT * 22 + 14;
  ctx.fillStyle = 'rgba(20,14,10,0.72)';
  ctx.beginPath();
  ctx.roundRect(14, 14, w, 32, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 28, 31);
  // Little lantern pips for the three lanterns.
  for (var i = 0; i < LK.CFG.LANTERN_COUNT; i++) {
    var px = 28 + ctx.measureText(text).width + 14 + i * 22;
    ctx.fillStyle = i < lit ? '#ffca6a' : '#5a4a3a';
    ctx.beginPath();
    ctx.ellipse(px, 30, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
};

LK.renderDialogueBar = function renderDialogueBar(ctx, state) {
  var y = LK.CFG.DIALOGUE_Y;
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, y, LK.CFG.W, LK.CFG.DIALOGUE_H);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, y, LK.CFG.W, 4);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.dialogue.speaker, 28, y + 28);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f2e3c2';
  var lines = wrapText(ctx, state.dialogue.text, 1180);
  for (var i = 0; i < lines.length && i < 2; i++) {
    ctx.fillText(lines[i], 28, y + 54 + i * 22);
  }
  // The hint line: what answers back right now.
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = '#c9a86a';
  ctx.fillText(state.hint, 28, y + 92);
};

LK.inventorySlotRect = function inventorySlotRect(index) {
  var size = 64;
  var gap = 14;
  var total = 4 * size + 3 * gap;
  var x0 = (LK.CFG.W - total) / 2;
  return { x: x0 + index * (size + gap), y: LK.CFG.INV_Y + 14, w: size, h: size };
};

LK.renderInventoryStrip = function renderInventoryStrip(ctx, state) {
  var y = LK.CFG.INV_Y;
  ctx.fillStyle = '#1a120c';
  ctx.fillRect(0, y, LK.CFG.W, LK.CFG.INV_H);
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(0, y, LK.CFG.W, 4);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = '#c9a86a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SATCHEL', 28, y + 50);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8a7a62';
  ctx.fillText('click an item, then click where it belongs  ·  keys 1-4 select  ·  M mute', 28, y + 72);
  for (var i = 0; i < 4; i++) {
    var r = LK.inventorySlotRect(i);
    var itemId = state.inventory[i];
    var selected = itemId && state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#4a3a1a' : '#2c2118';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd166' : '#5a4a3a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (itemId) {
      LK.drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + r.h / 2 - 6, 44);
      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = '#f2e3c2';
      ctx.textAlign = 'center';
      ctx.fillText(LK.ITEMS[itemId].name, r.x + r.w / 2, r.y + r.h - 12);
    } else {
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = '#5a4a3a';
      ctx.textAlign = 'center';
      ctx.fillText('empty', r.x + r.w / 2, r.y + r.h / 2);
    }
  }
  // Mute state, bottom right.
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#8a7a62';
  ctx.textAlign = 'right';
  ctx.fillText(state.muted ? 'sound: off (M)' : 'sound: on (M)', LK.CFG.W - 28, y + 50);
};

LK.renderSelectedItemCursor = function renderSelectedItemCursor(ctx, state) {
  if (!state.selectedItem) return;
  var mx = state.mouseX, my = state.mouseY;
  if (my > LK.CFG.SCENE_H) return;
  ctx.fillStyle = 'rgba(20,14,10,0.8)';
  ctx.beginPath();
  ctx.roundRect(mx + 14, my - 34, 34, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  LK.drawItemIcon(ctx, state.selectedItem, mx + 31, my - 17, 26);
};

LK.renderWinOverlay = function renderWinOverlay(ctx, state, t) {
  ctx.fillStyle = 'rgba(10,8,20,0.45)';
  ctx.fillRect(0, 0, LK.CFG.W, LK.CFG.SCENE_H);
  var pw = 640, ph = 220;
  var px = (LK.CFG.W - pw) / 2, py = 150;
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.roundRect(px, py, pw, ph, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('The Festival Begins!', LK.CFG.W / 2, py + 62);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('All three lanterns burn over Stonebridge village.', LK.CFG.W / 2, py + 102);
  ctx.fillText('Drums, dancing, and light until dawn.', LK.CFG.W / 2, py + 130);
  // Play again button.
  var bw = 180, bh = 44;
  var bx = LK.CFG.W / 2 - bw / 2, by = py + ph - 58;
  var hovered = state.mouseX >= bx && state.mouseX <= bx + bw && state.mouseY >= by && state.mouseY <= by + bh;
  ctx.fillStyle = hovered ? '#ffd166' : '#c9a227';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Play again', LK.CFG.W / 2, by + 29);
  LK.winButtonRect = { x: bx, y: by, w: bw, h: bh };
};

LK.renderGame = function renderGame(ctx, state, t) {
  LK.paintScene(ctx, state, t);
  LK.renderObjective(ctx, state);
  LK.renderDialogueBar(ctx, state);
  LK.renderInventoryStrip(ctx, state);
  LK.renderSelectedItemCursor(ctx, state);
  if (state.win) LK.renderWinOverlay(ctx, state, t);
};
