// THREE LOCKS AT TEA TIME — tiny WebAudio synth. No audio files:
// every click, clunk and chime is generated, and M mutes it all.
(function (root) {
  'use strict';
  var ctx = null, muted = false;

  function ensure() {
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    if (muted || !ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, delay) {
    if (muted || !ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var gain = ctx.createGain(); gain.gain.value = vol || 0.08;
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 900;
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start(t0);
  }

  var sounds = {
    key: function () { tone(880, 0.07, 'square', 0.05); },
    tick: function () { tone(1200, 0.04, 'square', 0.04); },
    open: function () { noise(0.12, 0.05); tone(520, 0.12, 'sine', 0.07, 0, 760); },
    look: function () { tone(660, 0.08, 'sine', 0.05); },
    clue: function () { tone(784, 0.14, 'sine', 0.09); tone(1046, 0.2, 'sine', 0.09, 0.1); },
    pickup: function () {
      tone(659, 0.12, 'triangle', 0.12); tone(880, 0.14, 'triangle', 0.12, 0.09);
      tone(1318, 0.24, 'triangle', 0.12, 0.18);
    },
    unlock: function () {
      noise(0.16, 0.14); tone(196, 0.3, 'triangle', 0.16, 0.02, 98);
      tone(523, 0.16, 'sine', 0.1, 0.14); tone(784, 0.22, 'sine', 0.1, 0.24);
      tone(1046, 0.34, 'sine', 0.1, 0.34);
    },
    locked: function () { noise(0.08, 0.1); tone(160, 0.14, 'square', 0.06); },
    wrong: function () { tone(220, 0.22, 'sawtooth', 0.06, 0, 165); },
    win: function () {
      var notes = [523, 659, 784, 1046, 784, 1046, 1318];
      for (var i = 0; i < notes.length; i++)
        tone(notes[i], 0.34, 'triangle', 0.13, i * 0.15);
      noise(0.5, 0.05, 0.2);
    }
  };

  root.EscapeAudio = {
    play: function (name) { if (sounds[name]) sounds[name](); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
