import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import voice from './voice.json';

const paper='#f6e9c9', ink='#28251f', red='#ad304f', orange='#ed6544';
const ramp=(f,a,b)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const ease=x=>1-Math.pow(1-x,3);
const copy=(x,y,size,extra={})=>({position:'absolute',left:x,top:y,fontSize:size,lineHeight:1.15,...extra});
const mono={fontFamily:'Consolas, monospace',letterSpacing:2};

// Paper-cut illustration: the shoe silhouette, laces, shadow and rope follow the same landing clock.
function Training({f}){
 const last=[-10,13,34,57].filter(v=>v<=f).pop();
 const next=[13,34,57].find(v=>v>f)??79;
 const phase=f<57?(f-last)/(next-last):0;
 const lift=90*Math.sin(Math.PI*phase);
 const count=f<13?'997':f<34?'998':f<57?'999':'1000';
 return <AbsoluteFill style={{background:paper,color:ink}}>
 <div style={copy(55,84,23,mono)}>北极星打卡　/　跳绳手记</div>
 <div style={copy(38,180,230,{fontFamily:'Arial Black, Arial',fontWeight:1000,letterSpacing:-17,color:red,transform:'rotate(-5deg)'})}>{count}</div>
 <svg width="720" height="1280" viewBox="0 0 720 1280" style={{position:'absolute'}}>
 <defs><pattern id="dot" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill={ink}/></pattern></defs>
 <path d="M-40 800 L780 615 L780 1270 L-40 1370Z" fill="#e7bc81"/>
 <path d="M-10 978 L750 840 M-10 1010 L750 872" stroke={paper} strokeWidth="6" />
 <ellipse cx="369" cy="842" rx={164-lift*.45} ry="17" fill="#926745" opacity=".37"/>
 <g transform={'translate(4,'+(-lift)+') rotate(-9 350 750)'}>
 <path d="M323 419L440 415L394 680L291 703Z" fill="#b96143"/>
 <path d="M305 585L414 575L399 677L294 697Z" fill={paper}/>
 <path d="M306 603L409 594M304 618L407 609" stroke={red} strokeWidth="8"/>
 <path d="M282 662 Q321 686 350 662 L388 638 L407 654 L435 738 Q458 763 523 776 Q550 784 545 809 L514 823 L235 801 Q220 778 243 733Z" fill={orange} stroke={ink} strokeWidth="7"/>
 <path d="M237 774 Q336 787 401 792 Q493 807 546 789 L546 810 Q535 824 508 824 L239 804 Q224 793 237 774Z" fill={paper} stroke={ink} strokeWidth="7"/>
 <path d="M261 737L304 689L350 707L316 755Z" fill="url(#dot)"/>
 <path d="M335 751 Q375 749 428 716 Q393 760 337 774Z" fill={paper}/>
 <path d="M373 677l39 -11 M382 692l38 -10 M391 708l38 -10" stroke={paper} strokeWidth="7" strokeLinecap="round"/>
 </g>
 <path d={'M-35 468 Q100 '+(1150-260*Math.sin(phase*2*Math.PI))+' 398 '+(866-lift*.72)+' T772 376'} fill="none" stroke={red} strokeWidth="11" strokeLinecap="round"/>
 </svg><div style={copy(50,1000,57,{fontWeight:800})}>{f<58?'最后三下。':'一千个，收绳。'}</div></AbsoluteFill>
}

// Crop from the actual interface at native aspect ratio. The ring illustrates the tap on Save.
function Product({f,stats}){
 const enter=ease(ramp(f,0,24)), w=590, scale=w/390;
 const top=stats?85:435, crop=stats?675:389;
 const pulse=ramp(f,103,125);
 return <AbsoluteFill style={{background:stats?'#f4e9d6':red,color:stats?ink:paper}}>
 <div style={copy(50,75,22,mono)}>北极星打卡　 /　{stats?'累计':'记录'}</div>
 <div style={copy(48,186,stats?72:84,{fontWeight:900,letterSpacing:-4})}>{stats?'原来，跳了这么多。':'今天这一组'}</div>
 <div style={copy(52,315,30)}>{stats?'每一次，都在这条线上。':'跳绳　 /　 10 分钟'}</div>
 <div style={{position:'absolute',left:65,top:(stats?405:445)+90*(1-enter),width:w,height:Math.min(crop*scale,stats?670:610),overflow:'hidden',borderRadius:30,background:'#f4f3f7',boxShadow:'10px 15px 0 '+(stats?'#d6b59d':'#75283a')}}>
 <Img src={staticFile(stats?'statistics.png':'record.png')} style={{position:'absolute',width:w,top:-top*scale-(stats?ease(ramp(f,48,104))*365:0)}}/>
 {!stats&&pulse>0&&pulse<1&&<div style={{position:'absolute',left:w/2-45,top:495,width:90,height:90,borderRadius:'50%',border:'5px solid white',opacity:1-pulse,transform:'scale('+(0.3+1.5*pulse)+')'}}/>}
 </div><div style={copy(54,1090,20,{...mono,opacity:.85})}>产品界面 · 演示数据</div></AbsoluteFill>
}

function Film(){
 const f=useCurrentFrame();
 const wipe=ease(ramp(f,169,192)), end=ease(ramp(f,450,476));
 const sentence=voice.find((line,i)=>f>=line.frame&&f<line.frame+[108,118,109][i]);
 return <AbsoluteFill style={{fontFamily:'Microsoft YaHei, sans-serif',overflow:'hidden',background:paper}}>
 <Audio src={staticFile('score.wav')} volume={f<72?.85:.36}/>
 {voice.map(v=><Sequence key={v.frame} from={v.frame}><Audio src={staticFile(v.audio)}/></Sequence>)}
 {f<192&&<Training f={f}/>}
 {f>=169&&f<325&&<AbsoluteFill style={{clipPath:'circle('+wipe*1600+'px at 50% 64%)'}}><Product f={f-169}/></AbsoluteFill>}
 {f>=325&&<Product stats f={f-325}/>}
 {f>=450&&<AbsoluteFill style={{alignItems:'center',background:ink,color:paper,transform:'translateY('+((1-end)*1280)+'px)'}}>
 <Img src={staticFile('brand.png')} style={{width:96,height:96,marginTop:169,borderRadius:23}}/>
 <div style={{fontSize:70,fontWeight:800,marginTop:28}}>北极星打卡</div>
 <div style={{fontSize:34,marginTop:20}}>记下今天这一组。</div>
 <Img src={staticFile('miniprogram-code.jpg')} style={{width:300,height:300,borderRadius:20,marginTop:105}}/>
 <div style={{fontSize:26,marginTop:32}}>微信扫码打开小程序</div></AbsoluteFill>}
 {sentence&&<div style={{position:'absolute',bottom:71,alignSelf:'center',background:ink,color:'white',fontSize:31,padding:'9px 20px',borderRadius:8}}>{sentence.copy}</div>}
 </AbsoluteFill>
}
registerRoot(()=> <Composition id="Polaris" component={Film} durationInFrames={570} fps={30} width={720} height={1280}/>);
