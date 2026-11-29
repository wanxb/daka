import subprocess,wave
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt

# Piano notes are pitched from the nearest recorded Yamaha sample to preserve attack and room tone.
p=Path(__file__).parent/'public'
sr=44100
mix=np.zeros((19*sr,2))
rng=np.random.default_rng(117)
samples={}
for name,midi in zip(['A2','C3','Ds3','Fs3','A3','C4','Ds4','Fs4','A4','C5'],range(45,73,3)):
    data=subprocess.check_output(['ffmpeg','-v','error','-i',str(p/'samples'/(name+'.mp3')),'-ar',str(sr),'-ac','2','-f','f32le','-'])
    samples[midi]=np.frombuffer(data,dtype='<f4').reshape(-1,2)
def add(start,x):
    a=round(start*sr); n=min(len(x),len(mix)-a)
    if n>0:mix[a:a+n]+=x[:n]
def key(start,midi,length,amp):
    origin=min(samples,key=lambda n:abs(n-midi)); raw=samples[origin];step=2**((midi-origin)/12)
    ix=np.arange(int(length*sr))*step
    v=np.column_stack([np.interp(ix,np.arange(len(raw)),raw[:,c]) for c in range(2)])
    fall=min(len(v),int(.35*sr));v[-fall:]*=np.linspace(1,0,fall)[:,None]
    add(start,v*amp)
# Three asymmetric rope passes carry the opening. The piano answers after the last landing.
for hit in [.42,1.12,1.91]:
    t=np.arange(int(.30*sr))/sr
    sw=sosfilt(butter(2,[900,6400],btype='bandpass',fs=sr,output='sos'),rng.normal(size=len(t)))*np.sin(np.pi*t/.30)**3
    add(hit-.29,np.column_stack((sw*.065,sw*.1)))
    t=np.arange(int(.18*sr))/sr
    toe=(np.sin(2*np.pi*(91*t+1.7*(1-np.exp(-t*25))))*.33+ .12*rng.normal(size=len(t))*np.exp(-55*t))*np.exp(-25*t)
    add(hit,np.column_stack((toe,toe*.87)))
for start,chord in [(2.88,[50,57,64,66]),(5.12,[47,54,62,69]),(7.63,[43,55,59,66]),(10.18,[45,52,59,61]),(12.53,[50,57,61,66]),(15.7,[43,54,59,62]),(17.05,[50,57,62,66])]:
    for j,n in enumerate(chord):key(start+[0,.057,.122,.19][j],n,2.65,.91-.09*j)
for at,n,vol in [(3.47,69,.8),(4.03,73,.67),(4.83,71,.48),(6.36,69,.72),(6.85,66,.55),(8.41,62,.75),(9.49,66,.53),(10.86,64,.71),(11.2,62,.48),(12.02,61,.57),(13.14,66,.81),(13.79,69,.62),(14.87,73,.66),(16.36,71,.54),(17.47,69,.55),(17.85,66,.51)]:
    key(at,n,1.5,vol)
# Preserve musical pauses; limit the final peak as one stereo pair.
mix[-22050:]*=np.linspace(1,0,22050)[:,None];mix*=.88/np.max(abs(mix))
with wave.open(str(p/'score.wav'),'wb') as w:w.setparams((2,2,sr,0,'NONE',''));w.writeframes((mix*32767).astype('<i2').tobytes())
