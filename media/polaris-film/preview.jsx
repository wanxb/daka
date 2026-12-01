import React, {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {Film, FPS, total} from './film.jsx';
import {Cover} from './cover.jsx';
import story from './story.json';
import voices from './voice.json';

// Bind assets relative to the HTML file so any local HTTP server can host the same review.
window.remotion_staticBase = new URL('public', window.location.href).pathname;
const cuts = [0];
for (const scene of story) cuts.push(cuts.at(-1) + scene.seconds * FPS);
const chapters = [
  ['开场', cuts[0]], ['阅读', cuts[1]], ['跳绳', cuts[2]], ['运动', cuts[2] + voices.examples[1].from],
  ['累计', cuts[3]], ['分布', cuts[4]], ['日历', cuts[5]], ['片尾', cuts[6]],
];
const clock = frame => {
  const seconds = Math.floor(frame / FPS);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0');
};

function Preview() {
  const player = useRef(null);
  const main = useRef(null);
  // Timestamp links make individual review notes reproducible in a fresh tab.
  const query = new URLSearchParams(location.search);
  const wide = query.get('ratio') === '16x9';
  const time = Number(query.get('t'));
  const initialFrame = Number.isFinite(time) ? Math.max(0,Math.min(total-1,Math.round(time*FPS))) : 0;
  const [frame,setFrame] = useState(initialFrame);
  const [playing,setPlaying] = useState(false);
  const [muted,setMuted] = useState(false);
  // Keep review controls outside the composition so they never hide paused subtitles or device details.
  useEffect(() => {
    const instance = player.current;
    const listeners = {
      frameupdate:({detail})=>setFrame(detail.frame),
      play:()=>setPlaying(true),pause:()=>setPlaying(false),ended:()=>setPlaying(false),
      mutechange:({detail})=>setMuted(detail.isMuted),
    };
    for(const [name,callback] of Object.entries(listeners))instance.addEventListener(name,callback);
    return () => {
      for(const [name,callback] of Object.entries(listeners))instance.removeEventListener(name,callback);
    };
  },[]);
  return <main ref={main}>
    <div className={wide?'preview-stage preview-wide':'preview-stage'}>
      <Player ref={player} component={Film} inputProps={{bgm:true,wide}} fps={FPS}
        compositionWidth={wide?1920:1080} compositionHeight={wide?1080:1920} durationInFrames={total}
        initialFrame={initialFrame} clickToPlay acknowledgeRemotionLicense
        renderPoster={()=> <Cover wide={wide}/>} posterFillMode="composition-size"
        showPosterWhenUnplayed={!query.has('t') && frame===0}
        style={{width:'100%',height:'100%'}}/>
    </div>
    <div className={wide?'transport transport-wide':'transport'}>
      <button onClick={event=>player.current.toggle(event)}>{playing?'暂停':'播放'}</button>
      <input type="range" aria-label="播放进度" min={0} max={total-1} value={frame}
        onChange={event=>player.current.seekTo(Number(event.target.value))}/>
      <output>{clock(frame)} / {clock(total)}</output>
      <button onClick={()=>muted?player.current.unmute():player.current.mute()}>{muted?'开声':'静音'}</button>
      <button onClick={()=>document.fullscreenElement?document.exitFullscreen():main.current.requestFullscreen()}>全屏</button>
    </div>
    <nav aria-label="画幅">
      <a href="preview.html" aria-current={wide?undefined:'page'}>竖版 9:16</a>
      <a href="?ratio=16x9" aria-current={wide?'page':undefined}>横版 16:9</a>
    </nav>
    <nav aria-label="章节">
      {chapters.map(([label, frame]) =>
        <button key={label} onClick={() => player.current?.seekTo(frame)}>{label}</button>
      )}
    </nav>
  </main>;
}

createRoot(document.getElementById('preview')).render(<Preview/>);
