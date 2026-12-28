/* TrackBharat search overlay — compact 🔍 entry (no homepage search bar).
   Flights: live via own cache worker. Trains/stations: bundled timetable index.
   Filters use real fields only; trains are SCHEDULED, never delayed/cancelled. */
(function () {
  var AIRPORTS = [["DEL","Delhi"],["BOM","Mumbai"],["BLR","Bengaluru"],["HYD","Hyderabad"],["MAA","Chennai"],["CCU","Kolkata"],["PNQ","Pune"],["AMD","Ahmedabad"],["COK","Kochi"],["GOI","Goa"]];
  var AIRLINES = {IGO:"IndiGo",AIC:"Air India",AXB:"Air India Express",SEJ:"SpiceJet",VTI:"Vistara",AKJ:"Akasa Air",LLR:"Alliance Air"};
  var panel, input, results, filter = "all", lastFlights = [], trainIndex = null;
  function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text) e.textContent = text; return e; }
  function build() {
    panel = el("section", "position:fixed;inset:64px 12px auto 12px;z-index:200;max-width:440px;margin:auto;background:rgba(7,16,24,.98);color:#eaf6fb;border:1px solid #1d3a4d;border-radius:24px;padding:16px;box-shadow:0 24px 60px rgba(0,0,0,.6);font-family:system-ui");
    panel.setAttribute("aria-label", "Search flights, trains, airports and stations");
    var head = el("div", "display:flex;justify-content:space-between;align-items:center");
    head.appendChild(el("h2", "margin:0;font-size:17px", "🔍 Search"));
    var close = el("button", "width:36px;height:36px;border-radius:50%;border:0;background:#17303f;color:#fff;font-size:16px", "✕");
    close.setAttribute("aria-label", "Close search"); close.onclick = function () { panel.remove(); panel = null; };
    head.appendChild(close); panel.appendChild(head);
    input = el("input", "width:100%;box-sizing:border-box;margin-top:12px;height:46px;border-radius:14px;border:1px solid #2a4a5f;background:#0b1c28;color:#fff;padding:0 14px;font-size:16px");
    input.placeholder = "Flight / train number, airport, station…";
    input.setAttribute("aria-label", "Search flight or train number, airport or station");
    panel.appendChild(input);
    var chips = el("div", "display:flex;gap:6px;flex-wrap:wrap;margin-top:10px");
    [["all","All"],["airline","Airline"],["type","Aircraft type"],["status","Status"],["vande","Vande Bharat"],["express","Express"]].forEach(function (c) {
      var b = el("button", "border-radius:999px;border:1px solid #2a4a5f;background:transparent;color:#cfe8f5;padding:6px 12px;font-size:13px", c[1]);
      b.onclick = function () { filter = c[0]; render(); };
      chips.appendChild(b);
    });
    panel.appendChild(chips);
    results = el("div", "margin-top:12px;max-height:52vh;overflow:auto;font-size:14px");
    panel.appendChild(results);
    document.body.appendChild(panel);
    input.focus();
    var t; input.oninput = function () { clearTimeout(t); t = setTimeout(search, 350); };
    results.textContent = "Type a flight number (AIC102), train number (12919), airport (DEL) or station (NDLS).";
  }
  function row(main, sub) {
    var d = el("div", "padding:9px 2px;border-bottom:1px solid #17303f");
    d.appendChild(el("div", "font-weight:600", main));
    if (sub) d.appendChild(el("div", "color:#9fc3d8;font-size:12px;margin-top:2px", sub));
    return d;
  }
  function phase(a) { return a.onGround ? "On ground" : (a.verticalRateFpm || 0) > 300 ? "Climbing" : (a.verticalRateFpm || 0) < -300 ? "Descending" : "Cruising"; }
  function render() {
    if (!results) return;
    var q = (input.value || "").trim().toUpperCase();
    results.innerHTML = "";
    lastFlights.filter(function (a) {
      if (filter === "airline") return !!AIRLINES[(a.callsign || "").slice(0, 3)];
      if (filter === "type") return !!a.typeCode;
      if (filter === "status") return phase(a) !== "Cruising";
      return true;
    }).slice(0, 12).forEach(function (a) {
      results.appendChild(row("✈️ " + a.callsign + " · " + (AIRLINES[(a.callsign || "").slice(0, 3)] || "Live flight"),
        [a.typeCode, phase(a), a.altitudeFt ? Math.round(a.altitudeFt).toLocaleString() + " ft" : null].filter(Boolean).join(" · ")));
    });
    if (trainIndex && q.length >= 2) {
      trainIndex.trains.filter(function (t) {
        var hit = t[0].indexOf(q) === 0 || t[1].toUpperCase().indexOf(q) >= 0;
        if (filter === "vande") hit = hit && /vande/i.test(t[1]);
        if (filter === "express") hit = hit && /express/i.test(t[1]);
        return hit;
      }).slice(0, 10).forEach(function (t) {
        results.appendChild(row("🚆 " + t[0] + " · " + t[1], "SCHEDULED timetable — check live on NTES"));
      });
      trainIndex.stations.filter(function (s) { return s[0] === q || s[1].toUpperCase().indexOf(q) >= 0; })
        .slice(0, 6).forEach(function (s) { results.appendChild(row("🏁 " + s[0] + " · " + s[1], "Station · scheduled board in Trains mode")); });
    }
    AIRPORTS.filter(function (a) { return a[0] === q || a[1].toUpperCase().indexOf(q) >= 0; })
      .forEach(function (a) { results.appendChild(row("🛫 " + a[0] + " · " + a[1] + " airport", "Tap the city chip in Flights to zoom to the airport")); });
    if (!results.children.length) results.textContent = "No match in live flights or the scheduled timetable.";
  }
  function search() {
    var q = (input.value || "").trim().toUpperCase();
    if (q.length < 2) { render(); return; }
    if (!trainIndex) fetch("./train-index.json").then(function (r) { return r.json(); }).then(function (d) { trainIndex = d; render(); }).catch(function () {});
    var cities = ["delhi","mumbai","bengaluru","hyderabad","chennai","kolkata"];
    Promise.all(cities.map(function (c) {
      return fetch("https://trackbharat-cache.djsippy69.workers.dev/v1/flights?city=" + c)
        .then(function (r) { return r.json(); }).then(function (d) { return d.aircraft || []; }).catch(function () { return []; });
    })).then(function (lists) {
      var seen = {}, all = [];
      lists.flat().forEach(function (a) { if (!seen[a.hex]) { seen[a.hex] = 1; all.push(a); } });
      lastFlights = all.filter(function (a) { return (a.callsign || "").toUpperCase().indexOf(q) >= 0; });
      render();
    });
    render();
  }
  window.TBSearch = { open: function () { if (!panel) build(); } };
})();
