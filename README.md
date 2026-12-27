# Night shift: a spec video for Ryze AI

![The video as an animated preview](preview.gif)

18 seconds, 1080 x 1920, made in Remotion by directing Claude Code. There is no stock footage and no generated picture in it, and the sound is synthesised in `sound.py`.

| Hook | Video |
|---|---|
| A clock: 2:47 AM, and the ads are still running | [night-shift-clock.mp4](out/night-shift-clock.mp4) |
| An amount: what the account wastes in a month | [night-shift-money.mp4](out/night-shift-money.mp4) |
| A count: 34 junk sites, and nobody booked | [night-shift-junk.mp4](out/night-shift-junk.mp4) |

This is spec work. Ryze did not ask for it or pay for it. The audit numbers are the ones in the demo account on [get-ryze.ai](https://www.get-ryze.ai); the four rows and the total are its own. The colours of the single cells in the week are made up.

## Make another version

- **New hook:** add one entry to `HOOKS` in `src/copy.ts`. It becomes its own video.
- **Other account:** change `ISSUES` in the same file. The total adds itself up.
- **Other pace:** change `src/timing.json`, then run `python3 sound.py`. The picture and the sound read the same file, so they stay in step.

```
npm install
npm run studio          # look at it
npm run render          # all hooks
npm run render -- junk  # one hook
```

`sound.py` needs Python 3 with numpy. The code is MIT. Remotion has [its own license](https://www.remotion.dev/license), and the name Ryze belongs to Ryze AI.

Mike Dufour, [havendigital.co.uk/ai-video](https://havendigital.co.uk/ai-video)
