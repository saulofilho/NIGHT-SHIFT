# NIGHT SHIFT

A pixel-art street corner where it is always about 2 AM. Rain, wind, earthquakes and solar storms from the real world play the band.

**[Open the corner](https://saulofilho.github.io/NIGHT-SHIFT/)**

![The corner on a rainy night: a jazz band in a lit window, an elevated train and a watchman with a lantern](media/night-shift.png)

The corner is invented, but its sky is borrowed. NIGHT SHIFT follows the night around the planet: it picks a city where it is close to two in the morning right now and brings its weather to the street. Leave it open in full screen and it moves on to the next city by itself.

## Who plays what

| Signal | Musician | On the street |
| --- | --- | --- |
| Earthquakes, whole world, last 24 hours | Bass | Buildings sway from the top down and the sign goes dark |
| Rain in tonight's city | Drums, with brushes | Streaks, splashes, a mirror on the road, an umbrella |
| Solar storms (Kp index) | Vibes, bowed in a storm | An aurora where there should not be one |
| Wind in tonight's city | Muted trumpet | Newspapers cross the road and the steam leans |
| Fog in tonight's city | Nobody | The city disappears past the second lamp |

| Rain | Tremor |
| --- | --- |
| ![Rain](media/rain.gif) | ![Tremor](media/tremor.gif) |
| **Solar storm** | **Fog** |
| ![Solar storm](media/aurora.gif) | ![Fog](media/fog.gif) |

## The number is the windows

There is no gauge. The stranger the night, the more windows are lit.

"Strange" is not a fixed limit. Heavy rain is ordinary in Dhaka in July and odd in December, so rain and wind are compared with past nights in the same city and month, and earthquakes and solar storms with the last eleven years. Above 90 % of them is level 2, above 97 % level 3, above 99.3 % level 4 and above 99.9 % level 5. The strangest signal sets the level.

Fog is the exception. The weather model behind the visibility changed over the years, so its past cannot be compared: clear nights in Dhaka went from 24 km to 6 km without the air changing that much. Fog uses the usual limits instead: mist below 2 km, fog below 1 km, thick fog below 200 m.

Most nights should be quiet, so I replayed real ones in all 21 cities. The table was made from 2022 to 2025 weather. 2026 is the honest test, because the table has never seen it.

| Level | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| 2022 to 2025, 30,681 nights | 71.6 % | 17.2 % | 8.0 % | 2.8 % | 0.4 % |
| 2026, 7,518 nights | 72.4 % | 14.9 % | 9.4 % | 3.1 % | 0.1 % |

## The watchman's book

Each city has one small thing to find each night. The watchman walks in, stops and lifts the lantern, and the find is written in the book. Everyone who looks at the same city on the same night, in the same weather, finds the same thing. There are 17, and some only appear in rain, fog, a tremor or a solar storm.

![Six finds: kittens, a dog, dancers on a roof, a lit window, an umbrella and a balloon](media/finds.png)

The book stays in your browser. Nothing is sent anywhere.

## Keys

| Key | |
| --- | --- |
| `F` | Full screen. The display stays awake where the browser allows it |
| `S` | Sound |
| `B` | The book: tonight's readings, past finds and staged nights |

To jump to a staged night, add it to the address: `#night=rain`, `quiet`, `tremor`, `aurora` or `fog`. Staged nights never go in the book.

## Install it

NIGHT SHIFT is an app: install it from the browser menu ("Install", or "Add to Home Screen" on a phone) and it opens in its own window, also without internet. `sw.js` lists the files it keeps; it is generated, and needs a rebuild when a file is added, renamed or removed.

## Run it

It is a static page with no build, no dependencies, no keys and no server of its own. It needs a web server only because browsers do not load modules from `file://`.

```bash
python3 -m http.server 9553
```

Then open <http://localhost:9553>.

| File | |
| --- | --- |
| `js/scene.js` | The street, drawn in code at 384 × 216 with 19 colours |
| `js/finds.js` | The 17 finds and the watchman's walk |
| `js/band.js` | The four musicians, in Web Audio |
| `js/live.js` | Reads the feeds and picks the city |
| `js/strange.js`, `js/normals.js` | How strange a reading is, and the table behind it |
| `tools/check.mjs` | Checks every find, the table and the balance |
| `tools/normals.mjs` | Downloads the history and rebuilds the table, about 10 minutes |
| `tools/fetch-test-year.mjs` | Downloads 2026 for the check, about 2 minutes |
| `tools/shot.mjs` | Stills and frames without a browser |
| `moodboard/` | Where it started |

## Limits

- Weather is a model's estimate for the city, not a gauge on a roof.
- The table covers four years of weather, so level 5 for rain and wind means "the most in those years", not "once in a century".
- Solar and earthquake levels use 2015 to 2025, about one solar cycle.
- If a feed fails, its musician plays as on a quiet night and the page says so.
- Without internet, the band plays the last reading and the page says how old it is. With no reading yet, it is a quiet night.
- This is a picture, not a warning service.

## Credits

Weather by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Earthquakes by the [USGS](https://earthquake.usgs.gov/). Kp index by [NOAA SWPC](https://www.swpc.noaa.gov/) live and [GFZ Potsdam](https://kp.gfz.de/) (CC BY 4.0) for the past. Lettering in PRECINCT, under the [SIL Open Font License](fonts/OFL.txt).

The idea of reading one big question from a public signal, against what is normal, comes from Kyle McDonald's [Apocalypse Early Warning System](https://ews.kylemcdonald.net/).
