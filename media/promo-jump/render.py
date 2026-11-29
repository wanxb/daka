from pathlib import Path
import subprocess, tempfile, wave, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
from xml.sax.saxutils import escape

# All editorial times use the final timeline. Raw screenshots stay intact so
# later revisions can change crops without baking labels into the product UI.
out = Path(__file__).resolve().parent
root = out.parents[1]
assets = root / 'images/product'
starts = [0,4,8,14,21,26]
voice = ['今天跳了一千次。上次跳了多少，你还记得吗？','打开北极星打卡，找到跳绳。','一千次，十分钟。两项一起记，点保存。','想看自己跳了多少，打开累计。每次记下的数量，都在这条线里。','北极星打卡。记下今天这一组。']
titles = ['今天跳了多少次？','打开「跳绳」','次数和时间，一起记','累计跳了','北极星打卡']
images = [Image.open(assets/'home.png').crop((201,168,374,376)),Image.open(assets/'home.png').crop((7,102,384,617)),Image.open(assets/'record.png').crop((0,448,390,821)),Image.open(assets/'statistics.png').crop((12,289,378,806)),Image.open(root/'miniprogram/assets/miniprogram-code.jpg')]
accent = '#ba345b'
ink = '#25202b'
@lru_cache(None)
def font(size,bold=False):
    return ImageFont.truetype('C:/Windows/Fonts/msyh'+('bd' if bold else '')+'.ttc',size)
def put(d,xy,s,size,color=ink,bold=False,anchor='la'):
    d.text(xy,s,font=font(size,bold),fill=color,anchor=anchor)
def frame(i,t):
    # Fixed text positions and gentle easing keep the interface legible while
    # still giving each cut a short settling motion.
    dark = i==0
    bg='#942644' if dark else '#fbf7f5'
    fg='white' if dark else ink
    im=Image.new('RGB',(720,1280),bg)
    d=ImageDraw.Draw(im)
    put(d,(48,76),'北极星打卡',28,fg,True)
    put(d,(670,78),f'{i+1:02}  /  05',22,fg,anchor='ra')
    d.line((48,134,672,134),fill='#ce8e9d' if dark else '#ddced1',width=2)
    rise=round(24*math.exp(-6*t))
    if i==4:
        put(d,(360,225+rise),titles[i],76,ink,True,'ma')
        put(d,(360,345),'记下今天这一组',41,accent,False,'ma')
    else:
        put(d,(48,186+rise),titles[i],52,fg,True)
    if i in (0,3):
        put(d,(44,280+rise),'1,000' if dark else '126,000',112,fg if dark else accent,True)
        put(d,(50,438),'次  /  今天' if dark else '次  /  全部记录',30,fg)
    w=[345,552,610,390,320][i]
    w=round(w*(1+min(t,5)*.004)) if i!=4 else w
    pic=images[i];h=round(w*pic.height/pic.width)
    pic=pic.resize((w,h),Image.Resampling.LANCZOS)
    x=(720-w)//2;y=[520,313,385,526,510][i]+rise
    mask=Image.new('L',(w,h),0);ImageDraw.Draw(mask).rounded_rectangle((0,0,w-1,h-1),radius=22,fill=255)
    d.rounded_rectangle((x-3,y-3,x+w+3,y+h+3),25,fill='#decdd1')
    im.paste(pic,(x,y),mask if i!=4 else None)
    if i==2 and 4<t<5.5:
        # An editorial touch ring marks the existing save button.
        a=min(1,(t-4)*4);cx,cy=360,y+int(h*.915);r=int(13+12*a);d.ellipse((cx-r,cy-r,cx+r,cy+r),outline='white',width=3)
    if i==4:put(d,(360,920),'微信小程序',31,'#675b62',False,'ma')
    else:put(d,(48,1170),'跳绳记录  ·  示例数据',23,fg)
    return im

def mix(tmp):
    # Use the installed Mandarin voice. Fit each phrase independently to avoid
    # clipping a sentence at the next visual edit.
    rate=44100
    track=np.zeros(26*rate)
    for i,line in enumerate(voice):
        wav=tmp/f'voice{i}.wav'
        cmd="Add-Type -AssemblyName System.Speech; $s=New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.SelectVoice('Microsoft Huihui Desktop'); $s.SetOutputToWaveFile('"+str(wav)+"'); $s.Speak('"+line+"'); $s.Dispose()"
        import base64
        subprocess.run(['powershell','-NoProfile','-EncodedCommand',base64.b64encode(cmd.encode('utf-16le')).decode()],check=True,stdout=subprocess.DEVNULL)
        with wave.open(str(wav)) as f: duration=f.getnframes()/f.getframerate()
        speed=max(1,duration/(starts[i+1]-starts[i]-.55))
        raw=subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(wav),'-af',f'atempo={speed:.5f}','-ar',str(rate),'-ac','1','-f','f32le','-'])
        v=np.frombuffer(raw,dtype='<f4');k=int((starts[i]+.2)*rate)
        track[k:k+len(v)]+=v*.78/max(.3,np.max(np.abs(v)))
    # The bed and save cue are synthesized for this film; no reference audio is reused.
    for k in range(41):
        begin=int(k*.625*rate);n=min(rate,len(track)-begin)
        t=np.arange(n)/rate;hz=[220,329.63,392,293.66,246.94,369.99,440,329.63][k%8]
        track[begin:begin+n]+=.039*np.sin(2*np.pi*hz*t)*np.minimum(1,t*24)*np.exp(-4.5*t)
    t=np.arange(rate//4)/rate;k=int(12.3*rate)
    track[k:k+len(t)]+=.085*np.sin(2*np.pi*880*t)*np.minimum(t*150,1)*np.exp(-18*t)
    with wave.open(str(tmp/'mix.wav'),'wb') as f:
        f.setparams((1,2,rate,0,'NONE',''));f.writeframes((np.clip(track,-.97,.97)*32767).astype('<i2').tobytes())
with tempfile.TemporaryDirectory() as work:
    tmp=Path(work);mix(tmp)
    cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','720x1280','-r','30','-i','-','-i',str(tmp/'mix.wav'),'-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',str(out/'北极星打卡.mp4')]
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    for i in range(5):
        for n in range((starts[i+1]-starts[i])*30):
            p.stdin.write(frame(i,n/30).tobytes())
    p.stdin.close()
    if p.wait():raise RuntimeError('Video encoding failed')
