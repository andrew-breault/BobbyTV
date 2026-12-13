# BobbyTV

Independent, unofficial monster-truck-inspired themes for Clean Your TV Home on LG webOS.

## Graveyard Racer

![Draft wallpaper artwork](themes/grave-digger/assets/preview.png)

A black, green and purple Grave Digger-inspired theme for the non-root edition: six skewed app cards, green focus highlights and original illustrated artwork. The image above is the wallpaper concept, not an actual launcher screenshot.

- Source: `themes/grave-digger/`
- Recreate original artwork: `node tools/render-artwork.cjs` (Node.js 22+)
- Build: open **Actions → Validate and build BobbyTV theme → Run workflow**. The job verifies the pinned official toolkit archive, checks artwork reproducibility, validates the theme, builds a candidate distribution and captures actual No-root preview screenshots.
- Review the `bobbytv-theme-candidate` and `bobbytv-preview` workflow artifacts. The workflow does not publish a release or create an installation ID.

Status: development. No validated public distribution or TV installation ID yet. Physical TV compatibility is untested.

Unofficial fan project; not affiliated with Monster Jam, Feld Entertainment or LG. Original code and artwork are included under MIT; third-party marks are not licensed by this project. No official logos or third-party images are bundled.
