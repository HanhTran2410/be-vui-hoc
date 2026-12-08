"""Tạo file MP3 giọng bạn Cú cho mọi câu thoại trong app/js/lines.js (SPEC mục 6).

Cách dùng (chạy trên máy, KHÔNG chạy trong CI):
    python scripts/gen-audio.py --engine edge           # GIỌNG ĐANG DÙNG (bố mẹ chọn 2026-12-07): ghi vào app/audio/ + manifest + sw.js
    python scripts/gen-audio.py --engine piper          # giọng dự phòng (giấy phép rõ ràng), cũng ghi vào app/audio/
    python scripts/gen-audio.py --engine X --out DIR    # chỉ để nghe thử

- piper: giọng vi_VN "vais1000" (medium) của Piper, chạy offline trên máy. Dữ liệu huấn luyện VAIS-1000 theo CC BY 4.0.
- edge : giọng vi-VN-HoaiMyNeural qua gói edge-tts (dịch vụ online của Microsoft, cần mạng lúc tạo).
         LƯU Ý: Microsoft chưa có giấy phép phát lại rõ ràng cho giọng này; bố mẹ đã chọn dùng (như app Bé Học Cờ).
         Nếu cần đổi lại: chạy --engine piper (cache theo engine nên mọi câu sẽ được tạo lại).
- Câu nào không đổi nội dung (cùng engine) thì không tạo lại (scripts/.audio-cache.json).
Cần: pip install piper-tts lameenc edge-tts ; Node.js (để đọc lines.js).
"""

import argparse
import asyncio
import hashlib
import io
import json
import re
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app"
AUDIO = APP / "audio"
CACHE_FILE = ROOT / "scripts" / ".audio-cache.json"
PIPER_DIR = ROOT / "scripts" / ".piper"
PIPER_VOICE = "vi_VN-vais1000-medium"
PIPER_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/vi/vi_VN/vais1000/medium/"
EDGE_VOICE = "vi-VN-HoaiMyNeural"
EDGE_RATE, EDGE_PITCH = "-15%", "+8Hz"  # đúng như bản nghe thử bố mẹ đã chọn (app phát nhanh 1,18 lần → tốc độ thường)
MP3_KBPS = 40

# Hai thứ tiếng (SPEC-v6 D): mỗi tiếng một file câu, một thư mục MP3, một cache, một giọng Edge.
# Tiếng Anh: giọng Ana (bé gái, bố mẹ chọn 2026-12-08), cùng tốc độ -15% để app dùng chung một tốc độ phát.
LANGS = {
    "vi": {"module": "lines.js", "export": "LINES", "dir": AUDIO, "cache": CACHE_FILE, "voice": EDGE_VOICE, "pitch": EDGE_PITCH},
    "en": {"module": "lines.en.js", "export": "LINES_EN", "dir": AUDIO / "en", "cache": ROOT / "scripts" / ".audio-cache-en.json",
           "voice": "en-US-AnaNeural", "pitch": "+0Hz"},
}


def load_lines(lang="vi"):
    """Đọc câu thoại từ app/js bằng Node (không phải chép tay câu thoại sang Python)."""
    cfg = LANGS[lang]
    js = f"import('./app/js/{cfg['module']}').then(m => process.stdout.write(JSON.stringify(m.{cfg['export']})))"
    out = subprocess.run(["node", "--input-type=module", "-e", js], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(out.stdout)


def file_name(line_id):
    return line_id.replace(".", "-") + ".mp3"


def speakable(text):
    """Chỉnh chữ cho máy đọc tự nhiên hơn (không đổi chữ hiển thị trong bong bóng)."""
    return text.replace("×", " nhân ")


# ---------- Piper ----------
def piper_voice():
    PIPER_DIR.mkdir(parents=True, exist_ok=True)
    for ext in (".onnx", ".onnx.json"):
        p = PIPER_DIR / (PIPER_VOICE + ext)
        if not p.exists():
            print("Tải giọng Piper:", p.name)
            urllib.request.urlretrieve(PIPER_URL + PIPER_VOICE + ext, p)
    from piper import PiperVoice  # noqa: E402
    return PiperVoice.load(str(PIPER_DIR / (PIPER_VOICE + ".onnx")))


def piper_mp3(voice, text):
    from piper import SynthesisConfig  # noqa: E402
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        # Đọc chậm hơn một chút cho bé (length_scale > 1 = chậm hơn).
        voice.synthesize_wav(speakable(text), w, syn_config=SynthesisConfig(length_scale=1.12))
    buf.seek(0)
    with wave.open(buf, "rb") as w:
        rate, channels, pcm = w.getframerate(), w.getnchannels(), w.readframes(w.getnframes())
    import lameenc  # noqa: E402
    enc = lameenc.Encoder()
    enc.set_bit_rate(MP3_KBPS)
    enc.set_in_sample_rate(rate)
    enc.set_channels(channels)
    enc.set_quality(2)
    return enc.encode(pcm) + enc.flush()


# ---------- Edge (giọng đang dùng) ----------
async def edge_mp3(text, voice=EDGE_VOICE, pitch=EDGE_PITCH):
    import edge_tts  # noqa: E402
    buf = bytearray()
    com = edge_tts.Communicate(speakable(text), voice, rate=EDGE_RATE, pitch=pitch)
    async for chunk in com.stream():
        if chunk["type"] == "audio":
            buf.extend(chunk["data"])
    return bytes(buf)


def edge_retry(text, voice=EDGE_VOICE, pitch=EDGE_PITCH, tries=10):
    """Dịch vụ Edge hay ngắt kết nối khi gọi liên tục: thử lại, chờ lâu dần."""
    import time  # noqa: E402
    for k in range(tries):
        try:
            data = asyncio.run(edge_mp3(text, voice, pitch))
            if data:
                time.sleep(2)
                return data
        except Exception as e:  # noqa: BLE001
            print("    thử lại:", type(e).__name__, flush=True)
        time.sleep(min(90, 10 * (k + 1)))
    sys.exit(f"Không tạo được tiếng cho: {text}")


def trim_mp3(paths):
    """Cắt khoảng lặng đầu / cuối (scripts/trim-audio.mjs giải mã + cắt → WAV), rồi nén lại MP3.
    File Edge có ~0,2 s lặng đầu + ~1,1 s lặng cuối → câu ghép từ mảnh bị ngắt quãng. Chạy lại nhiều lần vẫn vậy."""
    import tempfile  # noqa: E402
    import lameenc  # noqa: E402
    paths = [Path(p) for p in paths]
    for k in range(0, len(paths), 60):
        part = paths[k:k + 60]
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(["node", str(ROOT / "scripts" / "trim-audio.mjs"), tmp, *map(str, part)], cwd=ROOT, check=True)
            for p in part:
                with wave.open(str(Path(tmp) / (p.stem + ".wav")), "rb") as w:
                    rate, pcm = w.getframerate(), w.readframes(w.getnframes())
                enc = lameenc.Encoder()
                enc.set_bit_rate(MP3_KBPS)
                enc.set_in_sample_rate(rate)
                enc.set_channels(1)
                enc.set_quality(2)
                p.write_bytes(enc.encode(pcm) + enc.flush())


def update_sw():
    """Ghi danh sách MP3 (cả hai thứ tiếng, kèm mã băm nội dung) vào app/sw.js — do scripts/sw-media.mjs làm."""
    subprocess.run(["node", str(ROOT / "scripts" / "sw-media.mjs")], cwd=ROOT, check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", choices=["piper", "edge"], required=True)
    ap.add_argument("--lang", choices=list(LANGS), default="vi", help="vi (mặc định) hoặc en")
    ap.add_argument("--out", help="thư mục ra (mặc định app/audio[/en]) — chỉ để nghe thử")
    ap.add_argument("--only", help="chỉ tạo các mã câu bắt đầu bằng chuỗi này (vd 'rook.')")
    ap.add_argument("--trim-all", action="store_true", help="chỉ cắt lặng mọi MP3 đang có của thứ tiếng này (không tạo mới)")
    args = ap.parse_args()
    cfg = LANGS[args.lang]
    audio_dir, cache_file = cfg["dir"], cfg["cache"]
    if args.engine == "piper" and args.lang != "vi":
        sys.exit("Piper chỉ có giọng tiếng Việt.")
    if args.trim_all:
        files = sorted(audio_dir.glob("*.mp3"))
        trim_mp3(files)
        print(f"Đã cắt lặng {len(files)} file")
        return

    publish = args.out is None
    out = audio_dir if publish else Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    lines = load_lines(args.lang)
    cache = json.loads(cache_file.read_text(encoding="utf-8")) if cache_file.exists() and publish else {}
    voice = piper_voice() if args.engine == "piper" else None

    done = 0
    made = []
    for line_id, text in lines.items():
        if args.only and not line_id.startswith(args.only):
            continue
        key = hashlib.sha1(f"{args.engine}|{text}".encode("utf-8")).hexdigest()
        target = out / file_name(line_id)
        if publish and cache.get(line_id) == key and target.exists():
            continue
        data = piper_mp3(voice, text) if voice else edge_retry(text, cfg["voice"], cfg["pitch"])
        target.write_bytes(data)
        made.append(target)
        done += 1
        print(f"  {line_id}: {len(data) // 1024} KB", flush=True)
        # Edge: cắt lặng theo từng đợt 20 file, RỒI mới ghi cache → dừng giữa chừng không để lại file chưa cắt
        if args.engine == "edge" and len(made) >= 20:
            trim_mp3(made)
            made = []
        cache[line_id] = key
        if publish and not made:
            cache_file.write_text(json.dumps(cache, indent=1) + "\n", encoding="utf-8", newline="\n")

    if made and args.engine == "edge":
        trim_mp3(made)

    if publish:
        # Xoá file của câu đã bỏ; ghi manifest + sw.js + cache
        valid = {file_name(i) for i in lines}
        for f in audio_dir.glob("*.mp3"):
            if f.name not in valid:
                f.unlink()
        manifest = {i: file_name(i) for i in lines if (audio_dir / file_name(i)).exists()}
        (audio_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
        update_sw()
        cache_file.write_text(json.dumps({k: v for k, v in cache.items() if k in lines}, indent=1) + "\n", encoding="utf-8", newline="\n")
        total = sum((audio_dir / f).stat().st_size for f in manifest.values())
        print(f"Xong ({args.lang}): tạo mới {done} câu, tổng {len(manifest)} file, {total / 1024 / 1024:.1f} MB")
    else:
        print(f"Xong: {done} file trong {out}")


if __name__ == "__main__":
    main()
