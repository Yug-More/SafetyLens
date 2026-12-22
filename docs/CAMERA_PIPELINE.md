# Camera pipeline

## From the local quick start

The dashboard runs independently of the detector. Install the [detector environment and pose model](REPRODUCIBILITY.md) on the worker host. The generated environment already contains the camera encryption key and a device token. Keep them private.

For a new camera, replace the example `cam-03` in `DETECTOR_CAMERA_IDS` in the private environment file with the authorized camera ID, or explicitly list the cameras this device may use. In the same shell as the [quick start](../README.md#run-locally), apply the change with `safetylens_compose up --wait --no-deps backend`. For a local worker, export only the token from that generated file with `export DETECTOR_API_TOKEN="$(sed -n 's/^DETECTOR_API_TOKEN=//p' "$config")"` in a shell with tracing disabled. Unset it when finished.

## Register and configure

Sign in as administrator, open Cameras & Zones, and register name, location, facility/zone labels, source type, private source, enabled detectors, sampling FPS, PPE requirements and pre/post/retention settings. For host installs, set a private Fernet key as `CAMERA_ENCRYPTION_KEY` before storing a source. Back it up securely outside Git. Losing it makes stored sources unreadable.

Source types: webcam index, RTSP/network URL, recorded replay or explicitly labeled simulator. Sources execute on the device running the worker, not in the API container. Facility/zone labels group cameras; independent facility entities/floor-plan management are not implemented.

## Device configuration

Set the same strong `DETECTOR_API_TOKEN` on server and worker, and set server `DETECTOR_CAMERA_IDS` to comma-separated authorized camera primary IDs. Tokens must never appear in browser code, URLs or shell history. Supply them through an environment file/secret manager. Remote delivery requires HTTPS; HTTP is accepted only on loopback.

```sh
PYTHONPATH=detector/src detector/.venv/bin/python -m safetylens_detector.worker \
  --backend http://127.0.0.1:8000 --camera-ids CAMERA_UUID \
  --pose-model /path/pose_landmarker_lite.task --state-dir detector/events/worker
```

The worker supports up to four cameras/process, one pose per camera by default. Camera configuration is rechecked approximately every 30 seconds; active evidence capture finishes before reconfiguration. Stream failures trigger bounded exponential reconnection. Slow inference samples fewer frames rather than building an unbounded queue. The worker rejects local PPE detection. Use the [offline diagnostic](PPE_EVALUATION.md) for appearance research.

Every completed event has its own UUID and explicit clip-relative offset. Failed delivery remains on disk; a sender restart retries pending events after lease/backoff. Backend UUID uniqueness prevents ordinary repeated imports. Permanent HTTP errors block the delivery for operator investigation. Outbox defaults: 1000 active events, 500 MB clip storage, 24-hour acknowledged retention. Capacity exhaustion halts that camera and retains evidence; pending events are not silently discarded. Partial captures on shutdown remain a limitation; clips are enqueued only when complete.

## Original live preview

The original `safetylens_detector.live` CLI remains, with optional `--outbox`, `--camera-id`, and `--location`. Run `safetylens_detector.delivery --outbox ... --backend ...` separately to flush it. The enhanced multi-camera worker automatically includes delivery/heartbeat/preview threads.

## Preview and health

Device heartbeats and bounded JPEG snapshot uploads are authenticated and camera-scoped. Only a latest per-camera JPEG is kept. Operator previews refresh every three seconds and are labeled recorded/simulated when appropriate. An absent/stale snapshot returns an error state. A camera is considered offline after 30 seconds without heartbeat; SSE subscribers trigger this health aggregation. No high-FPS browser video transport, RTSP-to-WebRTC gateway, or detection-box preview overlay has been implemented. Preserved incident videos remain playable.

## Retention

Per-camera evidence periods are enforced by explicit administrator retention runs. Only media older than the policy and linked to resolved/dismissed/closed incidents is eligible. Open and unlinked media, metadata, reports and audit records are preserved. Preview expiration first in Settings. Evidence expiration is permanent and audited. This is not a legal retention policy.

## Calibrated regions and replay recovery

The policy now accepts `pose_region` as normalized `[x1,y1,x2,y2]`, editable in the camera form. Blank means full frame. Apply a region only to a known calibrated source; UR Fall composite depth/RGB clips use `[0.5,0,1,1]` to isolate RGB. Pose coordinates are relative to that region, while full raw evidence is preserved. No automatic selection of a favorable body region occurs.

Finite replays now finish once at EOF, instead of restarting and producing new incident UUIDs. Pending windows finalize with explicit truncation limitations; a final delivery attempt handles short replays that finish before the transport tick. Fixed replay sampling now matches the offline evaluator's schedule. The [offline PPE tool](../detector/src/safetylens_detector/ppe_image.py) can render appearance boxes separately. Continuous real-camera interruption/fleet testing remains outstanding.

## Final hardening status

Local PPE is now explicitly rejected by policy updates and worker startup; offline adapters remain available for research. Optional `maximum_pose_people` (1–4, default 1) activates bounded geometric tracking with separate histories and expiry; crowded-scene accuracy is unvalidated. Detector clips carry SHA-256, duplicate UUID metadata must agree, and startup resumes persisted unfinished local-CV jobs in the single backend process. See FINAL_RELEASE_REPORT.md for tested scope and limitations.

## November 8 transport and research extension

Network/RTSP uses the one-slot `LatestFrameCapture` reader and FFMPEG five-second open/read options; stale slot replacements are counted, separately from intentionally skipped samples and unknown source/network loss. Recorded inputs remain exhaustively decoded. Actual local MJPEG failure recovered; physical RTSP remains untested. Snapshot polling is sequential with abort timeouts.

The opt-in learned model requires `--temporal-checkpoint` plus `--temporal-sha256` and a matching pose hash. It is not promoted because of excessive fresh-test false alerts. Default rules are unchanged. Eight camera/zone PPE requirements and bounded contextual rules can be configured and previewed; all local PPE deployment gates remain closed. See REPRODUCIBILITY.md and FINAL_VALIDATION_REPORT.md.
