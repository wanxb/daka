import array
import json
import math
import subprocess
from pathlib import Path

root = Path(__file__).parent
timeline = root / 'tutorial-voice.json'
lines = json.loads(timeline.read_text(encoding='utf-8'))
# Sample the exact MP3 used in Remotion at 50 Hz. Normalize per line to retain quiet consonants.
for index, line in enumerate(lines):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(root / f'public/tutorial-voice-{index}.mp3'),
                                   '-ac', '1', '-ar', '16000', '-f', 's16le', 'pipe:1'])
    samples = array.array('h', raw)
    levels = [math.sqrt(sum(v*v for v in samples[i:i+320])/320) for i in range(0, len(samples), 320)]
    ceiling = sorted(levels)[int(len(levels)*.89)]
    line['levels'] = [round(min(1, max(0, (v/ceiling-.12)/.98)), 3) for v in levels]
timeline.write_text(json.dumps(lines, ensure_ascii=False, indent=2), encoding='utf-8')
