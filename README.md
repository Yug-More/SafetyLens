<h1 align="center"><img src="docs/assets/readme/mark.svg" width="34" height="34" align="absmiddle" alt=""> SafetyLens</h1>

<p align="center"><strong>From visual evidence to accountable response.</strong></p>

A single frame can show a worker on the floor without revealing how they got there. SafetyLens tracks pose over time, saves video around a possible fall and shows an operator the clip alongside a response plan that cites stored safety procedures.

<p align="center">
  <a href="#inside-an-incident">System</a> ·
  <a href="#what-the-detectors-found">Evaluation</a> ·
  <a href="#run-locally">Quick start</a> ·
  <a href="docs/README.md">Docs</a>
</p>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/operator.png">
  <source media="(max-width: 680px)" srcset="docs/assets/readme/walkthrough-mobile.gif">
  <img src="docs/assets/readme/walkthrough.gif" width="1120" alt="MediaPipe tracks a synthetic figure. A fall alert leads to clip review, a cited procedure, approval of one simulated action and an incident report.">
</picture>

**27-second walkthrough.** Local inference on synthetic video. Playwright operates the review controls. Response actions are simulated.<br>
[Static view](docs/assets/readme/operator.png) · [MP4](docs/assets/readme/walkthrough.mp4) · [How we recorded it](docs/assets/readme/README.md)

> **First place · The Executable World Hackathon**<br>
> [Co-host VeloDB announced the result](https://www.linkedin.com/posts/velodb_congrats-to-yug-more-sean-aminov-and-abhinav-activity-7508141174105350144-rLF_). [Fig Studio lists the team](https://www.figstudio.vc/events/executable-world-2026). [Prize terms](https://luma.com/exruwpkp) listed $25,000 in AWS credits per team for places 1–3 in each track.

## Inside an incident

<picture>
  <source media="(max-width: 680px)" srcset="docs/assets/readme/architecture-mobile.svg">
  <img src="docs/assets/readme/architecture.svg" width="1062" alt="The camera worker sends a clip through a durable outbox to FastAPI. The console presents evidence and citations. Human approval gates server simulation, audit records and reports.">
</picture>

**Detect** · A local [camera worker](detector/src/safetylens_detector/worker.py) samples recordings or live feeds with OpenCV. MediaPipe estimates pose. [Temporal rules](detector/src/safetylens_detector/enhanced.py) check for a rapid descent followed by a sustained horizontal posture. Without that drop, a sustained low-motion posture can trigger a separate person-down alert. A separate [learned profile](detector/src/safetylens_detector/temporal.py) requires a matching pose model and a hash-verified checkpoint.

**Preserve** · A bounded buffer keeps frames from before and after the trigger. If the API goes offline, a [persistent SQLite outbox](detector/src/safetylens_detector/delivery.py) retains completed clips for retry. [FastAPI checks](backend/app/services/detector_ingestion.py) the device’s camera scope and clip checksum. Retrying a matching event UUID reuses the original record.

**Investigate** · The operator can replay the clip, confirm or reject the alert, or ask for more information. [Lexical search](backend/app/services/retrieval.py) ranks stored procedure passages. A deterministic planner saves the exact excerpts behind its recommendations. Optional multimodal interpretation runs separately on upload or reanalysis.

**Authorize** · Confirmation opens the cited plan for review. A safety manager or administrator must select and approve actions, then explicitly confirm the simulation. [Server-side checks](backend/app/services/approval_execution.py) enforce those decisions. Generated text has no approval authority.

**Audit** · The incident timeline records decisions and simulated outcomes. Download an incident PDF or export incident records as CSV. See [storage and recovery](docs/ARCHITECTURE.md) and [roles and evidence access](docs/SECURITY.md).

## What the detectors found

### Falls on recorded video

On URFall camera 0, the learned classifier flagged **4 of 4 falls** and **10 of 14 non-falls**. Those false alerts keep it opt-in. The default rules missed all four falls in the same test.

| Recordings | [Rules](docs/evaluation/research/test-baseline.json) | [Learned](docs/evaluation/research/test-results.json) |
| --- | ---: | ---: |
| Falls flagged | 0 | 4 |
| Falls missed | 4 | 0 |
| False alerts | 8 | 10 |
| Correct negatives | 6 | 4 |

Each recording counts once. Only 4 of the 14 recordings flagged by the learned model contained a fall. Its precision was **0.286**, recall **4/4** and F1 **0.444**.

The [frozen experiment](docs/FALL_DETECTION_EVALUATION.md) split 70 recordings into 32 for training, 20 for validation and 18 for testing. Validation selected a linear classifier with 63 coefficients over 62 features computed only from current and past poses. Four positive recordings give little information about generalization. The recordings may share subjects or sessions across splits.

[Runtime and evaluation timestamps](docs/evaluation/finalization/temporal-parity.json) matched on all 18 replays of the learned model. This checks implementation consistency, including when both paths make the same mistake.

### Protective equipment research

An offline [SH17 ONNX detector](docs/evaluation/research/sh17-model-manifest.json) checks for nine appearance classes. A dataset mirror had renumbered the labels, so we withdrew earlier equipment scores. Matching [1,172 annotation boxes](docs/evaluation/research/verified-label-mapping.json) to the publisher’s originals recovered the mapping independently of predictions.

On [100 diagnostic images](docs/PPE_EVALUATION.md), the model made [29 hard-hat predictions](docs/evaluation/research/ppe100-final.json) and matched 17 of 40 annotated hard hats. Training overlap is unknown. Ordinary glasses can look like safety goggles. Protective ratings and wearer association accuracy remain unverified. **All eight PPE deployment gates are closed.** Appearance detection cannot verify compliance.

<details>
<summary>View the operator console and PPE deployment gates</summary>

![PPE Review showing eight disabled categories and the administrator’s context preview](docs/assets/enhanced/release-ppe-desktop.png)

[Capture provenance](docs/assets/enhanced/README.md) · [Operations overview](docs/assets/enhanced/overview-desktop.png) · [Mobile console](docs/assets/enhanced/overview-mobile.png)

</details>

## Engineering checks

The [frozen release](docs/FINAL_PROJECT_METRICS.md) passed [92 backend tests](backend/tests), [69 detector tests](detector/tests) and [10 browser journeys](frontend/e2e/platform.spec.ts). Those journeys included an [automated accessibility scan](docs/evaluation/finalization/accessibility.json) across five routes with no detected violations. [Deployment checks](docs/DEPLOYMENT_VERIFICATION.md) covered PostgreSQL 17 migrations, retry after an outage, restart and isolated restore. [CI workflow](.github/workflows/ci.yml) · [Test receipt](docs/evaluation/finalization/test-results.json)

## Run locally

For a fresh installation, use Python 3 and Docker Compose v2 with `--wait` support. Run from the repository root with ports 3000 and 8000 free. The setup script refuses to overwrite secrets. Keep existing installations’ keys and volumes together.

```sh
dir="$HOME/.config/safetylens"
mkdir -p "$dir"
config="$dir/local.env"
python3 scripts/prepare_local_env.py \
  --output "$config"
```

After successful creation, start the loopback stack. Startup applies migrations and seeds examples. Choose a password of at least 12 characters at the prompt.

```sh
safetylens_compose() {
  docker compose \
    --env-file "$config" \
    -f docker-compose.yml \
    -f docker-compose.postgres.yml \
    "$@"
}
safetylens_compose up --build --wait
safetylens_compose exec backend \
  python -m app.manage create-user \
  --username operator \
  --role administrator
```

Sign in at [localhost:3000](http://localhost:3000) as `operator`, the administrator you just created. There is no default password. The local demo needs no paid API key. For inference, [configure a camera](docs/CAMERA_PIPELINE.md) and start the worker separately with a pose model. [Replay guide](docs/DEMO_GUIDE.md) · [Dependencies and reproduction](docs/REPRODUCIBILITY.md)

## Responsible use

SafetyLens is a research prototype. Human review is required. All external actions are simulated. SafetyLens has no workplace safety certification and cannot replace professional monitoring or emergency services. Deployment would require site-specific safety, privacy and reliability qualification.

URFall and SH17 data carry noncommercial restrictions. Research footage and model weights stay outside the repository. The evaluated export carries AGPL-3.0 metadata. [Model and data provenance](docs/MODEL_REGISTRY.md) · [Vendored stylesheet license](frontend/src/styles/vendor/shadcn/LICENSE.md)

## Contributors

The [original team](docs/team/TEAM_PLAN.md) built the hackathon workflow together. [Yug More](https://github.com/Yug-More) contributed the backend, incident workflows and application integration. [Sean Aminov](https://github.com/SeanAminov) contributed the pose detector, temporal rules and evidence buffer. [Abhinav GS](https://github.com/Abhinavgs1) contributed demo support, the walkthrough and manual QA.

[Original demonstration](docs/HISTORICAL_README.md) · [Competition evidence](docs/README_RESTORATION.md) · [Subsequent research and engineering](docs/FINAL_VALIDATION_REPORT.md)
