import asyncio
import json
from pathlib import Path

import edge_tts

root = Path(__file__).parent
scenes = json.loads((root / 'iteration-script.json').read_text(encoding='utf-8-sig'))
semaphore = asyncio.Semaphore(5)

async def record(scene):
    # Cap parallel streams and keep timestamps with the exact audio used to render.
    name, _, _, text, *_ = scene
    async with semaphore:
        for attempt in range(3):
            try:
                words = []
                sound = bytearray()
                voice = edge_tts.Communicate(text, 'zh-CN-YunxiNeural', rate='+3%', boundary='WordBoundary')
                async for event in voice.stream():
                    if event['type'] == 'audio':
                        sound.extend(event['data'])
                    elif event['type'] == 'WordBoundary':
                        words.append([round(event['offset']/1e7, 4), event['text']])
                if not sound or not words:
                    raise ValueError(f'Incomplete audio for {name}')
                (root / 'public' / f'iteration-{name}.mp3').write_bytes(sound)
                return words
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(attempt + 1)

async def main():
    results = await asyncio.gather(*(record(scene) for scene in scenes))
    (root / 'iteration-timing.json').write_text(json.dumps(results, ensure_ascii=False), encoding='utf-8')
asyncio.run(main())

