import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Film, FPS, total} from './film.jsx';
import {Cover} from './cover.jsx';

// Both canvases share the timeline when they are opened in the editing studio.
registerRoot(() => <>
  <Composition id="PolarisFilm" component={Film} width={1080} height={1920}
    fps={FPS} durationInFrames={total} defaultProps={{bgm:true,wide:false}}/>
  <Composition id="PolarisFilmWide" component={Film} width={1920} height={1080}
    fps={FPS} durationInFrames={total} defaultProps={{bgm:true,wide:true}}/>
  {/* The exported artwork and the browser poster are produced by the same layout. */}
  <Composition id="PolarisCover" component={Cover} width={1080} height={1920}
    fps={FPS} durationInFrames={1} defaultProps={{wide:false}}/>
  <Composition id="PolarisCoverWide" component={Cover} width={1920} height={1080}
    fps={FPS} durationInFrames={1} defaultProps={{wide:true}}/>
</>);
