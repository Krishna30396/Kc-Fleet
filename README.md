# KC Fleet city

A 3D city in white and blue that shows where the 350 KC Fleet devices belong, with moving traffic, trains, boats and people.

**All readings and alerts are simulated.** Nothing comes from a real device. Device positions were chosen from each device's name and topic.

## Run it

```
npx http-server . -p 8123 -c-1
```

Then open http://localhost:8123. It needs an internet connection, because three.js and the font load from the web.

## Files

- `index.html`: page and styles
- `main.js`: camera, traffic, labels, panels
- `city.js`, `hospital.js`: buildings and landmarks
- `kit.js`: shared shapes and materials
- `data.js`: the nine areas and their topics
- `devices.js`: device details and positions
- `readings.js`: simulated readings and alerts
- `old/`: the older version, a dark touch map of the five walls

## Old and new

The round button in the top-right corner switches versions: the moon opens the old wall, the sun opens the 3D city. The old wall gets its readings from a server that is not in this repo, so without it the wall shows "reconnecting" and 0 online.

## Put it live on kc-fleet-wall.vercel.app

Do this on the PC that publishes the wall. In that project, the old wall is the home page and the city sits in `city/`:

| From this repo | To the wall project |
|---|---|
| everything inside `old/` | `wall/site/public/` |
| `index.html` and all top-level `.js` files | `wall/site/public/city/` |

Back up `wall/site/public/` first and leave `wall/site/api/` as it is. Then publish as usual with `wall/publish.py`. The button finds the right page in both layouts.
