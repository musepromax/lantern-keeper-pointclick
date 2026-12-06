// dialogue.js — every line anyone says. One job: choose the line that fits
// what has already happened, so the NPC remembers what you did.
var LK = window.LK || (window.LK = {});

LK.setDialogue = function setDialogue(speaker, text) {
  LK.state.dialogue = { speaker: speaker, text: text };
};

LK.setHint = function setHint(text) {
  LK.state.hint = text;
};

// Grandmother Mei's memory: her greeting changes after each step of the story.
LK.meiDialogue = function meiDialogue(state) {
  if (state.win) return 'The square glows like a field of fireflies. You did it, Keeper. The festival is yours tonight.';
  if (state.shrineLit) return 'All three burn! Go on, child — ring the shrine bell and open the festival!';
  if (state.craneGiven && !state.shrineLit) return 'The brass key opens the shrine lantern, little keeper. It has waited years for a steady hand.';
  if (state.stoneLit && state.stallLit) return 'Two lanterns burn, and the square already feels warmer. Only the shrine lantern is left — but its little door is locked.';
  if (state.stoneLit || state.stallLit) return 'One lantern burns! The dark is already afraid of you. Two more, child.';
  if (state.oilTaken) return 'You have the oil. A dry wick drinks it up — then one spark from your flint, and the dark steps back.';
  return 'Keeper! The festival lanterns are dark, and night is coming down the mountain. The oil stall has what you need — take a flask, and mind the wicks.';
};

LK.describeHotspot = function describeHotspot(id, state) {
  if (id === 'stoneLantern') {
    if (state.stoneLit) return 'The stone lantern burns steady and gold, warming the old stones.';
    if (state.stoneOiled) return 'The wick glistens with oil. It only wants a spark now.';
    return 'The old stone lantern stands cold. Its wick is dry as autumn leaves.';
  }
  if (id === 'stallLantern') {
    if (state.stallLit) return 'The stall lantern swings gently, lit, and the jars below it glow amber.';
    if (state.stallOiled) return 'The stall lantern is oiled and ready. A spark will wake it.';
    return 'A paper lantern hangs from the stall awning, dark and waiting.';
  }
  if (id === 'shrineLantern') {
    if (state.shrineLit) return 'The shrine lantern burns brightest of all, and the whole square seems to bow to it.';
    if (state.shrineOiled) return 'The shrine lantern is oiled and open. One spark, and the festival begins.';
    if (state.shrineUnlocked) return 'The little brass door hangs open. The wick inside is dry — it needs oil.';
    return 'The shrine lantern is shut fast with a little brass padlock. No key, no light.';
  }
  if (id === 'oilStall') {
    if (state.oilTaken) return 'The oil stall smells of sesame and lamp oil. The keeper nods: take what the festival needs.';
    return 'Jars of lamp oil crowd the stall. The keeper waves you over — the festival comes first, payment later.';
  }
  if (id === 'mei') return 'Grandmother Mei leans on her cane, watching the dark creep down the mountain.';
  return '';
};

LK.wrongUseLine = function wrongUseLine(itemId, hotspotId) {
  if (itemId === 'crane' && hotspotId !== 'mei') return 'The paper crane is a gift, not a tool. Someone here would treasure it.';
  if (itemId === 'key' && hotspotId !== 'shrineLantern') return 'The brass key fits only one little lock in this square.';
  if (itemId === 'oil') return 'Oil belongs in a lantern wick, not here.';
  if (itemId === 'flint') return 'A spark here would only scorch the dark. Find a wick that is ready.';
  return 'That does not belong here.';
};
