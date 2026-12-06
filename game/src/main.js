// main.js — the game's heartbeat: start the canvas, walk the keeper,
// and draw every frame. One job: tie the other files together.
var LK = window.LK || (window.LK = {});

LK.lastFrameAt = 0;

LK.updateKeeper = function updateKeeper(dt) {
  var k = LK.state.keeper;
  if (!k.walking) return;
  var dx = k.targetX - k.x;
  var step = LK.CFG.WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    k.x = k.targetX;
    k.walking = false;
    LK.runPendingAction();
  } else {
    k.x += Math.sign(dx) * step;
  }
};

LK.startGame = function startGame() {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  LK.attachInput(canvas);
  function frame(now) {
    var t = now / 1000;
    var dt = LK.lastFrameAt ? Math.min(0.05, (now - LK.lastFrameAt) / 1000) : 0.016;
    LK.lastFrameAt = now;
    LK.state.time = t;
    LK.updateKeeper(dt);
    LK.renderGame(ctx, LK.state, t);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
};

// A small hook for the maker's own play-tests: read the state, and find
// where a hotspot sits on the page, without touching the game's own code.
window.__game = {
  state: function () { return LK.state; },
  hotspots: function () {
    var rect = document.getElementById('game').getBoundingClientRect();
    return LK.HOTSPOTS.map(function (h) {
      return {
        id: h.id,
        x: rect.left + h.x * (rect.width / LK.CFG.W),
        y: rect.top + h.y * (rect.height / LK.CFG.H)
      };
    });
  },
  inventorySlots: function () {
    var rect = document.getElementById('game').getBoundingClientRect();
    var out = [];
    for (var i = 0; i < 4; i++) {
      var r = LK.inventorySlotRect(i);
      out.push({
        x: rect.left + (r.x + r.w / 2) * (rect.width / LK.CFG.W),
        y: rect.top + (r.y + r.h / 2) * (rect.height / LK.CFG.H)
      });
    }
    return out;
  }
};

document.addEventListener('DOMContentLoaded', LK.startGame);
