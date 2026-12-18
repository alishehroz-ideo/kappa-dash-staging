// GameBull hooks into the client's page (KAPPA DASH！: a lane-crossing game drawn on one 900x1600 canvas, their
// source/game.js). A classic script the build puts right AFTER their game.js, so their files stay exactly as delivered.
// Their game functions (begin, tick, move, miss, finishGame, home, game, result, banner, txt, bgm, play, unlock, frame)
// are global function declarations: this file wraps them on window, and their own calls (by name) go through the
// wrappers. Their top-level lets (mode, sound, score, sec, start, hits, high, deliveries, coins, who, row, col, now, last,
// seed, audio...) and consts (el, music, art, reward, lane, river...) are shared with every classic script: read here,
// and written only where noted (each write says why). The GameBull shell (main.tsx, a module) talks only to
// window.KDClient below.
//
// A GameBull run (tournament / Score Challenge / solo / room), the client's design kept:
//  - their own begin(): score 0, 3 lives (their hearts), their 60 s clock, their fixed course (their seed 729 every run,
//    the same for every player); the GameBull seed is only logged;
//  - their home screen never shows: the GameBull lobby replaces it, and its character choice (カークン / パーコチャン,
//    their `who`, default カークン) is a GameBull pick panel over their frozen board before the run (ui/Pick.tsx);
//  - a challenge time limit (or ?devSeconds) shorter than their 60 s moves their run's start reading (their `start`,
//    read by their tick() for their clock, their boats / sushi positions, their time bar and their 10 s beeps, and by
//    their move() for their input deadline) back by the difference, so all of them run the run's length unchanged.
//    Their clock is capped at 60 s in their own tick() (sec = Math.min(60, ...)), so a longer limit runs their 60 s;
//  - their scoring (tick(): road row +10, plate 30 / 60 / 100 x2 in the centre, course end 100 / every 3rd 300, gold
//    plate +50), their misses (3 = game over) and their sounds are kept; the board rows are rebuilt from each change of
//    their score inside their tick() (their result screen has no breakdown), and every run logs `score check ok`;
//  - their round end is their own finishGame(): their clock at 0 ("0" held 0.7 s by the shell) or their 3rd miss.
//    Challenge target: their score reaches it -> no new move -> their own finishGame() 0.9 s later. Their result screen
//    (ゲーム終了！ / タイムアップ！, their TOP 3, もう一度, タイトルへ) never shows: the GameBull board replaces it. Their
//    finishGame() still writes their per-browser TOP 3 (their localStorage key), as delivered; nothing shows it.
(function () {
  "use strict";

  // ---- what is particular to THIS delivery (a re-dressed copy of the same engine changes these; checked at build time
  // by vite.gamebull.config.ts) ----
  var GAME = {
    tag: "KD-GB",
    runSeconds: 60,                          // their 60 s (tick(): sec = Math.min(60, ... 60 - (ms - start) / 1000))
    prefs: "KappaDash",                       // KappaDash_Muted, KappaDash_Who (GameBull keys; theirs are untouched)
    clockDigits: { x: 356, y: 54 },           // banner(): txt(Math.ceil(sec), 356, 54, 27, ...) (their seconds)
    clockUnit: { x: 356, y: 76 },             // banner(): txt('秒', 356, 76, 11, ...)
    clockDisc: { x: 356, y: 59, r: 32, font: 27 },
    soundButton: { x0: 397, y0: 37, x1: 441, y1: 81 },   // banner(): their speaker disc at 419, 59, r 22
    soundSpot: { x: 392, yPlay: 116, yElse: 85 },        // their pointerup: x > 392 && y < (play ? 116 : 85)
    banner: { x0: 0, y0: 0, x1: 450, y1: 128 },          // banner(): their red top bar (score, lives, clock, sound)
    underSound: { x0: 394, y0: 84, x1: 448, y1: 114 },   // their bar under their speaker: plain red and scallops only
    strip: { x0: 0, y0: 776, x1: 450, y1: 800 },         // game(): box(0, 774, 450, 26, '#102436') + gold line: plain
    units: { w: 450, h: 800 },                           // c.scale(2, 2) on their 900 x 1600 canvas
  };

  var hooks = { onLock: null, onEnd: null, onSound: null };   // set by the shell
  var RUN = GAME.runSeconds;
  var R = null;            // the current GameBull run, null under the lobby
  var last = null;         // the last run's facts
  var ready = false, readyWaiters = [];
  var log = function (m) { console.log("[" + GAME.tag + "] " + m); };

  var clientBegin = window.begin, clientTick = window.tick, clientMove = window.move, clientFinish = window.finishGame,
    clientHome = window.home, clientResult = window.result, clientGame = window.game, clientBanner = window.banner,
    clientTxt = window.txt, clientBgm = window.bgm, clientPlay = window.play, clientUnlock = window.unlock,
    clientFrame = window.frame;

  // ---- their canvas loop: nothing drawn while no GameBull run is up ----
  // The lobby, the tutorial and the end panel cover their whole canvas; their home screen (title, character pick, rules,
  // スタート) must never show, and drawing it under them would only cost the phone's battery. Their frame() asks for
  // its next frame by name (requestAnimationFrame(frame)), so it comes back through this wrapper.
  var frameMs = 0;           // the last frame time their frame() was given (their tick(ms) reads the clock from it)
  window.frame = function (ms) {
    frameMs = ms;
    if (!R) { requestAnimationFrame(window.frame); return; }
    return clientFrame.apply(this, arguments);
  };
  // Their home and result screens never show: in a GameBull run their board stays on screen (frozen once their round is
  // over, under the GameBull "0" and board), as their own game() draws it.
  window.home = function () { if (R) return clientGame.apply(this, arguments); };
  window.result = function () { if (R) return clientGame.apply(this, arguments); };

  // ---- their run start: only the shell starts it (their スタート, Enter / Space and もう一度 do nothing) ----
  var starting = false;
  window.begin = function () {
    if (!starting) return;                  // their own key / tap start: the GameBull lobby and board replace it
    return clientBegin.apply(this, arguments);
  };
  function theirBegin() { starting = true; try { clientBegin(); } finally { starting = false; } }

  // ---- their game is loaded: their pictures (characters, logo) decoded ----
  // Their music is an <audio> on a data URL whose bytes are already in the page (their assets.js); it is not waited for:
  // Safari (iPhone included) loads no media before a tap, so its canplaythrough would never come under the lobby (their
  // own code does not wait for it either).
  function markReady(how) {
    if (ready) return;
    ready = true;
    log("Their game is loaded (" + how + "); parked under the GameBull lobby (their round has not started).");
    readyWaiters.splice(0).forEach(function (f) { f(); });
  }
  (function waitForTheirArt() {
    var pics = art.concat([brand]);
    var picsIn = Promise.all(pics.map(function (img) {
      return img.complete && img.naturalWidth ? Promise.resolve() : new Promise(function (res) { img.addEventListener("load", res, { once: true }); img.addEventListener("error", res, { once: true }); });
    }));
    picsIn.then(function () {
      markReady(pics.length + " pictures decoded; their music: media readyState " + music.readyState + (music.duration ? ", " + music.duration.toFixed(1) + " s" : ""));
    });
  })();

  // ---- input: their canvas sees a pointer only while the run takes moves (and their sound spot whenever a run is up) ----
  // Their pointerup also starts their round (their スタート / もう一度 on their own screens) and returns to their title
  // (タイトルへ: mode = 'home'), so after the end and under the 5..1 GO their canvas must see nothing but their sound spot.
  function takesMoves() { return !!R && R.live && !R.locked && !R.ended; }
  function onSoundSpot(e) {
    var r = el.getBoundingClientRect(); if (!r.width) return false;
    var x = (e.clientX - r.left) * GAME.units.w / r.width, y = (e.clientY - r.top) * GAME.units.h / r.height;
    return x > GAME.soundSpot.x && y < (mode === "play" ? GAME.soundSpot.yPlay : GAME.soundSpot.yElse);
  }
  ["pointerdown", "pointerup"].forEach(function (t) {
    window.addEventListener(t, function (e) {
      if (e.target !== el || takesMoves() || (R && onSoundSpot(e))) return;
      e.stopImmediatePropagation();
    }, true);
  });
  // Their move(): no move before GO, after a challenge target or after the end (their keys reach it too).
  window.move = function () {
    if (R && !takesMoves()) return;
    return clientMove.apply(this, arguments);
  };

  // ---- their clock and scoring, every frame ----
  window.tick = function (ms) {
    if (R && R.frozen) {
      // Their board is up but their round has not started (the pick panel, the 5..1 GO): their clock stands at the run's
      // seconds, their boats and sushi stand still at that moment of their course, nothing moves or scores. Their own
      // tick() does exactly these two writes first (now / last); sec is what their tick() would show at the run's start.
      now = ms / 1000; last = now; sec = R.seconds;
      return;
    }
    var b = R && R.live && !R.ended ? { score: score, high: high, deliveries: deliveries, coins: coins } : null;
    var out = clientTick.apply(this, arguments);
    if (b && score !== b.score) tally(b);
    if (R) soundWatch();
    return out;
  };
  // Every change of their score happens at their one `score += plus` in their tick(): a new row (road / safe +10, river
  // = their plate's 30 / 60 / 100, doubled within 20 px of its centre), plus their course end (deliveries: 100, every 3rd
  // 300) and their gold plate (coins: 50). The rows are taken from their own counters and their own lane() / reward.
  function tally(b) {
    var d = score - b.score, extra = 0, gold = (coins - b.coins) * 50;
    if (deliveries > b.deliveries) {
      extra = deliveries % 3 === 0 ? 300 : 100;     // their rule, on their own counter
      R.rows.river.n++; R.rows.river.points += extra; if (extra === 300) R.rows.river.big++;
    }
    if (gold) { R.rows.gold.n += coins - b.coins; R.rows.gold.points += gold; }
    var rowPts = d - extra - gold, what = "";
    if (high > b.high) {
      if (river(high)) {
        var base = reward[lane(high).tier];
        R.rows.plate.n++; R.rows.plate.points += base; R.rows.plate.tiers[lane(high).tier]++;
        if (rowPts === 2 * base) { R.rows.centre.n++; R.rows.centre.points += base; what = "plate " + base + " x2 (中央)"; }
        else what = "plate " + base;
        if (rowPts !== base && rowPts !== 2 * base) R.odd += rowPts - base;
      } else {
        R.rows.road.n++; R.rows.road.points += rowPts; what = "row +" + rowPts;
        if (rowPts !== 10) R.odd += rowPts - 10;
      }
    } else if (rowPts) R.odd += rowPts;
    R.events++;
    if (R.events <= 60 || extra || gold) log("+" + d + ": " + [what, extra ? "course end " + extra + " (川 " + deliveries + ")" : "", gold ? "gold plate 50 (金皿 " + coins + ")" : ""].filter(Boolean).join(", ") + "; their score " + score + ".");
    checkTarget();
  }
  // Challenge target: checked on their score as soon as it changes (their banner shows it that frame); no new move from
  // then on (their player stands where they landed), and the round ends 0.9 s later through their own finishGame().
  function checkTarget() {
    if (!R || !R.live || R.ended || R.locked || !(R.target > 0) || score < R.target) return;
    R.locked = true; R.why = "target"; pending = null;    // their queued move (their `pending`): dropped, no new move
    log("Challenge target " + R.target + " reached: their score " + score + "; no new move, ending in 0.9 s.");
    hooks.onLock && hooks.onLock("target");
    setTimeout(function () { if (R && R.live && !R.ended) window.finishGame(); }, 900);
  }

  // ---- their round end: their own finishGame() (their clock at 0 or their 3rd miss) ----
  window.finishGame = function () {
    var was = !!R && R.live && !R.ended;
    var out = clientFinish.apply(this, arguments);
    if (was) roundOver();
    return out;
  };
  function roundOver() {
    R.ended = true; R.locked = true;
    var why = R.why || (hits >= 3 ? "misses" : "time");
    var rows = R.rows, sum = rows.road.points + rows.plate.points + rows.centre.points + rows.river.points + rows.gold.points;
    last = { reason: why, total: score, rows: JSON.parse(JSON.stringify(rows)), high: high, deliveries: deliveries, coins: coins,
      hits: hits, who: who, seconds: R.seconds, playMs: Math.round(performance.now() - R.startedAt) };
    log("Round over (" + why + "): their score " + score + "; their 「" + high + " 段　川 " + deliveries + " 本　金皿 " + coins + " 枚」, " + hits + " miss(es); rows: " +
      "段 " + rows.road.n + " = " + rows.road.points + ", 大皿 " + rows.plate.n + " (blue " + rows.plate.tiers[0] + " / green " + rows.plate.tiers[1] + " / red " + rows.plate.tiers[2] + ") = " + rows.plate.points +
      ", 中央 " + rows.centre.n + " = +" + rows.centre.points + ", 川 " + rows.river.n + " (" + rows.river.big + " x 300) = " + rows.river.points + ", 金皿 " + rows.gold.n + " = " + rows.gold.points + "; " +
      (sum === score && !R.odd ? "score check ok (rows = their score)." : "SCORE CHECK FAILED: rows give " + sum + (R.odd ? ", unexplained " + R.odd : "") + "."));
    if (rows.road.n + rows.plate.n !== high) log("Note: rows reached " + (rows.road.n + rows.plate.n) + " vs their " + high + " 段.");
    if (why !== "target") hooks.onLock && hooks.onLock(why);
    hooks.onEnd && hooks.onEnd(last);
  }

  // ---- their clock digits, hidden while the GameBull 10..1 is drawn over them ----
  // Their banner() draws the seconds with txt(Math.ceil(sec), 356, 54, ...) and 秒 under them (checked at build time);
  // only those two calls are skipped while GameBull's number shows. Their disc, its ring, the time bar and score stay.
  var hideDigits = false, digitTxt = function (t, x, y) {
    if ((x === GAME.clockDigits.x && y === GAME.clockDigits.y) || (x === GAME.clockUnit.x && y === GAME.clockUnit.y)) return;
    return clientTxt.apply(this, arguments);
  };
  window.banner = function () {
    if (!hideDigits) return clientBanner.apply(this, arguments);
    window.txt = digitTxt;                  // their banner() calls txt by name: only during this call
    try { return clientBanner.apply(this, arguments); } finally { window.txt = clientTxt; }
  };

  // ---- sound ----
  // GameBull mute = their own sound spot on their canvas (their `sound`: their music and effects together; their spot also
  // suspends / resumes their AudioContext and their bgm()). Their default is sound ON: kept. Their page does not save the
  // choice; GameBull remembers it (KappaDash_Muted) so the lobby's button and theirs agree after a reload.
  // Their sounds play only in a GameBull run: not under the lobby, the pick panel / 5..1 GO, the board or the end panel.
  // Their music restarts at every run start (their own begin(): music.currentTime = 0, bgm()).
  var MUTE_KEY = GAME.prefs + "_Muted", saved = null;
  try { saved = localStorage.getItem(MUTE_KEY); } catch (e) { /* private mode */ }
  if (saved === "1") sound = false;         // their `sound` (let): the player's earlier mute, remembered by GameBull
  log("Sound " + (sound ? "ON" : "OFF") + (saved === null ? " (their default: sound on)." : " (the player's choice)."));
  var lastSound = sound;
  function soundWatch() {                   // their spot flips `sound` in their pointerup: remember the player's choice
    if (sound === lastSound) return;
    lastSound = sound;
    try { localStorage.setItem(MUTE_KEY, sound ? "0" : "1"); } catch (e) { /* private mode */ }
    log("Their sound spot: " + (sound ? "sound on" : "muted") + " (remembered).");
    hooks.onSound && hooks.onSound();
  }
  function gateOpen() { return !!R && R.live && !R.silent; }
  window.play = function () { if (!gateOpen()) return; return clientPlay.apply(this, arguments); };
  window.bgm = function () {
    if (!gateOpen()) { music.pause(); return; }
    return clientBgm.apply(this, arguments);
  };
  // iPhone / Safari: their AudioContext is made in their unlock(), from their canvas pointerdown / keydown; a GameBull
  // run starts after a server call (the lobby's Join) or at the challenge's GO, outside any tap (traps W1, W2). So every
  // tap (the lobby's Join, the pick panel, the challenge's Start, their own moves) also calls their own unlock() inside
  // the gesture when sound is on (their context made / resumed, their effects decoded), and the first tap of a run whose
  // music was refused starts it (their own bgm()). Audio session "playback" (iOS 16.4+): the silent switch does not mute.
  try { if (navigator.audioSession) { navigator.audioSession.type = "playback"; log("Audio session set to playback."); } } catch (e) { /* n/a */ }
  var unlocked = false;
  function unlockTap() {
    try {
      if (!sound) return;
      clientUnlock();                        // their own: new AudioContext + their four effects decoded, then resume()
      var c = audio;                         // their `audio` (AudioContext)
      if (c && !unlocked) {
        var ok = function () { if (!unlocked && c.state === "running") { unlocked = true; log("Game sound unlocked by a tap (their Web Audio running)."); } };
        if (c.state === "running") ok(); else c.resume().then(ok).catch(function () {});
      }
      if (gateOpen() && mode === "play" && music.paused) {
        window.bgm();
        log("Their music started on this tap (it was refused outside a tap).");
      }
    } catch (e) { /* no Web Audio */ }
  }
  ["touchend", "pointerup", "click", "keydown"].forEach(function (t) { document.addEventListener(t, unlockTap, { capture: true, passive: true }); });

  // ---- their canvas geometry: their 450 x 800 units (c.scale(2, 2) on 900 x 1600), fitted by their CSS ----
  function unitRect(a) {
    var c = el.getBoundingClientRect(); if (!c.width) return null;
    var k = c.width / GAME.units.w, ky = c.height / GAME.units.h;
    return { left: c.left + a.x0 * k, top: c.top + a.y0 * ky, right: c.left + a.x1 * k, bottom: c.top + a.y1 * ky, width: (a.x1 - a.x0) * k, height: (a.y1 - a.y0) * ky, k: k };
  }

  window.KDClient = {
    hooks: hooks,
    game: GAME,
    // Resolves when their game has loaded (their pictures decoded, their music ready).
    whenReady: function () { return new Promise(function (res) { if (ready) res(); else readyWaiters.push(res); }); },
    isReady: function () { return ready; },
    // Under the lobby: no run, their sounds stopped and blocked, their canvas not drawn (their mode back to their title
    // state, so their own handlers would not move anything; their title screen itself is never drawn).
    park: function () {
      if (R && R.live && !R.ended) R.silent = true;
      R = null; hideDigits = false;
      mode = "home";                          // their `mode`: no run (their tick() does nothing in it)
      music.pause();
    },
    // Their board for a run, frozen: their own begin() (score 0, 3 lives, their course from their seed 729, their player
    // at their start row), silent, with their clock standing at the run's seconds until go(). opt.seconds = the run length
    // (their 60 s, a challenge limit or ?devSeconds, capped at their 60); opt.target = challenge target (0 = none).
    prepare: function (opt) {
      opt = opt || {};
      var want = opt.seconds > 0 ? opt.seconds : RUN, secs = Math.min(RUN, want);
      if (want > RUN) log("A " + want + " s run was asked for; their clock is capped at " + RUN + " s in their own tick(): the run is their " + RUN + " s.");
      R = { seconds: secs, target: opt.target || 0, frozen: true, live: false, locked: false, ended: false, silent: false, why: null,
        startedAt: -1, events: 0, odd: 0,
        rows: { road: { n: 0, points: 0 }, plate: { n: 0, points: 0, tiers: [0, 0, 0] }, centre: { n: 0, points: 0 }, river: { n: 0, points: 0, big: 0 }, gold: { n: 0, points: 0 } } };
      last = null; hideDigits = false;
      theirBegin();                           // their reset, silent here (their jump sound and music wait for go())
      sec = secs;                             // their clock shows the run's seconds from this frame
      log("Their board is set (their begin(): course seed " + seed + ", " + (3 - hits) + " lives, their player " + (who ? "パーコチャン" : "カークン") + "): " + secs + " s run" +
        (R.target ? ", challenge target " + R.target : "") + "; frozen until go().");
    },
    // Their round starts: their own begin() again (the same reset: their seed 729, their clock read now, their jump sound,
    // their music from the top), then their start reading moved back by the part of their 60 s the run does not use.
    go: function () {
      if (!R || R.live) return;
      R.frozen = false; R.live = true;
      theirBegin();
      var shift = (RUN - R.seconds) * 1000;
      // Their `start` (let): their clock, boats, bar, beeps and input deadline all read it. Their begin() read
      // performance.now(); their tick() compares it with the frame time it is given, which in the same frame can be a few
      // ms earlier (go() runs in a tap or in the GO frame): taken from that frame time, so their clock never shows one
      // second more than the run has.
      start = Math.min(start, frameMs || start) - shift;
      R.startedAt = performance.now();
      // Their course, the same in every run: their lane() makes rows in order from their seed, so making the first 40 now
      // is what their drawing would make anyway; its fingerprint is logged (the same number on every run and device).
      lane(39);
      var fp = 5381, cs = JSON.stringify(lanes.slice(0, 40));
      for (var i = 0; i < cs.length; i++) fp = (fp * 33 + cs.charCodeAt(i)) >>> 0;
      R.course = fp.toString(16);
      log("Their begin(): " + R.seconds + " s on their clock" + (shift ? " (" + shift / 1000 + " s of their 60 s used up front: their start moved back)" : "") +
        "; their course fingerprint " + R.course + " (rows 0-39); sound " + (sound ? "on" : "off") + (sound && music.paused ? " (their music waits for a tap)" : "") + ".");
    },
    start: function (opt) { window.KDClient.prepare(opt); window.KDClient.go(); },
    // Under the results board: their sounds stopped and blocked until the next run (their end jingle already started).
    silence: function () {
      if (R) R.silent = true;
      music.pause();
      log("Game audio stopped under the results board (their music stopped, their sounds blocked).");
    },
    totalScore: function () { return R && !R.ended ? score : last ? last.total : 0; },   // their banner's score
    livesLeft: function () { return 3 - hits; },
    remaining: function () { return R && R.live && !R.ended ? sec : 0; },                // their banner's seconds (their sec)
    isLive: function () { return !!R && R.live && !R.ended; },
    canMove: function () { return takesMoves() && mode === "play"; },
    // Their character (their `who`: 0 カークン, 1 パーコチャン): their pictures for the pick panel, and the choice, set
    // before their round starts (it only changes how their player looks: their back() and result pictures).
    characters: function () { return [{ who: 0, name: "カークン", src: art[0].src }, { who: 1, name: "パーコチャン", src: art[1].src }]; },
    who: function () { return who; },
    setWho: function (w) { who = w ? 1 : 0; },  // their `who` (let), as their home screen's tap sets it
    // Their clock (the disc in their banner, centre 356, 59, r 32 units), in page pixels, and a switch that hides their
    // digits and 秒 while the GameBull 10..1 is drawn over them.
    clock: function () {
      var d = GAME.clockDisc, r = unitRect({ x0: d.x - d.r, y0: d.y - d.r, x1: d.x + d.r, y1: d.y + d.r });
      return r ? { left: r.left, top: r.top, width: r.width, height: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2, fontPx: d.font * r.k } : null;
    },
    hideClock: function (hide) { hideDigits = !!hide; },
    // Spots measured on their canvas (units -> page pixels): their whole canvas (game), their banner (header), their sound
    // button (mute), the plain part of their banner under it (underMute: their red bar and its scallops only), and their
    // plain navy strip at the bottom of the course (strip: nothing of theirs is drawn on it).
    spots: function () {
      var c = el.getBoundingClientRect(); if (!c.width) return null;
      var box = function (a) { var r = unitRect(a); return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null; };
      return { game: { left: c.left, top: c.top, right: c.right, bottom: c.bottom, width: c.width, height: c.height },
        header: box(GAME.banner), mute: box(GAME.soundButton), underMute: box(GAME.underSound), strip: box(GAME.strip) };
    },
    muted: function () { return !sound; },
    // The GameBull mute (lobby): their own switch, as their sound spot sets it (their sound, their bgm(), their
    // AudioContext suspended / resumed), remembered.
    setMuted: function (v) {
      v = !!v;
      if (sound === !v) return;
      sound = !v; lastSound = sound;
      try { localStorage.setItem(MUTE_KEY, v ? "1" : "0"); } catch (e) { /* private mode */ }
      window.bgm();
      if (audio) { if (sound) audio.resume(); else audio.suspend(); }
    },
    // Localhost autoplay only (gamebull/ui/DevAuto.tsx, every frame): moves through their own move() (what their tap and
    // swipe handlers call), like a careful player reading their course: where their sushi and plates will be when a jump
    // lands is read from their own each() / boat() with their clock looked ahead (their sec, put back at once; nothing
    // else of theirs is touched). Forward when the landing is clear (a belt row with no sushi near, a plate under the
    // landing, waiting on a safe row for a plate centre: their x2), sideways to dodge or to their gold plate. reckless
    // (?devAuto=2) adds a blind tap every 6th move, so misses happen too. Their code decides every landing and score.
    autoStep: function (reckless) {
      if (!window.KDClient.canMove() || jump > now || hurt > now) return;
      var t = performance.now(); if (t < autoNext) return;
      autoNext = t + 60;
      var ahead = function (dt, f) { var s = sec; sec = s - dt; try { return f(); } finally { sec = s; } };   // their sec, looked ahead
      var LAND = 0.2;
      var plateUnder = function (r, cx, dt) { return ahead(dt, function () { var best = 1e9; boat(r, function (bx) { best = Math.min(best, Math.abs(cx - bx)); }); return best; }); };
      var sushiNear = function (r, cx, dt) { return ahead(dt, function () { var d = 1e9; each(r, function (sx) { d = Math.min(d, Math.abs(cx - sx)); }); return d; }); };
      var clear = function (r, cx) {      // safe to stand at cx on row r from landing until a moment after
        if (lane(r).type === "safe") return true;
        if (river(r)) return plateUnder(r, cx, LAND) < 50;
        return sushiNear(r, cx, LAND) > 62 && sushiNear(r, cx, LAND + 0.25) > 62 && sushiNear(r, cx, LAND + 0.45) > 55;
      };
      autoMoves++;
      if (reckless && autoMoves % 6 === 0) { autoNext = t + 250; clientMove(0, 1); return; }
      var next = row + 1, nx = river(next) ? X(col) : X(Math.max(0, Math.min(6, Math.round(col))));
      // On a safe row before a river: wait for a plate centre (their x2), but not for ever.
      if (river(next) && lane(row).type === "safe") {
        var d = plateUnder(next, nx, LAND);
        if (d <= 12 || (d < 45 && t - autoWait > 1800)) { autoWait = 0; clientMove(0, 1); return; }
        if (!autoWait) autoWait = t;
        return;
      }
      autoWait = 0;
      // Their gold plate on this row: step towards it when that step is clear.
      var b = lane(row).bonus;
      if (b >= 0 && !got.has(row) && !river(row) && b !== col) { var s = b > col ? 1 : -1; if (clear(row, X(col + s))) { clientMove(s, 0); return; } }
      if (clear(next, nx)) { clientMove(0, 1); return; }
      // Standing here about to be hit (belt) or carried off (river): dodge sideways or back.
      var stay = river(row) ? plateUnder(row, X(col), 0.35) < 60 && col > 0.2 && col < 5.8 : lane(row).type === "safe" || sushiNear(row, X(col), 0.35) > 60;
      if (stay) return;
      for (var o of [[-1, 0], [1, 0], [0, -1]]) {
        var r2 = row + o[1], c2 = col + o[0];
        if (r2 < checkpoint || c2 < 0 || c2 > 6) continue;
        if (clear(r2, X(river(r2) ? c2 : Math.round(c2)))) { clientMove(o[0], o[1]); return; }
      }
    },
  };
  var autoNext = 0, autoMoves = 0, autoWait = 0;
  window.dispatchEvent(new Event("kdclient-ready"));
})();
