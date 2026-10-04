#!/usr/bin/env python3
"""
build-hero-assets.py

Turns a plain, static-camera self-introduction clip into the site's looping
hero video, plus a portrait still and an OG share image.

Requires: ffmpeg + ffprobe on PATH, and `numpy` + `pillow` (pip install numpy pillow).

Usage:
    python scripts/build-hero-assets.py --input path/to/intro.mp4

    # Override the auto-detected crop (w:h:x:y, same order as ffmpeg's crop filter)
    python scripts/build-hero-assets.py --input intro.mp4 --crop 840:1050:506:20

What it does:
  1. Detects the person in the frame (or uses --crop) and crops tightly
     around them, head to toe, centered.
  2. Whitens the backdrop with colorlevels so it blends into the page.
  3. Makes the loop seamless: crossfades the last 0.5s of picture into the
     first 0.5s (ffmpeg xfade for video), and does the matching audio
     crossfade sample-accurately in numpy (not ffmpeg's acrossfade, which can
     drop audio). Nothing is retimed, so lip-sync is preserved.
  4. Exports hero.mp4 (H.264/yuv420p + AAC, +faststart) and hero.webm
     (VP9 + Opus).
  5. Exports a portrait-bust.webp (480x600 head-to-shirt crop) and an
     og.jpg (1200x630).
"""

from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    Image = None

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
HERO_DIR = PUBLIC / "hero"

PAPER_RGB = (244, 242, 238)  # matches --paper (#f4f2ee)


def run(cmd: list[str], **kwargs) -> subprocess.CompletedProcess:
    print("  $", " ".join(str(c) for c in cmd))
    return subprocess.run(cmd, check=True, **kwargs)


def ffprobe_json(path: Path) -> dict:
    out = subprocess.run(
        [
            "ffprobe", "-v", "error", "-print_format", "json",
            "-show_format", "-show_streams", str(path),
        ],
        check=True, capture_output=True, text=True,
    )
    return json.loads(out.stdout)


def get_video_stream(info: dict) -> dict:
    return next(s for s in info["streams"] if s["codec_type"] == "video")


def has_audio(info: dict) -> bool:
    return any(s["codec_type"] == "audio" for s in info["streams"])


# ---------------------------------------------------------------------------
# 1. Person detection -> crop box
# ---------------------------------------------------------------------------

def extract_sample_frames(src: Path, count: int, tmp_dir: Path) -> list[Path]:
    info = ffprobe_json(src)
    vstream = get_video_stream(info)
    nb_frames = int(vstream.get("nb_frames") or 0)
    duration = float(info["format"]["duration"])
    fps_num, fps_den = (vstream.get("r_frame_rate") or "24/1").split("/")
    fps = float(fps_num) / float(fps_den or 1)
    total_frames = nb_frames or int(duration * fps)

    step = max(1, total_frames // count)
    frame_indices = list(range(0, total_frames, step))[:count]
    select_expr = "+".join(f"eq(n\\,{i})" for i in frame_indices)

    out_pattern = tmp_dir / "detect_%03d.png"
    run([
        "ffmpeg", "-y", "-i", str(src),
        "-vf", f"select='{select_expr}'", "-fps_mode", "vfr",
        str(out_pattern),
    ], capture_output=True)
    return sorted(tmp_dir.glob("detect_*.png"))


def detect_bbox(frames: list[Path], threshold: int = 55, min_run: int = 15) -> tuple[int, int, int, int]:
    """Union bounding box of the subject across frames, against a light backdrop."""
    xs0, xs1, ys0, ys1 = [], [], [], []
    w = h = 0
    for f in frames:
        im = np.array(Image.open(f).convert("RGB")).astype(int)
        h, w = im.shape[:2]
        diff = 255 - im.min(axis=2)
        mask = diff > threshold
        col_sum = mask.sum(axis=0)
        row_sum = mask.sum(axis=1)
        sig_cols = np.where(col_sum > min_run)[0]
        sig_rows = np.where(row_sum > min_run)[0]
        if len(sig_cols) == 0 or len(sig_rows) == 0:
            continue
        xs0.append(sig_cols.min())
        xs1.append(sig_cols.max())
        ys0.append(sig_rows.min())
        ys1.append(sig_rows.max())

    if not xs0:
        raise RuntimeError("Could not detect a subject against the background; pass --crop explicitly.")

    return min(xs0), max(xs1), min(ys0), max(ys1), w, h


def compute_crop(src: Path, tmp_dir: Path, margin_top: int = 25, margin_bottom: int = 26) -> tuple[int, int, int, int]:
    """Detect the person and return a crop box (w, h, x, y) with aspect ratio 0.8 (768/960)."""
    frames = extract_sample_frames(src, 30, tmp_dir)
    x0, x1, y0, y1, frame_w, frame_h = detect_bbox(frames)

    head_y = max(0, y0 - margin_top)
    feet_y = min(frame_h, y1 + margin_bottom)
    crop_h = feet_y - head_y
    crop_w = round(crop_h * 0.8)

    cx = (x0 + x1) / 2
    crop_x = round(cx - crop_w / 2)
    crop_x = max(0, min(crop_x, frame_w - crop_w))
    crop_y = max(0, min(head_y, frame_h - crop_h))

    return crop_w, crop_h, crop_x, crop_y


# ---------------------------------------------------------------------------
# 2+3+4. Crop, whiten, seamless loop, dual encode
# ---------------------------------------------------------------------------

def build_loop(src: Path, crop: tuple[int, int, int, int], fade_dur: float, clip_dur: float, tmp_dir: Path) -> None:
    cw, ch, cx, cy = crop
    HERO_DIR.mkdir(parents=True, exist_ok=True)

    info = ffprobe_json(src)
    src_duration = float(info["format"]["duration"])
    duration = min(clip_dur, src_duration)
    if duration <= fade_dur * 2:
        raise ValueError("Clip too short for the requested fade duration.")

    visual_filter = (
        f"trim=0:{duration},setpts=PTS-STARTPTS,"
        f"crop={cw}:{ch}:{cx}:{cy},scale=768:-2,"
        f"colorlevels=rimax=0.98:gimax=0.98:bimax=0.98,format=yuv420p"
    )

    mid_start = fade_dur
    mid_end = duration - fade_dur

    # --- Video: tail -> head crossfade, then the untouched middle, concatenated.
    filter_complex = (
        f"[0:v]{visual_filter}[v];"
        f"[v]split=3[vtail][vhead][vmid];"
        f"[vtail]trim={mid_end}:{duration},setpts=PTS-STARTPTS[tail];"
        f"[vhead]trim=0:{fade_dur},setpts=PTS-STARTPTS[head];"
        f"[vmid]trim={mid_start}:{mid_end},setpts=PTS-STARTPTS[mid];"
        f"[tail][head]xfade=transition=fade:duration={fade_dur}:offset=0[blend];"
        f"[blend][mid]concat=n=2:v=1:a=0[outv]"
    )

    mezzanine = tmp_dir / "mezzanine.mp4"
    run([
        "ffmpeg", "-y", "-i", str(src),
        "-filter_complex", filter_complex,
        "-map", "[outv]",
        "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
        "-an", str(mezzanine),
    ])

    # --- Audio: sample-accurate numpy crossfade of the same tail/head seam.
    loop_wav = tmp_dir / "loop_audio.wav"
    if has_audio(info):
        build_audio_loop(src, duration, fade_dur, mid_start, mid_end, loop_wav)
    else:
        loop_wav = None

    loop_len = duration - fade_dur

    def encode(out_path: Path, video_args: list[str], audio_args: list[str]):
        cmd = ["ffmpeg", "-y", "-i", str(mezzanine)]
        if loop_wav:
            cmd += ["-i", str(loop_wav)]
        cmd += video_args
        if loop_wav:
            cmd += audio_args + ["-shortest"]
        else:
            cmd += ["-an"]
        cmd += [str(out_path)]
        run(cmd)

    encode(
        HERO_DIR / "hero.mp4",
        ["-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart"],
        ["-c:a", "aac", "-b:a", "96k"],
    )
    encode(
        HERO_DIR / "hero.webm",
        ["-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0"],
        ["-c:a", "libopus", "-b:a", "80k"],
    )

    print(f"  hero.mp4 / hero.webm written - loop length ~ {loop_len:.2f}s")


def build_audio_loop(src: Path, duration: float, fade_dur: float, mid_start: float, mid_end: float, out_wav: Path) -> None:
    raw = subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(src), "-t", str(duration),
            "-vn", "-f", "f32le", "-acodec", "pcm_f32le", "-ac", "2", "-ar", "48000", "-",
        ],
        check=True, capture_output=True,
    ).stdout

    samples = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
    sr = 48000

    def s(t: float) -> int:
        return int(round(t * sr))

    tail = samples[s(mid_end):s(duration)]
    head = samples[s(0):s(fade_dur)]
    mid = samples[s(mid_start):s(mid_end)]

    n = min(len(tail), len(head), s(fade_dur))
    tail, head = tail[:n], head[:n]

    # Equal-power crossfade: tail fades out on a cosine, head fades in on a sine.
    t = np.linspace(0, 1, n, endpoint=False)
    fade_out = np.cos(t * math.pi / 2)[:, None]
    fade_in = np.sin(t * math.pi / 2)[:, None]
    blend = tail * fade_out + head * fade_in

    looped = np.concatenate([blend, mid], axis=0)
    looped = np.clip(looped, -1.0, 1.0)
    pcm16 = (looped * 32767.0).astype(np.int16)

    with wave.open(str(out_wav), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm16.tobytes())


# ---------------------------------------------------------------------------
# 5. Portrait bust + OG image
# ---------------------------------------------------------------------------

def build_portrait_and_og(src: Path, crop: tuple[int, int, int, int], frame_time: float, tmp_dir: Path) -> None:
    cw, ch, cx, cy = crop
    # Bust crop: top ~34% of the full-body crop box covers head-to-shirt.
    bust_h = round(ch * 0.36)
    bust_w = round(bust_h * (480 / 600))
    bust_x = cx + round((cw - bust_w) / 2)
    bust_y = cy

    frame_png = tmp_dir / "bust_source.png"
    run([
        "ffmpeg", "-y", "-ss", str(frame_time), "-i", str(src), "-frames:v", "1",
        "-vf", (
            f"crop={bust_w}:{bust_h}:{bust_x}:{bust_y},scale=480:600,"
            f"colorlevels=rimax=0.98:gimax=0.98:bimax=0.98"
        ),
        str(frame_png),
    ])

    bust_webp = PUBLIC / "portrait-bust.webp"
    run(["ffmpeg", "-y", "-i", str(frame_png), "-quality", "92", str(bust_webp)])

    if Image is None:
        print("  Pillow not installed; skipping og.jpg composite.")
        return

    canvas = Image.new("RGB", (1200, 630), PAPER_RGB)
    portrait = Image.open(frame_png).convert("RGB")
    target_h = 560
    target_w = round(target_h * portrait.width / portrait.height)
    portrait = portrait.resize((target_w, target_h))
    canvas.paste(portrait, (round((1200 - target_w) / 2), (630 - target_h) // 2))
    canvas.save(PUBLIC / "og.jpg", quality=90)
    print("  portrait-bust.webp / og.jpg written")


# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path, help="Path to the source intro video")
    parser.add_argument("--crop", type=str, default=None, help="Manual crop as w:h:x:y (skips auto-detect)")
    parser.add_argument("--fade", type=float, default=0.5, help="Loop crossfade duration in seconds")
    parser.add_argument("--duration", type=float, default=10.0, help="Seconds of source to use for the loop")
    parser.add_argument("--bust-time", type=float, default=4.0, help="Timestamp (s) of the frame to use for the portrait bust / OG image")
    args = parser.parse_args()

    if shutil.which("ffmpeg") is None or shutil.which("ffprobe") is None:
        sys.exit("ffmpeg/ffprobe not found on PATH.")
    if not args.input.exists():
        sys.exit(f"Input not found: {args.input}")

    tmp_dir = ROOT / ".hero-build-tmp"
    tmp_dir.mkdir(exist_ok=True)

    try:
        if args.crop:
            cw, ch, cx, cy = (int(v) for v in args.crop.split(":"))
            crop = (cw, ch, cx, cy)
            print(f"Using manual crop {crop}")
        else:
            print("Detecting subject bounding box across sampled frames...")
            crop = compute_crop(args.input, tmp_dir)
            print(f"  detected crop={crop[0]}:{crop[1]}:{crop[2]}:{crop[3]}")

        print("Building seamless hero loop (mp4 + webm)...")
        build_loop(args.input, crop, args.fade, args.duration, tmp_dir)

        print("Building portrait bust + OG image...")
        build_portrait_and_og(args.input, crop, args.bust_time, tmp_dir)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)

    print("Done.")


if __name__ == "__main__":
    main()
