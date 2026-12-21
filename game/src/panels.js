// THREE LOCKS AT TEA TIME — zoom panels. Clicking a hotspot opens one
// of these large, readable close-ups: the fish painting, the clock you
// set by hand, the three books, the keypad, and the sun/moon/star dial.
// Each panel declares its own buttons so input and drawing never drift.
(function (root) {
  'use strict';
  var A = root.EscapeArt;

  function frame(c, title, sub) {
    c.fillStyle = 'rgba(15,35,48,.62)'; c.fillRect(0, 0, A.W, A.H);
    A.shadow(c, 290, 92, 700, 500, 24);
    c.fillStyle = '#fdf6df'; A.rr(c, 290, 92, 700, 500, 24); c.fill();
    c.fillStyle = '#0e8f8a'; A.rr(c, 290, 92, 700, 76, 24); c.fill();
    c.fillRect(290, 140, 700, 28);
    A.text(c, title, 640, 126, 36, '#ffffff');
    if (sub) A.text(c, sub, 640, 196, 23, '#5b4632', 'center', 700);
    // close button
    c.fillStyle = '#e74c3c'; A.circle(c, 946, 130, 24); c.fill();
    A.text(c, '✕', 946, 131, 26, '#ffffff');
  }
  function button(c, x, y, w, h, label, colour, size) {
    c.fillStyle = colour || '#17323f'; A.rr(c, x, y, w, h, 14); c.fill();
    A.text(c, label, x + w / 2, y + h / 2 + 1, size || 26, '#ffffff');
  }

  // Button rectangles per panel: [id, x, y, w, h]
  function buttons(panel) {
    switch (panel) {
      case 'keypad': {
        var out = [], digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
        for (var i = 0; i < 9; i++)
          out.push(['key:' + digits[i], 500 + (i % 3) * 100,
            300 + Math.floor(i / 3) * 78, 84, 64]);
        out.push(['key:clear', 500, 534, 84, 52]);
        out.push(['key:0', 600, 534, 84, 52]);
        out.push(['key:enter', 700, 534, 84, 52]);
        return out;
      }
      case 'clock':
        return [['hour:-1', 430, 470, 90, 58], ['hour:1', 760, 470, 90, 58],
          ['min:-5', 430, 390, 90, 58], ['min:5', 760, 390, 90, 58]];
      case 'books':
        return [['book:red', 430, 280, 110, 220], ['book:gold', 585, 280, 110, 220],
          ['book:teal', 740, 280, 110, 220]];
      case 'dial':
        return [['fit:gear', 380, 496, 220, 62], ['fit:medallion', 680, 496, 220, 62],
          ['ring:0', 505, 238, 270, 74], ['ring:1', 505, 322, 270, 74],
          ['ring:2', 505, 406, 270, 74]];
      default: return [];
    }
  }

  function draw(c, g, t) {
    if (!g.panel) return;
    var shakeX = g.shake > 0 ? Math.sin(t / 28) * 7 * g.shake : 0;
    c.save(); c.translate(shakeX, 0);
    if (g.panel === 'painting') drawPainting(c);
    else if (g.panel === 'note') drawNote(c);
    else if (g.panel === 'clock') drawClock(c, g);
    else if (g.panel === 'books') drawBooks(c, g);
    else if (g.panel === 'keypad') drawKeypad(c, g);
    else if (g.panel === 'dial') drawDial(c, g, t);
    else if (g.panel === 'cabinet') drawCabinet(c, g);
    else if (g.panel === 'journal') drawJournal(c, g);
    else if (g.panel === 'help') drawHelp(c);
    c.restore();
  }

  function drawPainting(c) {
    frame(c, 'THE FISH PAINTING', 'Three fish swim left. Count their stripes — left fish first.');
    var sea = c.createLinearGradient(0, 230, 0, 540);
    sea.addColorStop(0, '#37b6d9'); sea.addColorStop(1, '#1668a8');
    c.fillStyle = sea; A.rr(c, 350, 230, 580, 310, 16); c.fill();
    A.drawFish(c, 520, 300, 1.25, '#ff7b54', 4, false);
    A.drawFish(c, 700, 392, 1.25, '#ffd23f', 1, false);
    A.drawFish(c, 540, 484, 1.25, '#ff5d8f', 7, false);
    c.fillStyle = 'rgba(255,255,255,.85)';
    A.circle(c, 862, 272, 9); c.fill(); A.circle(c, 884, 304, 7); c.fill();
    A.circle(c, 404, 452, 7); c.fill();
  }

  function drawNote(c) {
    frame(c, 'NOTE UNDER THE RUG', 'Someone hid this where only a searcher would look.');
    c.fillStyle = '#fffdf4'; A.rr(c, 420, 250, 440, 250, 10); c.fill();
    c.strokeStyle = '#d8c690'; c.lineWidth = 3;
    A.rr(c, 420, 250, 440, 250, 10); c.stroke();
    A.text(c, '“Count the stripes.', 640, 330, 40, '#5b4632');
    A.text(c, 'Left fish first.”', 640, 388, 40, '#5b4632');
    A.text(c, '— the last guest', 640, 456, 26, '#8a7350', 'center', 600);
  }

  function drawClock(c, g) {
    frame(c, 'THE TEA CLOCK', 'Set the hands. Tea is served at twenty past seven.');
    c.fillStyle = '#fffdf4'; A.circle(c, 640, 368, 112); c.fill();
    c.strokeStyle = '#5b4632'; c.lineWidth = 8; A.circle(c, 640, 368, 112); c.stroke();
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6;
      A.text(c, String(i === 0 ? 12 : i), 640 + Math.sin(a) * 88,
        368 - Math.cos(a) * 88, 26, '#17323f');
    }
    var ha = ((g.clockHour % 12) + g.clockMin / 60) * Math.PI / 6;
    var ma = g.clockMin * Math.PI / 30;
    c.strokeStyle = '#17323f'; c.lineCap = 'round';
    c.lineWidth = 13; c.beginPath(); c.moveTo(640, 368);
    c.lineTo(640 + Math.sin(ha) * 58, 368 - Math.cos(ha) * 58); c.stroke();
    c.lineWidth = 8; c.beginPath(); c.moveTo(640, 368);
    c.lineTo(640 + Math.sin(ma) * 86, 368 - Math.cos(ma) * 86); c.stroke();
    c.fillStyle = '#e74c3c'; A.circle(c, 640, 368, 10); c.fill();
    var mm = g.clockMin < 10 ? '0' + g.clockMin : '' + g.clockMin;
    A.text(c, g.clockHour + ':' + mm, 640, 252, 44, '#0e8f8a');
    button(c, 430, 390, 90, 58, '−5m', '#2e86ab');
    button(c, 760, 390, 90, 58, '+5m', '#2e86ab');
    button(c, 430, 470, 90, 58, '−1h', '#17323f');
    button(c, 760, 470, 90, 58, '+1h', '#17323f');
    if (g.found.clock)
      A.text(c, '✓ Compartment open — SUN MEDALLION taken', 640, 556, 26, '#1d7a3a');
  }

  function drawBooks(c, g) {
    frame(c, 'THE BOOKSHELF', '“Sunset, noon, then the sea.” Pull three books in order.');
    var books = [['red', '#e74c3c', 'SUNSET'], ['gold', '#f5b921', 'NOON'],
      ['teal', '#12a5a0', 'SEA']];
    for (var i = 0; i < 3; i++) {
      var x = 430 + i * 155;
      var pulled = g.booksPulled.indexOf(books[i][0]) >= 0 || g.found.books;
      var y = 280 + (pulled ? -26 : 0);
      c.fillStyle = books[i][1]; A.rr(c, x, y, 110, 220, 10); c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 14, y + 24, 82, 10);
      c.fillRect(x + 14, y + 168, 82, 10);
      A.text(c, books[i][2], x + 55, y + 110, 27, '#ffffff');
      if (pulled) A.text(c, '✓', x + 55, y - 22, 34, '#1d7a3a');
    }
    c.fillStyle = '#8a5a2b'; A.rr(c, 400, 500, 480, 18, 6); c.fill();
    A.text(c, g.found.books ? '✓ Drawer open — SILVER KEY taken'
      : 'Pulled so far: ' + (g.booksPulled.join(' → ') || 'none'),
      640, 556, 26, g.found.books ? '#1d7a3a' : '#5b4632');
  }

  function drawKeypad(c, g) {
    frame(c, 'LOCK 2 · KEYPAD', 'Three digits. The fish know them.');
    c.fillStyle = '#17323f'; A.rr(c, 500, 228, 284, 58, 12); c.fill();
    var shown = (g.keypadEntry + '•••').slice(0, 3).split('').join(' ');
    A.text(c, shown, 642, 258, 42, '#7dff9a');
    var btns = buttons('keypad');
    for (var i = 0; i < btns.length; i++) {
      var id = btns[i][0].slice(4);
      var label = id === 'clear' ? 'CLR' : id === 'enter' ? 'ENTER' : id;
      button(c, btns[i][1], btns[i][2], btns[i][3], btns[i][4], label,
        id === 'enter' ? '#1d9e4b' : id === 'clear' ? '#c0392b' : '#2e86ab',
        id.length > 1 ? 21 : 32);
    }
  }

  var SYMBOLS = ['sun', 'wave', 'moon', 'leaf', 'star', 'shell'];
  function drawSymbol(c, name, x, y, r) {
    if (name === 'sun') A.drawSun(c, x, y, r * 0.62, '#f5b921');
    else if (name === 'moon') {
      c.fillStyle = '#5b7fa6'; A.circle(c, x, y, r * 0.8); c.fill();
      c.fillStyle = '#fdf6df'; A.circle(c, x + r * 0.38, y - r * 0.28, r * 0.66); c.fill();
    } else if (name === 'star') A.drawStar(c, x, y, r, '#e8a812');
    else if (name === 'wave') {
      c.strokeStyle = '#2e86ab'; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath();
      for (var i = 0; i <= 20; i++) {
        var px = x - r + i * (2 * r / 20);
        var py = y + Math.sin(i / 20 * Math.PI * 2) * r * 0.4;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    } else if (name === 'leaf') {
      c.fillStyle = '#1e8a49';
      c.beginPath(); c.ellipse(x, y, r * 0.55, r, 0.7, 0, Math.PI * 2); c.fill();
    } else {
      c.fillStyle = '#ff8fab';
      c.beginPath(); c.arc(x, y + r * 0.3, r * 0.85, Math.PI, 0); c.closePath(); c.fill();
    }
  }

  function drawDial(c, g, t) {
    frame(c, 'LOCK 3 · THE DIAL', 'Fit both parts, then align: sun over moon, star below.');
    var names = ['SUN ring', 'MOON ring', 'STAR ring'];
    for (var i = 0; i < 3; i++) {
      var y = 238 + i * 84;
      c.fillStyle = '#17323f'; A.rr(c, 505, y, 270, 74, 16); c.fill();
      A.text(c, names[i], 600, y + 38, 24, '#8fb8cc');
      c.fillStyle = '#fdf6df'; A.circle(c, 716, y + 37, 30); c.fill();
      drawSymbol(c, SYMBOLS[g.rings[i]], 716, y + 37, 22);
    }
    button(c, 380, 496, 220, 62,
      g.gearFitted ? '✓ GEAR FITTED' : 'FIT THE GEAR',
      g.gearFitted ? '#1d9e4b' : '#c47f17', 23);
    button(c, 680, 496, 220, 62,
      g.medallionFitted ? '✓ MEDALLION IN' : 'FIT MEDALLION',
      g.medallionFitted ? '#1d9e4b' : '#c47f17', 23);
    if (g.gearFitted) A.drawGear(c, 430, 300, 34, '#c47f17', t / 1400);
    if (g.medallionFitted) A.drawSun(c, 850, 300, 26, '#f5b921');
  }

  function drawCabinet(c, g) {
    frame(c, 'THE GLASS CABINET', g.found.cabinet
      ? 'The silver key did its work.' : 'Locked.');
    c.fillStyle = '#dceefb'; A.rr(c, 470, 240, 340, 260, 16); c.fill();
    if (!g.found.cabinet) A.drawGear(c, 640, 370, 70, '#c47f17', 0.4);
    else A.text(c, 'BRASS GEAR taken ✓', 640, 370, 34, '#1d7a3a');
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(520, 490); c.lineTo(660, 256); c.stroke();
  }

  function drawJournal(c, g) {
    frame(c, 'YOUR CLUES', g.journal.length ? 'Everything you have earned so far.'
      : 'No clues yet — search the room.');
    for (var i = 0; i < g.journal.length; i++)
      A.text(c, '•  ' + g.journal[i], 380, 262 + i * 46, 25, '#17323f', 'left', 700);
  }

  function drawHelp(c) {
    frame(c, 'HOW TO ESCAPE', 'One room, three locks, no timer panic.');
    var lines = [
      'Click anything in the room to search or zoom in.',
      'LOCK 1 wants a key · LOCK 2 wants a 3-digit code',
      'LOCK 3 wants two fitted parts and aligned rings.',
      'Clues hide in plain sight: painting, poster, plaque.',
      'Stuck? Press HINT — it escalates one step at a time.',
      'Keys: H hint · C clues · M mute · Esc close panel'
    ];
    for (var i = 0; i < lines.length; i++)
      A.text(c, lines[i], 640, 272 + i * 48, 27, '#17323f', 'center', 700);
  }

  root.EscapePanels = { draw: draw, buttons: buttons, frame: frame, button: button };
})(typeof window !== 'undefined' ? window : globalThis);
