# SafetyLens documentation

| Start here | Guides and evidence |
| --- | --- |
| See the software | [Project overview](../README.md) · [Walkthrough and capture](assets/readme/README.md) · [Recorded inference](DEMO_GUIDE.md) |
| Run it locally | [Reproducibility](REPRODUCIBILITY.md) · [Camera setup](CAMERA_PIPELINE.md) · [Deployment verification](DEPLOYMENT_VERIFICATION.md) · [Testing](TESTING.md) |
| Follow an incident | [Architecture](ARCHITECTURE.md) · [API](API.md) · [Security](SECURITY.md) · [Recovery and deployment](DEPLOYMENT.md) |
| Inspect the research | [Frozen metrics](FINAL_PROJECT_METRICS.md) · [Fall evaluation](FALL_DETECTION_EVALUATION.md) · [Corrected PPE evaluation](PPE_EVALUATION.md) · [Provenance](MODEL_REGISTRY.md) |
| Trace the project | [Competition evidence](README_RESTORATION.md) · [Original team plan](team/TEAM_PLAN.md) · [Staged demonstration](HISTORICAL_README.md) · [Changelog](CHANGELOG.md) |

## Release evidence

Use the [frozen metrics](FINAL_PROJECT_METRICS.md) for quantitative claims. Run `python3 scripts/freeze_project_metrics.py --check` to check the [ledger](evaluation/finalization/frozen-metrics.json) against the bound sources and artifacts. The [release verification](RELEASE_VERIFICATION.md) and [last research report](FINAL_VALIDATION_REPORT.md) cover different checkpoints. Earlier subset scores and test counts remain available for context.

## Earlier reports

- [Historical baseline](HISTORICAL_BASELINE.md) · [Platform audit](PLATFORM_AUDIT.md) · [Product audit](FINAL_PRODUCT_AUDIT.md) · [Completion report](PRODUCT_COMPLETION_BASELINE_REPORT.md)
- [Initial detection evaluation](DETECTION_EVALUATION.md) · [Validation](DETECTION_VALIDATION.md) · [End-to-end verification](END_TO_END_VERIFICATION.md) · [PPE validation](PPE_VALIDATION.md)
- [Release report](FINAL_RELEASE_REPORT.md) · [Performance](PERFORMANCE_REPORT.md) · [Security review](SECURITY_REVIEW.md) · [Pilot criteria](PILOT_READINESS.md)
- [Technical audit](CURRENT_TECHNICAL_AUDIT.md) · [Graduate presentation](GRADUATE_APPLICATION_SUMMARY.md) · [Original manual QA](demo/MANUAL_QA.md)

The historical equipment scores used an incorrect label mapping. See the [correction](PPE_EVALUATION.md#critical-correction-to-historical-ppe-results) before interpreting the earlier reports. The original staged screenshots remain in the [archived README](HISTORICAL_README.md). Use the current guides above for authenticated setup.
