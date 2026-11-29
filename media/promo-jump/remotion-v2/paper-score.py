from pathlib import Path
import wave
import numpy as np
from PIL import Image
from scipy.signal import butter, sosfilt

public = Path(__file__).parent / 'public'
rng = np.random.default_rng(81)
rate = 44100
mix = np.zeros((int(rate * 38.4), 2))

# Fixed seeded grain avoids temporal noise and keeps the original app footage clean.
gray = np.clip(rng.normal(128, 26, (192, 192)), 0, 255)
texture = np.dstack([np.where(gray > 128, 255, 0)] * 3 + [np.abs(gray - 128)])
Image.fromarray(texture.astype(np.uint8), mode='RGBA').save(public / 'polaris-grain.png')

with wave.open(str(public / 'score.wav'), 'rb') as source:
    piano = np.frombuffer(source.readframes(source.getnframes()), dtype='<i2').reshape(-1, 2) / 32768
piano = piano[round(rate * 2.88):]
fade = round(rate * .8)
piano[:fade] *= np.linspace(0, 1, fade)[:, None]
piano[-fade:] *= np.linspace(1, 0, fade)[:, None]
for at in (1.35, 14.9, 27.8):
    index = round(at * rate)
    length = min(len(piano), len(mix) - index)
    mix[index:index + length] += piano[:length] * .38


def add(at, sound, pan):
    """Place an accent on the visible action while keeping the reading scene quiet."""
    offset = round(at * rate)
    small = min(len(sound), len(mix) - offset)
    mix[offset:offset + small] += sound[:small, None] * (1-pan, 1+pan)


def brush(at, seconds, level, pan):
    t = np.arange(int(rate * seconds)) / rate
    sample = sosfilt(butter(2, [340, 4800], fs=rate, btype='bandpass', output='sos'),
                    rng.normal(size=len(t)))
    add(at, sample * np.sin(np.pi * t / seconds)**3 * level, pan)


def tap(at, pitch, level, pan):
    t = np.arange(int(rate * .26)) / rate
    tone = (np.sin(2*np.pi*pitch*t)+.34*np.sin(2*np.pi*pitch*2.19*t))
    add(at, tone * np.exp(-21*t) * np.minimum(t/.013, 1) * level, pan)


for at, length, level, pan in [(0.25,1.65,.045,.16),(4.27,.39,.058,-.23),(7.94,.48,.064,.17),
                               (18.02,.32,.04,-.14),(19.47,1.12,.035,.11),(33.86,.43,.054,-.18)]:
    brush(at, length, level, pan)
for at, pitch, level, pan in [(1.48,125,.10,.12),(4.67,164,.11,-.14),(5.24,223,.09,.16),(9.29,318,.045,-.16),
                              (11.08,383,.046,.14),(12.7,151,.14,0),(12.92,340,.065,-.10),(13.14,510,.046,.16),
                              (21.2,251,.06,0),(24.3,365,.045,-.10),(25.6,294,.054,.13),(30.6,355,.048,.12),
                              (34.49,195,.085,0)]:
    tap(at, pitch, level, pan)
mix[-round(rate*1.65):] *= np.linspace(1, 0, round(rate*1.65))[:, None]
with wave.open(str(public / 'polaris-paper.wav'), 'wb') as output:
    output.setparams((2, 2, rate, 0, 'NONE', ''))
    output.writeframes((np.clip(mix * 2.1,-1,1)*32767).astype('<i2').tobytes())

