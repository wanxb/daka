import React from 'react';
import {AbsoluteFill, Audio, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import script from './full-tutorial-script.json';
import timings from './full-tutorial-timing.json';
import durations from './full-tutorial-durations.json';

const fps=30;
const paper='#f6f0e5', ink='#231c30', violet='#6745c6', soft='#e6d8f6';
const xy=(left,top,style={})=>({position:'absolute',left,top,...style});
const ease=(f,a,b)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
const up=(f,a,b)=>({opacity:ease(f,a,b),transform:'translateY('+((1-ease(f,a,b))*28)+'px)'});
const phoneAsset=name=>staticFile('reading-'+name+'.jpg');

// Short subtitle groups use the recorded word offsets. Chapter tails remain available for reading.
function subtitles(words){
  const groups=[];
  let line='', start=0;
  for(const [time,word] of words){
    const join=/[A-Za-z0-9]$/.test(line)&&/^[A-Za-z0-9]/.test(word)?' ':'';
    if(line.length+word.length>22){
      groups.push({text:line,start,end:time});
      line='';
    }
    if(!line) start=time;
    line+=line?join+word:word;
  }
  if(line) groups.push({text:line,start,end:Infinity});
  return groups;
}

const chapters=[
  [0,'开场'],[1,'准备工具'],[3,'描述需求'],[5,'跑通第一版'],
  [9,'反馈与复测'],[12,'做好统计'],[15,'验收与发布'],
];
const phoneStills={hook:'saved',action:'panel',reopen:'history',feedback:'home',fix:'cumulative',total:'pages',bars:'distribution',days:'selected'};
const darkShots=new Set(['hook','tree','action','bug','total','end']);

function Phone({frame,kind}){
  const isIntro=kind==='hook';
  const isAction=kind==='action';
  const videoAt=isIntro?0:62;
  const trim=isIntro?151:0;
  const length=isIntro?145:300;
  const moving=(isIntro||isAction)&&frame>=videoAt&&frame<videoAt+length;
  let still=phoneStills[kind];
  if(isAction&&frame>=videoAt+length) still='saved';
  if(kind==='days') still=frame<95?'calendar':frame<190?'selected':'history';

  // Preserve the simulator aspect ratio. A small inset masks the bezel baked into the source capture.
  const width=600, scale=width/332, edge=2*scale;
  return <div style={xy(240+edge,330,{width:width-edge*2,height:715*scale,borderRadius:25*scale,overflow:'hidden',
    background:'#f0edf2',boxShadow:'0 22px 58px #34234e2b',...up(frame,0,17)})}>
    <Img src={phoneAsset(still)} style={xy(-edge,0,{width,height:718*scale})}/>
    {moving&&<Sequence from={videoAt} durationInFrames={length} layout="none">
      <OffthreadVideo muted src={staticFile('reading-action.mp4')} trimBefore={trim} style={xy(-edge,0,{width,height:718*scale})}/>
    </Sequence>}
  </div>;
}

function Steps({frame,kind,body,dark}){
  const items=body.split('|');
  const long=kind==='prompt';
  const folder=kind==='folder';
  const quote=kind==='idea'||kind==='feedback'||kind==='fix';
  const start=folder?645:long?475:520;
  if(folder) return <>
    <div style={xy(435,481,{width:205,height:145,borderRadius:20,background:'#bca2ed',...up(frame,0,22)})}>
      <div style={xy(0,-20,{width:87,height:35,borderRadius:13,background:'#bca2ed'})}/>
    </div>
    {items.map((item,k)=><div key={item} style={xy(78,start+k*143,{width:924,padding:'33px 43px',fontSize:49,
      borderBottom:'1px solid #aa93c4',...up(frame,k*53+14,k*53+34)})}>{item}</div>)}
  </>;
  return <div style={xy(75,start,{width:930})}>
    {items.map((item,k)=>{
      const delay=k*(kind==='import'?67:kind==='done'?51:37)+4;
      const surface=dark?'#342647':'#fffaf2';
      return <div key={item} style={{padding:long?'38px 48px':'37px 41px',background:surface,
        borderLeft:'7px solid '+(dark?'#b9a0ec':violet),marginBottom:21,borderRadius:15,
        boxShadow:'0 12px 32px #221d3012',fontSize:long?46:quote?58:52,lineHeight:1.32,
        fontFamily:kind==='tree'&&k?'Consolas, Microsoft YaHei, sans-serif':undefined,...up(frame,delay,delay+18)}}>
        {item}
      </div>;
    })}
  </div>;
}

function Ending({frame}){
  return <div style={xy(0,338,{width:1080,textAlign:'center',...up(frame,5,27)})}>
    <Img src={staticFile('brand.png')} style={{width:114,height:114,borderRadius:24}}/>
    <div style={{fontSize:99,fontWeight:750,marginTop:35}}>北极星打卡</div>
    <div style={{fontSize:43,marginTop:21,color:soft}}>微信搜索「北极星打卡」</div>
    <Img src={staticFile('miniprogram-code.jpg')} style={{width:390,height:390,borderRadius:24,marginTop:97}}/>
  </div>;
}

function Scene({entry,index,count}){
  const frame=useCurrentFrame();
  const [kind,title,body]=entry;
  const dark=darkShots.has(kind);
  const currentChapter=chapters.filter(([start])=>start<=index).at(-1)[1];
  const hasPhone=Boolean(phoneStills[kind]);
  const time=frame/fps-.14;
  const line=subtitles(timings[index]).find(({start,end})=>time>=start&&time<end);
  const soundEnd=durations[index].sound;
  const caption=time<soundEnd-.24?line?.text:null;
  const isIllustration=['tools','folder','tree','import','bug','done','recap'].includes(kind);
  const proofLabel=hasPhone?(kind==='hook'||kind==='action'?'微信小程序实录 · 演示数据':
    kind==='feedback'?'历史对话摘录 · 当前界面':'微信小程序截图 · 演示数据'):
    kind==='idea'?'历史对话摘录':kind==='prompt'?'可复制的提示词示范':isIllustration?'操作示意':'';
  return <AbsoluteFill style={{color:dark?paper:ink,background:dark?ink:paper,fontFamily:'Microsoft YaHei, sans-serif',overflow:'hidden'}}>
    <AbsoluteFill style={{opacity:.16,backgroundImage:'url('+staticFile('polaris-grain.png')+')'}}/>
    <div style={xy(72,76,{right:72,display:'flex',justifyContent:'space-between',fontSize:29,letterSpacing:2,color:dark?soft:'#655673'})}>
      <span>北极星打卡</span><span>{currentChapter}</span>
    </div>
    <div style={xy(72,132,{width:936,height:2,background:dark?'#736184':'#d4c4da'})}/>
    <div style={xy(72,132,{width:936*((index+frame/durations[index].frames)/count),height:3,background:dark?'#ba9bf0':violet})}/>
    {kind==='end'?<Ending frame={frame}/>:<>
      <div style={xy(72,189,{right:72,fontSize:title.length>13?60:73,fontWeight:750,lineHeight:1.17,...up(frame,0,18)})}>{title}</div>
      {hasPhone?<Phone frame={frame} kind={kind}/>:<Steps frame={frame} kind={kind} body={body} dark={dark}/>}
      {hasPhone&&<div style={xy(75,1641,{right:75,fontSize:kind==='feedback'?33:43,color:dark?soft:violet,...up(frame,15,31)})}>{body}</div>}
    </>}
    {proofLabel&&<div style={xy(76,1715,{fontSize:24,color:dark?'#d9cbea':'#665974'})}>{proofLabel}</div>}
    {caption&&<div style={xy(68,1776,{right:68,padding:'17px 25px',borderRadius:17,
      background:dark?'#473957':'#eaddf1',fontSize:37,lineHeight:1.27,fontWeight:650,textAlign:'center',textWrap:'balance'})}>{caption}</div>}
    <Sequence from={4} layout="none"><Audio src={staticFile('lesson-'+kind+'.mp3')} volume={1}/></Sequence>
  </AbsoluteFill>;
}

let cursor=0;
const track=script.map((entry,index)=>{
  const from=cursor;
  cursor+=durations[index].frames;
  return {entry,index,from,duration:durations[index].frames};
});
const filmFrames=cursor;

function Tutorial(){
  return <AbsoluteFill>
    {Array.from({length:Math.ceil(filmFrames/1152)},(_,i)=><Sequence key={i} from={i*1152} durationInFrames={Math.min(1152,filmFrames-i*1152)}>
      <Audio src={staticFile('polaris-paper.wav')} volume={f=>.075*ease(f,0,40)*(1-ease(f,1080,1152))}/>
    </Sequence>)}
    {track.map(({entry,index,from,duration})=><Sequence key={entry[0]} name={entry[1]} from={from} durationInFrames={duration}>
      <Scene entry={entry} index={index} count={track.length}/>
    </Sequence>)}
  </AbsoluteFill>;
}

registerRoot(()=> <Composition id="PolarisTutorial" component={Tutorial} width={1080} height={1920} fps={fps} durationInFrames={filmFrames}/>);
