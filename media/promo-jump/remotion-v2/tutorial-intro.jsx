import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import voice from './tutorial-voice.json';

const paper='#f5efe5', ink='#241d30', violet='#6745c6';
const style=(left,top,rest={})=>({position:'absolute',left,top,...rest});
const ramp=(f,a,b)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const fps=30;

// The voice stream supplies word start and end times. The local amplitude track supplies the vowel opening.
function Host({time,line,level}){
 const f=useCurrentFrame();
 const word=voice[line].words.find(([start,duration])=>time>=start-.03&&time<=start+duration+.03);
 const open=word ? Math.min(1,level*1.6) : 0;
 const shape=word?.[2]??'';
 const round=/我|做|是|从|用|微|说|过/.test(shape);
 const blink=Math.max(0,1-Math.abs((f%109)-75)/3);
 const height=2+open*14;
 const width=(round?12:18)+(round?-2:4)*open;
 return <svg width="1080" height="1370" viewBox="0 0 600 760" style={style(0,215)} aria-label="虚拟博主">
 <defs>
  <linearGradient id="skin" x2="1" y2="1"><stop stopColor="#f2caab"/><stop offset=".52" stopColor="#deaa8c"/><stop offset="1" stopColor="#bc856f"/></linearGradient>
  <linearGradient id="hair" x2="1" y2="1"><stop stopColor="#453748"/><stop offset=".58" stopColor="#292331"/><stop offset="1" stopColor="#1f1a26"/></linearGradient>
  <linearGradient id="jacket" x2="1" y2="1"><stop stopColor="#51405f"/><stop offset="1" stopColor="#261e34"/></linearGradient>
  <radialGradient id="halo"><stop stopColor="#b597e1" stopOpacity=".65"/><stop offset="1" stopColor="#b597e1" stopOpacity="0"/></radialGradient>
  <radialGradient id="blush"><stop stopColor="#b96967" stopOpacity=".3"/><stop offset="1" stopColor="#b96967" stopOpacity="0"/></radialGradient>
 </defs>
 <circle cx="300" cy="356" r="274" fill="url(#halo)"/>
 <circle cx="300" cy="361" r="219" fill="none" stroke="#9578bc" strokeOpacity=".32"/>
 <path d="M85 366 H515 M300 147 V575" stroke="#9578bc" strokeOpacity=".18"/>
 <g transform={'rotate('+(.55*Math.sin(f/20))+' 300 520) translate(0,'+(1.4*Math.sin(f/19))+')'}>
 <path d="M54 760 L77 636 Q111 588 215 564 L254 545 H347 L386 565 Q492 588 524 638 L546 760Z" fill="url(#jacket)"/>
 <path d="M155 609 Q129 648 128 760 M443 606 Q468 643 473 760 M188 592 Q176 619 174 646 M409 592 Q420 619 422 646" stroke="#71617e" strokeWidth="2" opacity=".46" fill="none"/>
 <path d="M235 559 Q252 534 251 469 H348 Q348 531 367 559 Q324 612 300 626 Q265 604 235 559" fill="url(#skin)"/>
 <path d="M252 499 Q300 539 347 491 L347 514 Q294 553 250 523Z" fill="#995f59" opacity=".29"/>
 <path d="M216 563 L243 550 Q264 589 300 617 Q336 589 356 550 L384 564 L347 623 Q323 648 300 653 Q275 646 250 623Z" fill="#302637"/>
 <path d="M230 563 Q269 620 300 631 Q335 617 370 563" stroke="#89729f" strokeWidth="2" fill="none"/>
 <path d="M182 318 Q166 227 217 189 Q257 145 339 167 Q421 182 419 294 L402 381 L192 380Z" fill="url(#hair)"/>
 <path d="M193 348 Q166 334 176 379 Q184 417 210 408 M407 348 Q434 334 425 379 Q417 417 392 408" fill="#c5937d" stroke="#a87266" strokeWidth="2"/>
 <path d="M191 310 Q189 249 238 220 Q301 189 365 219 Q408 250 410 310 L403 381 Q397 447 362 479 Q329 514 300 516 Q266 515 231 480 Q197 445 194 383Z" fill="url(#skin)"/>
 <path d="M192 352 Q180 317 186 275 Q185 206 250 180 Q320 145 382 189 Q430 218 418 301 L408 342 Q400 269 373 238 Q338 273 216 279 Q208 310 193 345Z" fill="url(#hair)"/>
 <path d="M198 273 Q247 244 299 242 Q341 232 369 204 M205 246 Q261 207 328 205 M203 282 Q250 264 297 260 M377 211 Q398 237 405 278" fill="none" stroke="#796378" strokeWidth="2.8" opacity=".44"/>
 <path d="M223 336 Q247 322 272 333 M327 333 Q349 322 375 334" fill="none" stroke="#553b3e" strokeWidth="7" strokeLinecap="round"/>
 <ellipse cx="237" cy="402" rx="30" ry="22" fill="url(#blush)"/>
 <ellipse cx="367" cy="402" rx="30" ry="22" fill="url(#blush)"/>
 {[249,352].map(x=><g key={x} transform={'translate('+x+' 358) scale(1,'+(1-blink*.92)+')'}>
 <path d="M-22 0 Q-1 -15 22 -1 Q1 13 -22 0" fill="#fff0e4"/>
 <circle cy="-1" r="8.5" fill="#543c3f"/><circle cy="-1" r="4.8" fill="#282231"/><circle cx="2.5" cy="-3.5" r="1.8" fill="#fff6ed"/>
 <path d="M-22 0 Q-1 -15 22 -1" fill="none" stroke="#53373d" strokeWidth="2.7" strokeLinecap="round"/>
 </g>)}
 <path d="M298 364 Q294 389 286 403 Q299 409 314 401" fill="none" stroke="#a46d62" strokeWidth="2.4" strokeLinecap="round"/>
 <path d="M298 412 C301 409 307 409 310 411" fill="none" stroke="#bc8776" strokeWidth="1.8"/>
 <path d={'M'+(300-width)+' 440 Q299 '+(436-height*.55)+' '+(300+width)+' 439 Q300 '+(442+height*1.8)+' '+(300-width)+' 440'} fill={open>.08?'#623f46':'#9d635e'} stroke="#a26662" strokeWidth="2"/>
 {open>.42&&<path d={'M'+(303-width)+' 439 Q300 '+(437-height*.34)+' '+(297+width)+' 439 Q300 445 '+(303-width)+' 439'} fill="#f8e5dc"/>}
 <path d="M288 469 Q300 473 314 466" fill="none" stroke="#be887b" strokeWidth="1.9"/>
 <path d="M411 651 l5 13 13 4-13 4-5 13-4-13-13-4 13-4z" fill="#cbb1f4"/>
 </g>
 </svg>;
}

function Intro(){
 const f=useCurrentFrame();
 const active=f<151?0:f<344?1:2;
 const inpoints=[4,151,344];
 const elapsed=Math.max(0,(f-inpoints[active])/fps);
 const row=voice[active];
 const current=row.words.findIndex(([start,duration])=>elapsed>=start&&elapsed<=start+duration);
 const level=row.levels?.[Math.floor(elapsed*50)]??0;
 const ending=f>=407;
 const label=active===0?'25 分钟 · 18 页':ending?'从空文件夹开始':'一行代码，也没手写';
 const subtitle=active===0?(f<82?'读了 25 分钟，18 页。':'点一下，全记下来了。'):
   active===1?(elapsed<(row.words.find(([,,s])=>s.includes('一行'))?.[0]??4)?'这是我用 AI 做的微信小程序，北极星打卡。':'一行代码也没手写。'):row.caption;
 return <AbsoluteFill style={{background:active===0?ink:paper,color:active===0?paper:ink,fontFamily:'Microsoft YaHei,sans-serif',overflow:'hidden'}}>
  <div style={style(73,76,{right:73,fontSize:28,letterSpacing:3,display:'flex',justifyContent:'space-between',opacity:.82})}><span>北极星打卡</span><span>{active===0?'阅读练习':'零基础 · 小程序教程'}</span></div>
  <div style={style(73,130,{width:934,height:1,background:'currentColor',opacity:.23})}/>
  {active===0?<>
    <div style={style(75,188,{fontSize:65,fontWeight:750})}>{label}</div>
    <div style={style(232,318,{width:616,height:1327,borderRadius:49,overflow:'hidden',boxShadow:'0 25px 75px #12091c90'})}>
      <Sequence durationInFrames={151} layout="none">
        <OffthreadVideo muted src={staticFile('reading-action.mp4')} trimBefore={145} style={{width:624,height:1347,position:'absolute',left:-4,top:0}}/>
      </Sequence>
    </div>
    <div style={style(76,1705,{fontSize:24,color:'#d8c8ee'})}>微信小程序实录 · 演示数据</div>
  </>:ending?<>
    <div style={style(74,260,{fontSize:76,fontWeight:800})}>{label}</div>
    <div style={style(95,450,{width:890,height:608,background:'#fffdf7',border:'2px solid #d9cee3',borderRadius:43,boxShadow:'0 30px 60px #3e24431a',transform:'translateY('+((1-ramp(f,407,426))*44)+'px)'})}>
      <div style={{padding:'34px 48px',borderBottom:'1px solid #e0d7e6',color:'#6a587d',fontSize:30}}>工作区 / 北极星打卡</div>
      <div style={{position:'absolute',left:338,top:208,width:212,height:144,background:'#b9a2e2',borderRadius:22,boxShadow:'inset 0 -12px #a38bcc'}}>
        <span style={style(0,-22,{width:88,height:31,background:'#b9a2e2',borderRadius:'14px 14px 0 0'})}/>
      </div>
      <div style={style(0,406,{width:'100%',textAlign:'center',fontSize:35,color:'#645670'})}>此文件夹为空</div>
    </div>
  </>:<>
    <div style={style(75,179,{fontSize:70,fontWeight:760,transform:'translateY('+((1-ramp(f,151,168))*23)+'px)'})}>{label}</div>
    <Host time={elapsed} line={active} level={level}/>
    <div style={style(73,1515,{background:'#e8dcf4',color:'#53386c',borderRadius:10,padding:'12px 21px',fontSize:29})}>AI 虚拟博主</div>
  </>}
  <div style={style(73,1765,{right:73,background:active===0?'#3a2c47':'#eadff2',borderRadius:21,padding:'23px 31px',fontSize:40,lineHeight:1.34,textAlign:'center',fontWeight:600})}>{subtitle}</div>
  {inpoints.map((from,index)=><Sequence key={from} from={from} durationInFrames={(inpoints[index+1]??450)-from}><Audio src={staticFile('tutorial-voice-'+index+'.mp3')}/></Sequence>)}
  <Audio src={staticFile('polaris-paper.wav')} volume={f=>.115*(1-ramp(f,421,450))}/>
 </AbsoluteFill>;
}

export {Intro as TutorialIntro};

