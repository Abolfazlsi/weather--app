# Weather App — Static Frontend

A pixel-faithful, fully responsive weather UI built with **HTML + CSS (Tailwind) + vanilla JavaScript** only. No backend, no framework, no build step required to run it — everything is static.

## Run it

Just open `index.html` in a browser, or serve the folder with any static server:

```bash
# any one of these
python3 -m http.server 3000
npx serve .
```

Everything (fonts, CSS, icons) is bundled locally, so it also works fully offline.

## Structure

```
weather-app/
├── index.html          # All 4 screens (Home / Search / 7 Days / Feedback) + SVG icon sprite
├── css/
│   ├── tailwind.css    # Compiled Tailwind output (the only CSS the site loads)
│   └── input.css       # Tailwind source (fonts, gradients, animations)
├── js/
│   └── app.js          # Mock data + rendering + hash router + interactions
├── fonts/              # DM Sans (woff2, bundled locally)
├── tailwind.config.js  # Tailwind config (needed only to recompile CSS)
└── package.json        # Only for recompiling Tailwind CSS
```

## Screens & routes (hash router, back button works)

| Route        | Screen                                                          |
| ------------ | --------------------------------------------------------------- |
| `#/`         | Home — current weather, metrics, hourly strip, other cities     |
| `#/search`   | Search for City — live filtering over the mock city list        |
| `#/forecast` | 7 Days — current card + weekly list                             |
| `#/feedback` | Feedback — weather condition picker + Submit                    |

## Animations & time-of-day themes

**Living sky (decorative layer behind the content):**

- Drifting clouds cross the screen on 100–140 s loops
- A breathing sun orb with a pulsing halo peeks from the top-right corner
- A bobbing crescent moon and twinkling stars appear at night

**Animated weather icons** (pure SVG SMIL — zero JS cost, works on every icon instance):

- Sun rays rotate slowly, clouds bob, raindrops and rain pills fall,
  snow drifts, lightning flashes, sparkles and wind lines move

**5 time-of-day themes** with a smooth 1.1 s cross-fade:

| Theme     | Auto window (device clock) | Mood                          |
| --------- | -------------------------- | ----------------------------- |
| Morning   | 05:00 – 10:00              | soft lavender-pink dawn       |
| Day       | 10:00 – 14:00              | vivid blue-violet, bright sun |
| Afternoon | 14:00 – 17:00              | golden violet haze            |
| Sunset    | 17:00 – 19:30              | magenta-orange, warm sun      |
| Night     | 19:30 – 05:00              | deep navy, moon + stars       |

- **Auto** (default) follows the visitor's real clock and re-checks every 30 s
- Override any time via **Menu (grid icon) → Sky theme** — the choice is persisted
  in `localStorage` (`wx.theme`) and applied before first paint (no flash)
- The header, bottom-nav and menu tints, plus the phone status-bar color
  (`meta theme-color`), follow the active theme

**Micro-interactions:** staggered card entrances on every screen, hero temperature
pop when switching cities, pulsing hero halo. Everything honors
`prefers-reduced-motion` (CSS animations are disabled and the SMIL icon
animations are removed by `js/app.js`).

## Connecting your backend

All data lives in **one place**: the `DATA` object at the top of `js/app.js`.
Replace its values with your API responses and call the render functions — no other changes needed:

```js
// e.g. after fetching:
const res = await fetch('/api/current?city=surat');
const profile = await res.json();

openCity('surat', { silent: true }); // or map your payload first:
// renderHero(profile); renderForecastCard(profile);
```

Useful entry points in `js/app.js`:

- `renderHero(profile)` — home hero (city, condition, temp, icon, metrics)
- `renderForecastCard(profile)` — 7 Days summary card
- `renderHourly()` / `renderOtherCities()` / `renderWeek()` — list sections
- `renderSearchList(entries)` — search results (`[{ id, profile }]`)
- `openCity(id)` — selects a city and updates Home + 7 Days

Weather icons are SVG sprites inside `index.html` (`#ic-mostly-sunny`, `#ic-rain-sun`,
`#ic-night-rain`, `#ic-thunder`, `#ic-snow-cloud`, `#ic-storm-cloud`, ...). Reference one with:

```html
<svg class="h-10 w-10"><use href="#ic-thunder"/></svg>
```

## Recompiling the CSS (only if you change classes)

```bash
npm install
npm run build   # regenerates css/tailwind.css
```

## Notes

- The selected city is persisted in `localStorage` (`wx.selectedCity`), and so is the
  sky-theme preference (`wx.theme`, `auto` by default).
- The date/time under the temperature is live (device time), formatted like the design.
- The bottom-nav "Profile" and "Notifications" tabs show an informative toast — there are
  no screens for them in the reference design.
