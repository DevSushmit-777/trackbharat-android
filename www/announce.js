/* TrackBharat simulated announcements — bundled neural phrase clips
   (en-IN Neerja / hi-IN Swara, generated free, no ElevenLabs, no device TTS).
   Trains: scheduled timetable only. Flights: real live phase only. */
(function () {
  var cur = null, queue = [], playing = false;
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
  function playNext() {
    if (!queue.length) { playing = false; cur = null; return; }
    playing = true;
    cur = new Audio(queue.shift());
    cur.onended = playNext;
    cur.onerror = function () { toast("Voice unavailable — announcement clip failed to load."); playNext(); };
    cur.play().catch(function () { toast("Voice unavailable — tap again to allow audio."); queue = []; playing = false; cur = null; });
  }
  function toast(msg) {
    var t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText = "position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:300;background:rgba(7,16,24,.97);color:#eaf6fb;border:1px solid #1d3a4d;border-radius:999px;padding:10px 16px;font:600 13px system-ui;box-shadow:0 12px 32px rgba(0,0,0,.5)";
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }
  function speak(list) { queue = list.slice(); if (!playing) playNext(); }
  function stop() { queue = []; if (cur) { cur.pause(); cur = null; } playing = false; }

  function speakTrain(number, kind, time, platform) {
    var l = lang("trains");
    var list = [clip(l, "attention"), clip(l, "train-number")].concat(digits(l, number));
    list.push(clip(l, kind === "arr" ? "sched-arr" : "sched-dep"));
    list = list.concat(digits(l, time));
    if (platform) list = list.concat([clip(l, "platform")], digits(l, platform));
    speak(list);
  }
  function speakFlight(callsign, phase) {
    var l = lang("flights");
    var known = ["climbing", "cruising", "descending", "ground"];
    var list = [clip(l, "flight")].concat(digits(l, callsign));
    list.push(clip(l, known.indexOf(phase) >= 0 ? phase : "unknown"));
    speak(list);
  }
  window.TBAnnounce = { speakTrain: speakTrain, speakFlight: speakFlight, stop: stop, lang: lang, setLang: setLang };
})();
