"""Observe the real worker's pose results without changing frames, decisions or delivery."""

import json
from pathlib import Path
import sys
import threading

import cv2
from safetylens_detector import live, worker
from safetylens_detector.enhanced import EnhancedDetectorEngine

folder = Path(sys.argv[sys.argv.index("--state-dir") + 1])
samples = []


def observe(frame, event, result):
    if event != "return" or frame.f_code is not EnhancedDetectorEngine.process.__code__:
        return
    if not result or frame.f_back.f_code is not worker.run_camera.__code__:
        return
    pose = frame.f_locals["observation"]
    image = frame.f_back.f_locals["frame"].copy()
    color = (56, 60, 192) if result.event else (87, 102, 0)
    live._draw_pose_overlay(cv2, image, pose, color,
                            label="FALL DETECTED" if result.event else "TRACKED")
    index = round(pose.timestamp_seconds * 12)
    if not cv2.imwrite(str(folder / f"pose-{index}.png"), image):
        raise OSError("Could not save the pose overlay")
    samples.append(dict(index=index, state=result.safety_state.value,
                        event=result.event.to_dict() if result.event else None))


if __name__ == "__main__":
    threading.setprofile(observe)
    worker.main()
    threading.setprofile(None)
    (folder / "observations.json").write_text(json.dumps(samples, indent=2))
