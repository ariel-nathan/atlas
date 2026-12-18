# Testing the mobile viewer

Build with `npm run build`. Run `npm run preview -- --host 127.0.0.1` and open the local URL it prints. For a physical phone, use a private HTTPS origin that serves `dist/`. A normal HTTP LAN address does not enable WebGPU. Keep source files, logs and device diagnostics outside the served folder.

## Try it on a phone

1. Open `/?year=1912&quality=mobile&stats=1` in the browser. Confirm **Mobile** appears. Leave off `quality` to check automatic selection.
2. Drag slowly across several centuries, then sweep back quickly and lift at 1995. The rail follows each displayed input frame. During a continuous swipe the viewer samples intermediate reconstructions and prioritizes the release date. A cold date can take longer on a slower processor or network.
3. Tap **Compare**, select the right date, move the divider, rotate the phone, then return to a single date. Check the clock at Jaffa Gate up close.
4. Switch to 1865 and 1945 and toggle each survey. Open **Places** in 2026. Switch to a different app, return, and confirm the camera, dates and controls still work.
5. Compare the same view with `?quality=desktop` on a computer. Desktop can use substantially more memory. The sun menu changes the saved default. A URL override applies to that view.

## What the numbers mean

With `stats=1`, the corner shows submitted frames per second, an estimate of tracked rendering resources, and milliseconds from the last accepted date request to its first submitted frame. Detailed tiles can continue arriving afterward. The tracked figure combines frame targets, terrain, imagery, dated scene caches and modern mesh bytes. It omits some driver, browser, decoder and worker allocations. It cannot tell you the operating system’s memory limit or whether a tab was killed.

The overlay is off by default. On ordinary hosts it runs locally. On a private Tailscale preview at a `.ts.net` hostname on port 9443, opting into `stats=1` also sends numeric performance and view counters to the same origin at `/__atlas_metrics`. The payload excludes personal identifiers, geographic coordinates, addresses and search text. The static site requires no diagnostic service. Use a URL without `stats=1` to turn the feature off.

## Repeatable checks

- `npm run test:mobile` exercises taps, interrupted sweeps, the comparison divider and rotation in a 440 × 956 CSS pixel viewport at device scale 3. It verifies a single document, input handling and GPU errors. Its buffer and texture tracker measures explicit WebGPU allocations separately from the overlay estimate.
- `npm run test:mobile -- --desktop` repeats those inputs on the same host GPU. See `test-results/mobile-benchmark/` for reports and screenshots. Release latency ends when the selected label and URL match. Compare the same host, browser and camera.
- `npm run test:mobile -- --cpu 4` applies a fourfold CPU slowdown in Chromium. The GPU and browser are still those of the host computer.
- `npm run test:mobile:stress` checks all dates, archive textures, a real browser back/forward cache cycle, simulated page lifecycle events and memory after idle. A separate test tab checks automatic playback, deferred modern streets, corrupt date packs, offline reconstruction, a simulated graphics memory error, manual recovery and profile switching. Its report is in `test-results/mobile-stress/`. The test uses local builds only.

Browser emulation cannot establish sustained frame rate, thermal behavior or memory limits on a physical phone.

## How builds stay small

The two profiles share the authored places, chronology and native WebGPU renderer. `npm run build` generates date-specific compressed inputs under `.atlas-cache/` and fingerprints them for static hosting. Each stores changed terrain vertices, landmark registration, tree seeds and house placement. The build checks the packed inputs against the procedural results. Individual house dimensions and positions use float32, with yaw retained as a double. The phone draws instanced roofs at distance and promotes detailed cells close to the camera.

The worker keeps at most 8 MiB of decoded plan inputs. When a plan is unavailable, too slow or skipped on a data-saving connection, it can reconstruct the selected date locally. The mobile scene cache targets 76 MiB, with the visible dates protected even when a comparison temporarily exceeds this target. The modern city mesh cache has a separate 64 MiB cap. The initial historical view uses a small modern registration overview. Full modern street data is requested on entry to 2026.

Use `npm run bake:previews -- --archive` after replacing a credited historical scan. The mobile WebP derivatives use the same registered bounds as the original sheets. FFmpeg is needed only for regenerating these checked-in textures.
