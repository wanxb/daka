import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import copy from './reading-copy.json';
import {ReadingCase, caseDuration} from './reading-case';
import {PaperFilm, paperFrames} from './paper-film';
import {TutorialIntro} from './tutorial-intro';

const FPS = 30;
const asset = (name) => staticFile('reading-' + name);

// The viewport dimensions come from the simulator. Both stills and video use the same fit.
const phone = {position:'absolute', top:295, left:212, width:656, height:1419, objectFit:'contain'};
const fullPhone = {width:'100%', height:'100%', objectFit:'contain'};
const ivory = '#fbf5e9';
const plum = '#291e39';

// Scene timing remains independent of the source recording. Boundaries are in seconds.
const shots = [
  {at:0, still:'home', theme:'dark'},
  {at:7, still:'home', next:'panel', change:6.7},
  {at:16, still:'panel', next:'values', change:7, video:{at:2, start:0, end:4.7}},
  {at:25, still:'values', next:'saved', change:6.9, video:{at:0.7, start:4.7, end:10}},
  {at:33, still:'pages', next:'cumulative', change:7.3, theme:'stats'},
  {at:44, still:'distribution', theme:'stats'},
  {at:54, still:'calendar', next:'selected', change:3.8, third:'history', thirdAt:6.5, theme:'stats'},
  {at:65, still:'create', next:'settings', change:4.5},
  {at:75, theme:'dark'},
];
const end = 82;

function Caption({text,sec,duration,offset}) {
  // Align short readable clauses to the recorded sentence duration until word timings are available.
  const phrases = text.match(/[^，。？！]+[，。？！]?/g) ?? [text];
  const cursor = Math.max(0,Math.min(1,(sec-offset)/duration))*text.length;
  let boundary = 0;
  const visible = phrases.find((phrase)=> (boundary+=phrase.length)>cursor) ?? phrases.at(-1);
  return <div style={{position:'absolute',bottom:82,left:85,right:85,textAlign:'center',fontSize:45,lineHeight:1.5,fontWeight:500,textWrap:'balance'}}>{visible}</div>;
}

function Shot({shot,index}) {
  const frame = useCurrentFrame();
  const sec = frame/FPS;
  const voiceOffset = index===3?13:5;
  const voiceDuration = [5.928,7.8,6.384,4.272,9.816,7.128,7.128,8.376,3.84][index];
  const dark = shot.theme==='dark';
  const stats = shot.theme==='stats';
  const current = sec>=shot.thirdAt ? shot.third : sec>=shot.change ? shot.next : shot.still;
  const video = shot.video;
  const moving = video && sec>=video.at && sec<video.at+video.end-video.start;
  const accent = dark ? '#dcc5fd' : '#5c3dae';
  // Chapter headings move into place above the viewport. The statistics retain a fixed position.
  const rise = interpolate(frame,[0,14],[14,0],{extrapolateRight:'clamp'});
  const wipe = interpolate(frame,[0,18],[0,1120],{extrapolateRight:'clamp'});
  return <AbsoluteFill style={{
      background:dark?'linear-gradient(145deg,#2b1f3d,#432b58)':stats?'#f1ebfa':ivory,
      color:dark?ivory:plum, fontFamily:'Microsoft YaHei, sans-serif',
    }}>
    {current ? <>
      <div style={{position:'absolute',top:55,left:86,color:accent,fontSize:22}}>北极星打卡</div>
      <div style={{position:'absolute',top:55,right:86,fontSize:21,opacity:.72}}>小程序实录 · 演示数据</div>
      <div style={{position:'absolute',top:151,width:'100%',textAlign:'center',fontSize:57,fontWeight:800,transform:'translateY('+rise+'px)'}}>{copy[index][0]}</div>
      <div style={{...phone,borderRadius:29,overflow:'hidden',boxShadow: dark?'0 24px 58px #160f24a0':'0 18px 46px #42235529'}}>
        <Img src={asset(current+'.jpg')} style={fullPhone}/>
        {moving && <Sequence from={Math.round(video.at*FPS)} layout="none">
          <OffthreadVideo muted src={asset('action.mp4')} trimBefore={Math.round(video.start*FPS)} style={{...fullPhone,position:'absolute',inset:0}}/>
        </Sequence>}
      </div>
      <Caption text={copy[index][1]} sec={sec} duration={voiceDuration} offset={voiceOffset/FPS}/>
    </> : <div style={{display:'flex',alignItems:'center',flexDirection:'column',paddingTop:315}}>
      <Img src={staticFile('brand.png')} style={{width:123,height:123,borderRadius:28}}/>
      <div style={{fontSize:76,fontWeight:800,marginTop:35}}>北极星打卡</div>
      <div style={{fontSize:36,marginTop:24}}>记下今天读的这一段。</div>
      <Img src={staticFile('miniprogram-code.jpg')} style={{width:350,height:350,borderRadius:22,marginTop:92}}/>
      <div style={{fontSize:30,marginTop:33}}>微信扫码打开小程序</div>
    </div>}
    {(index===0||index===4||index===8) && <div style={{position:'absolute',top:242,left:86,width:Math.min(908,wipe),height:3,background:accent,opacity:.5}}/>}
    <Sequence from={voiceOffset} layout="none">
      <Audio src={asset('voice-'+index+'.mp3')} volume={.91}/>
    </Sequence>
  </AbsoluteFill>;
}

function Reading() {
  return <AbsoluteFill>
    {/* Repeat the existing acoustic score at distinct chapter boundaries, ducking below the narration. */}
    {[0,19,38,57,76].map((start)=> <Sequence key={start} from={start*FPS} durationInFrames={Math.min(19,end-start)*FPS}>
      <Audio src={staticFile('score.wav')} volume={(f)=>Math.min(.15,(end*FPS-start*FPS-f)/450)}/>
    </Sequence>)}
    {shots.map((shot,index)=> <Sequence name={copy[index][0]} key={shot.at} from={shot.at*FPS}
        durationInFrames={((shots[index+1]?.at??end)-shot.at)*FPS}>
      <Shot shot={shot} index={index}/>
    </Sequence>)}
  </AbsoluteFill>;
}

registerRoot(()=> <>
  <Composition id="PolarisReading" component={Reading} durationInFrames={end*FPS} fps={FPS} width={1080} height={1920}/>
  <Composition id="PolarisTutorialIntro" component={TutorialIntro} durationInFrames={450} fps={FPS} width={1080} height={1920}/>
  <Composition id="PolarisPaper" component={PaperFilm} durationInFrames={paperFrames} fps={FPS} width={1080} height={1920}/>
  <Composition id="PolarisReadingCase" component={ReadingCase} durationInFrames={caseDuration} fps={FPS} width={1080} height={1920}/>
</>);





