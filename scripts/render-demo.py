"""Render a short, captioned MJPEG AVI from the real app screenshots.

Requires Pillow (pip install Pillow). Run from the repository root.
"""
from io import BytesIO
from pathlib import Path
import struct
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "docs" / "screenshots"
WIDTH, HEIGHT, FPS = 1280, 720, 8
SCENES = [
    ("01-workspace.png", "01  /  Workload workspace", "Edit monthly volume, token counts and quality requirements."),
    ("02-obsidian.png", "02  /  Dark themes", "Choose Graphite, Obsidian or Midnight in the header."),
    ("03-savings-breakdown.png", "03  /  Savings breakdown", "Inspect each cost lever and the assumptions behind it."),
]

def chunk(tag, data):
    return tag + struct.pack("<I", len(data)) + data + (b"\0" if len(data) % 2 else b"")

def list_chunk(tag, data):
    return chunk(b"LIST", tag + data)

def font(size, bold=False):
    path = Path("C:/Windows/Fonts") / ("segoeuib.ttf" if bold else "segoeui.ttf")
    return ImageFont.truetype(str(path), size) if path.exists() else ImageFont.load_default()

def render():
    frames = []
    for filename, title, caption in SCENES:
        shot = Image.open(SHOTS / filename).convert("RGB")
        shot.thumbnail((WIDTH, HEIGHT - 100), Image.Resampling.LANCZOS)
        for frame in range(FPS * 4):
            canvas = Image.new("RGB", (WIDTH, HEIGHT), "#101116")
            canvas.paste(shot, ((WIDTH - shot.width) // 2, 0))
            draw = ImageDraw.Draw(canvas)
            draw.rectangle((0, HEIGHT - 100, WIDTH, HEIGHT), fill="#171820")
            draw.text((30, HEIGHT - 92), title, font=font(26, True), fill="#b8a5ff")
            draw.text((30, HEIGHT - 55), caption, font=font(20), fill="#e6e6ef")
            draw.rectangle((0, HEIGHT - 4, int(WIDTH * (len(frames) + 1) / (len(SCENES) * FPS * 4)), HEIGHT), fill="#a78bfa")
            buf = BytesIO()
            canvas.save(buf, "JPEG", quality=84)
            frames.append(buf.getvalue())
    return frames

def write_avi(frames, target):
    biggest = max(map(len, frames))
    avih = struct.pack("<14I", 1000000 // FPS, biggest * FPS, 0, 0x10, len(frames), 0, 1, biggest, WIDTH, HEIGHT, 0, 0, 0, 0)
    strh = struct.pack("<4s4sIHHIIIIIIIIhhhh", b"vids", b"MJPG", 0, 0, 0, 0, 1, FPS, 0, len(frames), biggest, 0xffffffff, 0, 0, 0, WIDTH, HEIGHT)
    strf = struct.pack("<IiiHH4sIiiII", 40, WIDTH, HEIGHT, 1, 24, b"MJPG", biggest, 0, 0, 0, 0)
    hdrl = list_chunk(b"hdrl", chunk(b"avih", avih) + list_chunk(b"strl", chunk(b"strh", strh) + chunk(b"strf", strf)))
    movi, index = bytearray(), bytearray()
    for frame in frames:
        index.extend(struct.pack("<4sIII", b"00dc", 0x10, 4 + len(movi), len(frame)))
        movi.extend(chunk(b"00dc", frame))
    payload = b"AVI " + hdrl + list_chunk(b"movi", bytes(movi)) + chunk(b"idx1", bytes(index))
    target.write_bytes(b"RIFF" + struct.pack("<I", len(payload)) + payload)

if __name__ == "__main__":
    write_avi(render(), ROOT / "docs" / "meterline-walkthrough.avi")
