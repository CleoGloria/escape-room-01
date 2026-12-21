// THREE LOCKS AT TEA TIME — pure puzzle logic.
// No DOM, no canvas: Node tests drive this exact file, and the browser
// game uses the same rules, so a solution proven in tests is the
// solution a player can reach.
(function (root) {
  'use strict';

  var CODE = '417';            // stripes on the three painted fish
  var TEA_HOUR = 7, TEA_MIN = 20;
  var BOOK_ORDER = ['red', 'gold', 'teal']; // sunset -> noon -> sea
  var RING_TARGET = [0, 2, 4]; // sun / moon / star ring positions (of 6)

  function newGame() {
    return {
      screen: 'title',          // title | room | win
      panel: null,              // painting|clock|books|keypad|dial|note|cabinet
      items: [],                // brassKey silverKey medallion gear
      selected: null,
      locks: { key: false, code: false, dial: false },
      found: {},                // one-shot discoveries
      journal: [],              // clue lines the player has earned
      keypadEntry: '',
      clockHour: 3, clockMin: 45,
      booksPulled: [],
      rings: [3, 5, 1],
      gearFitted: false, medallionFitted: false,
      moves: 0, hintsUsed: 0, startedAt: 0, finishedAt: 0,
      message: 'Three locks. One room. Tea at 7:20.',
      shake: 0
    };
  }

  function has(g, item) { return g.items.indexOf(item) >= 0; }
  function give(g, item) { if (!has(g, item)) g.items.push(item); }
  function note(g, line) {
    if (g.journal.indexOf(line) < 0) g.journal.push(line);
  }
  function say(g, msg) { g.message = msg; return msg; }
  function locksOpen(g) {
    return (g.locks.key ? 1 : 0) + (g.locks.code ? 1 : 0) + (g.locks.dial ? 1 : 0);
  }
  function maybeWin(g, now) {
    if (locksOpen(g) === 3 && g.screen === 'room') {
      g.screen = 'win'; g.panel = null; g.finishedAt = now || 0;
      say(g, 'The door swings open on a sunrise. You escaped!');
      return true;
    }
    return false;
  }

  // Every clickable thing in the room, in one place. Returns a short
  // event tag the UI turns into sound / animation.
  function click(g, id, now) {
    if (g.screen !== 'room') return 'none';
    g.moves++;
    switch (id) {
      case 'plant':
        if (!g.found.plant) {
          g.found.plant = true; give(g, 'brassKey');
          say(g, 'Under the fern: a BRASS KEY, still warm from the sun.');
          return 'pickup';
        }
        return say(g, 'The fern rustles. Nothing else hides here.'), 'look';
      case 'rug':
        if (!g.found.rug) {
          g.found.rug = true;
          note(g, 'Rug note: "Count the stripes. Left fish first."');
          say(g, 'A note under the rug: "Count the stripes. Left fish first."');
          g.panel = 'note'; return 'clue';
        }
        g.panel = 'note'; return 'open';
      case 'painting':
        g.panel = 'painting';
        if (!g.found.painting) {
          g.found.painting = true;
          note(g, 'Painting: three fish, stripes left to right.');
        }
        say(g, 'Three painted fish swim left. Their stripes look deliberate.');
        return 'open';
      case 'poster':
        note(g, 'Poster: "TEA IS SERVED AT TWENTY PAST SEVEN."');
        say(g, 'The poster reads: TEA IS SERVED AT TWENTY PAST SEVEN.');
        return 'clue';
      case 'clock':
        g.panel = 'clock';
        say(g, 'The clock has a brass compartment under its face.');
        return 'open';
      case 'books':
        g.panel = 'books';
        note(g, 'Shelf plaque: "Sunset, noon, then the sea."');
        say(g, 'A plaque: "Sunset, noon, then the sea." Three books stand out.');
        return 'open';
      case 'cabinet':
        if (g.found.cabinet) { g.panel = 'cabinet'; return 'open'; }
        if (has(g, 'silverKey')) {
          g.found.cabinet = true; give(g, 'gear'); g.panel = 'cabinet';
          say(g, 'The silver key turns. Inside: a heavy brass GEAR.');
          return 'pickup';
        }
        g.shake = 1;
        say(g, 'Locked glass cabinet. A gear glints inside. It wants a silver key.');
        return 'locked';
      case 'teapot':
        if (!g.found.teapot) {
          g.found.teapot = true;
          note(g, 'Teapot lid: a tiny sun over a crescent moon.');
          say(g, 'Inside the lid, engraved: a sun above a crescent moon.');
          return 'clue';
        }
        say(g, 'Cold tea. The engraving still shows sun over moon.');
        return 'look';
      case 'window':
        say(g, 'Sunrise over the harbour. Freedom is one door away.');
        return 'look';
      case 'doorKey':
        if (g.locks.key) { say(g, 'The key lock is already open.'); return 'look'; }
        if (has(g, 'brassKey')) {
          g.locks.key = true;
          say(g, 'CLUNK. The brass key opens LOCK 1 of 3.');
          maybeWin(g, now); return 'unlock';
        }
        g.shake = 1;
        say(g, 'LOCK 1 wants a brass key. Something green might hide one.');
        return 'locked';
      case 'doorCode':
        if (g.locks.code) { say(g, 'The keypad lock is already open.'); return 'look'; }
        g.panel = 'keypad'; g.keypadEntry = '';
        say(g, 'LOCK 2: a three-digit keypad. Fish stripes, perhaps?');
        return 'open';
      case 'doorDial':
        if (g.locks.dial) { say(g, 'The dial lock is already open.'); return 'look'; }
        g.panel = 'dial';
        say(g, 'LOCK 3: three rings — sun, moon, star — and two empty sockets.');
        return 'open';
      default:
        return 'none';
    }
  }

  function pressKey(g, digit, now) {
    if (g.panel !== 'keypad' || g.locks.code) return 'none';
    if (digit === 'clear') { g.keypadEntry = ''; return 'key'; }
    if (digit === 'enter') {
      if (g.keypadEntry === CODE) {
        g.locks.code = true; g.panel = null;
        say(g, 'BEEP-BEEP-CLUNK. LOCK 2 of 3 is open!');
        maybeWin(g, now); return 'unlock';
      }
      g.shake = 1; g.keypadEntry = '';
      say(g, 'Buzz. Wrong code. Count the painted stripes again.');
      return 'wrong';
    }
    if (/^[0-9]$/.test(digit) && g.keypadEntry.length < 3) {
      g.keypadEntry += digit; return 'key';
    }
    return 'none';
  }

  function setClock(g, hour, min) {
    g.clockHour = ((hour - 1) % 12 + 12) % 12 + 1;
    g.clockMin = ((min % 60) + 60) % 60;
    if (g.clockHour === TEA_HOUR && g.clockMin === TEA_MIN && !g.found.clock) {
      g.found.clock = true; give(g, 'medallion');
      say(g, 'Ding! At 7:20 the compartment pops open: a SUN MEDALLION.');
      return 'pickup';
    }
    return 'tick';
  }

  function pullBook(g, colour) {
    if (g.found.books) return 'look';
    var want = BOOK_ORDER[g.booksPulled.length];
    if (colour === want) {
      g.booksPulled.push(colour);
      if (g.booksPulled.length === BOOK_ORDER.length) {
        g.found.books = true; give(g, 'silverKey');
        say(g, 'Sunset, noon, sea — a drawer slides out: a SILVER KEY.');
        return 'pickup';
      }
      say(g, 'Click. The ' + colour + ' book stays pulled out.');
      return 'key';
    }
    g.booksPulled = []; g.shake = 1;
    say(g, 'Thunk — all three books spring back. Sunset, noon, sea.');
    return 'wrong';
  }

  function fitPart(g, part) {
    if (part === 'gear' && has(g, 'gear') && !g.gearFitted) {
      g.gearFitted = true; say(g, 'The gear seats into the dial with a satisfying clunk.');
      return 'key';
    }
    if (part === 'medallion' && has(g, 'medallion') && !g.medallionFitted) {
      g.medallionFitted = true; say(g, 'The sun medallion clicks into the centre socket.');
      return 'key';
    }
    g.shake = 1;
    say(g, part === 'gear'
      ? 'An empty gear socket. A locked cabinet held something gear-shaped.'
      : 'An empty round socket. Tea time might open something.');
    return 'locked';
  }

  function turnRing(g, ring, now) {
    if (!g.gearFitted || !g.medallionFitted) {
      g.shake = 1;
      say(g, 'The rings will not turn: fit the gear and the medallion first.');
      return 'locked';
    }
    g.rings[ring] = (g.rings[ring] + 1) % 6;
    if (g.rings[0] === RING_TARGET[0] && g.rings[1] === RING_TARGET[1] &&
        g.rings[2] === RING_TARGET[2] && !g.locks.dial) {
      g.locks.dial = true; g.panel = null;
      say(g, 'Sun over moon, star below — LOCK 3 of 3 springs open!');
      maybeWin(g, now); return 'unlock';
    }
    say(g, 'The ring clicks to a new symbol.');
    return 'key';
  }

  // Hints escalate per lock, so a stuck player always has a next step
  // but never gets the whole solution in one press.
  var HINTS = [
    'Search the room: the fern, the rug and the painting all hide something.',
    'LOCK 1: a brass key sleeps somewhere green and leafy.',
    'LOCK 2: count stripes on the three painted fish, left fish first.',
    'Tea is served at twenty past seven — set the clock, earn the medallion.',
    'Books: sunset, noon, sea. Then a silver key opens the cabinet gear.',
    'LOCK 3: fit gear + medallion, then align sun over moon, star below.'
  ];
  function hint(g) {
    var h = HINTS[Math.min(g.hintsUsed, HINTS.length - 1)];
    g.hintsUsed++; say(g, 'Hint: ' + h); return h;
  }

  function grade(g) {
    var secs = Math.max(0, Math.round((g.finishedAt - g.startedAt) / 1000));
    var score = Math.max(100, 3000 - secs * 4 - g.moves * 12 - g.hintsUsed * 150);
    var letter = score >= 2400 ? 'S' : score >= 1900 ? 'A' : score >= 1400 ? 'B'
      : score >= 900 ? 'C' : 'D';
    return { secs: secs, score: score, letter: letter };
  }

  // The intended solution, as data, so tests can prove the room is
  // beatable end to end through the public functions only.
  function solve(g, now) {
    g.screen = 'room'; g.startedAt = now || 0;
    click(g, 'plant', now); click(g, 'doorKey', now);
    click(g, 'rug', now); g.panel = null;
    click(g, 'painting', now); g.panel = null;
    click(g, 'doorCode', now);
    pressKey(g, '4', now); pressKey(g, '1', now); pressKey(g, '7', now);
    pressKey(g, 'enter', now);
    click(g, 'poster', now); click(g, 'clock', now);
    setClock(g, 7, 20); g.panel = null;
    click(g, 'books', now);
    pullBook(g, 'red'); pullBook(g, 'gold'); pullBook(g, 'teal');
    g.panel = null;
    click(g, 'cabinet', now); g.panel = null;
    click(g, 'doorDial', now);
    fitPart(g, 'gear'); fitPart(g, 'medallion');
    // rings start [3,5,1], target [0,2,4]: three clicks each
    for (var r = 0; r < 3; r++) for (var i = 0; i < 3; i++) turnRing(g, r, now);
    return g;
  }

  var api = {
    CODE: CODE, TEA_HOUR: TEA_HOUR, TEA_MIN: TEA_MIN,
    BOOK_ORDER: BOOK_ORDER, RING_TARGET: RING_TARGET, HINTS: HINTS,
    newGame: newGame, has: has, locksOpen: locksOpen, click: click,
    pressKey: pressKey, setClock: setClock, pullBook: pullBook,
    fitPart: fitPart, turnRing: turnRing, hint: hint, grade: grade,
    solve: solve
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.EscapeLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
