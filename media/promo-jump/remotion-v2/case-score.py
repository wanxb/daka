import json
import wave
from pathlib import Path

import numpy as np

root = Path(__file__).parent
rate = 44100
seconds = 46
mix = np.zeros((seconds * rate, 2))
rng = np.random.default_rng(52)


def lay(at, sound, pan=0):
    """Mix accents on the composition clock so revisions can follow the scene data."""
    offset = round(at * rate)
    length = min(len(sound), len(mix) - offset)
    mix[offset:offset + length] += sound[:length, None] * (1 - pan, 1 + pan)


with wave.open(str(root / 'public' / 'score.wav'), 'rb') as source:
    piano = np.frombuffer(source.readframes(source.getnframes()), dtype='<i2').reshape(-1, 2) / 32768
# Reuse the acoustic section after the old rope sounds. Crossfades keep each repeat unobtrusive.
piano = piano[round(rate * 2.85):]
fade = round(rate * 0.75)
piano[:fade] *= np.linspace(0, 1, fade)[:, None]
piano[-fade:] *= np.linspace(1, 0, fade)[:, None]
for start in (0, 14.8, 29.6):
    offset = round(start * rate)
    length = min(len(piano), len(mix) - offset)
    mix[offset:offset + length] += piano[:length] * 0.105

# A light 114 BPM percussion bed sits beneath the spoken figures.
t = np.arange(round(.16 * rate)) / rate
kick = np.sin(2 * np.pi * (50 * t + 2.1 * (1 - np.exp(-28 * t)))) * np.exp(-29 * t)
tick = np.diff(rng.normal(size=len(t) + 1)) * np.exp(-105 * t)
for i, at in enumerate(np.arange(0.15, 43, 60 / 114)):
    if i % 4 in (0, 2):
        lay(at, kick * .13)
    lay(at + .23, tick * .018, .28 if i % 2 else -.28)
    if i % 4 == 1:
        lay(at, tick * .028, -.17)

scenes = json.loads((root / 'reading-case.json').read_text(encoding='utf-8-sig'))
# Printed-paper impacts and the save accent share their anchors with the frame-based edit.
for at in [0.57, 1.07, 2.74, 13.22, 14.0, 20.0, 34.1] + [s['from'] for s in scenes[1:]]:
    t = np.arange(round(.24 * rate)) / rate
    rush = np.diff(rng.normal(size=len(t) + 1)) * np.sin(np.pi * t / .24) ** 2
    lay(at, rush * .031, -.16)
    lay(at, kick * .14)
mix[-rate:] *= np.linspace(1, 0, rate)[:, None]
with wave.open(str(root / 'public' / 'case-beat.wav'), 'wb') as output:
    output.setparams((2, 2, rate, 0, 'NONE', ''))
    output.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
