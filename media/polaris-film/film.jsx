import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate,
  staticFile, useCurrentFrame} from 'remotion';
import {Receipt} from './receipt.jsx';
import story from './story.json';
import voices from './voice.json';
import excerpt from './book-excerpt.json';
import './style.css';

// Preview and render use the same frame clock and cuts.
export const FPS = 30;
export const total = story.reduce((sum, scene) => sum + scene.seconds * FPS, 0);
const ease = Easing.bezier(.2, 0, .25, 1);
const tween = (frame, from, to) => interpolate(frame, [from, to], [0, 1], {
  easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
});
const asset = (file) => staticFile(file);
const capture = (id) => asset('html-ui/' + id + '.jpg');

// Text movement stays inside each line's mask and stops before a product action starts.
function Headline({lines, children}) {
  const frame = useCurrentFrame();
  return <div className="headline">{lines.map((line, i) =>
    <div className="line" key={line}><div style={{transform:'translateY('+(110*(1-tween(frame, 2+i*5, 23+i*5)))+'%)'}}>{line}</div></div>
  )}{children}</div>;
}

function Brand() {
  return <div className="brand"><Img src={asset('brand.png')}/>北极星打卡</div>;
}

// The original screenshot stays at its native aspect ratio throughout viewport choreography.
function Phone({id, style, children}) {
  return <div className="phone" style={style}><Img src={capture(id)} alt=""/>{children}</div>;
}

function Tap({frame, at, x, y}) {
  const p = tween(frame, at, at+18);
  return <div className="tap" style={{left:x+'%',top:y+'%',opacity:Math.sin(Math.PI*p),
    transform:'translate(-50%,-50%) scale('+(0.55+p*1.15)+')'}}/>;
}

// Move only the sheet layer, leaving the original home and viewport anchored beneath it.
function RecordingPhone({id, background='home', frame, opensAt, savesAt, top, target, style}) {
  const closing = tween(frame, savesAt+5, savesAt+19);
  const panel = tween(frame, opensAt, opensAt+24)*(1-closing);
  // Totals from the preceding case remain visible until this record has been saved.
  const base = closing>0?id+'-success':background;
  return <Phone id={panel>=1?id:base} style={style}>
    {panel>0 && panel<1 && <>
      <div className="shade" style={{opacity:.28*panel}}/>
      <Img className="sheet" src={capture(id)} style={{clipPath:'inset('+top+'% 0 0 0)',
        transform:'translateY('+((1-panel)*(100-top))+'%)'}}/>
    </>}
    <Tap frame={frame} at={opensAt-12} x={target[0]} y={target[1]}/>
    <Tap frame={frame} at={savesAt-7} x={50} y={94}/>
    {closing>=1 && <Receipt id={id} seconds={(frame-savesAt-19)/FPS} phoneWidth={style.width}/>}
  </Phone>;
}

function BookPrint({page}) {
  // The moving verso and the settled left page share identical typesetting.
  const lead = page === 'lead';
  return <div className="book-text">
    <header>{page===1?'刘慈欣 · 三体':'三体'}</header>
    {page!==1 && <h2>{excerpt.chapter}</h2>}
    <p>{lead?excerpt.lead:excerpt.pages[page]}</p>
    <footer>{lead?'刘慈欣 著':'正文节选'}</footer>
  </div>;
}

const LEAF_WIDTH = 440;
const STRIPS = 16;

function TurningLeaf({progress}) {
  const stripWidth = LEAF_WIDTH / STRIPS;
  const curl = Math.sin(Math.PI * progress);
  let x = 0;
  let z = 0;
  // Connect the strips as a continuous surface. The free edge bends ahead of the spine.
  const strips = Array.from({length:STRIPS}, (_, index) => {
    const fraction = (index + .5) / STRIPS;
    const angle = -(Math.PI * progress + curl * (.84*fraction-.27));
    const shade = curl * (.08 + .18 * fraction);
    const strip = <div className="leaf-strip" key={index} style={{
      width:stripWidth+.75, transform:`translate3d(${x}px,0,${z}px) rotateY(${angle}rad)`,
      '--leaf-shade':shade,
    }}>
      <div className="leaf-face leaf-front"><div className="leaf-print" style={{left:-index*stripWidth}}>
        <BookPrint page="lead"/>
      </div></div>
      <div className="leaf-face leaf-back"><div className="leaf-print" style={{left:-(STRIPS-1-index)*stripWidth}}>
        <BookPrint page={0}/>
      </div></div>
    </div>;
    x += stripWidth * Math.cos(angle);
    z -= stripWidth * Math.sin(angle);
    return strip;
  });
  return <div className="turning-leaf" aria-hidden="true">{strips}</div>;
}

function Question({scene, wide}) {
  const frame = useCurrentFrame();
  // The lift starts with the paper sound. Camera movement settles after the leaf comes to rest.
  const open = interpolate(frame,[23,37,66,91,105],[0,.09,.65,.97,1],{
    easing:Easing.inOut(Easing.sin),extrapolateLeft:'clamp',extrapolateRight:'clamp',
  });
  const pull = tween(frame, 25, 123);
  const scale = wide ? .88+.06*pull : 1.07-.07*pull;
  const shadow = .28*Math.sin(Math.PI*open);
  return <AbsoluteFill className="dark question">
    <Brand/>
    <Headline lines={scene.title}/>
    <div className="book-space" style={{transform:`translateY(${30*(1-pull)}px) scale(${scale})`}}>
      <div className="book">
        <div className="book-paper left-paper">
          <BookPrint page={open<1?'lead':0}/>
        </div>
        <div className="book-paper right-paper"><BookPrint page={1}/></div>
        <div className="leaf-shadow" style={{opacity:shadow,transform:`translateX(${(1-open*2)*220}px)`}}/>
        {open<1 && <TurningLeaf progress={open}/>}
      </div>
    </div>
  </AbsoluteFill>;
}

// Keep the complete device inside both canvases, including the bottom confirmation banner.
const widePhone = {left:1265,top:72,width:425};

function Reading({scene, wide}) {
  const frame = useCurrentFrame();
  const zoom = tween(frame, 28, 90);
  return <AbsoluteFill className="light">
    <Brand/>
    <Headline lines={scene.title}/>
    <div className="pair" style={{opacity:tween(frame,12,36)}}><span><b>25</b> 分钟</span><i/><span><b>18</b> 页</span></div>
    <RecordingPhone id="reading" frame={frame} opensAt={113} savesAt={222} top={56.9} target={[24,30]}
      style={{...(wide?widePhone:{left:284,top:626,width:512}),transformOrigin:'27% 48%',
        transform:`translateY(${(wide?18:36)*(1-zoom)}px) scale(${1+(wide?.025:.08)*(1-zoom)})`}}/>
  </AbsoluteFill>;
}

function Examples({wide}) {
  const frame = useCurrentFrame();
  // Each case has room for the full save animation before the next line and cut.
  const change = voices.examples[1].from;
  const exercise = frame>=change;
  const local = frame-(exercise?change:0);
  const progress = tween(local,0,22);
  return <AbsoluteFill className={'examples '+(exercise?'warm':'dark')}>
    <Brand/>
    <div className="example-label">{exercise?'力量训练':'跳绳'}</div>
    <div className="hero-number" style={{transform:'translateY('+(26*(1-progress))+'px)',opacity:progress}}>
      {exercise?'30':'1,000'} <small>{exercise?'分钟':'次'}</small>
    </div>
    <div className="example-copy">{exercise?'按时间记录':'按数量记录'}</div>
    <RecordingPhone id={exercise?'exercise':'rope'} background={exercise?'rope-success':'reading-success'}
      frame={local} opensAt={24} savesAt={104}
      top={66.6} target={exercise?[25,50]:[73,30]}
      style={{...(wide?widePhone:{left:286,top:608,width:508}),
        transform:`translateY(${(wide?18:38)*(1-progress)}px)`}}/>
  </AbsoluteFill>;
}

const chartText={
  cumulative:['每一次，都会算进去。','按累计查看'],
  distribution:['哪天读得最久？','按每天比较'],
  calendar:['翻回那一天。','按日期回看'],
};

function Statistics({scene, wide}) {
  const frame = useCurrentFrame();
  const [title, summary] = chartText[scene.id];
  const isCalendar = scene.id==='calendar';
  return <AbsoluteFill className={scene.id==='distribution'?'dark chart':'light chart'}>
    <Brand/>
    <div className="chapter-label">{summary}</div>
    <Headline lines={[title]}/>
    <Phone id={isCalendar&&frame>=87?'calendar-selected':scene.id}
      style={wide?widePhone:{left:246,top:451,width:588}}>
      {isCalendar && <Tap frame={frame} at={78} x={16} y={58}/>}
    </Phone>
  </AbsoluteFill>;
}

function Close() {
  const frame = useCurrentFrame();
  const arrival = tween(frame, 12, 48);
  return <AbsoluteFill className="dark close">
    <div className="rings"/>
    <div className="lockup">
      <div className="close-brand">
        <Img src={asset('brand.png')} className="large-logo"/>
        <Headline lines={['北极星打卡']}/>
        <div className="end-copy">给今天留下一笔。</div>
      </div>
      <Img src={asset('code.jpg')} className="code" style={{opacity:arrival,transform:'translateY('+(22*(1-arrival))+'px)'}}/>
      <div className="search-copy">微信搜索「北极星打卡」</div>
    </div>
  </AbsoluteFill>;
}

const scenes = {question:Question,reading:Reading,examples:Examples,close:Close};

function Scene({scene, wide}) {
  const frame = useCurrentFrame();
  const tracks = voices[scene.id];
  const line = tracks.find(track => frame>=track.from && frame<track.from+track.frames);
  const Shot = scenes[scene.id] ?? Statistics;
  return <>
    <Shot scene={scene} wide={wide}/>
    {tracks.map(track => <Sequence key={track.src} from={track.from} durationInFrames={track.frames}>
      <Audio src={asset('audio/'+track.src)} volume={1.46}/>
    </Sequence>)}
    {line && <div className="caption"><span>{line.line}</span></div>}
  </>;
}

export function Film({bgm, wide = false}) {
  let from = 0;
  // One edit clock drives the same composition for stills, review playback and MP4 export.
  return <AbsoluteFill className={wide?'film-wide':undefined}>
    {bgm && <Audio src={asset('audio/bed.wav')} volume={.68}/>}
    <Audio src={asset('audio/foley.wav')} volume={.86}/>
    {story.map(scene => {
      const durationInFrames = scene.seconds * FPS;
      const start = from;
      from += durationInFrames;
      return <Sequence key={scene.id} name={scene.id} from={start} durationInFrames={durationInFrames}>
        <Scene scene={scene} wide={wide}/>
      </Sequence>;
    })}
  </AbsoluteFill>;
}
