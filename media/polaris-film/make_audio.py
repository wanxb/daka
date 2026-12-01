"""Render Chinese voice takes and an original instrumental bed for the frame timeline."""
import asyncio
import json
from pathlib import Path
import subprocess
import sys
import wave

import edge_tts
import numpy as np

ROOT = Path(__file__).parent
AUDIO = ROOT / "public" / "audio"
FPS = 30
RATE = 24000


def duration(file):
    """Ask the decoder for the actual take length so subtitle windows follow the speech."""
    return float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=nw=1:nk=1", str(file),
    ], text=True))


async def render_voice(story, reuse_takes):
    plan = {}
    for scene in story:
        tracks = []
        start = 16 if scene["id"] == "question" else 12
        for index, line in enumerate(scene["words"]):
            # The second example starts only after the first save animation has played.
            if scene["id"] == "examples" and index == 1:
                start = 225
            file = AUDIO / f"{scene['id']}-{index}.mp3"
            # Retiming can reuse approved takes when the narration text has not changed.
            if not reuse_takes:
                # Pause after the search verb while the quoted product name stays one phrase.
                spoken = line.replace("微信搜「", "微信搜，「", 1)
                for attempt in range(3):
                    try:
                        await edge_tts.Communicate(
                            spoken, "zh-CN-XiaoxiaoNeural", rate="-3%"
                        ).save(str(file))
                        break
                    except (OSError, asyncio.TimeoutError, edge_tts.exceptions.NoAudioReceived):
                        if attempt == 2:
                            raise
            frames = round(duration(file) * FPS)
            tracks.append({"src": file.name, "line": line, "from": start, "frames": frames})
            start += frames + 8
        if start - 8 > scene["seconds"] * FPS:
            raise ValueError(f"Voice timing exceeds {scene['id']}: {start / FPS:.2f}s")
        plan[scene["id"]] = tracks
    (ROOT / "voice.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2), encoding="utf-8")


def render_music(seconds):
    """Place soft chord tones on the grid and shape stereo tails without third-party samples."""
    stereo = np.zeros((int(RATE * seconds), 2))
    rng = np.random.default_rng(1201)
    chords = [(45, 52, 60, 64), (41, 48, 57, 64), (48, 55, 60, 67), (43, 50, 59, 62)]
    beat = 60 / 84
    for step in range(int(seconds * 2 / beat)):
        chord = chords[(step // 8) % len(chords)]
        if step % 8 in (3, 7):
            continue
        note = chord[(0, 2, 1, 3, 0, 2, 3, 1)[step % 8]]
        start = round(step * beat * RATE / 2)
        size = min(int(2.4 * RATE), len(stereo) - start)
        t = np.arange(size) / RATE
        hz = 440 * 2 ** ((note - 69) / 12)
        tone = sum(
            gain * np.sin(2 * np.pi * hz * partial * t + rng.uniform(0, 2 * np.pi))
            * np.exp(-t * decay)
            for partial, gain, decay in [(1, 1, 2.3), (2, .26, 4), (3.015, .12, 8), (5, .055, 14)]
        )
        tone *= (1 - np.exp(-t * 95)) * (.14 if step % 8 == 0 else .092)
        pan = .5 + .2 * np.sin(step * 1.1)
        stereo[start:start + size] += np.column_stack([tone * (1 - pan), tone * pan])
        delay = int(.16 * RATE)
        tail = min(size, len(stereo) - start - delay)
        if tail > 0:
            stereo[start + delay:start + delay + tail] += np.column_stack([tone[:tail] * pan, tone[:tail] * (1 - pan)]) * .19

    # Foley remains present in the no-music version and lands on actions rather than arbitrary cuts.
    foley = np.zeros_like(stereo)
    for at, gain in [(1.1, .14), (9.25, .13), (13.53, .11), (17.8, .09), (21.1, .11),
                     (25.3, .09), (28.6, .11), (46.9, .08), (50.4, .105)]:
        t = np.arange(int(.31 * RATE)) / RATE
        noise = np.convolve(rng.uniform(-1, 1, len(t)), np.ones(9) / 9, mode="same")
        sound = noise * np.sin(np.pi * t / .31) ** 2 * np.exp(-t * 4) * gain
        start = round(at * RATE)
        foley[start:start + len(t)] += sound[:, None]
    edge = np.arange(len(stereo)) / RATE
    stereo *= (np.minimum(1, edge / .55) * np.minimum(1, (seconds - edge) / 1.25))[:, None]
    for name, track in [("bed", stereo), ("foley", foley)]:
        with wave.open(str(AUDIO / f"{name}.wav"), "wb") as file:
            file.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
            file.writeframes((np.clip(track, -1, 1) * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    AUDIO.mkdir(parents=True, exist_ok=True)
    scenes = json.loads((ROOT / "story.json").read_text(encoding="utf-8"))
    render_music(sum(scene["seconds"] for scene in scenes))
    asyncio.run(render_voice(scenes, "--reuse-takes" in sys.argv))
