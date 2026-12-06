// art.js — every pixel of Stonebridge village, drawn in code.
// One job: paint the scene, the people, the flames and the item icons.
// No image files, no fonts from the network; the scene is all vector shapes.
var LK = window.LK || (window.LK = {});

// A fixed seed, so the stars are the same on every load.
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

var starRand = mulberry32(20261206);
LK.STARS = [];
for (var si = 0; si < 90; si++) {
  LK.STARS.push({
    x: starRand() * 1280, y: starRand() * 260,
    r: 0.6 + starRand() * 1.4, phase: starRand() * Math.PI * 2
  });
}

LK.FIREFLIES = [];
for (var fi = 0; fi < 14; fi++) {
  LK.FIREFLIES.push({
    x: 120 + starRand() * 1040, y: 380 + starRand() * 160,
    phase: starRand() * Math.PI * 2, speed: 0.3 + starRand() * 0.5
  });
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

LK.paintSky = function paintSky(ctx, t) {
  var g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, '#171d3a');
  g.addColorStop(0.45, '#3a2a55');
  g.addColorStop(0.75, '#8a4a52');
  g.addColorStop(1, '#c96f3f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 470);
  // Stars, twinkling gently.
  for (var i = 0; i < LK.STARS.length; i++) {
    var s = LK.STARS[i];
    var a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 + s.phase));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Crescent moon over the right roofs: one circle minus an offset one,
  // so the night sky shows through the bite.
  var moonGlow = ctx.createRadialGradient(1115, 92, 10, 1115, 92, 70);
  moonGlow.addColorStop(0, 'rgba(247,234,208,0.35)');
  moonGlow.addColorStop(1, 'rgba(247,234,208,0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(1115, 92, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(1115, 92, 34, 0, Math.PI * 2);
  ctx.arc(1129, 83, 30, 0, Math.PI * 2);
  ctx.fill('evenodd');
};

LK.paintMountains = function paintMountains(ctx) {
  ctx.fillStyle = '#262c52';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 300); ctx.lineTo(150, 210); ctx.lineTo(300, 310); ctx.lineTo(470, 190);
  ctx.lineTo(640, 300); ctx.lineTo(820, 205); ctx.lineTo(1000, 315); ctx.lineTo(1150, 225);
  ctx.lineTo(1280, 300); ctx.lineTo(1280, 470);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1f2447';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 360); ctx.lineTo(200, 290); ctx.lineTo(420, 380); ctx.lineTo(650, 300);
  ctx.lineTo(900, 385); ctx.lineTo(1100, 310); ctx.lineTo(1280, 375); ctx.lineTo(1280, 470);
  ctx.closePath(); ctx.fill();
  // Snow caps on the two tall peaks.
  ctx.fillStyle = '#e8e2f2';
  ctx.beginPath();
  ctx.moveTo(430, 216); ctx.lineTo(470, 190); ctx.lineTo(510, 216); ctx.lineTo(490, 228);
  ctx.lineTo(470, 214); ctx.lineTo(452, 230); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(782, 230); ctx.lineTo(820, 205); ctx.lineTo(858, 230); ctx.lineTo(838, 242);
  ctx.lineTo(820, 228); ctx.lineTo(802, 242); ctx.closePath(); ctx.fill();
};

LK.paintHouse = function paintHouse(ctx, x, y, w, h, body, roof) {
  // Body and a tiled roof with upturned eaves, in the village style.
  ctx.fillStyle = body;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 6);
  ctx.lineTo(x + w / 2, y - 34);
  ctx.lineTo(x + w + 14, y + 6);
  ctx.lineTo(x + w + 2, y + 14);
  ctx.lineTo(x - 2, y + 14);
  ctx.closePath(); ctx.fill();
  // Two warm windows.
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x + 14, y + 22, 22, 26);
  ctx.fillRect(x + w - 36, y + 22, 22, 26);
  ctx.strokeStyle = '#5a3a28';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 14, y + 22, 22, 26);
  ctx.strokeRect(x + w - 36, y + 22, 22, 26);
  // Door.
  ctx.fillStyle = '#4a2e1e';
  ctx.fillRect(x + w / 2 - 12, y + h - 34, 24, 34);
};

LK.paintPine = function paintPine(ctx, x, y, s) {
  ctx.fillStyle = '#1d3325';
  ctx.beginPath();
  ctx.moveTo(x, y - 110 * s);
  ctx.lineTo(x - 42 * s, y - 30 * s); ctx.lineTo(x - 18 * s, y - 30 * s);
  ctx.lineTo(x - 52 * s, y + 20 * s); ctx.lineTo(x + 52 * s, y + 20 * s);
  ctx.lineTo(x + 18 * s, y - 30 * s); ctx.lineTo(x + 42 * s, y - 30 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 5 * s, y + 18 * s, 10 * s, 22 * s);
};

LK.paintStringLanterns = function paintStringLanterns(ctx, t) {
  // A sagging string of small round paper lanterns across the square.
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 108);
  ctx.quadraticCurveTo(640, 190, 1240, 108);
  ctx.stroke();
  for (var i = 0; i < 13; i++) {
    var u = i / 12;
    var x = 40 + u * 1200;
    var y = 108 + Math.sin(u * Math.PI) * 34;
    var sway = Math.sin(t * 0.9 + i * 0.7) * 3;
    var lit = i % 3 !== 2;
    ctx.fillStyle = lit ? '#ff9d5c' : '#d96a4a';
    ctx.beginPath();
    ctx.ellipse(x + sway, y + 14, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a2e1e';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (lit) {
      var glow = ctx.createRadialGradient(x + sway, y + 14, 2, x + sway, y + 14, 34);
      glow.addColorStop(0, 'rgba(255,180,90,0.5)');
      glow.addColorStop(1, 'rgba(255,180,90,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x + sway, y + 14, 34, 0, Math.PI * 2);
      ctx.fill();
    }
  }
};

LK.paintGround = function paintGround(ctx) {
  var g = ctx.createLinearGradient(0, 470, 0, 600);
  g.addColorStop(0, '#6b5a4e');
  g.addColorStop(1, '#4a3d33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, 1280, 130);
  // Flagstones.
  ctx.strokeStyle = 'rgba(30,22,16,0.35)';
  ctx.lineWidth = 2;
  for (var i = 0; i < 9; i++) {
    var y = 486 + i * 13;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  for (var j = 0; j < 16; j++) {
    var x = (j * 83 + (j % 2) * 40) % 1280;
    ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(x - 24, 600); ctx.stroke();
  }
  // The stone path up to the shrine steps.
  ctx.fillStyle = '#8a7a68';
  ctx.beginPath();
  ctx.moveTo(540, 600); ctx.lineTo(580, 478); ctx.lineTo(660, 478); ctx.lineTo(700, 600);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,22,16,0.3)';
  for (var k = 0; k < 5; k++) {
    ctx.beginPath(); ctx.moveTo(548 + k * 8, 600 - k * 24); ctx.lineTo(692 - k * 8, 600 - k * 24); ctx.stroke();
  }
};

// A teardrop flame with a warm glow; flicker comes from the time argument.
LK.paintLanternFlame = function paintLanternFlame(ctx, x, y, scale, t, phase) {
  var flick = 1 + 0.12 * Math.sin(t * 9 + phase) + 0.06 * Math.sin(t * 17 + phase * 2);
  var glow = ctx.createRadialGradient(x, y, 2, x, y, 66 * scale);
  glow.addColorStop(0, 'rgba(255,200,90,0.55)');
  glow.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 66 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.moveTo(x, y - 26 * scale * flick);
  ctx.quadraticCurveTo(x + 13 * scale, y - 4 * scale, x, y + 10 * scale);
  ctx.quadraticCurveTo(x - 13 * scale, y - 4 * scale, x, y - 26 * scale * flick);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - 12 * scale * flick);
  ctx.quadraticCurveTo(x + 6 * scale, y, x, y + 7 * scale);
  ctx.quadraticCurveTo(x - 6 * scale, y, x, y - 12 * scale * flick);
  ctx.fill();
};

LK.paintStoneLantern = function paintStoneLantern(ctx, state, t) {
  var x = 300;
  // Base, pillar, firebox, roof, jewel — the old toro of the square.
  ctx.fillStyle = '#7d7468';
  ctx.fillRect(x - 42, 505, 84, 16);
  ctx.fillRect(x - 30, 488, 60, 18);
  ctx.fillStyle = '#8d8478';
  ctx.fillRect(x - 12, 452, 24, 38);
  ctx.fillStyle = '#6e655a';
  ctx.fillRect(x - 38, 418, 76, 36);
  ctx.fillStyle = '#5a5148';
  ctx.beginPath();
  ctx.moveTo(x - 48, 420); ctx.lineTo(x, 388); ctx.lineTo(x + 48, 420); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8d8478';
  ctx.beginPath(); ctx.arc(x, 384, 7, 0, Math.PI * 2); ctx.fill();
  // The firebox window: dark until lit.
  if (state.stoneLit) {
    ctx.fillStyle = '#ffca6a';
    ctx.fillRect(x - 24, 426, 48, 20);
    LK.paintLanternFlame(ctx, x, 436, 0.55, t, 1);
  } else {
    ctx.fillStyle = '#241d18';
    ctx.fillRect(x - 24, 426, 48, 20);
  }
};

LK.paintShrine = function paintShrine(ctx, state, t) {
  var x = LK.SHRINE_X;
  // Steps, a small wooden shrine with a curved roof, and its lantern post.
  ctx.fillStyle = '#7d7468';
  ctx.fillRect(x - 90, 462, 180, 12);
  ctx.fillRect(x - 76, 450, 152, 12);
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(x - 62, 330, 124, 122);
  ctx.fillStyle = '#7a4a30';
  ctx.fillRect(x - 62, 330, 124, 10);
  ctx.fillStyle = '#2e1c12';
  ctx.fillRect(x - 16, 392, 32, 60);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, 372, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, 372, 18, 0, Math.PI * 2); ctx.stroke();
  // Curved roof.
  ctx.fillStyle = '#3d2b1e';
  ctx.beginPath();
  ctx.moveTo(x - 84, 334); ctx.quadraticCurveTo(x, 292, x + 84, 334);
  ctx.lineTo(x + 72, 318); ctx.quadraticCurveTo(x, 284, x - 72, 318);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(x, 296, 6, 0, Math.PI * 2); ctx.fill();
  // The shrine lantern on its post, with a brass padlock while locked.
  var lx = 730, ly = 400;
  ctx.fillStyle = '#4a3d33';
  ctx.fillRect(lx - 5, 452, 10, 66);
  ctx.fillStyle = '#6e655a';
  ctx.fillRect(lx - 26, 428, 52, 26);
  ctx.fillStyle = '#5a5148';
  ctx.beginPath();
  ctx.moveTo(lx - 32, 430); ctx.lineTo(lx, 404); ctx.lineTo(lx + 32, 430); ctx.closePath(); ctx.fill();
  if (state.shrineLit) {
    ctx.fillStyle = '#ffca6a';
    ctx.fillRect(lx - 16, 434, 32, 14);
    LK.paintLanternFlame(ctx, lx, 441, 0.45, t, 3);
  } else {
    ctx.fillStyle = '#241d18';
    ctx.fillRect(lx - 16, 434, 32, 14);
  }
  if (!state.shrineUnlocked) {
    // Little brass padlock on the firebox door.
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.arc(lx, 436, 7, Math.PI, 0); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.fillRect(lx - 8, 436, 16, 12);
    ctx.fillStyle = '#6b4d00';
    ctx.beginPath(); ctx.arc(lx, 442, 2.5, 0, Math.PI * 2); ctx.fill();
  }
};

LK.paintOilStall = function paintOilStall(ctx, state, t) {
  var x = 1000;
  // Awning on two posts, a counter crowded with oil jars.
  ctx.fillStyle = '#4a3d33';
  ctx.fillRect(x - 78, 372, 8, 148);
  ctx.fillRect(x + 70, 372, 8, 148);
  ctx.fillStyle = '#a03d2e';
  ctx.beginPath();
  ctx.moveTo(x - 92, 372); ctx.lineTo(x + 92, 372); ctx.lineTo(x + 78, 340); ctx.lineTo(x - 78, 340);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c96f3f';
  for (var i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 92 + i * 37, 372); ctx.lineTo(x - 74 + i * 37, 340); ctx.lineTo(x - 62 + i * 37, 340); ctx.lineTo(x - 80 + i * 37, 372);
    ctx.closePath(); ctx.fill();
  }
  // The hanging stall lantern.
  var lx = 1046, ly = 372;
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(lx, 340); ctx.lineTo(lx, 356); ctx.stroke();
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath(); ctx.ellipse(lx, ly + 12, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a2e1e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (state.stallLit) LK.paintLanternFlame(ctx, lx, ly + 12, 0.5, t, 5);
  else {
    ctx.fillStyle = 'rgba(40,20,12,0.55)';
    ctx.beginPath(); ctx.ellipse(lx, ly + 12, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Counter and jars.
  ctx.fillStyle = '#6b4a2e';
  ctx.fillRect(x - 84, 470, 168, 14);
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(x - 78, 484, 156, 40);
  var jarColors = ['#c98a3d', '#8a6a3d', '#a05a2e', '#7a8a3d'];
  for (var j = 0; j < 4; j++) {
    var jx = x - 62 + j * 36;
    ctx.fillStyle = jarColors[j];
    roundRectPath(ctx, jx, 436, 26, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(jx + 8, 430, 10, 8);
  }
  // A small "OIL" sign.
  ctx.fillStyle = '#f2e3c2';
  roundRectPath(ctx, x - 30, 396, 60, 22, 4);
  ctx.fill();
  ctx.fillStyle = '#5a3a28';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OIL', x, 407);
};

LK.paintMei = function paintMei(ctx, state, t) {
  // Grandmother Mei: grey bun, plum shawl, cane. She reads by silhouette.
  var x = LK.MEI_X, feet = LK.CFG.GROUND_Y;
  var bob = Math.sin(t * 1.2) * 1.5;
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x - 4, feet - 58 + bob, 8, 58); // cane
  ctx.fillStyle = '#6b4a7a';
  ctx.beginPath();
  ctx.moveTo(x - 26, feet); ctx.lineTo(x - 18, feet - 78 + bob); ctx.lineTo(x + 18, feet - 78 + bob); ctx.lineTo(x + 26, feet);
  ctx.closePath(); ctx.fill(); // shawl robe
  ctx.fillStyle = '#8a5a8a';
  ctx.beginPath();
  ctx.moveTo(x - 18, feet - 76 + bob); ctx.lineTo(x, feet - 88 + bob); ctx.lineTo(x + 18, feet - 76 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(x, feet - 92 + bob, 13, 0, Math.PI * 2); ctx.fill(); // face
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath(); ctx.arc(x, feet - 100 + bob, 12, Math.PI, 0); ctx.fill(); // grey hair
  ctx.beginPath(); ctx.arc(x, feet - 110 + bob, 6, 0, Math.PI * 2); ctx.fill(); // bun
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.arc(x - 5, feet - 93 + bob, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, feet - 93 + bob, 1.6, 0, Math.PI * 2); ctx.fill();
  // A warm smile when the crane is given.
  if (state.craneGiven) {
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, feet - 88 + bob, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
};

LK.paintKeeper = function paintKeeper(ctx, state, t) {
  // The young keeper: straw hat, indigo robe, a pole lantern in hand.
  var k = state.keeper;
  var feet = LK.CFG.GROUND_Y;
  var bob = k.walking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 1.6) * 1.5;
  var x = k.x;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, feet + 4, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Robe.
  ctx.fillStyle = '#2e4a7a';
  ctx.beginPath();
  ctx.moveTo(x - 24, feet); ctx.lineTo(x - 16, feet - 72 - bob); ctx.lineTo(x + 16, feet - 72 - bob); ctx.lineTo(x + 24, feet);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(x - 16, feet - 72 - bob, 32, 5); // sash
  // Arm holding the pole lantern.
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 12, feet - 58 - bob); ctx.lineTo(x + 30, feet - 40 - bob); ctx.stroke();
  ctx.strokeStyle = '#4a3d33';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 30, feet - 96 - bob); ctx.lineTo(x + 30, feet - 40 - bob); ctx.stroke();
  ctx.fillStyle = '#ff9d5c';
  ctx.beginPath(); ctx.ellipse(x + 30, feet - 88 - bob, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a2e1e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // The pole lantern's warm glow, so the keeper reads at dusk.
  var kg = ctx.createRadialGradient(x + 30, feet - 88 - bob, 2, x + 30, feet - 88 - bob, 46);
  kg.addColorStop(0, 'rgba(255,180,90,0.4)');
  kg.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = kg;
  ctx.beginPath();
  ctx.arc(x + 30, feet - 88 - bob, 46, 0, Math.PI * 2);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(x, feet - 84 - bob, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath(); ctx.ellipse(x, feet - 92 - bob, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, feet - 94 - bob, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.arc(x - 4, feet - 85 - bob, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4, feet - 85 - bob, 1.6, 0, Math.PI * 2); ctx.fill();
};

LK.paintFireflies = function paintFireflies(ctx, t) {
  for (var i = 0; i < LK.FIREFLIES.length; i++) {
    var f = LK.FIREFLIES[i];
    var x = f.x + Math.sin(t * f.speed + f.phase) * 26;
    var y = f.y + Math.cos(t * f.speed * 0.8 + f.phase) * 14;
    var a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + f.phase * 3));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
};

LK.paintFireworks = function paintFireworks(ctx, state, dt) {
  for (var i = 0; i < state.fireworks.length; i++) {
    var p = state.fireworks[i];
    p.life += dt;
    if (p.life >= p.maxLife) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 140 * dt;
    var a = 1 - p.life / p.maxLife;
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
};

// The pulsing gold rings and name chips that say "you can click here".
LK.paintHotspotRings = function paintHotspotRings(ctx, state, t) {
  for (var i = 0; i < LK.HOTSPOTS.length; i++) {
    var h = LK.HOTSPOTS[i];
    var hovered = state.hoverHotspot === h.id;
    var pulse = 1 + 0.06 * Math.sin(t * 2.4 + i * 1.3);
    var alpha = hovered ? 0.95 : 0.45 + 0.2 * Math.sin(t * 2.4 + i * 1.3);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = hovered ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Name chip under the ring.
    ctx.font = 'bold 14px Georgia, serif';
    var w = ctx.measureText(h.name).width + 18;
    var cy = h.y + h.r + 12;
    ctx.fillStyle = 'rgba(20,14,10,0.78)';
    roundRectPath(ctx, h.x - w / 2, cy - 11, w, 22, 11);
    ctx.fill();
    ctx.strokeStyle = hovered ? '#ffd166' : 'rgba(255,209,102,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = hovered ? '#ffe9a8' : '#f2e3c2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(h.name, h.x, cy + 1);
  }
};

// The little inventory icons, drawn the same way in the strip and near the cursor.
LK.drawItemIcon = function drawItemIcon(ctx, id, x, y, size) {
  var s = size / 40;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'flint') {
    ctx.fillStyle = '#8a8f96';
    ctx.beginPath();
    ctx.moveTo(-14, 8); ctx.lineTo(-6, -12); ctx.lineTo(10, -10); ctx.lineTo(15, 6); ctx.lineTo(2, 13);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6a6f76';
    ctx.beginPath();
    ctx.moveTo(-6, -12); ctx.lineTo(10, -10); ctx.lineTo(4, 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(14, -14); ctx.lineTo(17, -6); ctx.lineTo(25, -6); ctx.lineTo(19, -1);
    ctx.lineTo(21, 7); ctx.lineTo(14, 2); ctx.lineTo(7, 7); ctx.lineTo(9, -1);
    ctx.lineTo(3, -6); ctx.lineTo(11, -6);
    ctx.closePath(); ctx.fill();
  } else if (id === 'crane') {
    ctx.fillStyle = '#f7f2e8';
    ctx.beginPath();
    ctx.moveTo(-16, 10); ctx.lineTo(2, -2); ctx.lineTo(16, -14); ctx.lineTo(10, 2); ctx.lineTo(14, 14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0d6c2';
    ctx.beginPath();
    ctx.moveTo(2, -2); ctx.lineTo(16, -14); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b8ab8e';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(2, -2); ctx.lineTo(14, 14); ctx.stroke();
    ctx.fillStyle = '#2c2118';
    ctx.beginPath(); ctx.arc(13, -11, 1.4, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#c98a3d';
    roundRectPath(ctx, -11, -4, 22, 20, 8);
    ctx.fill();
    ctx.fillStyle = '#8a5a1e';
    ctx.fillRect(-4, -14, 8, 11);
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(-6, -17, 12, 4);
    ctx.fillStyle = 'rgba(255,233,168,0.8)';
    ctx.fillRect(-7, 0, 4, 12);
  } else if (id === 'key') {
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-10, -6, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, -2); ctx.lineTo(14, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 6); ctx.lineTo(13, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, 9); ctx.lineTo(16, 5); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-10, -6, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
};

LK.paintScene = function paintScene(ctx, state, t) {
  LK.paintSky(ctx, t);
  LK.paintMountains(ctx);
  LK.paintHouse(ctx, 96, 396, 130, 76, '#7a5a44', '#4a2e2a');
  LK.paintHouse(ctx, 1130, 392, 120, 80, '#6a4a3a', '#3d2b26');
  LK.paintPine(ctx, 58, 470, 1.1);
  LK.paintPine(ctx, 452, 468, 0.8);
  LK.paintPine(ctx, 1240, 468, 0.9);
  LK.paintStringLanterns(ctx, t);
  LK.paintGround(ctx);
  LK.paintShrine(ctx, state, t);
  LK.paintStoneLantern(ctx, state, t);
  LK.paintOilStall(ctx, state, t);
  LK.paintMei(ctx, state, t);
  LK.paintKeeper(ctx, state, t);
  LK.paintFireflies(ctx, t);
  LK.paintFireworks(ctx, state, 1 / 60);
  LK.paintHotspotRings(ctx, state, t);
};
