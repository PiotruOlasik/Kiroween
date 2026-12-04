# Kiroween - Celebrations of the Dead Around the World

## Project Overview
Interactive 3D globe visualization displaying global celebrations of the dead. Users can spin the globe, click on candles marking countries, and learn about death-related festivals and traditions worldwide. Built for a hackathon with a spooky, immersive Halloween aesthetic.

## Technology Stack
- **Frontend**: Vanilla JavaScript (no framework, no build step)
- **Visualization**: D3.js v7.8.5 from cdnjs (orthographic globe projection)
- **Data Format**:
  - `data/countries.json` - Festival information and coordinates
  - `data/borders.geojson` - Simplified country boundary polygons (Natural Earth 1:110m)
- **Styling**: Custom CSS with spooky theme, IM Fell English font from Google Fonts
- **Audio**: Ambient spooky loop + random sound effects (start after first user interaction)

## Project Structure
```
Kiroween/                   # repo root = web server root
├── .kiro/steering/         # this file
├── index.html              # Main HTML structure
├── app.js                  # All application logic
├── styles.css              # All styling
├── data/
│   ├── countries.json      # Country celebrations data
│   └── borders.geojson     # Simplified GeoJSON country borders
├── images/
│   ├── Spider.png          # spider easter egg
│   ├── bat.svg             # bat easter egg
│   ├── Eyesocket.svg       # watching eyes (socket)
│   ├── Eyeball.svg         # watching eyes (pupil)
│   ├── fog.png             # rolling fog layer
│   ├── crawler-spider.svg  # small crawling spiders (top-down)
│   └── Eyeball.png, Eyesocket.png, geralt-clouds-1651263_1920.jpg  # currently unused
└── sounds/
    ├── freesound_community-spooky-ambience-49850.mp3  # ambience loop
    └── dragon-studio-*.mp3                            # 3 random effects
```

**All asset paths must be relative** (`images/...`, `sounds/...`, `data/...`), never `/images/...`,
so the site also works when hosted under a subpath (e.g. GitHub Pages `/Kiroween/`).
In CSS, `url()` paths are relative to `styles.css`, which sits at the root.

## Data Structure Rules

### countries.json Format
```json
[
  {
    "id": "MEX",           // MUST match properties.id in borders.geojson
    "name": "Mexico",      // Display name
    "lon": -102.5,         // Longitude (inside the country)
    "lat": 23.6,           // Latitude (inside the country)
    "when": "November 1-2",// When the festival occurs
    "festival": "Día de Muertos", // Festival name
    "text": "Short description under 150 characters" // Keep concise
  }
]
```

### borders.geojson Format
Each feature has exactly two properties:
```json
{ "type": "Feature", "properties": { "id": "MEX", "name": "Mexico" }, "geometry": { ... } }
```
- `id` is the ISO 3166-1 alpha-3 code. Natural Earth has no ISO code for France, Norway,
  Kosovo, N. Cyprus and Somaliland (`ISO_A3 = -99`), so for those `id` is Natural Earth's
  `ADM0_A3` instead: **FRA, NOR, KOS, CYN, SOL**.
- Coordinates are rounded to 2 decimals; file is UTF-8 without BOM, compact JSON (~170 KB).
- `app.js` highlights a country with `f.properties.id === d.id`. If you regenerate the file
  from raw Natural Earth data, you must recreate the `id` property or highlighting breaks.

**Critical Rules:**
- `id` MUST exist as `properties.id` in borders.geojson
- `lon`/`lat` must fall inside that country's polygon at 1:110m resolution
  (archipelagos like the Philippines or Indonesia: pick a point on a large island, not the geometric centre)
- Text descriptions under 150 characters
- Use proper UTF-8 characters (Día, Ñatitas, Moșii, Tết, etc.) for authenticity
- Save JSON as UTF-8 **without BOM**

## How Things Are Displayed

### Globe Interaction
- **Spinning**: Auto-rotates by default (off when `prefers-reduced-motion: reduce`); stops on drag or selection and does not restart
- **Dragging**: `dx * 0.4` / `dy * 0.4`, tilt clamped to ±70° latitude
- **Clicking candles / chips / Enter or Space on a focused candle**: calls `show(d)`, which:
  1. Stops spinning
  2. Displays country info in the sidebar
  3. Highlights the candle (`.mk.on`), the country shape (`.land.on`) and the chip (`button.on`)
  4. Rotates the globe over 900 ms to center the country
- Candles on the far side of the globe (`geoDistance > 1.5` rad) are hidden

### Information Display (Sidebar)
`show(d)` builds this with `createElement`/`textContent` (never innerHTML with data):
```html
<h2>Country Name</h2>
<p class="when">When it occurs</p>
<h3>Festival Name</h3>
<p>Festival description text</p>
```

### Visual Elements on Map
- **Candles**: `.mk` groups with `.halo` (r=15, flickering) and `.core` (r=6)
- **Countries**: `.land` paths from GeoJSON
- **Graticule**: `.grat`
- **Sphere**: `.sph` with the `#sea` radial gradient

## Easter Eggs & Spooky Elements

### Always on
- **Fog**: `.fog` - fixed layer over the bottom half of the screen with `pointer-events: none`
  (it must never block clicks). Two CSS animations: `fogdrift` slides the repeating 1920 px
  image sideways once per 120 s (seamless), `fogfade` rolls it in and out on a 60 s cycle
  (fade in 9 s, ~33 s visible, fade out 9 s, ~9 s clear). With reduced motion it is static at 0.5.
- **Watching eyes**: `.eyesocket.eye1/2/3/4` containing `.eyeball`, placed inside `.globe-wrap`
  in the four empty corners of the globe's square (top-right, top-left, bottom-right, bottom-left). Sizes are
  percentages (socket = 25% of the globe width) so they stay with the centered layout at any
  screen size. `trackPointer()` sets `--eyeball-x` / `--eyeball-y` on each socket; the max
  offset is 11 px at a 150 px socket and scales with the socket width.
- **Flickering title**: `h1` with `neonFlicker` animation.
- **Crawling spiders**: `CRAWLER_COUNT` (25) `.crawler` elements in `#crawlers`, moved every frame by
  `crawl()` in `app.js`. `#crawlers` is an absolutely positioned page layer (it scrolls with the page,
  sized by JS to the page height). Spider positions are stored relative to the top-center of `<main>`,
  so they move with the centered layout on resize, like the eyes. They wander, pause now and then,
  and turn away from the page edges and from the UI (`uiSelectors`: header h1/p, `.globe-wrap`,
  `aside`, `.note`, plus `UI_MARGIN`). Layout is refreshed on resize and every 500 ms. If the UI
  covers a spider it respawns at a random free spot; if there is no free space it is hidden.
  Image: `images/crawler-spider.svg` (24 px, head pointing up; rotated to face its direction of
  travel). If you change the size, update `CRAWLER_RADIUS` too. Disabled with reduced motion.
- **Pointer position**: `trackPointer()` also sets `--x` / `--y` on `:root` (used by the darkness flashlight).

### Random effects (`randomAnimation()`, every 20 s)
Picks one of four effects with equal probability, **never the same one twice in a row** (`prevAnim`):
1. `spiderFall()` - `#spider1..3` get `.slidedown` (10 s): each spider drops on its `.web` until its
   bottom edge reaches its `--drop` depth (45/65/55vh), bobs, then climbs back up out of sight.
   Different `animation-delay` per spider. The image is 640 px tall - keyframes depend on that.
2. `batFly()` - `#bat1..3` get `.leftright` (10 s zig-zag flight)
3. `darkness()` - `#mainbox` gets `.dark-overlay`: the screen fades to black over 3 s, stays dark
   for 6 s, then fades back over 3 s (12 s total), except a 190 px flashlight circle around the
   pointer (`--x`, `--y`). The overlay is always present at `opacity: 0`; the class only changes
   opacity. `DARK_FADE_MS` in app.js must match the CSS transition.
4. `playRandomSound()` - one of 3 effects at volume 0.4

Animations are started with `playAnimation(el, cls)`: remove class -> force reflow -> add class,
and the class is removed on `animationend`. This makes every effect repeatable.
With reduced motion, visual effects are skipped (sounds still play), fog/title/bat/spider
animations are disabled in CSS and the crawling spiders are hidden.

### Layering (z-index)
Darkness overlay `#mainbox` (9998) > fog `.fog` (100) > crawling spiders `#crawlers` (50) > page content.
So the crawlers are hidden in darkness except inside the flashlight circle, and sit under the fog.
Every layer above the content has `pointer-events: none`.

### Audio
- Ambience loop at volume 0.2. Browsers block autoplay, so `unlockAudio()` starts it on the
  first `pointerdown` / `keydown`. Random sounds are skipped until audio is unlocked.

### Adding New Easter Eggs
1. Add the element in `index.html` with `aria-hidden="true"` (decorative `<img>` gets `alt=""`)
2. Position it `fixed`, hidden/off-screen by default, with `pointer-events: none`
3. Add a `@keyframes` + class in `styles.css`; add it to the reduced-motion block at the end
4. Write a function in `app.js` that uses `playAnimation()` (or add/remove with a timeout)
5. Add the function to the `effects` array - `randomAnimation()` picks it up automatically

**Best practices:**
- Animate `transform`/`opacity` where possible
- Every random effect must finish before the next 20 s tick (spiders ~11 s incl. delay,
  bats 10 s, darkness 12 s)
- Effects must be repeatable and must not block interaction

**Ideas:** ghosts, rising tombstones, lightning flashes, candles blowing out, skulls, witch, black cat, crow, zombie hand, sound toggle button.

## Accessibility Features
- ARIA labels and `role="button"` + `tabindex="0"` on candles; Enter/Space activate them
- Sidebar is `aria-live="polite"`
- Decorative elements (spiders, bats, eyes, fog) are `aria-hidden`
- `prefers-reduced-motion` respected for spin, halo, title, fog, crawling spiders and all random visual effects

## Development Workflow

### Local Development
- Serve the `Kiroween` folder itself (`python -m http.server 8000` or `npx serve`); opening the file directly fails (fetch of JSON)
- No build step

### Testing Checklist
- [ ] Every `countries.json` id exists in borders.geojson `properties.id`
- [ ] Every candle is inside its country
- [ ] Descriptions under 150 chars
- [ ] Clicking a candle highlights the country shape (orange fill)
- [ ] Chips clickable everywhere, including under the fog
- [ ] Globe spins smoothly; drag can't flip over the poles
- [ ] All 4 random effects trigger and can repeat; no console errors
- [ ] Sound starts after first click
- [ ] Eyes follow cursor and stay in the globe's corners when the window is resized
- [ ] Darkness fades in and out; flashlight follows cursor
- [ ] Fog fades in and out and drifts without jumping
- [ ] Crawling spiders never walk over the UI and move with the layout on resize
- [ ] Reduced-motion emulation disables motion
- [ ] Works when served from a subpath
- [ ] Mobile: drag globe, tap candles

### Adding New Countries
1. Find the `id` in borders.geojson (`properties.id`; watch the FRA/NOR exceptions above)
2. Pick coordinates inside the country (check at 1:110m - small islands may be missing)
3. Research an authentic celebration of the dead and verify dates
4. Description under 150 characters
5. Add to countries.json; test that the candle highlights the country

## Code Style & Conventions
- `const` by default, `let` only when reassigned
- Semicolons at the end of statements
- camelCase for variables and functions (`randomAnimation`, `spiderFall`)
- 4-space indentation
- D3 method chains for globe code
- Cache DOM lookups at module level when reused
- Comments only for non-obvious logic

## Common Pitfalls to Avoid
- ❌ Using an id that isn't in borders.geojson `properties.id`
- ❌ Regenerating borders.geojson without the `id` property
- ❌ Coordinates in the sea (archipelagos)
- ❌ Absolute asset paths (`/images/...`)
- ❌ Overlay elements without `pointer-events: none`
- ❌ Toggling a CSS animation class instead of using `playAnimation()` (it won't restart)
- ❌ Calling `audio.play()` before user interaction
- ❌ Saving JSON with a BOM (PowerShell does this by default)

## Future Enhancement Ideas
- Photos/illustrations for each festival
- Sound toggle button
- Timeline / filter by month
- Share links for individual countries
- Multi-language support
