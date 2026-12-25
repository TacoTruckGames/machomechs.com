/* Macho Mechs: the home page's moving parts. Vanilla JS, no libraries. Without it, or with reduced motion, the page stands still and reads the same. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  document.documentElement.classList.remove("nojs");

  /* ── The game's title scenes: [picture, x of its middle, y of its feet, width, how near] in 1920 x 1080 ── */
  var SCENES = {
    walkout: { eye: [1185, 700], tall: [1206], push: 0.55, rain: 1, embers: [1185, 760, 360], storm: 1, list: [
      ["yellow", 724, 912, 446, 0.24], ["red", 1722, 914, 499, 0.25], ["white", 934, 938, 650, 0.33], ["blue", 1545, 948, 688, 0.37],
      ["hero", 1206, 985, 774, 0.5], ["nico", 822, 994, 197, 0.62], ["mateo", 1606, 997, 222, 0.64], ["zane", 1388, 1014, 194, 0.7],
      ["wes", 968, 1028, 239, 0.74], ["boone", 1206, 1070, 259, 0.9], ["wreck", 1960, 1130, 715, 1.5], ["scrap", -30, 1150, 833, 1.5]] },
    grapple: { eye: [584, 420], tall: [584], push: 0.3, rain: 1, embers: [584, 380, 60], storm: 1, list: [["pair", 640, 1130, 1640, 0.7], ["front", 130, 1236, 1190, 1.6]] },
    summit: { eye: [1000, 420], tall: [760], push: 0.3, rain: 1, embers: [200, 980, 700], storm: 1, list: [["ring", 1010, 462, 525, 0.2], ["hero", 455, 1136, 1130, 1.15]] },
    sunset: { origin: [-62, -283], eye: [700, 640], tall: [1330], push: 0.12, petals: 1, list: [["ship", 825, 772, 502, 0.12], ["hero", 1450, 1020, 840, 0.5], ["branch", 1640, 432, 717, 1.4]] }
  };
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
      var o = c.origin || [-388.5, -283];
      add(innerWidth < 700 ? "plate-s" : "plate", o[0], o[1], 2697, 0.02);
      c.list.forEach(function (l) { add(l[0], l[1] - l[3] / 2, l[2], l[3], l[4], true); });
    };
    s.fit = function () {
      s.w = pin.clientWidth; s.h = pin.clientHeight;
      var up = s.w / s.h < 1;
      if (up) { s.k = s.h / 1500; s.x = s.w / 2 - c.tall[0] * s.k; s.y = 0; }   /* a phone: the figures above, the words below */
      else { s.k = Math.max(s.w / 1920, s.h / 1080); s.x = (s.w - 1920 * s.k) / 2; s.y = (s.h - 1080 * s.k) * 0.7; }
      var cv = s.cv; cv.width = Math.round(s.w); cv.height = Math.round(s.h);
      s.drops = []; var n = calm ? 0 : Math.round(s.w / 11), i;
      if (c.rain) for (i = 0; i < n; i++) s.drops.push([Math.random() * s.w * 1.2, Math.random() * s.h, 0.3 + Math.random()]);
      s.bits = []; n = calm ? 0 : c.petals ? 46 : 90;
      for (i = 0; i < n; i++) s.bits.push({ l: Math.random() });
      place(s, 0);
    };
    s.cv = $("canvas", el); s.g = s.cv.getContext("2d"); s.flash = $(".flash", el);
    live.push(s);
  });

  var px = 0, py = 0, tx = 0, ty = 0;
  addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; } }, { passive: true });

  function place(s, t) {
    var r = s.el.getBoundingClientRect(), room = r.height - s.h;
    s.p = room > 10 ? clamp(-r.top / room, 0, 1) : 0;
    var p = calm ? 0 : s.p, world = s.layers.length && s.layers[0].im.parentNode;
    if (!world) return;
    world.style.transform = "translate(" + s.x + "px," + s.y + "px) scale(" + s.k + ")";
    s.layers.forEach(function (l) {
      var z = 1 + p * s.c.push * (0.12 + l.d * 1.5), b = calm ? 0 : Math.sin(t / 1100 + l.ph) * 3 * l.d;
      l.im.style.transform = "translate3d(" + (-px * 74 * l.d).toFixed(2) + "px," + (-py * 30 * l.d + b).toFixed(2) + "px,0) scale(" + z.toFixed(4) + ")";
    });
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

  /* ── Scroll: the bar, the hero's words, the cinema screen ── */
  var bar = $(".bar"), heroSay = $(".hero2 .say"), screen = $(".screen"), heroEl = $(".hero2");
  function scrolled() {
    var y = scrollY, h = innerHeight; bar.classList.toggle("solid", y > h * 0.55);
    if (calm) { live.forEach(function (s) { if (s.on) place(s, 0); }); return; }
    var p = clamp(y / Math.max(1, heroEl.offsetHeight - h), 0, 1);
    heroSay.style.opacity = 1 - clamp((p - 0.35) / 0.45, 0, 1); heroSay.style.transform = "translateX(" + -p * 60 + "px)";
    heroSay.style.visibility = p > 0.82 ? "hidden" : "";
    var q = clamp(1 - (screen.getBoundingClientRect().top - h * 0.12) / (h * 0.88), 0, 1);
    screen.style.transform = q >= 1 ? "" : "rotateX(" + (1 - q) * 26 + "deg) scale(" + (0.82 + q * 0.18) + ")";
  }
  addEventListener("scroll", scrolled, { passive: true }); scrolled();

  if (!calm) {
    var last = 0;
    requestAnimationFrame(function tick(t) {
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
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
      screen.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); film.focus({ preventScroll: true });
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
  $$(".roster button").forEach(function (b) {
    b.addEventListener("click", function () {
      var d = b.dataset;
      $$(".roster button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      squad.style.setProperty("--c", d.c); bay.classList.toggle("room", !d.mech);
      if (d.mech) $(".mech", bay).src = "images/mechs/" + d.mech + ".webp";
      $(".place", squad).src = "images/squad/place/" + d.id + ".webp";
      $(".man", bay).src = "images/squad/" + d.id + ".webp";
      $(".bio h3").textContent = d.name; $(".bio .role").textContent = d.role; $(".bio p:last-child").textContent = d.text;
      bay.classList.remove("swap"); void bay.offsetWidth; bay.classList.add("swap");
    });
  });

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
  toCard(2, "auto"); tilt();
})();
