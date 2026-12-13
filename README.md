# BobbyTV — dynamic theme candidate

Unofficial fan theme for Clean Your TV Home on LG webOS (No-root).

## Grave Digger - Dynamic

This branch preserves the previously validated static prototype on main while preparing a cinematic video-wallpaper candidate. It uses six angled cards, green focus outlines, purple accents, actual clock and app icons, and a silent 10-second ambient animation.

**Staging status:** four binary assets must be uploaded into `themes/grave-digger/assets/` in one commit: `wallpaper.jpg`, `preview.jpg`, `wallpaper-4k.mp4`, and `wallpaper-1080p.mp4`. Their expected hashes are recorded in `tools/dynamic-assets.sha256`. After upload the pinned toolkit CI checks the files, validates, builds and captures a no-root preview. The earlier main prototype is independent.

The UHD video is upscaled from 1672×941 AI-generated fan art, with a 1080p video and static fallback. It is ambient compositing, not live footage or independently animated truck motion. Actual TV support and playback remain untested. No installation ID is available until validation and publication.

Not affiliated with Monster Jam, Feld Entertainment or LG. See CREDITS.txt for media provenance and trademark limitations.
