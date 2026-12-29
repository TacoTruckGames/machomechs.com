/* Macho Mechs: the home page's moving parts. Vanilla JS, no libraries. Without it, or with reduced motion, the page stands still and reads the same. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var asked = /[?&]motion=on\b/.test(location.search);   /* the button in still.css */
  var calm = !asked && matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* A phone held upright gets its own staging: the camera travels through the scenes as you scroll. Same query as phone.css has in index.html. */
  var tall = matchMedia("(max-width: 860px) and (orientation: portrait)" + (asked ? "" : " and (prefers-reduced-motion: no-preference)"));
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  document.documentElement.classList.remove("nojs");

  /* cam, for the phone: [scroll 0..1, x and y of the middle of the view, how many units high it is]; words: when the text is there */
  /* ── The game's title scenes: [picture, x of its middle, y of its feet, width, how near] in 1920 x 1080 ── */
  var SCENES = {
    /* (dive: the scroll flies between the men into the big mech's chest, at `eye`, and out comes the trailer) */
    walkout: { dive: true, eye: [1190, 470], tall: [1200], rain: 1, embers: [1190, 760, 360], storm: 1, list: [
      ["squad", 1238, 914, 1676, 0.3], ["hero", 1191, 970, 828, 0.5], ["back", 1198, 1031, 1022, 0.63], ["mid", 1181, 1055, 657, 0.72], ["boone", 1194, 1067, 234, 0.9]] },
    crucible: { words: [0.62, 2], shift: 120, cam: [[0, 1640, 560, 900], [0.14, 1620, 580, 860], [0.46, 960, 560, 900], [0.74, 1010, 750, 1500], [1, 1020, 735, 1440]], eye: [1100, 560], tall: [1010], push: 0.3, embers: [1670, 737, 50], list: [["ivory", 1487, 998, 522, 0.42], ["hero", 945, 1021, 772, 0.75]] },
    barge: { words: [0.6, 2], right: 1452, cam: [[0, 829, 690, 760], [0.16, 829, 680, 700], [0.46, 1430, 560, 900], [0.72, 1430, 750, 1500], [1, 1440, 735, 1430]], eye: [1100, 560], tall: [1430], push: 0.3, rain: 1, storm: 1, list: [["men", 829, 853, 203, 0.35], ["hero", 1452, 994, 751, 0.7]] },
    sunset: { words: [0.4, 2], right: 1464, cam: [[0, 800, 640, 980], [0.36, 1330, 730, 1000], [0.62, 1400, 790, 1560], [1, 1410, 780, 1530]], eye: [700, 640], tall: [1400], push: 0.12, petals: 1, list: [["hero", 1464, 1042, 902, 0.5], ["branch", 1902, 340, 701, 1.4]] }
  };
  /* With motion the trailer lives in the opening scene and comes out of the dive; without, it stays the section below */
  var heroEl = $(".hero2"), cinema = $(".cinema"), screen = $(".screen"), mark = null;
  if (!calm) {
    mark = document.createElement("div"); mark.className = "mark"; cinema.removeAttribute("id"); mark.id = "trailer"; heroEl.appendChild(mark);
    heroEl.classList.add("diving"); $(".pin", heroEl).appendChild(cinema); cinema.style.visibility = "hidden";
  }
  var live = [];
  $$(".live").forEach(function (el) {
    var name = el.dataset.scene, c = SCENES[name], pin = $(".pin", el), world = $(".world", el), s = { el: el, c: c, layers: [], on: false, p: 0 };
    var add = function (file, x, y, w, d, bottom) {
      var im = new Image(); im.alt = ""; im.decoding = "async"; im.src = "images/scenes/" + name + "/" + file + ".webp";
      im.style.cssText = "width:" + w + "px;left:" + x + "px;" + (bottom ? "bottom:" + (1080 - y) + "px" : "top:" + y + "px");
      im.style.transformOrigin = bottom ? (c.eye[0] - x) + "px " + "calc(100% + " + (c.eye[1] - y) + "px)" : (c.eye[0] - x) + "px " + (c.eye[1] - y) + "px";
      world.appendChild(im); s.layers.push({ im: im, d: d, ph: Math.random() * 6 });
    };
    s.build = function () {
      if (s.built) return; s.built = true; pin.style.backgroundImage = "none";
      var o = [-388.5, -283];
      add(innerWidth < 700 ? "plate-s" : "plate", o[0], o[1], 2697, 0.02);
      c.list.forEach(function (l) { add(l[0], l[1] - l[3] / 2, l[2], l[3], l[4], true); });
    };
    s.fit = function () {
      if (s.w === pin.clientWidth && s.h === pin.clientHeight) return;   /* a phone's address bar coming and going */
      s.w = pin.clientWidth; s.h = pin.clientHeight;
      var up = s.w / s.h < 1;
      if (up) { s.k = s.h / 1500; s.x = s.w / 2 - c.tall[0] * s.k; s.y = 0; }   /* a phone: the figures above, the words below */
      else { s.k = Math.max(s.w / 1920, s.h / 1080); s.x = c.right ? Math.min(0, s.w * 0.76 - c.right * s.k) : (s.w - 1920 * s.k) / 2 + (c.shift || 0) * s.k; s.y = (s.h - 1080 * s.k) * 0.7; }
      var cv = s.cv; cv.width = Math.round(s.w); cv.height = Math.round(s.h);
      s.drops = []; var n = calm ? 0 : tall.matches ? 80 : Math.round(s.w / 11), i;
      if (c.rain) for (i = 0; i < n; i++) s.drops.push([Math.random() * s.w * 1.2, Math.random() * s.h, 0.3 + Math.random()]);
      s.bits = []; n = calm || !(c.petals || c.embers) ? 0 : c.petals ? 46 : 90;
      for (i = 0; i < n; i++) s.bits.push({ l: Math.random() });
      place(s, 0);
    };
    s.cv = $("canvas", el); s.g = s.cv.getContext("2d"); s.flash = $(".flash", el); s.say = $(".say", el); s.sheet = $(".sheet", el);
    if (c.dive) { s.burst = document.createElement("div"); s.burst.className = "burst"; pin.insertBefore(s.burst, cinema.parentNode === pin ? cinema : null); }
    live.push(s);
  });

  var px = 0, py = 0, tx = 0, ty = 0;
  addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; } }, { passive: true });

  function place(s, t) {
    var r = s.el.getBoundingClientRect(), room = r.height - s.h;
    s.p = room > 10 ? clamp(-r.top / room, 0, 1) : 0;
    var p = calm ? 0 : s.p, world = s.layers.length && s.layers[0].im.parentNode;
    if (!world) return;
    if (s.c.dive && !calm) { dive(s, t, p, world); return; }
    var film = tall.matches && s.c.cam, from = 0;
    if (film) {
      var i = 1; while (i < film.length - 1 && p > film[i][0]) i++;
      var a = film[i - 1], b = film[i], e = clamp((p - a[0]) / (b[0] - a[0]), 0, 1), v = [];
      e = e * e * (3 - 2 * e);
      for (var n = 1; n < 4; n++) v.push(a[n] + (b[n] - a[n]) * e);
      s.k = s.h / v[2]; s.x = s.w / 2 - v[0] * s.k; s.y = s.h / 2 - v[1] * s.k;
      from = film[film.length - 1][1] - v[0];
      var on = clamp(Math.min((p - s.c.words[0]) / 0.1, (s.c.words[1] - p) / 0.07 + 1), 0, 1);
      s.say.style.opacity = on; s.say.style.transform = "translateY(" + (1 - on) * (p < s.c.words[0] + 0.1 ? 50 : -50) + "px)"; s.say.style.visibility = on ? "" : "hidden";
      s.sheet.style.opacity = 0.3 + clamp((p - s.c.words[0] + 0.04) / 0.05, 0, 1) * 0.7;   /* dark only where there are words to read */
    }
    world.style.transform = "translate(" + s.x + "px," + s.y + "px) scale(" + s.k + ")";
    s.layers.forEach(function (l) {
      if (film) {   /* near things slide faster than far ones */
        var side = from * (l.d - 0.6) * 0.16;
        l.im.style.transform = "translate3d(" + (side - px * 90 * l.d).toFixed(2) + "px," + (-py * 40 * l.d + Math.sin(t / 1100 + l.ph) * 4 * l.d).toFixed(2) + "px,0)"; return;
      }
      var z = 1 + p * s.c.push * (0.12 + l.d * 1.5), b = calm ? 0 : Math.sin(t / 1100 + l.ph) * 3 * l.d;
      l.im.style.transform = "translate3d(" + (-px * 74 * l.d).toFixed(2) + "px," + (-py * 30 * l.d + b).toFixed(2) + "px,0) scale(" + z.toFixed(4) + ")";
    });
  }

  /* The dive, p 0..1: the words leave, the camera flies in (near things pass it first), a burst of fire, and the trailer comes out of it and stays */
  function dive(s, t, p, world) {
    var c = s.c, u = clamp((p - 0.03) / 0.55, 0, 1), z = Math.pow(u, 1.5), mid = u * u * (3 - 2 * u);
    var ex = s.x + c.eye[0] * s.k, ey = s.y + c.eye[1] * s.k;   /* the chest comes to the middle of the picture */
    s.cx = ex + (s.w / 2 - ex) * mid; s.cy = ey + (s.h / 2 - ey) * mid;
    world.style.transform = "translate(" + (s.x + s.cx - ex) + "px," + (s.y + s.cy - ey) + "px) scale(" + s.k + ") rotate(" + (Math.sin(u * Math.PI) * -2.4).toFixed(2) + "deg)";
    s.layers.forEach(function (l) {
      var far = 1.25 - l.d, size = l.d < 0.1 ? 1 + z * 0.8 : far / Math.max(0.02, far - z), away = clamp((5.4 - size) / 1.2, 0, 1), sway = 1 - u, over = l.d > 0.6 ? mid * size * 190 : 0;   /* (over the men's heads, not through them) */
      l.im.style.visibility = away ? "" : "hidden"; l.im.style.opacity = away; if (!away) return;
      l.im.style.transform = "translate3d(" + (-px * 74 * l.d * sway).toFixed(2) + "px," + ((-py * 30 * l.d + Math.sin(t / 1100 + l.ph) * 3 * l.d) * sway + over).toFixed(2) + "px,0) scale(" + size.toFixed(4) + ")";
    });
    var gone = clamp((p - 0.02) / 0.14, 0, 1);
    s.say.style.opacity = 1 - gone; s.say.style.visibility = gone === 1 ? "hidden" : ""; s.say.style.transform = tall.matches ? "translateY(" + gone * 70 + "px)" : "translateX(" + -gone * 90 + "px)";
    s.sheet.style.opacity = 1 - gone * 0.75;
    var hot = p < 0.49 ? clamp((p - 0.36) / 0.13, 0, 1) : 1 - clamp((p - 0.49) / 0.23, 0, 1);
    s.burst.style.opacity = hot * hot; s.burst.style.transform = "scale(" + (0.5 + clamp((p - 0.36) / 0.36, 0, 1) * 1.6).toFixed(3) + ")";
    var q = clamp((p - 0.5) / 0.32, 0, 1), o = 1 - Math.pow(1 - q, 3);
    cinema.style.visibility = q ? "" : "hidden"; cinema.style.opacity = clamp(q * 7, 0, 1); cinema.style.backgroundColor = "rgba(13,2,24," + (q * 0.76).toFixed(3) + ")";
    screen.style.transform = q >= 1 ? "" : "rotateX(" + ((1 - o) * 38).toFixed(2) + "deg) rotateZ(" + ((1 - o) * -9).toFixed(2) + "deg) scale(" + (0.03 + o * 0.97).toFixed(4) + ")";
    /* streaks past the camera: only while it flies */
    s.fly = (s.fly || 0) * 0.9 + Math.min(1, Math.abs(p - (s.was || 0)) * 90) * 0.1 * (p > 0.03 && p < 0.86 ? 1 : 0); s.was = p;
  }
  function streaks(s, g) {
    var n = tall.matches ? 46 : 80, R = Math.hypot(s.w, s.h) * 0.62, i, a, r, m;
    g.lineCap = "round";
    for (i = 0; i < n; i++) {
      a = i * 2.39996; m = (i * 0.61803 + s.p * (3 + i % 4)) % 1; r = (0.06 + m * m) * R;
      g.globalAlpha = Math.min(1, s.fly * 1.6) * m; g.lineWidth = 1 + m * 2.6; g.strokeStyle = i % 3 ? "#ffb066" : i % 2 ? "#ff63c6" : "#8af4ff";
      g.beginPath(); g.moveTo(s.cx + Math.cos(a) * r, s.cy + Math.sin(a) * r); g.lineTo(s.cx + Math.cos(a) * r * (1.06 + m * 0.24), s.cy + Math.sin(a) * r * (1.06 + m * 0.24)); g.stroke();
    }
  }

  function weather(s, dt, t) {
    var g = s.g, c = s.c, i, d, b; g.clearRect(0, 0, s.w, s.h);
    if (c.rain) {
      g.strokeStyle = "rgba(200,205,255,0.24)"; g.lineWidth = 1; g.beginPath();
      for (i = 0; i < s.drops.length; i++) {
        d = s.drops[i]; d[1] += dt * 1150 * d[2]; d[0] -= dt * 150 * d[2];
        if (d[1] > s.h) { d[1] = -40; d[0] = Math.random() * s.w * 1.2; }
        g.moveTo(d[0], d[1]); g.lineTo(d[0] - 4 * d[2], d[1] + 30 * d[2]);
      }
      g.stroke();
    }
    g.globalCompositeOperation = c.petals ? "source-over" : "lighter";
    for (i = 0; i < s.bits.length; i++) {
      b = s.bits[i]; b.l += dt / (b.t || 4);
      if (b.l >= 1 || b.x === undefined) {
        b.l = b.x === undefined ? b.l % 1 : 0; b.t = 3 + Math.random() * 5; b.r = 1 + Math.random() * 2.4; b.v = Math.random() - 0.5;
        b.x = c.petals ? Math.random() * s.w * 1.2 : s.x + (c.embers[0] + (Math.random() - 0.5) * 2 * c.embers[2]) * s.k;
        b.y = c.petals ? -20 : s.y + (c.embers[1] + Math.random() * 120) * s.k;
      }
      g.globalAlpha = Math.sin(Math.PI * clamp(b.l, 0, 1)) * (c.petals ? 0.85 : 1);
      if (c.petals) {
        g.fillStyle = "#ff5fae"; g.beginPath();
        g.ellipse(b.x - b.l * 340 + Math.sin(t / 700 + b.v * 9) * 24, b.y + b.l * s.h * 0.95, 2.4 * b.r, 1.3 * b.r, t / 600 + b.v * 8, 0, 7); g.fill();
      } else {
        g.fillStyle = i % 3 ? "#ff8a2c" : "#ffd08a"; g.beginPath();
        g.arc(b.x + b.l * 170 * (b.v + 0.25) + Math.sin(t / 420 + i) * 9, b.y - b.l * s.h * (0.5 + b.v * 0.3), b.r * (1 - b.l * 0.5), 0, 7); g.fill();
      }
    }
    if (s.fly > 0.02) streaks(s, g);
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    /* one soft sheet of lightning every six to fourteen seconds */
    if (c.storm) {
      s.next = s.next || t + 4000;
      if (t > s.next) { s.lit = t; s.next = t + 6000 + Math.random() * 8000; }
      var a = s.lit ? (t - s.lit) / 900 : 2; s.flash.style.opacity = a < 1 ? (a < 0.12 ? a / 0.12 : 1 - (a - 0.12) / 0.88) * 0.8 : 0;
    }
  }

  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var s = live.filter(function (x) { return x.el === e.target; })[0];
      s.on = e.isIntersecting; if (s.on) { s.build(); s.fit(); }
    });
  }, { rootMargin: "35% 0px" });
  live.forEach(function (s) { near.observe(s.el); });
  addEventListener("resize", function () { live.forEach(function (s) { if (s.built) s.fit(); }); tilt(); });

  /* ── Scroll ── */
  var bar = $(".bar");
  function scrolled() {
    var y = scrollY, h = innerHeight; bar.classList.toggle("solid", y > h * 0.55);
    if (calm) { live.forEach(function (s) { if (s.on) place(s, 0); }); return; }
    if (tall.matches) phone(h);
  }
  /* The phone's own staging, driven by the same scroll */
  var strip = $(".splitrun"), splitEl = $(".split"), art = $(".split .art"), aText = $(".split .a .txt"), box0 = $(".stagebox"), halves = $$(".half .who"), team = $(".squad2"), piles = $$(".fights figure"), rolls = $$(".roll"), lastY = scrollY, lean = 0;
  function through(el, h) { var r = el.getBoundingClientRect(); return r.top > h || r.bottom < 0 ? -1 : clamp(-r.top / Math.max(1, r.height - h), 0, 1); }
  function phone(h) {
    /* the slash sweeps up: from the fight to the drama */
    var p = through(strip, h);
    if (p >= 0) {
      var e = clamp((p - 0.18) / 0.5, 0, 1); e = e * e * (3 - 2 * e); var H = splitEl.clientHeight;
      splitEl.style.setProperty("--x", (H * 1.12 - H * 1.24 * e).toFixed(1) + "px");
      aText.style.opacity = 1 - clamp(e * 3, 0, 1); art.style.objectPosition = (24 + clamp((p - 0.4) / 0.6, 0, 1) * 58).toFixed(1) + "% 50%";
    }
    /* the two of them walk in from either side */
    var r = box0.getBoundingClientRect();
    if (r.top < h && r.bottom > 0) { var o = 1 - clamp((h - r.top) / (h * 0.7), 0, 1); halves[0].style.marginLeft = -o * 60 + "vw"; halves[1].style.marginLeft = o * 60 + "vw"; }
    /* one pilot after the other */
    p = through(team, h); if (p >= 0) choose(Math.min(6, Math.floor(p * 7)));
    /* the bosses pile up like cards */
    piles.forEach(function (f, i) {
      var n = piles[i + 1]; if (!n) return;
      var c = clamp(1 - (n.getBoundingClientRect().top - f.getBoundingClientRect().top) / f.offsetHeight, 0, 1);
      var film = $("video", f);   /* a covered card's clip rests */
      if (c > 0.97) { if (!film.paused) film.pause(); } else if (film.paused && film.src && f.getBoundingClientRect().bottom > 0 && f.getBoundingClientRect().top < h) film.play().catch(function () {});
      f.style.transform = "scale(" + (1 - c * 0.09) + ") rotate(" + (i % 2 ? 1 : -1) * c * 2.2 + "deg)"; f.style.filter = c ? "brightness(" + (1 - c * 0.5) + ")" : "";
    });
    lean = clamp((scrollY - lastY) * 0.35, -14, 14); lastY = scrollY;
  }
  addEventListener("scroll", scrolled, { passive: true });

  if (!calm) {
    var last = 0, now3 = 0, held3 = false;
    /* tilting the phone looks around (Android; iPhones ask first, so there the scene only breathes) */
    if (tall.matches) addEventListener("deviceorientation", function (e) { if (e.gamma === null || !(window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission)) return; held3 = true; tx = clamp(-e.gamma / 45, -0.6, 0.6); ty = clamp((50 - e.beta) / 60, -0.6, 0.6); });
    requestAnimationFrame(function tick(t) {
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (tall.matches) {
        if (!held3) { tx = Math.sin(t / 2300) * 0.3; ty = Math.sin(t / 3100) * 0.3; }   /* no pointer: the scene breathes by itself */
        lean *= 0.9; now3 += (lean - now3) * 0.2; if (Math.abs(now3) > 0.02) rolls.forEach(function (r) { r.style.transform = "skewX(" + now3.toFixed(2) + "deg)"; });
      }
      px += (tx - px) * 0.06; py += (ty - py) * 0.06;
      live.forEach(function (s) { if (s.on) { place(s, t); weather(s, dt, t); } });
      requestAnimationFrame(tick);
    });
  }

  /* ── Things rise in; clips play only while they are seen ── */
  var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }); }, { threshold: 0.12 });
  $$(".rise").forEach(function (e) { seen.observe(e); });
  var clips = new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting && !calm) { if (!v.src) v.src = v.dataset.src; var r = v.play(); if (r) r.catch(function () {}); } else v.pause(); });
  }, { threshold: 0.15 });
  $$("video[data-src]").forEach(function (v) { clips.observe(v); });

  /* ── Sound: one thing at a time ── */
  var theme = new Audio(); theme.preload = "none"; theme.src = "audio/theme.mp3"; theme.loop = true; theme.volume = 0.55;
  var tune = $(".tune");
  function music(on) { if (on) theme.play().catch(function () { tune.setAttribute("aria-pressed", "false"); }); else theme.pause(); tune.setAttribute("aria-pressed", String(on)); }
  tune.addEventListener("click", function () { music(theme.paused); });
  var film = $(".screen video");
  $$("[data-play]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault(); music(false); screen.classList.add("on"); film.controls = true; film.play().catch(function () {});
      (mark || screen).scrollIntoView({ behavior: calm ? "auto" : "smooth", block: mark ? "start" : "center" }); film.focus({ preventScroll: true });
    });
  });
  film.addEventListener("play", function () { music(false); hush(); });
  film.addEventListener("ended", function () { screen.classList.remove("on"); film.controls = false; });

  /* ── The slash ── */
  var split = $(".split"), want = 50, now = 50;
  split.addEventListener("pointermove", function (e) {
    var r = split.getBoundingClientRect(), up = innerWidth <= 860;
    if (up) return;
    want = clamp((e.clientX - r.left) / r.width * 100, 24, 76);
  });
  split.addEventListener("pointerleave", function () { want = 50; });
  (function slide() {
    var up = innerWidth <= 860;
    if (tall.matches) { requestAnimationFrame(slide); return; }
    now += ((up ? 55 : want) - now) * 0.09; split.style.setProperty("--x", up ? split.clientHeight * 0.5 + "px" : now.toFixed(2) + "%");
    if (!calm) requestAnimationFrame(slide);
  })();

  /* ── Choose Boone's reply: the game's own scene and voices ── */
  var LINES = {
    a: [["boone", "a", "No, Captain."], ["rocky", "a1", "Good."]],
    b: [["boone", "b", "What happens if the core falls?"], ["rocky", "b1", "The coast goes dark and I write six letters. I hate writing letters, so don't let me down."], ["wes", "b2", "She does. Her handwriting should be a crime."]],
    c: [["boone", "c", "Anyone want to shake on it?"], ["zane", "c1", "Good grip."], ["boone", "c2", "You too."], ["zane", "c3", "...Have you been working out?"]]
  };
  var WHO = { boone: ["Boone", "#ff9439"], rocky: ["Captain Rocky", "#77ebff"], wes: ["Wes", "#f1f4f6"], zane: ["Zane", "#4f9dff"] };
  var box = $(".stagebox"), sub = $(".sub"), other = $(".half.l .who"), room = $(".half.l .bg"), voice = new Audio(), run = 0;
  function hush() { run++; voice.pause(); }
  function speak(list, i, me) {
    if (me !== run) return;
    if (i >= list.length) { box.dataset.on = ""; return; }
    var l = list[i], w = WHO[l[0]];
    if (l[0] !== "boone") { other.src = "images/squad/" + l[0] + ".webp"; room.src = "images/squad/scene-" + l[0] + ".webp"; }
    box.dataset.on = l[0] === "boone" ? "r" : "l";
    sub.style.setProperty("--c", w[1]); sub.innerHTML = "<b></b><span></span>"; sub.firstChild.textContent = w[0]; sub.lastChild.textContent = l[2];
    var done = false, next = function () { if (!done) { done = true; setTimeout(function () { speak(list, i + 1, me); }, 260); } };
    voice.src = "audio/" + l[1] + ".mp3"; voice.onended = next;
    voice.play().catch(function () { setTimeout(next, 900 + l[2].length * 55); });
  }
  $$(".opts button").forEach(function (b) {
    b.addEventListener("click", function () {
      music(false); film.pause(); hush();
      $$(".opts button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      speak(LINES[b.dataset.say], 0, run);
    });
  });

  /* ── The squad ── */
  var squad = $(".squad2"), bay = $(".bay");
  var crew = $$(".roster button"), who = 0;
  function choose(i) {
      if (i === who) return; who = i;
      var b = crew[i], d = b.dataset, after = crew[i + 1];
      if (after) [["place/" + after.dataset.id], [after.dataset.id]].forEach(function (f) { new Image().src = "images/squad/" + f[0] + ".webp"; });
      if (after && after.dataset.mech) new Image().src = "images/mechs/" + after.dataset.mech + ".webp";
      $$(".roster button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      squad.style.setProperty("--c", d.c); bay.classList.toggle("room", !d.mech);
      if (d.mech) $(".mech", bay).src = "images/mechs/" + d.mech + ".webp";
      $(".place", squad).src = "images/squad/place/" + d.id + ".webp";
      $(".man", bay).src = "images/squad/" + d.id + ".webp";
      $(".bio h3").textContent = d.name; $(".bio .role").textContent = d.role; $(".bio p:last-child").textContent = d.text;
      bay.classList.remove("swap"); void bay.offsetWidth; bay.classList.add("swap");
  }
  crew.forEach(function (b, i) {
    b.addEventListener("click", function () {
      if (tall.matches) { var r = squad.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + 0.5) / 7, behavior: "instant" }); }
      choose(i);
    });
  });
  if (tall.matches) $(".bio").removeAttribute("aria-live");   /* the scroll changes it: do not read out every pilot in passing */

  /* ── The numbers count up (phone) ── */
  if (tall.matches) {
    var count = new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (!e.isIntersecting) return; count.unobserve(e.target);
      var b = e.target, n = parseInt(b.textContent, 10), t0 = performance.now(); if (!(n > 1)) return;
      requestAnimationFrame(function up(t) { var q = clamp((t - t0) / 900, 0, 1); b.textContent = Math.round(n * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(up); });
    }); }, { threshold: 0.6 });
    $$(".facts b").forEach(function (b) { count.observe(b); });
  }

  /* ── The posters: they turn towards the middle ── */
  var reel = $(".reel"), cards = $$("li", reel), chaps = $$(".chap button");
  function tilt() {
    var mid = innerWidth / 2, best = 0, near = 1e9;
    cards.forEach(function (c, i) {
      var x = (c.offsetLeft - reel.scrollLeft + c.offsetWidth / 2 - mid) / c.offsetWidth, a = Math.abs(x);
      if (a < near) { near = a; best = i; }
      if (!calm && a < 6) c.style.transform = "rotateY(" + clamp(-x * 17, -42, 42) + "deg) translateZ(" + -Math.min(a, 3) * 62 + "px)";
    });
    chaps.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === Math.floor(best / 6))); });
  }
  reel.addEventListener("scroll", function () { requestAnimationFrame(tilt); }, { passive: true });
  function toCard(i, how) { var c = cards[i]; reel.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - innerWidth / 2, behavior: how || (calm ? "auto" : "smooth") }); }
  chaps.forEach(function (b, i) { b.addEventListener("click", function () { toCard(i * 6); }); });
  var held = null;
  reel.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse") held = [e.clientX, reel.scrollLeft]; });
  addEventListener("pointermove", function (e) { if (held) { reel.classList.add("drag"); reel.scrollLeft = held[1] - (e.clientX - held[0]) * 1.3; } });
  addEventListener("pointerup", function () { held = null; reel.classList.remove("drag"); });
  toCard(2, "auto"); tilt(); scrolled();
  if (mark && location.hash === "#trailer") mark.scrollIntoView();
  tall.addEventListener("change", function () { location.reload(); });   /* turned on its side: the other staging */
})();
