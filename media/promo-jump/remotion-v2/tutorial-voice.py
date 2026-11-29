import asyncio
import json
from pathlib import Path
import edge_tts

# Word timing comes from the same synthesis stream as the MP3, so edits never shift mouth cues independently.
LINES = [
    ('读了二十五分钟，十八页。点一下，全记下来了。', '25 分钟，18 页。点一下，全记下来了。'),
    ('这是我用AI做的微信小程序，北极星打卡。一行代码也没手写。', '这是我用 AI 做的微信小程序，北极星打卡。\n一行代码也没手写。'),
    ('今天，我们从一个空文件夹开始。', '今天，我们从一个空文件夹开始。'),
]
root = Path(__file__).parent
async def main():
    results = []
    for index, (text, caption) in enumerate(LINES):
        stream = edge_tts.Communicate(text, 'zh-CN-YunjianNeural', rate='+19%', boundary='WordBoundary')
        words = []
        with (root / f'public/tutorial-voice-{index}.mp3').open('wb') as out:
            async for event in stream.stream():
                if event['type'] == 'audio':
                    out.write(event['data'])
                else:
                    words.append([event['offset'] / 1e7, event['duration'] / 1e7, event['text']])
        results.append({'text':text,'caption':caption,'words':words})
    (root / 'tutorial-voice.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
asyncio.run(main())
