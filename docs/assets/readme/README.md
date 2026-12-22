# One incident from replay to report

[Watch the 27-second walkthrough](walkthrough.mp4) · [Animated version](walkthrough.gif) · [Mobile animation](walkthrough-mobile.gif) · [Operator view](operator.png) · [Research video guide](../../DEMO_GUIDE.md)

![Preserved synthetic video beside the confirmation, rejection and information request controls](operator.png)

## What the recording shows

This is an edited sequence from one authenticated local run. The input is a purpose-built synthetic animation. No human performed a fall. The worker received an ordinary MP4 with no pose coordinates or events. MediaPipe and the default temporal rules produced the observation. This illustrates system integration and says nothing about accuracy on people.

1. [The input generator](source/fixture.cjs) renders 60 frames of an articulated figure. FFmpeg encodes five seconds at 12 frames per second. The real [worker](../../../detector/src/safetylens_detector/worker.py) reads it as a full-frame replay on the test camera.
2. [A Python profiling callback](source/observe.py) observes the default engine’s return values and draws the [existing overlay](../../../detector/src/safetylens_detector/live.py) on copies of the corresponding frames. Its green tracking and red event labels are editorial annotations based on those values. The browser receives the unannotated clip. No landmark, decision, threshold or delivery was injected.
3. The worker detected rapid descent and persistent down posture at 2.50 seconds of source time. The outbox recorded acknowledgment for one event, `34ab6425-8c30-481b-9dcb-8367f338bde0`. Its clip SHA-256 was `60635cf7cd6a1603e2b81f066879996165db28ab0c1013904ae38d3aa6b0f7be`.
4. [Playwright](source/capture.cjs) signed in to the [isolated SQLite test backend](../../../scripts/e2e_backend.py), opened the corresponding notification and played the saved video. The edit shows two playback positions. The test administrator confirmed the incident, opened the cited excerpt, left one of six actions selected, approved it and separately confirmed simulation. These scripted clicks exercise the same authorization checks as human review. No one assessed a real injury.
5. The browser retrieved the audit timeline and PDF for `INC-2026-796AD8823C64`. [The edit](source/compose.cjs) combines the observed pose frames, cropped interface captures and a first-page PDF excerpt. Captions, chapter bars and pauses guide the reader. Loading time is omitted. The mobile cut uses the same frames and shorter captions. The sequence does not measure latency.

No external provider, emergency call, ticket or equipment control was used. The standard browser suite’s default [synthetic event fixture](../../../scripts/e2e_detector_event.py) is a different path. The [earlier release captures](../enhanced/README.md) and [original team demonstration](../../HISTORICAL_README.md) retain separate provenance.

## Recreate the capture

Work in a disposable checkout with no local environment files. Use Python 3.12, Node 22 or newer and the [locked application and detector environments](../../REPRODUCIBILITY.md#application-and-test-environments). Run from the project root. Install the Chromium build for the locked Playwright version. Obtain the [Lite model](../../REPRODUCIBILITY.md#temporal-learning-explicit-split-before-inference) separately. Only the pose file is needed. The script checks its digest. On macOS the native MediaPipe runtime needs access to the graphics context even with CPU inference.

Use free loopback ports 3100 and 8107. The test server creates fresh credentials in memory. The script starts and stops its own servers. The private output directory holds test media, the temporary database and reports. Keep it outside the checkout.

```sh
work="$(mktemp -d)"
pose=/absolute/path/to/pose_landmarker_lite.task
(cd frontend && npx playwright install chromium)
NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_API_URL=http://127.0.0.1:8107 \
  NEXT_PUBLIC_DEMO_FALLBACK=false npm --prefix frontend run build
cp -R frontend/.next/static frontend/.next/standalone/.next/
node docs/assets/readme/source/capture.cjs "$pose" "$work/take"

# Optional PDF renderer for the edit, installed outside the application
backend/.venv/bin/python -m pip install --target "$work/render" pymupdf==2.3
PYTHONPATH="$work/render" node docs/assets/readme/source/compose.cjs "$work/take"
```

Inspect `receipt.json`, `observations.json`, the acknowledged outbox entry and the PDF. Identifiers, dates, fonts, sampled frames and native model behavior can vary. Check text and cropping before replacing only `operator.png`, `walkthrough.gif`, `walkthrough-mobile.gif` and `walkthrough.mp4`. Discard the private working directory after review. Keep test databases, credentials, models and raw recordings out of the repository.

## Artwork

[The mark](mark.svg) draws on the application’s shield motif. Both architecture layouts are self-contained SVGs. Edit [the source](source/architecture.cjs) and run `node docs/assets/readme/source/architecture.cjs` to rebuild the [desktop](architecture.svg) and [mobile](architecture-mobile.svg) versions. The [architecture notes](../../ARCHITECTURE.md) describe the boundaries in text.
