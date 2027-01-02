/* TrackBharat simulated train station announcement — bundled neural
   phrase clips (en-IN Neerja / hi-IN Swara; other languages from scripts/make-announce-clips.mjs, re-timed faster, silence
   trimmed; attention chime generated; no ElevenLabs, no device TTS).
   Scheduled timetable only, simulated — not a real station recording.
   Announcement is trains-only; flights keep Hear pilot. */
(function () {
  var cur = null, queue = [], playing = false, timer = null;
  function lang(mode) {
    try { return localStorage.getItem("tb-announce-lang-" + mode) || "auto"; } catch (e) { return "auto"; }
  }
  var LANGS = [["auto", "Auto (by state)"], ["en", "English"], ["hi", "हिंदी"], ["ta", "தமிழ்"], ["te", "తెలుగు"],
    ["kn", "ಕನ್ನಡ"], ["ml", "മലയാളം"], ["mr", "मराठी"], ["bn", "বাংলা"], ["gu", "ગુજરાતી"], ["pa", "ਪੰਜਾਬੀ"],
    ["or", "ଓଡ଼ିଆ"], ["as", "অসমীয়া"]];
  // shortcut: nearest reference city decides the state, so places close to a border may get the neighbour's
  // language; use real state boundaries if that matters.
  var PLACES = {
    ta: "13.08,80.27 11.02,76.96 9.93,78.12 10.79,78.70 8.73,77.70 11.66,78.15 12.92,79.13",
    kn: "12.97,77.59 12.30,76.64 15.36,75.12 12.91,74.86 15.85,74.50 17.33,76.83 14.46,75.92 15.14,76.92",
    ml: "8.52,76.94 9.93,76.27 11.25,75.78 10.52,76.21 11.87,75.37 10.78,76.65",
    te: "17.39,78.49 17.98,79.59 18.67,78.09 17.69,83.22 16.51,80.65 14.44,79.99 15.83,78.04 13.63,79.42 14.68,77.60",
    mr: "19.08,72.88 18.52,73.86 21.15,79.09 19.99,73.79 19.88,75.34 17.66,75.91 16.70,74.24 20.93,77.75 21.00,75.57 18.40,76.57",
    bn: "22.57,88.36 23.52,87.31 26.72,88.40 25.01,88.14 22.42,87.32 23.24,87.86",
    gu: "23.02,72.57 21.17,72.83 22.31,73.18 22.30,70.80 23.24,69.67 21.76,72.15 24.17,72.43",
    pa: "31.63,74.87 30.90,75.86 31.33,75.58 30.21,74.95 30.34,76.39",
    or: "20.30,85.82 22.26,84.85 21.47,83.97 19.31,84.79 21.49,86.93 19.81,83.17",
    as: "26.14,91.74 27.48,94.91 24.83,92.78 26.63,92.80 26.75,94.20",
    hi: "28.61,77.21 26.85,80.95 25.32,82.97 25.59,85.14 26.12,85.36 24.80,85.00 23.34,85.31 22.80,86.20 23.80,86.43 "
      + "23.26,77.41 22.72,75.86 23.18,79.95 26.22,78.18 24.58,80.83 21.25,81.63 22.09,82.14 26.91,75.79 26.24,73.02 "
      + "24.59,73.71 28.02,73.31 25.21,75.86 29.06,76.09 28.46,77.03 30.32,78.03 31.10,77.17 32.73,74.86 34.08,74.80 "
      + "27.18,78.01 28.37,79.43 26.76,83.37 25.44,81.85 25.45,78.57 26.45,74.64",
    en: "15.49,73.83 23.83,91.29 25.57,91.88 24.82,93.94 23.73,92.72 25.67,94.11 27.08,93.61 27.33,88.61 11.62,92.73 34.15,77.58 10.57,72.64"
  };
  function byPlace(lat, lon) {
    var best = "en", min = 16; // farther than about 4 degrees from every city: outside India
    Object.keys(PLACES).forEach(function (l) {
      PLACES[l].split(" ").forEach(function (p) {
        var c = p.split(","), y = lat - c[0], x = (lon - c[1]) * 0.93, d = x * x + y * y;
        if (d < min) { min = d; best = l; }
      });
    });
    return best;
  }
  function setLang(mode, v) {
    try { localStorage.setItem("tb-announce-lang-" + mode, v); } catch (e) {}
  }
  function clip(l, name) { return "./announce/" + l + "-" + name + ".mp3"; }
  function digits(l, str) {
    return String(str || "").replace(/\D/g, "").split("").map(function (d) { return clip(l, "d" + d); });
  }
  function toast(msg) {
    var t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText = "position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:300;background:rgba(7,16,24,.97);color:#eaf6fb;border:1px solid #1d3a4d;border-radius:999px;padding:10px 16px;font:600 13px system-ui;box-shadow:0 12px 32px rgba(0,0,0,.5)";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }
  function playNext() {
    if (!queue.length) { playing = false; cur = null; return; }
    playing = true;
    var src = queue.shift();
    cur = new Audio(src);
    cur.preload = "auto";
    cur.playbackRate = 1.05;
    if ("preservesPitch" in cur) cur.preservesPitch = true;
    // Preload the rest so there is no loading gap between clips.
    queue.forEach(function (u) { var a = new Audio(u); a.preload = "auto"; });
    var advanced = false;
    function advance() {
      if (advanced) return;
      advanced = true;
      if (timer) { clearTimeout(timer); timer = null; }
      playNext();
    }
    cur.onloadedmetadata = function () {
      // Start next clip just before this one ends: station-announcement
      // flow, no long pauses between number digits/phrases.
      if (isFinite(cur.duration) && cur.duration > 0.15) {
        timer = setTimeout(advance, Math.max(60, (cur.duration / 1.05 - 0.06) * 1000));
      }
    };
    cur.onended = advance;
    cur.onerror = function () { toast("Voice unavailable — announcement clip failed to load."); advance(); };
    cur.play().catch(function () {
      toast("Voice unavailable — tap again to allow audio.");
      queue = []; playing = false; cur = null;
    });
  }
  function speak(list) { stop(); queue = list.slice(); playNext(); }
  function stop() {
    queue = [];
    if (timer) { clearTimeout(timer); timer = null; }
    if (cur) { try { cur.pause(); } catch (e) {} cur = null; }
    playing = false;
  }
  function speakTrain(number, kind, time, platform) {
    var l = lang("trains");
    if (l === "auto") {
      var c = window.__tbMap && window.__tbMap.getCenter();
      l = c ? byPlace(c.lat, c.lng) : "en";
    }
    // Indian Railways station style: chime, attention, train number,
    // scheduled departure/arrival, platform. Simulated, scheduled only.
    var list = ["./announce/chime.mp3", clip(l, "attention"), clip(l, "train-number")]
      .concat(digits(l, number));
    list.push(clip(l, kind === "arr" ? "sched-arr" : "sched-dep"));
    list = list.concat(digits(l, time));
    if (platform) list = list.concat([clip(l, "platform")], digits(l, platform));
    if (l === "en") return speak(list);
    var en = function () {
      toast("Voice for this language isn't in this build — playing English.");
      speak(list.map(function (u) { return u.replace("/" + l + "-", "/en-"); }));
    };
    fetch(clip(l, "attention")).then(function (r) { if (r.ok) speak(list); else en(); }, en);
  }
  window.TBAnnounce = { speakTrain: speakTrain, stop: stop, lang: lang, setLang: setLang, byPlace: byPlace, languages: LANGS };
})();
