import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import scenes from './reading-case.json';

export const caseDuration = 46 * 30;
const fps = 30;
const ink = '#16122b';
const yellow = '#e7fa78';
const purple = '#8054f4';
const paper = '#faf2dd';
const heavy = {fontFamily:'Arial Black, Microsoft YaHei, sans-serif', fontWeight:900};
const source = name => staticFile('reading-' + name);
const tween = (f, a, b) => interpolate(f, [a,b], [0,1], {
  extrapolateLeft:'clamp', extrapolateRight:'clamp', easing:Easing.out(Easing.cubic),
});
const pop = (f, delay=0) => spring({frame:Math.max(0,f-delay),fps,config:{damping:16,stiffness:172}});
const abs = (left,top,style={}) => ({position:'absolute',left,top,...style});

function Grid({frame,light=false}) {
  // The grid drifts in the margins. It never moves the captured viewport.
  const color = light ? '#6544791a' : '#c9aff225';
  const line = 'linear-gradient(90deg,'+color+' 1px,transparent 1px),linear-gradient('+color+' 1px,transparent 1px)';
  return <AbsoluteFill style={{backgroundImage:line,backgroundSize:'78px 78px',backgroundPosition:'0 '+(frame*.4)+'px'}}/>;
}

function Sticker({children,left,top,angle=0,color=yellow,frame,delay=0,size=57}) {
  const scale = pop(frame,delay);
  return <div style={abs(left,top,{zIndex:3,padding:'10px 23px',background:color,color:ink,boxShadow:'8px 10px 0 #171326',fontSize:size,
    transform:'rotate('+angle+'deg) scale('+scale+')',whiteSpace:'nowrap',...heavy})}>{children}</div>;
}

function Opening({frame}) {
  const value = frame<17 ? 18 : frame<32 ? 230 : 248;
  const punch = frame<17 ? pop(frame) : frame<32 ? pop(frame,17) : pop(frame,32);
  return <>
    <Grid frame={frame}/>
    <div style={abs(74,110,{fontSize:34,letterSpacing:6,color:yellow})}>北极星打卡 · 阅读练习</div>
    <div style={abs(85,345,{fontSize:70,...heavy})}>每天读一小段</div>
    <div style={abs(34,475,{fontSize:515,lineHeight:1,color:yellow,letterSpacing:-48,transform:'rotate(-7deg) scale('+(0.87+0.13*punch)+')',...heavy})}>{value}</div>
    <Sticker left={784} top={1050} angle={8} frame={frame} delay={35} size={86}>页</Sticker>
    <div style={abs(77,1350,{fontSize:84,lineHeight:1.15,...heavy})}>不知不觉，<br/>读了这么多。</div>
    {frame>=82&&<Sticker left={574} top={1550} angle={-7} frame={frame} delay={82} color="#af91ff">⏪ 倒回今天</Sticker>}
  </>;
}

const treatments = {
  home:{title:'今天，读了一小段', still:'home', tone:paper, tag:'打开阅读练习', point:[90,420]},
  adjust:{title:'时间和页数，一起记', still:'panel', tone:ink, tag:'25 分钟 · 18 页'},
  save:{title:'按下保存', still:'values', tone:purple, tag:'已记录 · 25 分钟 / 18 页'},
  total:{title:'累计 · 总共读了多少', still:'pages', tone:ink, tag:'230 页 + 18 页 = 248 页', point:[300,394]},
  bars:{title:'分布 · 哪天读得多', still:'distribution', tone:paper, tag:'每天新增的页数'},
  calendar:{title:'日历 · 那天读了什么', still:'calendar', tone:ink, tag:'11 月 28 日 · 1 条记录', point:[246,531]},
  setup:{title:'按自己的习惯记', still:'create', tone:paper, tag:'时间和数量可独立开启'},
};

function Device({frame,kind}) {
  const data = treatments[kind];
  const light = data.tone===paper;
  const drift = tween(frame,0,16);
  const adjust = kind==='adjust';
  const save = kind==='save';
  const moving = adjust || (save && frame<159);
  let still = data.still;
  if (save && !moving) still = 'saved';
  if (kind==='total' && frame>=134) still = 'cumulative';
  if (kind==='calendar' && frame>=63) still = frame<120?'selected':'history';
  if (kind==='setup' && frame>=58) still = 'settings';
  const tagDelay = save ? 30 : adjust ? 93 : kind==='calendar' ? 108 : 26;
  const pointWindow = kind==='calendar' ? [36,62] : [20,65];
  const ring = tween(frame,pointWindow[0],pointWindow[1]);
  const direction = kind==='home'||kind==='setup' ? 1 : -1;
  const stable = ['total','bars','calendar'].includes(kind);
  // A complete simulator frame is fitted at its original aspect ratio, including during pans.
  return <>
    <Grid frame={frame} light={light}/>
    <div style={abs(68,72,{fontSize:28,color:light?'#503a6e':yellow})}>北极星打卡 / 阅读练习</div>
    <div style={abs(68,139,{fontSize:65,letterSpacing:-3,transform:'translateX('+((1-drift)*-100)+'px)',...heavy})}>{data.title}</div>
    <div style={abs(214,287,{width:652,height:1410,borderRadius:36,overflow:'hidden',background:'#f1eff6',
      boxShadow:light?'18px 24px 0 #4a2f6a46':'17px 23px 0 #0a071e7f',
      transform:stable?'none':'translateX('+((1-drift)*direction*95)+'px) rotate('+((1-drift)*direction*5)+'deg)'})}>
      <Img src={source(still+'.jpg')} style={{width:'100%',height:'100%',objectFit:'contain'}}/>
      {moving && <OffthreadVideo muted src={source('action.mp4')} trimBefore={save?141:0}
        style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'contain'}}/>}
      {data.point&&ring>0&&ring<1&&<div style={abs(data.point[0]*652/332-24,data.point[1]*1410/718-24,{
        width:48,height:48,borderRadius:'50%',border:'5px solid #aa76ff',boxShadow:'0 0 12px #7650fd',
        opacity:1-ring,transform:'scale('+(1+2.3*ring)+')',
      })}/>}
    </div>
    <Sticker left={kind==='total'?100:114} top={1735} angle={kind==='bars'?2:-2} frame={frame} delay={tagDelay}
      size={kind==='total'?58:49}>{data.tag}</Sticker>
    <div style={abs(72,1861,{fontSize:22,opacity:.76})}>小程序实录画面 · 演示数据</div>
  </>;
}

function PageSum({frame}) {
  // This insert connects the save confirmation to the lifetime chart without inventing a UI screen.
  const reveal = pop(frame);
  return <AbsoluteFill style={{background:yellow,color:ink,justifyContent:'center',alignItems:'center'}}>
    <Grid frame={frame} light/>
    <div style={{fontSize:46,letterSpacing:6}}>这一次，计入累计</div>
    <div style={{fontSize:186,marginTop:40,...heavy}}>230 + 18</div>
    <div style={{fontSize:230,marginTop:-20,color:'#5131ad',transform:'scale('+reveal+')',...heavy}}>= 248</div>
    <div style={{fontSize:57}}>页</div>
  </AbsoluteFill>;
}

function End({frame}) {
  return <>
    <Grid frame={frame}/>
    <div style={abs(0,200,{width:'100%',textAlign:'center',transform:'translateY('+((1-tween(frame,0,18))*85)+'px)'})}>
      <Img src={staticFile('brand.png')} style={{width:150,height:150,borderRadius:34}}/>
      <div style={{fontSize:117,marginTop:38,...heavy}}>北极星打卡</div>
      <div style={{fontSize:51,marginTop:20}}>记下今天这一段。</div>
      <Img src={staticFile('miniprogram-code.jpg')} style={{width:402,height:402,borderRadius:27,marginTop:108}}/>
      <div style={{fontSize:37,marginTop:22,color:yellow}}>微信扫码打开小程序</div>
    </div>
  </>;
}

function CaseShot({scene}) {
  const frame = useCurrentFrame();
  const {kind} = scene;
  const tone = treatments[kind]?.tone ?? ink;
  const lead = ['home','save','total','end'].includes(kind);
  const pass = tween(frame,0,13);

  return <AbsoluteFill style={{background:tone,color:tone===paper?ink:'#fff7e6',overflow:'hidden',fontFamily:'Microsoft YaHei,sans-serif'}}>
    {kind==='open' ? <Opening frame={frame}/> : kind==='end' ? <End frame={frame}/> : <Device frame={frame} kind={kind}/>}
    {kind==='save' && frame>=159 && <PageSum frame={frame-159}/>}
    {/* The angled wipes are limited to chapter boundaries. Chart-to-chart cuts share a fixed camera. */}
    {lead && frame<13 && <AbsoluteFill style={{background:kind==='save'?ink:purple,transform:'translateX('+(pass*1440)+'px) skewX(-12deg)'}}/>}
    <Audio src={staticFile('case-'+kind+'.mp3')} volume={.92}/>
  </AbsoluteFill>;
}

export function ReadingCase() {
  return <AbsoluteFill>
    <Audio src={staticFile('case-beat.wav')} volume={.72}/>
    {scenes.map(scene=><Sequence key={scene.kind} name={scene.voice} from={scene.from*fps}
      durationInFrames={(scene.to-scene.from)*fps}><CaseShot scene={scene}/></Sequence>)}
  </AbsoluteFill>;
}

