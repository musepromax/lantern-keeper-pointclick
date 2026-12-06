// audio.js — every sound is synthesized with WebAudio. No audio files,
// no network, nothing to load. One job: make the little noises.
var LK = window.LK || (window.LK = {});

LK.audioCtx = null;

LK.ensureAudio = function ensureAudio() {
  if (!LK.audioCtx) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) LK.audioCtx = new AC();
    } catch (e) { LK.audioCtx = null; }
  }
  if (LK.audioCtx && LK.audioCtx.state === 'suspended') LK.audioCtx.resume();
  return LK.audioCtx;
};

function tone(freq, startAt, dur, type, vol, slideTo) {
  var ctx = LK.audioCtx;
  if (!ctx || LK.state.muted) return;
  var osc = ctx.createOscillator();
  var gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startAt);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + startAt + dur);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, ctx.currentTime + startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + dur + 0.05);
}

function noiseBurst(startAt, dur, vol, filterFreq) {
  var ctx = LK.audioCtx;
  if (!ctx || LK.state.muted) return;
  var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  var data = buffer.getChannelData(0);
  for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  var src = ctx.createBufferSource();
  src.buffer = buffer;
  var filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq || 3000;
  filter.Q.value = 0.8;
  var gain = ctx.createGain();
  gain.gain.setValueAtTime(vol || 0.15, ctx.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(ctx.currentTime + startAt);
}

LK.playClickSound = function playClickSound() {
  if (!LK.ensureAudio()) return;
  tone(660, 0, 0.07, 'triangle', 0.08);
};

LK.playPickupSound = function playPickupSound() {
  if (!LK.ensureAudio()) return;
  tone(523, 0, 0.12, 'sine', 0.12);
  tone(784, 0.09, 0.18, 'sine', 0.12);
};

LK.playTalkSound = function playTalkSound() {
  if (!LK.ensureAudio()) return;
  tone(392, 0, 0.09, 'triangle', 0.07);
  tone(440, 0.08, 0.09, 'triangle', 0.06);
};

LK.playPourSound = function playPourSound() {
  if (!LK.ensureAudio()) return;
  noiseBurst(0, 0.45, 0.10, 900);
  tone(300, 0.05, 0.4, 'sine', 0.05, 180);
};

LK.playStrikeSound = function playStrikeSound() {
  if (!LK.ensureAudio()) return;
  noiseBurst(0, 0.08, 0.22, 5200);
  tone(1800, 0.02, 0.12, 'sine', 0.08, 900);
};

LK.playLightSound = function playLightSound() {
  if (!LK.ensureAudio()) return;
  noiseBurst(0, 0.5, 0.07, 1400);
  tone(392, 0.05, 0.25, 'sine', 0.11);
  tone(523, 0.16, 0.25, 'sine', 0.11);
  tone(659, 0.27, 0.4, 'sine', 0.12);
};

LK.playUnlockSound = function playUnlockSound() {
  if (!LK.ensureAudio()) return;
  tone(220, 0, 0.08, 'square', 0.06);
  tone(330, 0.12, 0.1, 'square', 0.06);
  tone(494, 0.26, 0.22, 'triangle', 0.1);
};

LK.playWinSound = function playWinSound() {
  if (!LK.ensureAudio()) return;
  var notes = [523, 659, 784, 1047, 784, 1047, 1319];
  for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.14, 0.3, 'triangle', 0.12);
};

LK.toggleMute = function toggleMute() {
  LK.state.muted = !LK.state.muted;
  return LK.state.muted;
};
