// THREE LOCKS AT TEA TIME — screens, input and the game loop.
// Rules live in logic.js, drawing in art.js / panels.js; this file
// only routes clicks and keys to them and stages screenshot scenes.
(function () {
  'use strict';
  var L = window.EscapeLogic, A = window.EscapeArt,
      P = window.EscapePanels, S = window.EscapeAudio;
  var canvas = document.getElementById('game');
  var c = canvas.getContext('2d');
  var g = L.newGame();
  var hover = null, lastTick = performance.now();

  function now() { return performance.now(); }
  function elapsed() {
    if (!g.startedAt) return 0;
    return Math.floor(((g.finishedAt || now()) - g.startedAt) / 1000);
  }
  function act(event) {
    if (event && event !== 'none') S.play(event);
    if (g.screen === 'win' && event === 'unlock') S.play('win');
    saveBest();
  }
  function saveBest() {
    if (g.screen !== 'win') return;
    try {
      var best = Number(localStorage.getItem('tea-time-best') || 0);
      var score = L.grade(g).score;
      if (score > best) localStorage.setItem('tea-time-best', String(score));
    } catch (e) { /* private mode: best score is optional */ }
  }
  function bestScore() {
    try { return Number(localStorage.getItem('tea-time-best') || 0); }
    catch (e) { return 0; }
  }

  function start() {
    g = L.newGame();
    g.screen = 'room'; g.startedAt = now();
    S.play('open');
  }

  function inRect(x, y, r) {
    return x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
  }

  function onClick(x, y) {
    if (g.screen === 'title') { start(); return; }
    if (g.screen === 'win') {
      if (y > 520 && y < 600 && x > 490 && x < 790) start();
      return;
    }
    // top bar buttons
    if (y >= 12 && y <= 52) {
      if (x >= 986 && x <= 1068) { L.hint(g); S.play('clue'); return; }
      if (x >= 1074 && x <= 1156) { g.panel = 'journal'; S.play('open'); return; }
      if (x >= 1162 && x <= 1244) { S.toggleMute(); return; }
    }
    if (g.panel) {
      var dx = x - 946, dy = y - 130;
      if (dx * dx + dy * dy <= 30 * 30) { g.panel = null; S.play('look'); return; }
      var btns = P.buttons(g.panel);
      for (var i = 0; i < btns.length; i++) {
        if (!inRect(x, y, btns[i].slice(1))) continue;
        var parts = btns[i][0].split(':');
        if (parts[0] === 'key') act(L.pressKey(g, parts[1], now()));
        else if (parts[0] === 'hour')
          act(L.setClock(g, g.clockHour + Number(parts[1]), g.clockMin));
        else if (parts[0] === 'min')
          act(L.setClock(g, g.clockHour, g.clockMin + Number(parts[1])));
        else if (parts[0] === 'book') act(L.pullBook(g, parts[1]));
        else if (parts[0] === 'fit') act(L.fitPart(g, parts[1]));
        else if (parts[0] === 'ring') act(L.turnRing(g, Number(parts[1]), now()));
        return;
      }
      return; // clicks inside a panel never fall through to the room
    }
    for (var j = 0; j < A.HOTSPOTS.length; j++) {
      var hs = A.HOTSPOTS[j];
      if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) {
        act(L.click(g, hs.id, now()));
        return;
      }
    }
  }

  function pos(ev) {
    var r = canvas.getBoundingClientRect();
    return [(ev.clientX - r.left) * A.W / r.width,
            (ev.clientY - r.top) * A.H / r.height];
  }
  canvas.addEventListener('click', function (ev) {
    var p = pos(ev); onClick(p[0], p[1]);
  });
  canvas.addEventListener('mousemove', function (ev) {
    var p = pos(ev); hover = null;
    if (g.screen === 'room' && !g.panel) {
      for (var i = 0; i < A.HOTSPOTS.length; i++) {
        var hs = A.HOTSPOTS[i];
        if (p[0] >= hs.x && p[0] <= hs.x + hs.w &&
            p[1] >= hs.y && p[1] <= hs.y + hs.h) hover = hs.id;
      }
    }
    canvas.style.cursor = hover || g.panel || g.screen !== 'room'
      ? 'pointer' : 'default';
  });
  document.addEventListener('keydown', function (ev) {
    var k = ev.key.toLowerCase();
    if (g.screen === 'title' && (k === 'enter' || k === ' ')) { start(); return; }
    if (k === 'm') { S.toggleMute(); return; }
    if (g.screen !== 'room') return;
    if (k === 'escape') g.panel = null;
    else if (k === 'h') { L.hint(g); S.play('clue'); }
    else if (k === 'c') g.panel = g.panel === 'journal' ? null : 'journal';
    else if (k === '?') g.panel = 'help';
    else if (g.panel === 'keypad' && /^[0-9]$/.test(k))
      act(L.pressKey(g, k, now()));
    else if (g.panel === 'keypad' && k === 'enter')
      act(L.pressKey(g, 'enter', now()));
    else if (g.panel === 'keypad' && k === 'backspace')
      act(L.pressKey(g, 'clear', now()));
  });

  function drawTitle(t) {
    g.screen = 'room'; // room behind the title, fully dressed
    var demo = g;
    A.drawRoom(c, demo, t, null);
    A.drawChrome(c, demo, t, 0, S.isMuted());
    g.screen = 'title';
    c.fillStyle = 'rgba(15,35,48,.45)'; c.fillRect(0, 64, A.W, 520);
    A.text(c, 'THREE LOCKS', 640, 196, 92, '#ffffff');
    A.text(c, 'AT TEA TIME', 640, 282, 92, '#ffe9a8');
    A.text(c, 'One room. Three locks. Tea at 7:20.', 640, 356, 34, '#ffffff');
    c.fillStyle = '#e74c3c'; A.rr(c, 490, 404, 300, 76, 38); c.fill();
    A.text(c, '▶  ESCAPE', 640, 443, 38, '#ffffff');
    var best = bestScore();
    A.text(c, best ? 'Best score: ' + best + ' · click anywhere to play'
      : 'Click anywhere to play · clues hide in plain sight',
      640, 530, 24, '#ffffff');
  }

  function drawWin(t) {
    A.drawRoom(c, g, t, null);
    A.drawChrome(c, g, t, elapsed(), S.isMuted());
    // open door glow
    var grad = c.createLinearGradient(538, 110, 782, 584);
    grad.addColorStop(0, 'rgba(255,233,168,.92)');
    grad.addColorStop(1, 'rgba(255,178,107,.92)');
    c.fillStyle = grad; A.rr(c, 538, 110, 244, 474, 20); c.fill();
    A.drawSun(c, 660, 300, 52, '#ffb400');
    c.fillStyle = 'rgba(15,35,48,.38)'; c.fillRect(0, 64, A.W, 520);
    var r = L.grade(g);
    A.text(c, 'YOU ESCAPED!', 640, 176, 84, '#ffffff');
    A.text(c, 'Grade ' + r.letter + ' · Score ' + r.score, 640, 256, 44, '#ffe9a8');
    var mm = Math.floor(r.secs / 60), ss = r.secs % 60;
    A.text(c, 'Time ' + mm + ':' + (ss < 10 ? '0' : '') + ss +
      ' · Moves ' + g.moves + ' · Hints ' + g.hintsUsed, 640, 316, 30, '#ffffff');
    A.text(c, 'All three locks open before the tea went cold.', 640, 366, 28, '#ffffff');
    c.fillStyle = '#e74c3c'; A.rr(c, 490, 520, 300, 76, 38); c.fill();
    A.text(c, '↻  PLAY AGAIN', 640, 559, 34, '#ffffff');
  }

  function frame(t) {
    var dt = Math.min(0.05, (t - lastTick) / 1000); lastTick = t;
    if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 2.4);
    if (g.screen === 'title') drawTitle(t);
    else if (g.screen === 'win') drawWin(t);
    else {
      A.drawRoom(c, g, t, hover);
      A.drawChrome(c, g, t, elapsed(), S.isMuted());
      P.draw(c, g, t);
    }
    requestAnimationFrame(frame);
  }

  // Screenshot staging + self-test hooks (real states, reached through
  // the same logic functions a player uses).
  var q = new URLSearchParams(location.search);
  var shot = q.get('shot');
  if (shot) {
    g.screen = 'room'; g.startedAt = now() - 204000;
    if (shot === 'cover' || shot === 'keypad' || shot === 'dial' || shot === 'win') {
      L.click(g, 'plant', now()); L.click(g, 'doorKey', now());
      L.click(g, 'rug', now()); g.panel = null;
      L.click(g, 'painting', now()); g.panel = null;
      L.click(g, 'poster', now());
      L.click(g, 'clock', now()); L.setClock(g, 7, 20); g.panel = null;
      L.click(g, 'books', now());
      L.pullBook(g, 'red'); L.pullBook(g, 'gold'); L.pullBook(g, 'teal');
      g.panel = null;
      L.click(g, 'cabinet', now()); g.panel = null;
      g.message = 'LOCK 1 open! Two locks to go — the fish know the code.';
    }
    if (shot === 'keypad') { L.click(g, 'doorCode', now()); L.pressKey(g, '4', now()); }
    if (shot === 'dial') {
      L.click(g, 'doorCode', now());
      L.pressKey(g, '4', now()); L.pressKey(g, '1', now());
      L.pressKey(g, '7', now()); L.pressKey(g, 'enter', now());
      L.click(g, 'doorDial', now());
      L.fitPart(g, 'gear'); L.fitPart(g, 'medallion');
      L.turnRing(g, 0, now()); L.turnRing(g, 0, now()); L.turnRing(g, 0, now());
    }
    if (shot === 'win') {
      var fresh = L.newGame();
      L.solve(fresh, now() - 204000);
      fresh.finishedAt = now();
      g = fresh;
    }
    if (shot === 'title') { g = L.newGame(); }
  }
  if (q.get('selftest')) {
    var checks = [];
    var t1 = L.newGame(); L.solve(t1, 0);
    checks.push(['solvable', t1.screen === 'win']);
    var t2 = L.newGame(); t2.screen = 'room';
    L.click(t2, 'doorCode', 0);
    L.pressKey(t2, '9', 0); L.pressKey(t2, '9', 0); L.pressKey(t2, '9', 0);
    checks.push(['wrong code rejected', L.pressKey(t2, 'enter', 0) === 'wrong']);
    var t3 = L.newGame(); t3.screen = 'room';
    checks.push(['cabinet needs silver key', L.click(t3, 'cabinet', 0) === 'locked']);
    checks.push(['dial needs parts', L.turnRing(t3, 0, 0) === 'locked']);
    var passed = checks.filter(function (x) { return x[1]; }).length;
    document.title = 'selftest ' + passed + '/' + checks.length;
    g.message = 'Self-test: ' + passed + '/' + checks.length + ' passed';
    g.screen = 'room';
  }

  requestAnimationFrame(frame);
})();
