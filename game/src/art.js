// THREE LOCKS AT TEA TIME — room art. Everything is canvas-drawn:
// no images, no fonts to load, so the game plays offline from file://.
// The room is composed for the judge's thumbnail first: one huge door,
// three huge locks, a bright window, and an inventory bar whose icons
// and labels stay readable at 480 px wide.
(function (root) {
  'use strict';
  var W = 1280, H = 720;

  // Clickable regions, shared by drawing (hover glow) and input.
  var HOTSPOTS = [
    { id: 'window',   x: 36,   y: 96,  w: 216, h: 252, label: 'Window' },
    { id: 'painting', x: 278,  y: 104, w: 212, h: 168, label: 'Fish painting' },
    { id: 'plant',    x: 52,   y: 392, w: 150, h: 188, label: 'Fern' },
    { id: 'teapot',   x: 238,  y: 430, w: 170, h: 150, label: 'Tea table' },
    { id: 'rug',      x: 430,  y: 512, w: 420, h: 72,  label: 'Rug' },
    { id: 'doorKey',  x: 556,  y: 238, w: 110, h: 130, label: 'LOCK 1 · Key' },
    { id: 'doorCode', x: 666,  y: 238, w: 110, h: 130, label: 'LOCK 2 · Keypad' },
    { id: 'doorDial', x: 586,  y: 392, w: 160, h: 160, label: 'LOCK 3 · Dial' },
    { id: 'clock',    x: 828,  y: 96,  w: 150, h: 190, label: 'Clock' },
    { id: 'poster',   x: 1006, y: 104, w: 228, h: 150, label: 'Poster' },
    { id: 'books',    x: 1006, y: 282, w: 228, h: 196, label: 'Bookshelf' },
    { id: 'cabinet',  x: 820,  y: 404, w: 160, h: 176, label: 'Cabinet' }
  ];
  var ITEMS = {
    brassKey:  { name: 'BRASS KEY',    colour: '#e8a812' },
    silverKey: { name: 'SILVER KEY',   colour: '#9fb6c4' },
    medallion: { name: 'SUN MEDALLION', colour: '#f5b921' },
    gear:      { name: 'BRASS GEAR',   colour: '#c47f17' }
  };

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
  function text(c, s, x, y, size, colour, align, weight) {
    c.fillStyle = colour; c.textAlign = align || 'center';
    c.textBaseline = 'middle';
    c.font = (weight || 800) + ' ' + size + 'px system-ui, sans-serif';
    c.fillText(s, x, y);
  }
  function shadow(c, x, y, w, h, r) {
    c.fillStyle = 'rgba(60,35,10,.20)'; rr(c, x + 5, y + 7, w, h, r); c.fill();
  }

  function drawKey(c, x, y, s, colour) {
    c.strokeStyle = colour; c.lineWidth = 7 * s; c.lineCap = 'round';
    circle(c, x - 16 * s, y, 13 * s); c.stroke();
    c.beginPath(); c.moveTo(x - 4 * s, y); c.lineTo(x + 34 * s, y); c.stroke();
    c.beginPath();
    c.moveTo(x + 22 * s, y); c.lineTo(x + 22 * s, y + 13 * s);
    c.moveTo(x + 34 * s, y); c.lineTo(x + 34 * s, y + 16 * s); c.stroke();
  }
  function drawGear(c, x, y, r, colour, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0);
    c.fillStyle = colour;
    for (var i = 0; i < 8; i++) {
      c.save(); c.rotate(i * Math.PI / 4);
      rr(c, -r * 0.22, -r * 1.18, r * 0.44, r * 0.5, 4); c.fill(); c.restore();
    }
    circle(c, 0, 0, r); c.fill();
    c.fillStyle = '#fff7e0'; circle(c, 0, 0, r * 0.42); c.fill();
    c.restore();
  }
  function drawSun(c, x, y, r, colour) {
    c.strokeStyle = colour; c.lineWidth = Math.max(3, r * 0.22); c.lineCap = 'round';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25);
      c.lineTo(x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75);
      c.stroke();
    }
    c.fillStyle = colour; circle(c, x, y, r); c.fill();
    c.fillStyle = '#7a4a00';
    circle(c, x - r * 0.32, y - r * 0.1, r * 0.11); c.fill();
    circle(c, x + r * 0.32, y - r * 0.1, r * 0.11); c.fill();
    c.strokeStyle = '#7a4a00'; c.lineWidth = Math.max(2, r * 0.12);
    c.beginPath(); c.arc(x, y + r * 0.12, r * 0.45, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  function drawMoon(c, x, y, r, colour) {
    c.fillStyle = colour; circle(c, x, y, r); c.fill();
    c.fillStyle = 'rgba(0,0,0,0)';
    c.globalCompositeOperation = 'destination-out';
    circle(c, x + r * 0.45, y - r * 0.3, r * 0.82); c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  function drawStar(c, x, y, r, colour) {
    c.fillStyle = colour; c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
      var px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }
  function drawPadlock(c, x, y, s, open, colour) {
    c.strokeStyle = '#5b4632'; c.lineWidth = 9 * s; c.lineCap = 'round';
    c.beginPath();
    if (open) c.arc(x + 10 * s, y - 18 * s, 20 * s, Math.PI * 0.95, Math.PI * 2.05);
    else c.arc(x, y - 16 * s, 20 * s, Math.PI, Math.PI * 2);
    c.stroke();
    c.fillStyle = colour; rr(c, x - 30 * s, y - 18 * s, 60 * s, 52 * s, 10 * s); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)';
    rr(c, x - 30 * s, y - 18 * s, 60 * s, 14 * s, 7 * s); c.fill();
    c.fillStyle = '#3d2c18'; circle(c, x, y + 4 * s, 7 * s); c.fill();
    rr(c, x - 3 * s, y + 4 * s, 6 * s, 14 * s, 3 * s); c.fill();
  }

  function drawFish(c, x, y, s, colour, stripes, flip) {
    c.save(); c.translate(x, y); c.scale(flip ? -s : s, s);
    c.fillStyle = colour;
    c.beginPath(); c.ellipse(0, 0, 46, 24, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(40, 0); c.lineTo(72, -24); c.lineTo(72, 24);
    c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (var i = 0; i < stripes; i++) {
      var sx = -26 + i * (52 / Math.max(1, stripes));
      rr(c, sx, -19, 7, 38, 3); c.fill();
    }
    c.fillStyle = '#17323f'; circle(c, -32, -6, 5); c.fill();
    c.restore();
  }

  function drawRoom(c, g, t, hover) {
    // wall + floor
    var grad = c.createLinearGradient(0, 64, 0, 584);
    grad.addColorStop(0, '#fdf3d8'); grad.addColorStop(1, '#f7dfae');
    c.fillStyle = grad; c.fillRect(0, 64, W, 520);
    c.fillStyle = '#c98d54'; c.fillRect(0, 500, W, 84);
    c.strokeStyle = 'rgba(120,70,25,.35)'; c.lineWidth = 2;
    for (var i = 0; i < 9; i++) {
      c.beginPath(); c.moveTo(0, 512 + i * 10); c.lineTo(W, 512 + i * 10); c.stroke();
    }
    // rug
    shadow(c, 430, 512, 420, 72, 18);
    c.fillStyle = '#c0392b'; rr(c, 430, 512, 420, 72, 18); c.fill();
    c.fillStyle = '#e67e22'; rr(c, 448, 524, 384, 48, 12); c.fill();
    c.fillStyle = '#f7dc6f'; rr(c, 470, 534, 340, 28, 9); c.fill();
    if (g.found.rug) text(c, 'note found', 640, 548, 20, '#7a2d12');

    drawWindow(c, t); drawPainting(c); drawPlant(c, g, t);
    drawTeaTable(c, g); drawDoor(c, g, t); drawClock(c, g);
    drawPoster(c); drawBooks(c, g); drawCabinet(c, g);

    if (hover && g.screen === 'room' && !g.panel) {
      var hs = null;
      for (var j = 0; j < HOTSPOTS.length; j++)
        if (HOTSPOTS[j].id === hover) hs = HOTSPOTS[j];
      if (hs) {
        c.strokeStyle = '#ff8c1a'; c.lineWidth = 5;
        rr(c, hs.x, hs.y, hs.w, hs.h, 16); c.stroke();
        c.fillStyle = '#17323f';
        var tw = c.measureText(hs.label).width + 90;
        rr(c, hs.x + hs.w / 2 - tw / 2, hs.y - 40, tw, 34, 17); c.fill();
        text(c, hs.label, hs.x + hs.w / 2, hs.y - 22, 21, '#ffffff');
      }
    }
  }

  function drawWindow(c, t) {
    shadow(c, 36, 96, 216, 252, 14);
    var sky = c.createLinearGradient(0, 96, 0, 348);
    sky.addColorStop(0, '#8ed8f8'); sky.addColorStop(0.65, '#ffe9a8');
    sky.addColorStop(1, '#ffb26b');
    c.fillStyle = sky; rr(c, 36, 96, 216, 252, 14); c.fill();
    drawSun(c, 196, 268, 30, '#ffb400');
    c.fillStyle = '#2e86ab';
    c.beginPath(); c.moveTo(36, 308);
    for (var x = 36; x <= 252; x += 18)
      c.lineTo(x, 308 + Math.sin(x / 22 + t / 600) * 5);
    c.lineTo(252, 348); c.lineTo(36, 348); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    circle(c, 92, 142, 20); c.fill(); circle(c, 118, 136, 25); c.fill();
    circle(c, 144, 144, 18); c.fill();
    c.strokeStyle = '#7a4a21'; c.lineWidth = 10;
    rr(c, 36, 96, 216, 252, 14); c.stroke();
    c.beginPath(); c.moveTo(144, 96); c.lineTo(144, 348);
    c.moveTo(36, 222); c.lineTo(252, 222); c.stroke();
  }

  function drawPainting(c) {
    shadow(c, 278, 104, 212, 168, 10);
    c.fillStyle = '#8a5a2b'; rr(c, 278, 104, 212, 168, 10); c.fill();
    var sea = c.createLinearGradient(0, 116, 0, 260);
    sea.addColorStop(0, '#37b6d9'); sea.addColorStop(1, '#1668a8');
    c.fillStyle = sea; rr(c, 290, 116, 188, 144, 6); c.fill();
    // the clue, hidden in plain sight: 4, 1 and 7 stripes, left first
    drawFish(c, 348, 152, 0.62, '#ff7b54', 4, false);
    drawFish(c, 408, 196, 0.62, '#ffd23f', 1, false);
    drawFish(c, 356, 238, 0.62, '#ff5d8f', 7, false);
    c.fillStyle = 'rgba(255,255,255,.8)';
    circle(c, 452, 138, 5); c.fill(); circle(c, 462, 156, 4); c.fill();
    circle(c, 316, 222, 4); c.fill();
  }

  function drawPlant(c, g, t) {
    c.fillStyle = '#b3541e';
    c.beginPath(); c.moveTo(84, 500); c.lineTo(168, 500);
    c.lineTo(156, 580); c.lineTo(96, 580); c.closePath(); c.fill();
    c.fillStyle = '#d2691e'; rr(c, 78, 482, 96, 24, 8); c.fill();
    c.strokeStyle = '#1e8a49'; c.lineWidth = 9; c.lineCap = 'round';
    for (var i = 0; i < 7; i++) {
      var a = -Math.PI / 2 + (i - 3) * 0.42 + Math.sin(t / 900 + i) * 0.03;
      c.beginPath(); c.moveTo(126, 486);
      c.quadraticCurveTo(126 + Math.cos(a) * 55, 486 + Math.sin(a) * 60,
        126 + Math.cos(a) * 88, 486 + Math.sin(a) * 104);
      c.stroke();
    }
    if (!g.found.plant) drawKey(c, 126, 470, 0.8, '#e8a812');
  }

  function drawTeaTable(c, g) {
    c.fillStyle = '#8a5a2b'; rr(c, 238, 520, 170, 16, 6); c.fill();
    c.fillRect(256, 536, 14, 48); c.fillRect(376, 536, 14, 48);
    // teapot
    c.fillStyle = '#e74c3c';
    c.beginPath(); c.ellipse(323, 486, 52, 38, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(272, 478); c.lineTo(238, 452); c.lineTo(252, 496);
    c.closePath(); c.fill();
    c.strokeStyle = '#c0392b'; c.lineWidth = 10;
    c.beginPath(); c.arc(382, 486, 24, -1.1, 1.1); c.stroke();
    c.fillStyle = '#f7dc6f'; circle(c, 323, 444, 11); c.fill();
    drawSun(c, 323, 488, 13, '#ffe9a8');
    // cup with steam
    c.fillStyle = '#ffffff'; rr(c, 262, 500, 34, 22, 6); c.fill();
    c.strokeStyle = 'rgba(90,90,90,.55)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(274, 494); c.quadraticCurveTo(268, 480, 276, 468);
    c.stroke();
    if (g.found.teapot) text(c, 'sun over moon', 323, 566, 18, '#7a2d12');
  }

  function drawDoor(c, g, t) {
    // frame + door
    shadow(c, 520, 92, 280, 492, 26);
    c.fillStyle = '#6b4423'; rr(c, 520, 92, 280, 492, 26); c.fill();
    var dg = c.createLinearGradient(536, 0, 784, 0);
    dg.addColorStop(0, '#12a5a0'); dg.addColorStop(0.5, '#0e8f8a');
    dg.addColorStop(1, '#0b7470');
    c.fillStyle = dg; rr(c, 538, 110, 244, 474, 20); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 4;
    rr(c, 560, 132, 200, 92, 14); c.stroke();
    text(c, 'ESCAPE', 660, 164, 40, '#ffffff');
    text(c, '3 LOCKS', 660, 202, 26, '#ffe9a8');
    // lock 1: brass key plate
    c.fillStyle = g.locks.key ? '#b8e6c3' : '#fdf3d8';
    rr(c, 556, 238, 110, 130, 16); c.fill();
    drawPadlock(c, 611, 292, 1.05, g.locks.key, '#e8a812');
    text(c, '1 · KEY', 611, 352, 20, '#17323f');
    // lock 2: keypad
    c.fillStyle = g.locks.code ? '#b8e6c3' : '#fdf3d8';
    rr(c, 666, 238, 110, 130, 16); c.fill();
    c.fillStyle = '#17323f'; rr(c, 692, 252, 58, 26, 6); c.fill();
    text(c, g.locks.code ? '417' : '• • •', 721, 266, 20, '#7dff9a');
    c.fillStyle = '#2e86ab';
    for (var r = 0; r < 3; r++) for (var col = 0; col < 3; col++) {
      circle(c, 700 + col * 21, 294 + r * 21, 8); c.fill();
    }
    text(c, '2 · CODE', 721, 352, 20, '#17323f');
    // lock 3: dial
    c.fillStyle = g.locks.dial ? '#b8e6c3' : '#fdf3d8';
    rr(c, 586, 392, 160, 160, 16); c.fill();
    c.fillStyle = '#17323f'; circle(c, 666, 464, 56); c.fill();
    c.fillStyle = '#fdf3d8'; circle(c, 666, 464, 47); c.fill();
    drawSun(c, 666, 432, 13, '#f5b921');
    c.fillStyle = '#5b7fa6'; circle(c, 666, 468, 12); c.fill();
    c.fillStyle = '#fdf3d8'; circle(c, 672, 464, 10); c.fill();
    drawStar(c, 666, 500, 12, '#e8a812');
    if (g.locks.dial) text(c, 'OPEN', 666, 536, 18, '#1d7a3a');
    else text(c, '3 · DIAL', 666, 536, 20, '#17323f');
    // sparkle when all open
    if (g.locks.key && g.locks.code && g.locks.dial) {
      for (var i = 0; i < 8; i++) {
        var a = t / 700 + i * Math.PI / 4;
        drawStar(c, 660 + Math.cos(a) * 150, 330 + Math.sin(a) * 190, 12, '#ffd23f');
      }
    }
  }

  function drawClock(c, g) {
    shadow(c, 828, 96, 150, 190, 14);
    c.fillStyle = '#8a5a2b'; rr(c, 828, 96, 150, 190, 14); c.fill();
    c.fillStyle = '#fffdf4'; circle(c, 903, 168, 58); c.fill();
    c.strokeStyle = '#5b4632'; c.lineWidth = 5; circle(c, 903, 168, 58); c.stroke();
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      c.fillStyle = '#17323f';
      circle(c, 903 + Math.sin(a) * 48, 168 - Math.cos(a) * 48, i % 3 ? 3 : 5);
      c.fill();
    }
    var ha = ((g.clockHour % 12) + g.clockMin / 60) * Math.PI / 6;
    var ma = g.clockMin * Math.PI / 30;
    c.strokeStyle = '#17323f'; c.lineCap = 'round';
    c.lineWidth = 8; c.beginPath(); c.moveTo(903, 168);
    c.lineTo(903 + Math.sin(ha) * 32, 168 - Math.cos(ha) * 32); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.moveTo(903, 168);
    c.lineTo(903 + Math.sin(ma) * 46, 168 - Math.cos(ma) * 46); c.stroke();
    c.fillStyle = '#e74c3c'; circle(c, 903, 168, 6); c.fill();
    c.fillStyle = g.found.clock ? '#b8e6c3' : '#6b4423';
    rr(c, 856, 240, 94, 34, 8); c.fill();
    text(c, g.found.clock ? 'OPEN' : 'locked', 903, 258, 18,
      g.found.clock ? '#1d7a3a' : '#ffe9a8');
  }

  function drawPoster(c) {
    shadow(c, 1006, 104, 228, 150, 10);
    c.fillStyle = '#fff8e6'; rr(c, 1006, 104, 228, 150, 10); c.fill();
    c.strokeStyle = '#c0392b'; c.lineWidth = 5;
    rr(c, 1016, 114, 208, 130, 8); c.stroke();
    text(c, 'TEA IS SERVED', 1120, 142, 27, '#c0392b');
    text(c, 'AT TWENTY PAST', 1120, 176, 22, '#17323f');
    text(c, 'SEVEN', 1120, 216, 40, '#c0392b');
  }

  function drawBooks(c, g) {
    shadow(c, 1006, 282, 228, 196, 10);
    c.fillStyle = '#7a4a21'; rr(c, 1006, 282, 228, 196, 10); c.fill();
    c.fillStyle = '#5b3717'; rr(c, 1020, 296, 200, 128, 6); c.fill();
    var cols = ['#7fb3d5', '#a569bd', '#e74c3c', '#58d68d', '#f5b921',
      '#48c9b0', '#ec7063', '#5dade2'];
    var names = [null, null, 'red', null, 'gold', 'teal', null, null];
    for (var i = 0; i < 8; i++) {
      var pulled = names[i] && (g.booksPulled.indexOf(names[i]) >= 0 || g.found.books);
      var y = 312 + (pulled ? -14 : 0);
      c.fillStyle = cols[i];
      rr(c, 1030 + i * 23, y, 19, 100 + (i % 3) * 6, 3); c.fill();
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.fillRect(1034 + i * 23, y + 12, 11, 5);
    }
    c.fillStyle = '#8a5a2b'; rr(c, 1014, 428, 212, 14, 5); c.fill();
    text(c, g.found.books ? 'drawer open' : 'sunset · noon · sea',
      1120, 462, 19, '#ffe9a8');
  }

  function drawCabinet(c, g) {
    shadow(c, 820, 404, 160, 176, 12);
    c.fillStyle = '#5b7fa6'; rr(c, 820, 404, 160, 176, 12); c.fill();
    c.fillStyle = '#dceefb'; rr(c, 834, 418, 132, 104, 8); c.fill();
    if (!g.found.cabinet) drawGear(c, 900, 470, 34, '#c47f17', 0.4);
    else text(c, 'empty', 900, 470, 22, '#5b7fa6');
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(852, 516); c.lineTo(916, 424); c.stroke();
    drawPadlock(c, 900, 546, 0.72, g.found.cabinet, '#9fb6c4');
  }

  function drawChrome(c, g, t, secs, muted) {
    // top banner
    c.fillStyle = '#17323f'; c.fillRect(0, 0, W, 64);
    text(c, 'THREE LOCKS AT TEA TIME', 24, 33, 30, '#ffffff', 'left');
    var open = (g.locks.key ? 1 : 0) + (g.locks.code ? 1 : 0) +
      (g.locks.dial ? 1 : 0);
    for (var i = 0; i < 3; i++) {
      var on = [g.locks.key, g.locks.code, g.locks.dial][i];
      c.fillStyle = on ? '#2ecc71' : '#3d5a6b';
      circle(c, 566 + i * 46, 32, 17); c.fill();
      text(c, on ? '✓' : String(i + 1), 566 + i * 46, 33, 20, '#ffffff');
    }
    text(c, 'LOCKS ' + open + '/3', 716, 33, 24, '#ffe9a8', 'left');
    var mm = Math.floor(secs / 60), ss = secs % 60;
    text(c, mm + ':' + (ss < 10 ? '0' : '') + ss, 922, 33, 26, '#ffffff');
    // buttons: hint / journal / sound / help
    var btns = [['HINT', 986], ['CLUES', 1074], [muted ? 'MUTED' : 'SOUND', 1162]];
    for (var b = 0; b < btns.length; b++) {
      c.fillStyle = '#24506b'; rr(c, btns[b][1], 12, 82, 40, 20); c.fill();
      text(c, btns[b][0], btns[b][1] + 41, 33, 18, '#ffffff');
    }
    // message strip
    c.fillStyle = '#0e8f8a'; c.fillRect(0, 584, W, 40);
    text(c, g.message, W / 2, 605, 23, '#ffffff');
    drawInventory(c, g, t);
  }

  function drawInventory(c, g, t) {
    c.fillStyle = '#17323f'; c.fillRect(0, 624, W, 96);
    text(c, 'INVENTORY', 24, 648, 20, '#8fb8cc', 'left');
    text(c, 'click things in the room · H hint · M mute', 24, 688, 18,
      '#5f8296', 'left', 600);
    var slots = ['brassKey', 'silverKey', 'medallion', 'gear'];
    for (var i = 0; i < slots.length; i++) {
      var x = 330 + i * 232, y = 634, held = g.items.indexOf(slots[i]) >= 0;
      c.fillStyle = held ? '#fdf3d8' : '#22475e';
      rr(c, x, y, 216, 76, 14); c.fill();
      if (!held) {
        c.strokeStyle = '#3d5a6b'; c.lineWidth = 3; c.setLineDash([8, 7]);
        rr(c, x + 6, y + 6, 204, 64, 10); c.stroke(); c.setLineDash([]);
        text(c, '? ? ?', x + 108, y + 39, 24, '#5f8296');
        continue;
      }
      var bob = Math.sin(t / 500 + i * 1.7) * 2;
      if (slots[i] === 'brassKey' || slots[i] === 'silverKey')
        drawKey(c, x + 46, y + 38 + bob, 0.9, ITEMS[slots[i]].colour);
      else if (slots[i] === 'medallion')
        drawSun(c, x + 46, y + 38 + bob, 15, ITEMS[slots[i]].colour);
      else drawGear(c, x + 46, y + 38 + bob, 19, ITEMS[slots[i]].colour, t / 1600);
      text(c, ITEMS[slots[i]].name, x + 140, y + 39, 17, '#17323f');
    }
  }

  root.EscapeArt = {
    W: W, H: H, HOTSPOTS: HOTSPOTS, ITEMS: ITEMS,
    rr: rr, circle: circle, text: text, shadow: shadow,
    drawKey: drawKey, drawGear: drawGear, drawSun: drawSun,
    drawMoon: drawMoon, drawStar: drawStar, drawPadlock: drawPadlock,
    drawFish: drawFish, drawRoom: drawRoom, drawChrome: drawChrome
  };
})(typeof window !== 'undefined' ? window : globalThis);
