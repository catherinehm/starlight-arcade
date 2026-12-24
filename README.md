# Starlight Arcade

Seven sparkly mini games for children aged about 6-10, made for iPad Safari. No ads, no tracking and no accounts. Everything is saved on the iPad, and it works offline once loaded.

## Play on an iPad

1. Open the site in Safari.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it from the Home Screen and hold the iPad sideways.

## Milestones

Each milestone is one pull request, merged in order.

| # | Milestone |
| --- | --- |
| 1 | App shell: Home Screen, Settings, audio, saving, installable app, deploy workflow |
| 2 | Landing page and Memory Cards |
| 3 | Nail Salon |
| 4 | Hair & Makeup |
| 5 | Maths |
| 6 | Paint by Numbers and My House |
| 7 | Unicorn Flying |
| 8 | Find Game |
| 9 | Offline play, full checks and release polish |

## Work on it

```
npm install
npm run dev        # play locally
npm test           # logic tests
npm run build      # type-check and build
npm run test:e2e   # Safari-engine tests of the built app (first: npx playwright install webkit)
```

- The game's name lives in `src/app/config.ts`. Change it there and the banner, page title and install name all follow.
- All artwork is original SVG drawn in code (`src/shared/art`), and all sound is made with Web Audio (`src/shared/audio`), so there are no third-party art or music licences to track.
- Pushing to `main` runs the checks and deploys to GitHub Pages.
