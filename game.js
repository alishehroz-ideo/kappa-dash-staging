const el = document.querySelector('canvas'),
  c = el.getContext('2d'),
  pi = Math.PI,
  N = '#102f40',
  R = '#dd2832',
  W = '#fff9e5',
  Y = '#ffcf39',
  G = '#8dda46';
c.scale(2, 2);
function local(x, y, s, f, a = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  f();
  c.restore();
}
function paint(k, b, l) {
  if (k) {
    c.fillStyle = k;
    c.fill();
  }
  if (b) {
    c.lineWidth = l;
    c.strokeStyle = b;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }
}
function box(x, y, w, h, r, k, b, l = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(k, b, l);
}
function oval(x, y, w, h, k, b, l = 2) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 2 * pi);
  paint(k, b, l);
}
function path(p, k, b, l = 2) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  paint(k, b, l);
}
function txt(t, x, y, z, k = W, b = '', l = 4, a = 'center') {
  c.font = '1000 ' + z + 'px "Arial Black","Yu Gothic","Hiragino Sans","Meiryo",sans-serif';
  c.textAlign = a;
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  if (b) {
    c.strokeStyle = b;
    c.lineWidth = l;
    c.strokeText(t, x, y);
  }
  c.fillStyle = k;
  c.fillText(t, x, y);
}
function star(x, y, s, k = W) {
  local(x, y, s, () => path([0, -13, 3, -3, 11, 0, 3, 3, 0, 13, -3, 3, -11, 0, -3, -3], k));
}

// 寿司と金皿の描画
function dish(x, y, s, i, a = 0) {
  local(x, y, s, () => {
    oval(0, 13, 32, 10, '#09243755');
    oval(0, 9, 34, 12, i === 4 ? '#e88c10' : R, N, 2.6);
    oval(0, 5, 35, 12, i === 4 ? Y : W, N, 2.6);
    oval(0, 5, 29, 8, null, i === 4 ? '#fff595' : R, 2);
    if (i === 4) {
      oval(0, -4, 18, 16, '#ffa60c', N, 2.5);
      oval(0, -6, 17, 15, Y, '#fff69e', 2);
      txt('★', 0, -5, 21, '#f28209');
      star(18, -16, .65);
      return;
    }
    if (i === 6) {
      for (let u of [-13, 13]) {
        box(u - 12, -14, 24, 23, 7, N);
        oval(u, -11, 12, 10, N);
        oval(u, -11, 9, 7, '#fff');
        box(u - 5, -15, 10, 8, 2, '#208043');
        box(u - 3, -14, 5, 6, 1, '#bdea55');
        path([u - 8, -1, u - 8, 4], null, '#416474', 2);
      }
      return;
    }
    if (i === 8 || i === 11) {
      box(-21, -15, 42, 24, 9, N);
      oval(0, -13, 21, 9, N);
      if (i === 8) {
        for (let h = 0; h < 2; h++) for (let n = 0; n < 5; n++) {
          let u = n * 7 - 14,
            v = -18 + h * 7;
          box(u - 4, v - 4, 8, 8, 3, n % 2 ? '#ffda38' : '#ffed75', '#bc690d', 1);
        }
        path([-15, -15, -9, -11, -3, -16, 4, -12, 10, -16, 16, -12], null, W, 2);
      } else {
        for (let u of [-12, -5, 4, 12]) oval(u, -14, 7, 7 + (12 - Math.abs(u)) * .55, '#ff8795');
        for (let u of [-6, 0, 6]) oval(u, -21, 4, 3, '#86d54d', '#266436', 2);
      }
      path([-15, -3, -15, 3], null, '#486372', 3);
      return;
    }
    box(-22, -9, 44, 18, 8, '#eddac3', N, 2.3);
    box(-21, -10, 42, 15, 7, 'white');
    for (let u = -16; u < 20; u += 7) oval(u, 2, 2, 1, '#f6ddc2');
    if (i === 5) {
      path([13, -12, 28, -24, 27, -15, 33, -10, 16, -6, 13, -12], '#fe5e34', N, 2);
      box(-26, -19, 47, 17, 8, '#fff4dc', N, 2);
      for (let u of [-19, -9, 1, 11]) path([u, -17, u + 6, -17, u + 10, -5, u + 5, -7], '#ff6835');
      path([-18, -15, -13, -15], null, W, 2);
      return;
    }
    if (i === 7) {
      box(-27, -19, 54, 18, 7, grad(-19, 18, '#fbba61', '#bd5520', '#6d2517'), N, 2.5);
      for (let u = -20; u <= 21; u += 8) path([u, -16, u - 3, -6], null, '#702413', 3);
      path([-20, -13, -8, -14, 8, -12, 20, -14], null, '#ffcf72', 2);
      box(-5, -20, 10, 28, 1, N);
      return;
    }
    if (i === 9) {
      box(-26, -18, 52, 16, 6, grad(-18, 16, '#ffffff', '#d4ecff'), N, 2);
      for (let u = -20; u <= 17; u += 7) path([u, -14, u + 5, -6], null, '#93bfda', 1.6);
      path([-12, -19, 1, -25, 11, -20, 4, -17, -12, -19], '#53b965', '#187349', 1.4);
      return;
    }
    if (i === 10) {
      box(-26, -19, 52, 17, 8, '#b32c57', N, 2.4);
      box(-24, -13, 48, 9, 4, '#fff4e4');
      for (let u = -17; u <= 18; u += 9) oval(u, -17, 3, 3, '#fff1cf', '#8e174b', 1);
      box(-4, -20, 8, 28, 1, N);
      return;
    }
    if (i === 12) {
      box(-26, -17, 52, 15, 6, '#ff8247', N, 2.4);
      for (let u of [-17, -6, 5, 16]) local(u, -18, 1, () => box(-7, -5, 14, 12, 5, '#b9e45b', '#42823d', 1.6), .55);
      path([-21, -9, -12, -13, -4, -8, 5, -13, 12, -8, 20, -12], null, '#fff5cf', 3);
      return;
    }
    if (i === 3) {
      box(-19, -16, 38, 24, 9, N);
      oval(0, -13, 18, 7, '#733927');
      for (let j = 0; j < 7; j++) {
        let u = j % 4 * 9 - 13 + (j > 3 ? 4 : 0),
          v = j > 3 ? -12 : -18;
        oval(u, v, 5, 5, '#fa5b1c', '#ac2915', 1);
        oval(u - 1, v - 2, 1.5, 1.2, W);
      }
    } else {
      box(-26, -19, 52, 17, 7, grad(-19, 17, ...[['#ff7776', '#f73346', '#cc1732'], ['#ffac63', '#ff7834', '#ef4f24'], ['#fff179', '#ffce31', '#f89514']][i]), N, 2.5);
      if (i == 2) box(-5, -20, 10, 28, 1, N);else for (let j = -19; j < 15; j += 11) path([j, -16, j + 7, -5], null, i ? '#ffdfad' : '#ff9793', 3);
      path([-19, -15, -12, -15], null, '#ffffffaa', 2);
    }
  }, a);
}
let who = 0,
  burst = [],
  hurt = 0,
  land = 0;
const art = [ASSETS['images/pose0.png'], ASSETS['images/pose1.png'], ASSETS['images/pose2.png'], ASSETS['images/pose3.png'], ASSETS['images/pose4.png'], ASSETS['images/pose5.png'], ASSETS['images/pose6.png'], ASSETS['images/pose7.png'], ASSETS['images/pose8.png'], ASSETS['images/pose9.png'], ASSETS['images/pose10.png'], ASSETS['images/pose11.png'], ASSETS['images/pose12.png'], ASSETS['images/pose13.png']].map(data => {
  let img = new Image();
  img.src = 'data:image/png;base64,' + data;
  return img;
});
function actor(i, x, y, h, angle = 0) {
  let img = art[i],
    w = h * img.width / img.height;
  if (img.naturalWidth) local(x, y, 1, () => c.drawImage(img, -w / 2, -h, w, h), angle);
}

// 操作キャラクターの後ろ姿
function back(x, y, h, lean, j, ouch) {
  const ink = '#19231c',
    skin = '#a2d3a8',
    dark = '#007540',
    collar = who ? '#e82435' : '#00aeed';
  local(x, y - h * .5, h / 100, () => {
    function shape(d, k, l = 1.8) {
      let q = new Path2D(d);
      c.fillStyle = k;
      c.fill(q);
      c.lineJoin = 'round';
      c.strokeStyle = ink;
      c.lineWidth = l;
      c.stroke(q);
    }
    for (let i of [-1, 1]) {
      c.save();
      c.scale(i, 1);
      local(11, 32, 1, () => shape('M-7 0 Q-6 7 -9 14 L-4 14 L0 17 L4 14 L10 14 Q4 7 6 0Z', skin), -j * .78);
      local(15, 11, 1, () => shape('M-5 -3 Q-5 12 9 19 L10 24 L14 21 L19 22 L18 18 L22 14 L17 12 Q9 7 6 -5Z', skin), -j * 1.65 - (ouch ? 1 : 0));
      c.restore();
    }
    oval(0, 20, 20, 21, skin, ink, 2);
    shape('M-20 6 Q0 17 20 6 L15 14 L0 23 L-15 14Z', collar);
    oval(0, 23, 17, 16, '#f7da76', ink, 2);
    oval(0, 23, 14, 13, '#238b55', ink, 1.6);
    for (let i = 0; i < 6; i++) local(0, 23, 1, () => path([0, -6, 0, -12], null, '#08442f', 1.6), i * pi / 3);
    path([0, 16, 6, 19, 6, 26, 0, 30, -6, 26, -6, 19, 0, 16], '#4daa66', '#08442f', 1.6);
    oval(0, -18, 31, 26, skin, ink, 2);
    shape('M-33 -21 Q-28 -45 0 -46 Q28 -45 33 -21 L25 -28 L24 -13 L15 -23 L10 -10 L2 -20 L-5 -9 L-13 -22 L-21 -14 L-23 -28Z', dark);
    oval(0, -41, 23, 7, '#fffdf5', ink, 2);
    if (who) {
      shape('M0 -7 Q-20 -19 -14 -1 Q-12 3 0 -4 Q14 4 15 -3 Q18 -18 0 -7Z', collar);
      oval(0, -6, 4, 4, '#ff5865', ink, 1.5);
    }
  }, lean);
}
function sparkle(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    let a = i * 2 * pi / count,
      v = 60 + Math.random() * 108;
    burst.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 88,
      color,
      at: now
    });
  }
}
function particles() {
  burst = burst.filter(p => now - p.at < .55);
  for (let p of burst) {
    let d = now - p.at;
    star(p.x + p.vx * d, p.y + p.vy * d + 220 * d * d, .5 * (1 - d / .55), p.color);
  }
}
const music = new Audio('data:audio/wav;base64,' + ASSETS['audio/music.wav']);
music.loop = true;
music.volume = .14;
function bgm() {
  if (mode == 'play' && sound) music.play().catch(() => {});else music.pause();
}
let warned = false,
  deliveries = 0,
  round = 0,
  flash = 0,
  pulse = 0,
  notice = "",
  ride = 0;
let pending = null;
let mode = 'home',
  sound = true,
  best = [],
  audio,
  clips = {},
  t = 0,
  sec = 60,
  score = 0,
  row = 0,
  col = 3,
  high = 0,
  cam = 0,
  lanes = [],
  got = new Set(),
  jump = 0,
  inv = 0,
  fx = [],
  ox,
  oy,
  start,
  now = 0,
  last = 0,
  seed,
  checkpoint = 0,
  hits = 0,
  coins = 0;
try {
  best = JSON.parse(localStorage.sushi60speed1 || '[]');
} catch {}
const tracks = {
  jump: ASSETS['audio/jump.wav'],
  coin: ASSETS['audio/coin.wav'],
  hit: ASSETS['audio/hit.wav'],
  end: ASSETS['audio/end.wav']
};
function unlock() {
  try {
    if (!audio) {
      audio = new AudioContext();
      for (let k in tracks) audio.decodeAudioData(Uint8Array.from(atob(tracks[k]), v => v.charCodeAt()).buffer, b => clips[k] = b);
    }
    audio.resume();
  } catch {}
}
function play(k) {
  if (!sound || !audio || !clips[k]) return;
  let src = audio.createBufferSource(),
    g = audio.createGain();
  g.gain.value = .35;
  src.buffer = clips[k];
  src.connect(g);
  g.connect(audio.destination);
  src.start();
}

// プレイ開始・リセット
function begin() {
  mode = 'play';
  warned = false;
  deliveries = round = flash = pulse = ride = 0;
  pending = null;
  hurt = land = 0;
  burst = [];
  music.currentTime = 0;
  bgm();
  start = performance.now();
  sec = 60;
  score = row = high = cam = jump = inv = checkpoint = hits = coins = 0;
  col = 3;
  lanes = [];
  got.clear();
  fx = [];
  seed = 729;
  play('jump');
}
function rand() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}
const courses = [[3, 2], [4, 3], [2, 3], [4, 2], [3, 3], [5, 2]];

// コース生成と難易度
function lane(r) {
  while (lanes.length <= r) {
    let n = lanes.length,
      prev = lanes[n - 1],
      stage = prev ? prev.stage + (prev.end ? 1 : 0) : 0,
      pos = prev ? prev.end ? 1 : prev.pos + 1 : 0;
    let [belts, waters] = courses[stage % courses.length],
      end = pos === belts + waters + 2;
    let type = pos === 0 || pos === belts + 1 || end ? 'safe' : pos <= belts ? 'belt' : 'river';
    let dir = (pos + stage) % 2 ? 1 : -1,
      fast = stage > 0 && pos === 2 && stage % 2;
    let tier = type === 'river' ? Math.min(2, pos - belts - 2 + Math.floor(stage / 2)) : 0;
    let speed = dir * (type === 'river' ? [72, 108, 152][tier] + Math.min(28, stage * 4) : fast ? 152 + Math.min(stage * 6, 42) : 61 + rand() * 36 + Math.min(stage * 9, 68));
    lanes.push({
      stage,
      pos,
      end,
      type,
      fast,
      speed,
      tier,
      gap: type === 'river' ? 242 + rand() * 14 + Math.min(26, stage * 4) : fast ? 310 : 213 + rand() * 54,
      offset: n === 1 ? 85 : rand() * 240,
      kind: (pos - 1) * 4 + stage * 3,
      bonus: type === 'belt' && (pos === 2 || pos === 4) ? Math.floor(rand() * 7) : -1
    });
  }
  return lanes[r];
}
const X = i => 45 + i * 60,
  H = i => 738 - 70 * (i - cam) + .46 * (i - cam) ** 2,
  scaleAt = y => 1 + (y - 738) * .00019,
  safe = r => lane(r).type === 'safe',
  river = r => lane(r).type === 'river';
function boat(r, f) {
  let b = lane(r),
    x = (b.offset + b.speed * (60 - sec)) % b.gap;
  if (x > 0) x -= b.gap;
  for (; x < 540; x += b.gap) f(x, b.speed);
}
function deliver(points) {
  if (!audio || !sound || sec < 10.8) return;
  let notes = points === 300 ? [659, 831, 988, 1319] : [784, 1047];
  notes.forEach((freq, i) => {
    let t = audio.currentTime + .22 + i * .115;
    for (let harmonic of [1, 2]) {
      let o = audio.createOscillator(),
        g = audio.createGain();
      o.frequency.value = freq * harmonic;
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(.105 / harmonic ** 3, t + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + .36);
      o.connect(g);
      g.connect(audio.destination);
      o.start(t);
      o.stop(t + .38);
    }
  });
}
function warning() {
  if (!sound || !audio) return;
  for (let i = 0; i < 3; i++) {
    let a = audio.currentTime + i * .175,
      o = audio.createOscillator(),
      g = audio.createGain();
    o.type = 'sine';
    o.frequency.value = i === 2 ? 1175 : 880;
    g.gain.setValueAtTime(.0001, a);
    g.gain.exponentialRampToValueAtTime(.2, a + .012);
    g.gain.exponentialRampToValueAtTime(.0001, a + .155);
    o.connect(g);
    g.connect(audio.destination);
    o.start(a);
    o.stop(a + .16);
  }
}
function message(t) {
  notice = t;
  flash = now + 1;
}
function finishGame() {
  mode = 'result';
  bgm();
  sparkle(225, 275, Y, 36);
  best = [...best, score].sort((a, b) => b - a).slice(0, 3);
  try {
    localStorage.sushi60speed1 = JSON.stringify(best);
  } catch {}
  play('end');
  return;
}
function miss(t) {
  pending = null;
  hits++;
  if (hits >= 3) {
    finishGame();
    return;
  }
  message(t + '  残り' + (3 - hits));
  play('hit');
  sparkle(X(col), H(row), W, 16);
  row = checkpoint;
  cam = Math.max(0, row - 1.65);
  col = 3;
  ride = 0;
  inv = now + .58;
  hurt = now + .32;
}
const menu = [3, 5, 6, 7, 2, 11, 1, 9, 0, 12, 8, 10];
function each(r, f) {
  let b = lane(r),
    base = b.offset + b.speed * (60 - sec),
    j = Math.floor((-40 - base) / b.gap);
  for (; base + j * b.gap < 490; j++) f(base + j * b.gap, menu[((b.kind + j) % 12 + 12) % 12]);
}
function pop(msg, k) {
  fx.push({
    x: Math.max(60, Math.min(390, X(col))),
    y: H(row) - 30,
    msg,
    k,
    at: now
  });
}
function move(dx, dy) {
  if (mode != 'play' || hurt > now || performance.now() >= start + 60000) return;
  if (jump > now) {
    if (jump - now < .12) pending = [dx, dy];
    return;
  }
  let i = col + dx,
    r = row + dy;
  if (r < checkpoint || i < -.38 || i > 6.38) return;
  if (!river(r)) i = Math.max(0, Math.min(6, Math.round(i)));
  ride = 0;
  ox = col;
  oy = row;
  row = r;
  col = i;
  jump = now + .16;
  land = jump;
  play('jump');
}

// 時間、当たり判定、得点の更新
function tick(ms) {
  now = ms / 1000;
  let dt = Math.min(.08, now - last);
  last = now;
  if (mode != 'play') return;
  sec = Math.min(60, Math.max(0, 60 - (ms - start) / 1000));
  if (!sec) {
    finishGame();
    return;
  }
  if (sec <= 10 && !warned) {
    warned = true;
    warning();
  }
  let target = Math.max(0, row - 1.65);
  cam += (target - cam) * (1 - Math.exp(-dt * 11));
  if (now < jump) return;
  let perfect = false;
  if (river(row)) {
    if (ride) col += ride * dt / 60;
    let support = 0;
    boat(row, (x, v) => {
      if (Math.abs(X(col) - x) < 74) {
        support = v;
        perfect = Math.abs(X(col) - x) <= 20;
      }
    });
    if (!support || col < -.4 || col > 6.4) {
      miss('大皿に乗ろう！');
      return;
    }
    ride = support;
  } else if (!safe(row) && now >= inv) {
    let hit = false;
    each(row, x => {
      if (Math.abs(X(col) - x) < 43) hit = true;
    });
    if (hit) {
      miss('お寿司に注意！');
      return;
    }
  }
  if (safe(row)) checkpoint = row;
  let plus = 0;
  if (row > high) {
    high = row;
    plus = river(row) ? reward[lane(row).tier] * (perfect ? 2 : 1) : 10;
    if (lane(row).end) {
      deliveries++;
      let extra = deliveries % 3 === 0 ? 300 : 100;
      plus += extra;
      deliver(extra);
    }
  }
  if (lane(row).bonus === col && !got.has(row)) {
    got.add(row);
    coins++;
    plus += 50;
    play('coin');
  }
  if (plus) {
    pulse = now;
    sparkle(X(col), H(row), plus > 10 ? Y : W, plus > 10 ? 18 : 5);
    score += plus;
    pop((perfect ? '中央！ ' : '') + '+' + plus, plus > 10 ? Y : W);
  }
  if (pending) {
    let d = pending;
    pending = null;
    move(...d);
  }
}
function waves() {
  box(0, 0, 450, 800, 0, N);
  for (let j = 0; j < 26; j++) for (let i = -1; i < 8; i++) for (let h of [31, 23, 15, 7]) {
    c.beginPath();
    c.arc(64 * i + j % 2 * 32, 32 * j, h, pi, 2 * pi);
    paint(N, '#204456', 2);
  }
}
const brand = new Image();
brand.src = 'data:image/png;base64,' + ASSETS['images/brand.png'];
function logo(x, y, w) {
  let h = w * .88;
  box(x - w / 2 - 5, y - h / 2 - 4, w + 10, h + 8, 10, 'white');
  if (brand.naturalWidth) c.drawImage(brand, 0, 0, 110, 97, x - w / 2, y - h / 2, w, h);
}
function curtain() {
  for (let i = 0; i < 5; i++) {
    box(i * 90, -20, 90, 89, 12, '#931825');
    box(i * 90, -25, 89, 88, 10, R);
    box(i * 90, 53, 89, 2, 0, '#ff6970');
  }
  logo(225, 29, 46);
  actor(1, 163, 55, 51);
  actor(0, 287, 55, 51);
  txt('♪', 415, 30, 25, sound ? W : '#ff9999');
  if (!sound) path([402, 17, 427, 43], null, W, 3);
}
function button(label, y) {
  box(49, y - 31, 352, 70, 34, '#8b1622', N, 4);
  box(49, y - 34, 352, 66, 33, R, W, 4);
  txt(label, 222, y, 25, W, W, 1);
  path([358, y - 8, 368, y, 358, y + 8], null, W, 4);
}

// タイトル・キャラ選択
function dashTitle(x,y,size) {
  local(x,y,size,()=>{
    c.transform(1,0,-.19,1,0,0);
    const dark='#081e39';
    for(let i=0;i<3;i++) path([-208+i*12,-52+i*19,-94,-52+i*19,-94,-38+i*19],i===1?'#fff':'#ef2135');
    function word(t,w,h,dy,color){
      c.save();
      c.font='1000 100px "Arial Black", "Arial", sans-serif';
      c.textBaseline='alphabetic'; c.textAlign='center'; c.lineJoin='round';
      const m=c.measureText(t);
      c.translate(0,dy); c.scale(w/m.width,h/m.actualBoundingBoxAscent);
      for(const [v,k,l] of [[8,'#fffceb',20],[0,'#fffceb',20],[8,dark,13],[0,dark,13]]){
        c.lineWidth=l;c.strokeStyle=k;c.strokeText(t,0,v);
      }
      c.fillStyle=color?grad(-72,76,'#fff988','#ffd62a','#ff9209'):'#fffef5';
      c.fillText(t,0,0); c.restore();
    }
    word('KAPPA',270,55,-10,false);
    word('DASH!',318,70,69,true);
  },-.08);
}

function home() {
  waves();
  c.save();
  c.beginPath();
  c.rect(0, 0, 450, 436);
  c.clip();
  box(0, 0, 450, 447, 0, '#ffda6b');
  for (let i = 0; i < 26; i++) local(225, 310, 1, () => path([0, 0, -29, -430, 29, -430], '#ffe78c'), i * pi / 13);
  c.restore();
  curtain();
  dashTitle(228,139,.75);
  for (let i = 0; i < 2; i++) {
    let x = i ? 308 : 142,
      active = i === who;
    oval(x, 378, 63, 10, '#b6672533');
    actor(i, x, 371 + (active ? Math.sin(now * 4) * 4 : 0), active ? 158 : 142);
    box(x - 69, 363, 138, 32, 16, active ? R : W, active ? W : N, 2.5);
    txt((active ? '✓ ' : '') + (i ? 'パーコチャン' : 'カークン'), x, 380, 16, active ? W : N);
  }
  dish(35, 313, 1, 0, -.35);
  dish(415, 313, 1, 1, .35);
  star(69, 242, 1.2);
  star(382, 240, 1.2);
  star(225, 315, 1);
  box(-8, 410, 466, 199, 32, W, N, 4);
  box(65, 405, 320, 40, 22, N, W, 3);
  txt('60秒 スコアチャレンジ', 225, 425, 21, Y, Y, .6);
  dish(63, 471, .84, 1);
  txt('流れるお寿司をよけよう！', 250, 469, 22, N, N, .6);
  local(64, 520, .39, () => raft(0, 0));
  txt('大皿の中央に乗ると２倍！', 251, 519, 18, N);
  txt('３ミスで終了', 225, 571, 17, N);
  txt('青 30点　 緑 60点　 赤 100点', 225, 648, 17, Y);
  button('スタート', 721);
}
function grad(y, h, ...colors) {
  let g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k));
  return g;
}
const plateColors = [['#165dc1', '#0a3779', '#a6dbff'], ['#008c52', '#004f35', '#a7faca'], ['#e41f36', '#931331', '#ffafb1']],
  reward = [30, 60, 100];
function raft(x, y, tier = 0) {
  let [rim, edge, center] = plateColors[tier];
  local(x, y, 1, () => {
    oval(0, 10, 86, 17, '#00396399');
    for (let d of [-1, 1]) for (let i = 0; i < 3; i++) oval(d * (79 + i * 5), 8 - i * 6, 6 - i, 2, '#b6ffef');
    oval(0, 3, 83, 23, rim, edge, 2);
    oval(0, -3, 83, 23, grad(-26, 46, '#ecffff', center, '#fefefe'), '#fff', 2);
    oval(0, -3, 75, 19, rim);
    oval(0, -3, 62, 15, grad(-18, 30, center, '#fbfeff'), edge, 1.5);
    for (let d of [-1, 1]) {
      oval(d * 69, -3, 3, 3, W);
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.arc(d * 30, -1, 4 + j * 3, pi, 2 * pi);
        paint(null, rim, 1.5);
      }
    }
  });
}

// スコア、ライフ、残り時間
function banner() {
  box(0, 0, 450, 128, 0, '#470b19');
  box(0, 0, 450, 118, 0, grad(0, 118, '#a80a1c', '#e32630', '#990615'));
  for (let x = 0; x < 460; x += 32) for (let r of [6, 11, 16]) {
    c.beginPath();
    c.arc(x, 117, r, pi, 2 * pi);
    paint(null, '#ffd38c66', 1.4);
  }
  logo(93, 40, 52);
  actor(1, 32, 77, 68);
  actor(0, 153, 77, 68);
  for (let i = 0; i < 3; i++) local(60 + i * 33, 95, 1, () => {
    let heart = new Path2D('M0 10 C-4 6 -12 1 -11 -5 C-10 -12 -3 -12 0 -7 C3 -12 10 -12 11 -5 C12 1 4 6 0 10Z');
    let full = i < 3 - hits;
    c.fillStyle = full ? '#fff6db' : '#761326';
    c.fill(heart);
    c.strokeStyle = full ? '#ffd474' : '#de6875';
    c.lineWidth = 1.5;
    c.stroke(heart);
  });
  box(186, 8, 131, 102, 15, '#700f1f', '#ffd979', 2);
  box(191, 13, 121, 92, 11, grad(13, 92, '#b41724', '#8a091d'), '#ec8b45', 1);
  txt('スコア', 251, 31, 15, W);
  local(251, 69, 1 + Math.max(0, 1 - (now - pulse) * 5) * .05, () => {
    let n = String(score).padStart(4, '0'),
      z = n.length > 4 ? 34 : 42;
    txt(n, 0, 3, z, '#52081a');
    txt(n, 0, 0, z, grad(-20, 40, '#fff', '#fff7db', '#ffcb50'));
  });
  let urgent = sec <= 10;
  oval(356, 59, 32, 32, urgent ? '#fff2a5' : '#800e1c', '#ffc865', 2);
  c.beginPath();
  c.arc(356, 59, 32, -pi / 2, -pi / 2 + sec * pi / 30);
  paint(null, urgent ? '#ff633b' : '#fff5bd', 4);
  txt(Math.ceil(sec), 356, 54, 27, urgent ? R : W);
  txt('秒', 356, 76, 11, urgent ? R : W);
  local(419, 59, 1, () => {
    oval(0, 0, 22, 22, '#8c101e', '#ffc18a', 1.4);
    path([-13, -4, -8, -4, -2, -10, -2, 10, -8, 4, -13, 4], W);
    if (sound) {
      for (let r of [7, 12]) {
        c.beginPath();
        c.arc(0, 0, r, -.82, .82);
        paint(null, W, 2);
      }
    } else {
      path([3, -5, 13, 5], null, W, 2);
      path([13, -5, 3, 5], null, W, 2);
    }
  });
  box(0, 119, 450 * sec / 60, 6, 3, urgent ? '#ff7153' : '#ffdb76');
}

// プレイ画面
function game() {
  box(0, 0, 450, 800, 0, N);
  c.save();
  c.beginPath();
  c.rect(0, 128, 450, 672);
  c.clip();
  for (let r = Math.floor(cam) + 11; r >= Math.max(0, Math.floor(cam) - 1); r--) {
    let y = H(r),
      b = lane(r),
      s = scaleAt(y);
    c.save();
    c.translate(225, y);
    c.scale(s, (H(r - .5) - H(r + .5) + 1) / 60);
    c.translate(-225, -y);
    box(-16, y - 30, 482, 60, 0, '#102439');
    for (let a of [-12, 453]) box(a, y - 30, 9, 60, 0, grad(y - 30, 60, '#6d8792', '#e2e8e6', '#486777'));
    if (river(r)) {
      box(0, y - 31, 450, 62, 0, grad(y - 30, 60, '#075577', '#129bab', '#0c819e'));
      c.save();
      c.beginPath();
      c.rect(0, y - 30, 450, 60);
      c.clip();
      for (let i = 0; i < 35; i++) {
        let x = ((i * 73 + b.speed * (60 - sec)) % 500 + 500) % 500 - 25;
        box(x, y - 27 + i * 17 % 54, 11 + i % 4 * 5, 2, 1, '#a1fdf655');
      }
      boat(r, x => raft(x, y, b.tier));
      c.restore();
    } else if (safe(r)) {
      box(0, y - 30, 450, 60, 0, grad(y - 30, 60, '#ccdadf', '#fcfaf1', '#eee8dc'));
      for (let i = 0; i < 7; i++) box(16 + i * 60, y - 26, 58, 52, 6, '#fffdf5', '#d8dfdf', 1.5);
      if (b.end) {
        for (let i = 0; i < 7; i++) {
          box(16 + i * 60, y - 27, 58, 54, 6, b.stage % 2 ? '#172f52' : '#bd1927');
          box(18 + i * 60, y + 19, 54, 2, 0, '#ffd07a');
        }
      }
    } else {
      box(0, y - 30, 450, 60, 0, '#122f3d');
      box(0, y - 26, 450, 52, 0, b.fast ? '#7c2533' : [['#344556', '#253748'], ['#244c54', '#173c46'], ['#433855', '#352e49']][b.stage % 3][r % 2]);
      c.save();
      c.beginPath();
      c.rect(0, y - 26, 450, 52);
      c.clip();
      for (let i = -1; i < 9; i++) {
        let x = i * 60 + b.speed * (60 - sec) % 60,
          d = Math.sign(b.speed);
        box(x, y - 26, 2, 52, 0, '#0c1d2b88');
        box(x + 2, y - 26, 1, 52, 0, '#ffffff26');
      }
      c.restore();
      let shade = c.createLinearGradient(0, y - 26, 0, y + 26);
      shade.addColorStop(0, '#04182977');
      shade.addColorStop(.32, '#ffffff10');
      shade.addColorStop(1, '#00182655');
      box(0, y - 26, 450, 52, 0, shade);
      for (let v of [-27, 26]) box(0, y + v, 450, 1, 0, '#adc4bd');
      c.save();
      c.beginPath();
      c.rect(0, y - 32, 450, 64);
      c.clip();
      each(r, (x, k) => dish(x, y - 1, 1, k));
      c.restore();
    }
    if (b.bonus >= 0 && !got.has(r)) {
      let clear = true;
      each(r, x => {
        if (Math.abs(x - X(b.bonus)) < 43) clear = false;
      });
      if (clear) dish(X(b.bonus), y - 2 + Math.sin(now * 5) * 2, .83, 4);
    }
    c.restore();
  }
  let p = Math.max(0, (jump - now) / .16),
    j = Math.sin(p * pi),
    x = X(p ? col + (ox - col) * p : col),
    y = H(p ? row + (oy - row) * p : row);
  let sc = scaleAt(y);
  x = 225 + (x - 225) * sc;
  oval(x, y + 18, (24 - j * 6) * sc, 7 * sc, '#051c2966');
  if (now < inv) c.globalAlpha = .79 + .18 * Math.cos(now * 24);
  let squish = Math.max(0, 1 - (now - land) * 9);
  let lean = p ? (col - ox) * j * .24 : 0;
  back(x, y + 22 - 23 * j, (67 + 4 * j - squish * 7 + Math.sin(now * 5) * 1.2) * sc, lean, j, now < hurt);
  c.globalAlpha = 1;
  particles();
  fx = fx.filter(f => now - f.at < .62);
  for (let f of fx) {
    let age = now - f.at;
    c.globalAlpha = Math.min(1, 3 - age * 5);
    txt(f.msg, f.x, f.y - age * 63, 24, f.k, N, 5);
  }
  c.restore();
  c.globalAlpha = 1;
  box(0, 774, 450, 26, 0, '#102436');
  box(0, 774, 450, 2, 0, '#e9c685');
  banner();
  if (now < flash) {
    let y = 290;
    box(42, y - 24, 366, 48, 24, '#092738ee', '#ffd67e', 2);
    txt(notice, 225, y, 21, Y);
  }
}

// 結果と端末内ランキング
function result() {
  waves();
  curtain();
  actor(12 + who, 64, 178, 86);
  actor(13 - who, 386, 178, 86);
  txt(hits >= 3 ? 'ゲーム終了！' : 'タイムアップ！', 225, 133, 29, W, W, 1);
  box(25, 183, 400, 425, 28, W);
  txt('今回のスコア', 225, 230, 21, N);
  txt(score + ' 点', 225, 296, 55, R, R, 1);
  txt(high + ' 段　川 ' + deliveries + ' 本　金皿 ' + coins + ' 枚', 225, 360, 18, N);
  box(65, 402, 320, 41, 20, N);
  txt('この端末の TOP 3', 225, 422, 18, Y);
  for (let i = 0; i < 3; i++) {
    txt(i + 1 + ' 位', 130, 478 + i * 45, 21, i ? N : R);
    txt(best[i] == null ? '―' : best[i] + ' 点', 285, 478 + i * 45, 23, N);
  }
  particles();
  button('もう一度', 680);
  txt('タイトルへ', 225, 763, 18);
}
let touch;
el.onpointercancel = () => touch = null;
el.onpointerdown = e => {
  if (!e.isPrimary) return;
  if (sound || point(e)[0] > 392 && point(e)[1] < 116) unlock();
  el.setPointerCapture(e.pointerId);
  touch = point(e);
};
function point(e) {
  let b = el.getBoundingClientRect();
  return [(e.clientX - b.left) * 450 / b.width, (e.clientY - b.top) * 800 / b.height];
}
el.onpointerup = e => {
  if (!touch || !e.isPrimary) return;
  let [x, y] = touch,
    [u, v] = point(e);
  touch = null;
  if (x > 392 && y < (mode === "play" ? 116 : 85)) {
    sound = !sound;
    bgm();
    if (audio) {
      if (sound) audio.resume();else audio.suspend();
    }
    return;
  }
  if (mode == 'home' && y > 215 && y < 403) {
    who = x < 225 ? 0 : 1;
    play('coin');
    return;
  }
  if (mode != 'play') {
    if (y > 635 && y < 760 && x > 45 && x < 405 && (mode == 'home' ? y > 680 : y < 725)) begin();else if (mode == 'result' && y > 730) mode = 'home';
    return;
  }
  let dx = u - x,
    dy = v - y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) Math.abs(dx) > Math.abs(dy) ? move(Math.sign(dx), 0) : move(0, -Math.sign(dy));else move(0, 1);
};
const dirs = [[-1, 0], [0, 1], [0, -1], [1, 0]];
onkeydown = e => {
  if (sound) unlock();
  if (mode != 'play') {
    if (!e.repeat && ['Enter', 'Space'].includes(e.code)) begin();
    return;
  }
  let d = ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight', 'KeyA', 'KeyW', 'KeyS', 'KeyD', 'Space'].indexOf(e.code);
  if (d >= 0) move(...dirs[d === 8 ? 1 : d % 4]);
};
function frame(ms) {
  tick(ms);
  (mode == 'play' ? game : mode == 'home' ? home : result)();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

