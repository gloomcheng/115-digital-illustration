"""Assemble storyboard.json pages into one animated picture-book mp4 (ffmpeg).

Two sources work, and can be mixed:
  python build.py               # clips built locally from out/pages/*.png (zoom-in)
  python build.py --reuse-clips # use existing out/clips/page-NN.mp4 (e.g. Colab output)

out/pages holds the still that was actually fed to the video model. Only pages
1-3 of the pilot still exist at that resolution; the rest fall back to the
drawn placeholders in out/placeholders, which are labelled as such on screen
and printed as a warning here.

Sources with a different resolution or frame rate are normalised to the
storyboard settings before the page-turn crossfade.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FFMPEG = "ffmpeg"
FFPROBE = "ffprobe"
PAPER_HEX = "0xF7F1E3"


def run(cmd: list[str]) -> None:
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        sys.stderr.write(result.stderr[-4000:])
        raise SystemExit(f"ffmpeg failed: {' '.join(cmd[:6])} ...")


def probe_duration(path: Path) -> float:
    result = subprocess.run(
        [
            FFPROBE, "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        capture_output=True, text=True, check=True,
    )
    return float(result.stdout.strip())


def build_page_clip(storyboard: dict, entry: dict) -> Path:
    w = storyboard["pageWidth"]
    h = storyboard["pageHeight"]
    fps = storyboard["fps"]
    duration = storyboard["pageDurationSec"]
    frames = duration * fps

    src = ROOT / entry["image"]
    if not src.exists():
        fallback = entry.get("fallback")
        if fallback and (ROOT / fallback).exists():
            print(f"page-{entry['page']:02d}: no real still, using placeholder {fallback}")
            src = ROOT / fallback
        else:
            raise SystemExit(f"missing page image: {src} (run make_placeholders.py first)")

    clips_dir = ROOT / "out" / "clips"
    clips_dir.mkdir(parents=True, exist_ok=True)
    clip = clips_dir / f"page-{entry['page']:02d}.mp4"

    # upscale first so zoompan does not jitter, then slow push-in
    vf = (
        f"scale={w * 2}:{h * 2}:force_original_aspect_ratio=increase,"
        f"crop={w * 2}:{h * 2},"
        f"zoompan=z='min(1+0.10*on/{frames},1.10)'"
        f":x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
        f":d={frames}:s={w}x{h}:fps={fps}"
    )
    run(
        [
            FFMPEG, "-y", "-i", str(src),
            "-vf", vf,
            "-frames:v", str(frames),
            "-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-pix_fmt", "yuv420p",
            str(clip),
        ]
    )
    return clip


def collect_clips(storyboard: dict, reuse: bool) -> list[Path]:
    clips_dir = ROOT / "out" / "clips"
    if not reuse:
        return [build_page_clip(storyboard, entry) for entry in storyboard["pages"]]

    clips = []
    for entry in storyboard["pages"]:
        clip = clips_dir / f"page-{entry['page']:02d}.mp4"
        if not clip.exists():
            raise SystemExit(f"missing {clip} (put the Colab output there first)")
        clips.append(clip)
    return clips


def join_clips(storyboard: dict, clips: list[Path]) -> Path:
    w = storyboard["pageWidth"]
    h = storyboard["pageHeight"]
    fps = storyboard["fps"]
    fade = storyboard["transitionSec"]

    inputs: list[str] = []
    for clip in clips:
        inputs += ["-i", str(clip)]

    durations = [probe_duration(clip) for clip in clips]

    filters = []
    for i in range(len(clips)):
        filters.append(
            f"[{i}:v]scale={w}:{h}:force_original_aspect_ratio=decrease,"
            f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color={PAPER_HEX},"
            f"fps={fps},setsar=1[v{i}]"
        )

    prev = "[v0]"
    for i in range(1, len(clips)):
        # xfade offsets are measured on the real durations of the clips
        offset = max(sum(durations[:i]) - i * fade, 0.0)
        out_label = f"[x{i}]"
        filters.append(
            f"{prev}[v{i}]xfade=transition=fade:duration={fade}:offset={offset:.3f}{out_label}"
        )
        prev = out_label

    out_path = ROOT / "out" / "picturebook.mp4"
    run(
        [
            FFMPEG, "-y", *inputs,
            "-filter_complex", ";".join(filters),
            "-map", prev,
            "-r", str(fps),
            "-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            str(out_path),
        ]
    )
    return out_path


def main() -> None:
    reuse = "--reuse-clips" in sys.argv[1:]
    storyboard = json.loads((ROOT / "storyboard.json").read_text(encoding="utf-8"))
    clips = collect_clips(storyboard, reuse)
    print(f"using {len(clips)} page clips ({'existing' if reuse else 'built locally'})")
    out_path = join_clips(storyboard, clips)
    print(f"final: {out_path}")


if __name__ == "__main__":
    main()
