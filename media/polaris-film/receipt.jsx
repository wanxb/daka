import React, {useLayoutEffect, useRef} from 'react';
import {staticFile} from 'remotion';
import {createCelebrationSequence} from '../../miniprogram/application/celebration-sequence';
import reading from './public/html-ui/reading.json';
import rope from './public/html-ui/rope.json';
import exercise from './public/html-ui/exercise.json';
import './receipt-motion.css';

// Replay the app's particle engine at the card bounds observed during each simulator save.
const sequence = createCelebrationSequence();
const captures = [['reading', reading, 'purple'], ['rope', rope, 'orange'], ['exercise', exercise, 'teal']];
const layout = Object.fromEntries(captures.map(([id, snapshot, color], index) => [
  id, {...snapshot, motion:sequence.next(snapshot.rect, color, 317+index*31, snapshot.width)},
]));

function customProperties(style) {
  // Production particle styles are serialized CSS custom properties in WXML.
  return Object.fromEntries(style.split(';').filter(Boolean).map(entry => {
    const separator = entry.indexOf(':');
    return [entry.slice(0,separator).trim(), entry.slice(separator+1).trim()];
  }));
}

export function Receipt({id, seconds, phoneWidth}) {
  const layer = useRef(null);
  const {motion,width,height,toast} = layout[id];
  const {rect,x,y,papers,emojis} = motion;
  // Use the composition clock so pausing and backward scrubbing also pause or restore the particles.
  useLayoutEffect(() => {
    for(const animation of layer.current.getAnimations({subtree:true})){
      animation.pause();
      animation.currentTime = seconds*1000;
    }
  },[seconds]);
  return <div className="receipt" ref={layer} data-kind={motion.kind}
    style={{width,height,transform:'scale('+(phoneWidth/width)+')'}}>
    <div className="celebration-stage">
      <div className="celebration-glass" style={rect}/>
      {papers.map(piece => <div className="celebration-paper" key={piece.id}
        style={{left:x,top:y,...customProperties(piece.style)}}/>)}
      {emojis.map(piece => <div className="celebration-emoji" key={piece.id}
        style={{left:x,top:y,fontSize:piece.size,...customProperties(piece.style)}}>
        <span className="celebration-emoji-glyph">{piece.text}</span>
      </div>)}
      <div className="celebration-mark" style={{left:x,top:y}}>
        <img className="celebration-ink" src={staticFile('check.svg')} alt=""/>
      </div>
    </div>
    <div className="receipt-toast"><span>{toast}</span><strong>撤销</strong><strong>分享</strong></div>
  </div>;
}
