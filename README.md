# TrackBharat — Live Transport for India

Developer: **Entertain Studio** · Package: `com.entertainstudio.trackbharat`

TrackBharat is an Android app that shows live transport across India on one
clean map: live flights, live buses, and scheduled trains on the railway
track. Free, no ads and no payments in the current release build.

## Modes

- **Flights (live)** — live aircraft around Indian cities, including
  helicopters. Tap a plane for a route chip, then use the separate
  Details, Follow and Hear pilot controls. Hear pilot is a clearly
  labelled *simulated* pilot/ATC voice exchange, not a real recording.
  All counted planes are shown; the header states how many are in view
  versus near the selected city.
- **Buses (live)** — live GPS buses across 16 Indian networks (the
  16 reclaim.city systems with live buses, of 73 catalogued; the
  rest are timetable-only and are not shown as live), with city
  chips and AC / Electric / Non-AC categories. Delhi NCR includes
  Gurugram GMCBL and Odisha includes CRUT Ama Bus. GPS fixes older
  than 5 minutes are dropped, parked buses are labelled, and dense
  areas are decluttered by zoom (60/90/120 by zoom) with a labelled
  "nearest shown" count. Polling is 15s or slower.
- **Trains (scheduled)** — positions are computed from the official
  Indian Railways timetable and placed along real railway-track
  geometry. They are clearly labelled **SCHEDULED** in the app: this is
  not live GPS. Train details show the full route timeline with exact
  station names and timings, the current scheduled station marked, and
  a "Check live on NTES" link to the official NTES site.
- **Ships** — coming soon in the Play build.

## Map and data

- Android Play build: native **Mappls** map (single provider, Mappls
  logo/copyright visible in-app). The web prototype uses a fallback
  map; Mappls is Android-only.
- Flight data: adsb.lol, served through a shared cache so one
  upstream poll serves every install. Attribution in-app.
- Bus data: operator data via reclaim.city, credited in-app with a
  link per network.
- Railway track geometry: OpenStreetMap contributors, used to place
  scheduled trains on the track line.
- Train timetable: Trains at a Glance 2026 (Indian Railways), shown
  as scheduled times.
- Aircraft photos: Wikimedia Commons, with per-photo credit/licence
  in-app.

## Build

This is a Capacitor 8 project (Android SDK 36). GitHub Actions builds
it in the cloud — no Android Studio needed.

- **Signed Play build:** Actions → **Build Play AAB (signed)** →
  **Run workflow** (fresh run on `main`; do not re-run an old run).
  The artifact contains the signed AAB and a signed APK for direct
  install. The artifact name carries the app version.
- Signing and Mappls configuration are injected from GitHub Actions
  secrets at build time. Secret *names* used by the workflow:
  `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`,
  `KEY_PASSWORD`, `MAPPLS_A_CONF_BASE64`, `MAPPLS_A_OLF_BASE64`,
  `MAPPLS_CONFIG_BASENAME`. Never commit a keystore, password or
  Mappls config file, and never paste secret values into issues, PRs
  or docs.
- The older debug-APK workflow is not the release path.
- Debug Mappls fallback: debug/local builds without the Mappls
  config secrets fall back to the web map so the app still starts;
  the signed Play build always uses native Mappls as the single
  Android map provider. A fallback map in a debug build is expected,
  not a Play-build regression.

## Screenshots

Final-build Android captures still to add in `screenshots/` (see `screenshots/README.md`): plane tapped, flight
details, Follow, buses, trains with the SCHEDULED label readable,
train timeline, Vande Bharat sub-tab.

## Licences and attribution

- Flight data: adsb.lol — ODbL 1.0, attribution in-app.
- Railway track geometry: © OpenStreetMap contributors — ODbL 1.0,
  attribution in-app; the geometry asset and build script are kept in
  this repository.
- Map: © Mappls · CE Info Systems Ltd. — logo/copyright in-app.
- Bus data: operator data via reclaim.city — credited in-app.
- Photos: Wikimedia Commons — per-photo credit/licence in-app.
- Pilot/ATC voices: simulated ElevenLabs audio, disclosed in-app.

## Licence

No licence has been chosen for this repository's own code yet. Until
Entertain Studio adds one, all rights are reserved; the third-party
data licences above still apply to that data.

## Contributing

Issues and suggestions are welcome. Please do not include keys,
keystores, passwords or provider config files in any issue, PR or
commit.
