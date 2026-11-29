import React from 'react';
import {AbsoluteFill, Audio, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion';

const W=1080, H=1920, FPS=30;
const paper='#f5f0e8', ink='#211a2a', night='#191325', violet='#6745c6', lavender='#d2c0fa';
const sans='"Microsoft YaHei",sans-serif';
const serif='PolarisSerif,SimSun,serif';
const figure='Georgia,serif';
const asset=(name)=>staticFile('reading-'+name);
const xy=(left,top,style={})=>({position:'absolute',left,top,...style});
const move=(f,a,b)=>interpolate(f,[a,b],[0,1],{easing:Easing.bezier(.22,.68,.27,1),extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const rise=(f,a,b,pixels=30)=>({opacity:move(f,a,b),transform:'translateY('+((1-move(f,a,b))*pixels)+'px)'});
const full={width:'100%',height:'100%',objectFit:'contain'};
const labels={sum:['累计','一共读了多少？'],bars:['分布','哪天读得多？'],days:['日历','找回刚才那条。']};

function Grain({dark}) {
  // Low-contrast fixed grain keeps UI pixels and caption edges sharp.
  return <AbsoluteFill style={{pointerEvents:'none',opacity:dark?.13:.21,backgroundImage:'url('+staticFile('polaris-grain.png')+')',backgroundRepeat:'repeat'}}/>;
}

function Margin({dark=false,section}) {
  const tint=dark?'#c9b8de':'#655773';
  return <>
    <div style={xy(80,86,{right:80,display:'flex',alignItems:'center',justifyContent:'space-between',color:tint,fontSize:26,letterSpacing:3})}>
      <span>北极星打卡</span><span>{section}</span>
    </div>
    <div style={xy(80,145,{width:920,height:1,background:tint,opacity:.48})}/>
  </>;
}

function Phone({still,video,position,light=false,children}) {
  // The native recording and stills share the 332:718 simulator viewport.
  const {left,top,width,transform}=position;
  const scale=width/332;
  const radius=25*scale;
  // Trim the simulator's baked-in bezel and retain native status and navigation content.
  const edgeInset=2*scale;
  const bottomInset=3*scale;
  return <div style={xy(left+edgeInset,top,{width:width-2*edgeInset,height:718*scale-bottomInset,transform,
    borderRadius:radius,overflow:'hidden',background:'#f0edf2',
    boxShadow:light?'0 16px 48px #3828531c':'0 40px 100px #0b081ad9',isolation:'isolate'})}>
    <div style={xy(-edgeInset,0,{width,height:718*scale})}>
      <Img src={asset(still+'.jpg')} style={full}/>
      {video&&<OffthreadVideo muted src={asset('action.mp4')} style={{...full,position:'absolute',inset:0}}/>}
      {children}
    </div>
  </div>;
}

function Opening() {
  const f=useCurrentFrame();
  const float=move(f,4,71);
  const lock=move(f,37,78);
  const side=move(f,15,75);
  return <>
    <Margin dark section="阅读练习"/>
    <div style={xy(327,246,{width:682,height:1330,background:'radial-gradient(ellipse at 53% 42%, #825acbb0, transparent 60%)',opacity:float,filter:'blur(42px)'})}/>
    <Phone still="home" position={{left:367-side*8,top:478-side*54,width:560,
      transform:'perspective(1850px) rotateY('+(-28+side*11)+'deg) rotateZ('+(-9+side*4)+'deg) translateY('+((1-float)*77)+'px)'}}>
      <AbsoluteFill style={{background:'radial-gradient(ellipse at 26% 54%, transparent 4%, #130f20bf 76%)',opacity:lock*.75}}/>
      <div style={xy(560*13/332,560*296/332,{width:560*151/332,height:560*162/332,borderRadius:29,border:'2px solid #f3e6ff',boxShadow:'0 0 33px #c6a5fc',opacity:lock})}/>
    </Phone>
    <div style={xy(82,280,{fontFamily:serif,fontSize:105,lineHeight:1.12,...rise(f,8,30),textShadow:'0 7px 24px #191325'})}>每一页<br/><span style={{color:lavender}}>都算数。</span></div>
    <div style={xy(84,1637,{fontSize:33,color:'#dfd4ea',...rise(f,70,100)})}>今天，读了一小段。</div>
  </>;
}

function Today() {
  const f=useCurrentFrame();
  const split=move(f,10,63);
  return <>
    <Margin section="今日阅读"/>
    <div style={xy(82,325,{fontFamily:serif,fontSize:68,...rise(f,0,20)})}>今天读了</div>
    <div style={xy(70,489,{fontFamily:figure,fontSize:271,letterSpacing:-14,...rise(f,8,31)})}>25<span style={{fontFamily:sans,fontSize:59,letterSpacing:0,marginLeft:34}}>分钟</span></div>
    <div style={xy(83,829,{width:909,height:2,background:'#a797b0',transformOrigin:'left',transform:'scaleX('+split+')'})}/>
    <div style={xy(70,904,{fontFamily:figure,fontSize:271,letterSpacing:-14,color:violet,...rise(f,24,52)})}>18<span style={{fontFamily:sans,fontSize:59,letterSpacing:0,marginLeft:34}}>页</span></div>
    <div style={xy(86,1503,{fontSize:35,color:'#62546d',...rise(f,54,80)})}>两项一起记。</div>
  </>;
}

function Recording() {
  const f=useCurrentFrame();
  // Hold the instruction until the sheet has closed and native feedback is visible.
  const done=f>=155;
  const enter=move(f,0,22);
  return <>
    <Margin dark section="记录"/>
    <div style={xy(82,195,{fontFamily:serif,fontSize:64,...rise(f,0,20)})}>{done?'今天，已记录':'时间和数量'}</div>
    <Phone still="panel" video position={{left:236,top:326,width:608,transform:'translateY('+((1-enter)*49)+'px)'}}/>
    <div style={xy(84,1706,{fontSize:34,color:lavender,opacity:move(f,17,32)})}>{done?'25 分钟 · 18 页':'拖动滑轨，调整分钟和页数'}</div>
    <div style={xy(84,1780,{width:912,height:1,background:'#c8afef55'})}/>
    <div style={xy(84,1810,{fontSize:22,color:'#cdbedc'})}>微信小程序实录 · 演示数据</div>
  </>;
}

function LineBridge() {
  const f=useCurrentFrame();
  const progress=move(f,44,92);
  // A single pen stroke carries the new total toward the shape of the actual cumulative chart.
  return <>
    <Margin section="本次计入累计"/>
    <div style={xy(81,359,{fontSize:39,color:'#655773',...rise(f,0,17)})}>之前 230 页 <span style={{padding:'0 15px'}}>+</span> 今天 18 页</div>
    <div style={xy(61,432,{fontFamily:figure,letterSpacing:-13,fontSize:298,color:violet,...rise(f,12,47)})}>248<span style={{fontSize:60,fontFamily:sans,marginLeft:35,letterSpacing:0}}>页</span></div>
    <svg width={W} height={720} style={xy(0,925)} aria-hidden="true">
      <path d="M 84 513 H 245 V 450 H 407 V 365 H 578 V 263 H 748 V 151 H 914 V 68 H 996"
        stroke={violet} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1-progress} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  </>;
}

function Stats({kind}) {
  const f=useCurrentFrame();
  const [section,title]=labels[kind];
  const still=kind==='sum'?(f<93?'pages':'cumulative'):kind==='bars'?'distribution':f<39?'calendar':f<83?'selected':'history';
  const tip=kind==='sum'?(f<93?'累计页数 · 248 页':'累计时间 · 600 分钟'):kind==='bars'?'比较每日新增页数':f<39?'点选 11 月 28 日':'这一天 · 1 条记录 · 25 分钟 / 18 页';
  const pulse=move(f,20,38);
  return <>
    <Margin section={section}/>
    <div style={xy(80,188,{fontFamily:serif,fontSize:67,...rise(f,0,14)})}>{title}</div>
    <Phone still={still} light position={{left:236,top:326,width:608}}>
      {kind==='days'&&f>=20&&f<39&&<div style={xy(422,946,{width:63,height:57,border:'3px solid #aa83fa',
        borderRadius:14,transform:'scale('+(1+pulse*.55)+')',opacity:1-pulse})}/>}
    </Phone>
    <div style={xy(82,1707,{fontSize:35,color:violet,...rise(f,8,25)})}>{tip}</div>
    <div style={xy(84,1810,{fontSize:22,color:'#655773'})}>原始界面 · 演示数据</div>
  </>;
}

function Closing() {
  const f=useCurrentFrame();
  return <>
    <Margin dark section="微信小程序"/>
    <div style={xy(0,345,{width:W,textAlign:'center',...rise(f,0,26,54)})}>
      <Img src={staticFile('brand.png')} style={{width:113,height:113,borderRadius:26}}/>
      <div style={{fontFamily:serif,fontSize:103,marginTop:27}}>北极星打卡</div>
      <div style={{fontSize:36,marginTop:30,color:lavender}}>记下今天这一段。</div>
      <Img src={staticFile('miniprogram-code.jpg')} style={{width:410,height:410,borderRadius:31,marginTop:114,...rise(f,9,33,25)}}/>
      <div style={{fontSize:29,marginTop:32,color:'#e1d6f0'}}>微信扫码打开小程序</div>
    </div>
  </>;
}

const shots=[
  {start:0,end:132,view:Opening,dark:true,name:'聚光·阅读卡'},
  {start:132,end:240,view:Today,name:'25分钟·18页'},
  {start:240,end:540,view:Recording,dark:true,name:'原始录屏'},
  {start:540,end:636,view:LineBridge,name:'用新增读数接到累计'},
  {start:636,end:768,view:Stats,kind:'sum',name:'累计'},
  {start:768,end:879,view:Stats,kind:'bars',name:'分布'},
  {start:879,end:1020,view:Stats,kind:'days',name:'日历'},
  {start:1020,end:1152,view:Closing,dark:true,name:'品牌'},
];

function Stage({shot}) {
  const f=useCurrentFrame();
  const View=shot.view;
  const mask=move(f,0,15);
  return <AbsoluteFill style={{background:shot.dark?night:paper,color:shot.dark?paper:ink,fontFamily:sans,overflow:'hidden'}}>
    <Grain dark={shot.dark}/>
    <View kind={shot.kind}/>
    {/* The paper edge is reserved for the change from abstract numbers to a live interface. */}
    {shot.start===240&&f<15&&<AbsoluteFill style={{background:paper,transform:'translateY('+(-H*mask)+'px)',boxShadow:'0 3px 13px #1d142b66'}}/>}
  </AbsoluteFill>;
}

export function PaperFilm() {
  return <AbsoluteFill>
    <style>{'@font-face{font-family:PolarisSerif;src:url("'+staticFile('polaris-serif.woff2')+'") format("woff2");font-weight:600;font-display:block}'}</style>
    <Audio src={staticFile('polaris-paper.wav')}/>
    {shots.map(shot=><Sequence key={shot.start} name={shot.name} from={shot.start} durationInFrames={shot.end-shot.start}><Stage shot={shot}/></Sequence>)}
  </AbsoluteFill>;
}

export const paperFrames=1152;

