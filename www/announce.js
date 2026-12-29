/* TrackBharat simulated train station announcement — bundled neural
   phrase clips (en-IN Neerja / hi-IN Swara, re-timed faster, silence
   trimmed; attention chime generated; no ElevenLabs, no device TTS).
   Scheduled timetable only, simulated — not a real station recording.
   Announcement is trains-only; flights keep Hear pilot. */
(function () {
  var cur = null, queue = [], playing = false, timer = null;
  function lang(mode) {
    try { return localStorage.getItem("tb-announce-lang-" + mode) || "en"; } catch (e) { return "en"; }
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
    // Indian Railways station style: chime, attention, train number,
    // scheduled departure/arrival, platform. Simulated, scheduled only.
    var list = ["./announce/chime.mp3", clip(l, "attention"), clip(l, "train-number")]
      .concat(digits(l, number));
    list.push(clip(l, kind === "arr" ? "sched-arr" : "sched-dep"));
    list = list.concat(digits(l, time));
    if (platform) list = list.concat([clip(l, "platform")], digits(l, platform));
    speak(list);
  }
  window.TBAnnounce = { speakTrain: speakTrain, stop: stop, lang: lang, setLang: setLang };
})();
