#!/usr/bin/env python3
"""Rebuild wallpaper from the existing still, never from the old video.
A stationary image and small smooth periodic fog fields avoid camera resampling,
flashes, and abrupt brightness changes. No audio. No third-party media.
"""
import hashlib
import json
import math
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "themes/grave-digger/assets"
SOURCE = ASSETS / "wallpaper.jpg"
POSTER = ASSETS / "wallpaper-smooth.jpg"
PREVIEW = ASSETS / "preview-smooth.jpg"
VIDEO = ASSETS / "wallpaper-smooth-1080p.mp4"
EXPECTED = "a7c53c489959da4dd03c518bea15af02c75f0216af545b24355a7744c6661a8c"
W, H, FPS, SECONDS = 1920, 1080, 30, 12
N = FPS * SECONDS
LIMIT = 4 * 1024 * 1024

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

if sha(SOURCE) != EXPECTED:
    raise RuntimeError("Still image integrity mismatch")
base = Image.open(SOURCE).convert("RGB")
if base.size != (W, H):
    raise RuntimeError("Unexpected source dimensions")
# The artwork is fixed. Fog is the only animated element, concentrated in the
# existing lower-left and lower-right haze, away from clock and truck lettering.
y, x = np.mgrid[0:180, 0:320].astype(np.float32)
x /= 319.0
y /= 179.0
left = np.exp(-((x-.15)/.15)**2-((y-.72)/.105)**2)
right = np.exp(-((x-.94)/.13)**2-((y-.66)/.11)**2)
envelope = np.minimum(1.0, left + right)
tint = Image.new("RGB", (W,H), (80, 160, 76))
def frame(i):
    p = 2 * math.pi * i / N
    # Every component is periodic, including its derivative. No random noise.
    wave = (.50 + .24*np.sin(2*math.pi*(2.1*x+.8*y)-p)
                 + .15*np.sin(2*math.pi*(4.2*x-1.1*y)+p)
                 + .08*np.cos(2*math.pi*(1.3*x+2.0*y)+2*p))
    alpha = np.clip(255*.105*envelope*wave,0,255).astype(np.uint8)
    mask = Image.fromarray(alpha).resize((W,H), Image.Resampling.BILINEAR)
    return Image.composite(tint, base, mask)

# A matching still minimizes any visible jump when webOS switches to the poster.
first = frame(0)
first.save(POSTER, quality=95, subsampling=0, optimize=True)
first.resize((960,540),Image.Resampling.LANCZOS).save(PREVIEW,quality=91,optimize=True)
if POSTER.stat().st_size > 2*1024*1024 or PREVIEW.stat().st_size > 2*1024*1024:
    raise RuntimeError("Image exceeds toolkit limit")
assert frame(N).tobytes() == first.tobytes(), "Loop endpoints differ"
# Test constant quantizer candidates to avoid the initial VBV quality ramp.
# Keep the entire acceptance gate: exact duration, decode, file size and seam.
# No B frames or camera resampling. I-frame placement is tested rather than
# assuming that the smallest file is also the smoothest file.
def inspect():
    probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(VIDEO)]))
    assert len(probe["streams"])==1
    v=probe["streams"][0]
    assert v["codec_name"]=="h264" and v["pix_fmt"]=="yuv420p"
    assert (v["width"],v["height"])==(W,H) and v["avg_frame_rate"]=="30/1"
    assert int(v["nb_frames"])==N and v["has_b_frames"]==0
    assert abs(float(probe["format"]["duration"])-SECONDS)<.05
    subprocess.run(["ffmpeg","-v","error","-xerror","-i",str(VIDEO),"-f","null","-"],check=True)
    raw=subprocess.check_output(["ffmpeg","-v","error","-i",str(VIDEO),"-vf","scale=480:270,format=gray","-f","rawvideo","-"])
    frames=np.frombuffer(raw,dtype=np.uint8).reshape(N,270,480).astype(np.int16)
    diff=np.abs(np.diff(frames,axis=0)).mean(axis=(1,2))
    seam=float(np.abs(frames[-1]-frames[0]).mean())
    return {"source_sha256":sha(SOURCE),"resolution":[W,H],"fps":FPS,"duration":SECONDS,
            "frames":N,"codec":v["codec_name"],"profile":v["profile"],"level":v["level"],
            "b_frames":v["has_b_frames"],"bytes":VIDEO.stat().st_size,
            "mean_adjacent_luma_difference":float(diff.mean()),"max_adjacent_luma_difference":float(diff.max()),
            "loop_seam_luma_difference":seam,"video_sha256":sha(VIDEO)}

for qp,gop in [(17,360),(19,360),(21,360),(23,360),(25,360),(19,180),(21,180),(23,180),(25,180),(23,60),(25,60)]:
    cmd=["ffmpeg","-hide_banner","-loglevel","error","-y",
        "-f","rawvideo","-pixel_format","rgb24","-video_size",f"{W}x{H}",
        "-framerate",str(FPS),"-i","pipe:0","-an",
        "-c:v","libx264","-preset","medium","-qp",str(qp),
        "-pix_fmt","yuv420p","-profile:v","high","-level:v","4.1","-refs","2","-bf","0",
        "-g",str(gop),"-keyint_min",str(gop),"-sc_threshold","0",
        "-threads","4","-color_primaries","bt709","-color_trc","bt709",
        "-colorspace","bt709","-vf","scale=out_color_matrix=bt709:out_range=tv",
        "-movflags","+faststart",str(VIDEO)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        try:
            for i in range(N):
                proc.stdin.write(frame(i).tobytes())
        finally:
            proc.stdin.close()
        if proc.wait()!=0:
            raise RuntimeError("Encoding failed")
    if VIDEO.stat().st_size>LIMIT:
        print("Oversize candidate",qp,gop,VIDEO.stat().st_size,flush=True)
        continue
    report=inspect()
    report["quantizer"]=qp
    report["gop_frames"]=gop
    print(json.dumps(report),flush=True)
    if report["loop_seam_luma_difference"]<=1.0 and report["max_adjacent_luma_difference"]<=1.0:
        break
else:
    raise RuntimeError("No candidate met the unchanged 1/255 luma seam threshold and size budget")
(ROOT/"tools/smooth-wallpaper-report.json").write_text(json.dumps(report,indent=2)+"\n")
(ROOT/"tools/smooth-assets.sha256").write_text("".join(sha(p)+"  "+str(p.relative_to(ROOT))+"\n" for p in [SOURCE,POSTER,PREVIEW,VIDEO]))
print(json.dumps(report,indent=2))
