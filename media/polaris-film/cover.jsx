import React from 'react';
import {AbsoluteFill,Img,staticFile} from 'remotion';
import './cover.css';

export function Cover({wide=false}) {
  return <AbsoluteFill className={wide?'cover cover-wide':'cover'}>
    <div className="cover-sky" aria-hidden="true">
      <div className="cover-orbits"/>
      <i className="cover-star cover-star-large"/><i className="cover-star cover-star-small"/>
    </div>
    <div className="cover-copy">
      <Img src={staticFile('brand.png')} className="cover-mark" alt=""/>
      <h1>北极星打卡</h1>
      <p>记下投入，<br className="cover-break"/>看见积累。</p>
    </div>
    {/* The secondary layer is a close-up of a real app chart, paired with the complete app home. */}
    <div className="cover-product" aria-hidden="true">
      <div className="cover-chart">
        <Img src={staticFile('html-ui/distribution.jpg')} alt=""/>
      </div>
      <div className="cover-phone">
        <Img src={staticFile('html-ui/exercise-success.jpg')} alt=""/>
      </div>
    </div>
  </AbsoluteFill>;
}
