import React from 'react';
import {AbsoluteFill, Audio, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import script from './iteration-script.json';
import timings from './iteration-timing.json';
import durations from './iteration-durations.json';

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

const sectionNames=['确定范围','确定范围','搭工程','记录首版','细化详情','先改原型','图表规则','微信验收','频率迭代','打磨文案','输入边界','复盘','发布'];
const proof = {
  scope:['验收口径','记录一条阅读 → 保存 → 在详情重新找到'],
  setup:['工程基线 · 2026-11-24','a37e088  建立愚公打卡原型与小程序工程基线','首页 / 详情 / 编辑页骨架','类型检查、工程契约测试'],
  first:['首版提交 · 2026-11-24','7cb23b9  实现愚公打卡本地记录与统计首版','当前小程序实录复走保存'],
  fields:['验收分支','只记时间','只记数量','时间 + 数量'],
  charts:['图表规则示意','时间：各日投入，用柱图比较','数量：每次新增进入累计阶梯线'],
  native:['修复提交 · 2026-11-25','69d1d5b  修复微信原生布局与图表穿透并完成四页验收','复测：滚动 → 导航 → 图表读数'],
  freq:['原型验收路径','新建项目选每周','首页显示本周、近 4 周','进详情默认选中周'],
  unit:['显示改动与复测','90 分 → 90 分钟','复核首页、详情、记录面板'],
  emoji:['修复提交 · 2026-11-27','89afa33  修复打卡名称组合Emoji输入丢失','完整组合算 1 个','复测输入、草稿、保存与超限'],
  recap:['开发顺序','说清一次实际操作','AI 实现这一小步','进界面按原动作检查','复测通过，再做下一项'],
};

function Chat({speaker,quote,top,frame}) {
  const user=speaker==='我';
  return <div style={xy(user?75:139,top,{width:user?866:866,background:user?'#fdf9ef':'#eadef6',borderRadius:25,
    padding:'30px 36px',boxShadow:'0 14px 35px #2019331c',...up(frame,0,18)})}>
    <div style={{fontSize:29,fontWeight:800,color:violet,marginBottom:11}}>{speaker} · 会话摘录</div>
    <div style={{fontSize:quote.length>46?43:49,lineHeight:1.39,fontWeight:600}}>{quote}</div>
  </div>;
}

function Evidence({lines,frame,top=685}) {
  return <div style={xy(75,top,{right:75,...up(frame,1,17)})}>
    <div style={{fontSize:30,color:violet,fontWeight:750,marginBottom:29}}>{lines[0]}</div>
    {lines.slice(1).map((line,i)=><div key={line} style={{background:'#fffaf2',borderLeft:'6px solid #6745c6',
      borderRadius:13,padding:'23px 31px',marginBottom:18,fontSize:line.length>25?39:49,lineHeight:1.25,
      ...up(frame,i*12,i*12+17)}}>{line}</div>)}
  </div>;
}

function PhoneVisual({frame,playing}) {
  const scale=607/332;
  return <div style={xy(238,340,{width:603,height:715*scale,overflow:'hidden',borderRadius:25*scale,boxShadow:'0 18px 55px #35214735'})}>
    <Img src={phoneAsset(playing?'panel':'saved')} style={xy(-2,0,{width:607,height:718*scale})}/>
    {playing&&<OffthreadVideo muted src={staticFile('reading-action.mp4')} trimBefore={0}
      style={xy(-2,0,{width:607,height:718*scale})}/>}
  </div>;
}

function Story({entry,index,duration}) {
  const frame=useCurrentFrame();
  const [id,title,detail,,userReply,agentReply,visual]=entry;
  const time=frame/fps-.14;
  const line=subtitles(timings[index]).find(({start,end})=>time>=start&&time<end);
  const caption=time<durations[index].sound-.24?line?.text:null;
  // Real quotes precede the corresponding design, source commit or acceptance artifact.
  const hasChat=Boolean(userReply||agentReply);
  const breakAt=hasChat?(visual==='design'?230:Math.floor(duration*.46)):0;
  const showChat=hasChat&&frame<breakAt;
  const local=frame-breakAt;
  const end=id==='end';
  const lines=proof[id];
  return <AbsoluteFill style={{background:end?ink:paper,color:end?paper:ink,fontFamily:'Microsoft YaHei,sans-serif',overflow:'hidden'}}>
    <AbsoluteFill style={{opacity:.17,backgroundImage:'url('+staticFile('polaris-grain.png')+')'}}/>
    <div style={xy(70,75,{right:70,display:'flex',justifyContent:'space-between',fontSize:27,letterSpacing:2,color:end?soft:'#685777'})}>
      <span>北极星打卡 · 开发手记</span><span>{sectionNames[index]}</span>
    </div>
    <div style={xy(71,130,{width:938,height:2,background:end?'#736184':'#d4c4da'})}/>
    <div style={xy(71,130,{width:938*(index+frame/duration)/script.length,height:3,background:end?soft:violet})}/>
    {end? <div style={xy(0,330,{width:1080,textAlign:'center',...up(frame,0,23)})}>
      <Img src={staticFile('brand.png')} style={{width:116,height:116,borderRadius:24}}/>
      <div style={{fontSize:92,marginTop:36,fontWeight:760}}>北极星打卡</div>
      <div style={{fontSize:41,color:soft,marginTop:24}}>{detail}</div>
      <Img src={staticFile('miniprogram-code.jpg')} style={{width:390,height:390,borderRadius:24,marginTop:90}}/>
    </div>: <div style={xy(71,185,{right:71,fontSize:title.length>14?57:68,fontWeight:760,lineHeight:1.18,...up(frame,0,17)})}>{title}</div>}
    {showChat&&userReply&&<Chat speaker={userReply[0]} quote={userReply[1]} top={495} frame={frame}/>}
    {showChat&&agentReply&&frame>=65&&<Chat speaker={agentReply[0]} quote={agentReply[1]} top={userReply?930:575} frame={frame-65}/>}
    {!showChat&&!end&&visual==='recording'&&frame<322&&<>
      <PhoneVisual frame={frame} playing={frame<298}/>
      <div style={xy(78,1680,{fontSize:28,color:violet})}>当前界面复走 · 25 分钟、18 页 · 演示数据</div>
    </>}
    {!showChat&&!end&&visual==='design'&&<>
      <Img src={staticFile('iteration-home-design.png')} style={xy(75,375,{width:930,height:1160,objectFit:'contain',...up(local,0,17)})}/>
      <div style={xy(75,1578,{fontSize:32,color:violet})}>{detail}</div>
    </>}
    {!showChat&&!end&&lines&&visual!=='design'&&(visual!=='recording'||frame>=322)&&<Evidence lines={lines} frame={visual==='recording'?frame-322:local}/>}
    {!showChat&&id==='origin'&&<Evidence lines={['需求从哪里开始',detail,'投入时间怎样逐渐积累？']} frame={local}/>}
    {caption&&<div style={xy(69,1763,{right:69,textAlign:'center',fontSize:36,fontWeight:650,background:end?'#453657':'#eadff2',
      borderRadius:16,padding:'22px 25px',lineHeight:1.3})}>{caption}</div>}
    <Sequence from={4} layout="none"><Audio src={staticFile('iteration-'+id+'.mp3')} volume={1}/></Sequence>
  </AbsoluteFill>;
}

let offset=0;
const scenes=script.map((entry,index)=>{
  const from=offset;
  const duration=durations[index].frames;
  offset+=duration;
  return {entry,index,from,duration};
});
function Film(){
  return <AbsoluteFill>
    {Array.from({length:Math.ceil(offset/1152)},(_,i)=><Sequence key={i} from={i*1152} durationInFrames={Math.min(1152,offset-i*1152)}>
      <Audio src={staticFile('polaris-paper.wav')} volume={f=>.065*ease(f,0,30)*(1-ease(f,1080,1152))}/>
    </Sequence>)}
    {scenes.map(({entry,index,from,duration})=><Sequence key={entry[0]} name={entry[1]} from={from} durationInFrames={duration}>
      <Story entry={entry} index={index} duration={duration}/>
    </Sequence>)}
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="PolarisIteration" component={Film} width={1080} height={1920} fps={fps} durationInFrames={offset}/>);
