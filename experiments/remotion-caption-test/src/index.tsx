import React from 'react';
import {Video} from '@remotion/media';
import {staticFile, registerRoot, Composition, AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';
const words = Array.from({length: 150}, (_, i) => ({text: ['THIS','IS','HOW','YOU','GROW','FAST','ON','REELS'][i%8], start: i*12}));
const Cap: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const idx = Math.floor(f/12); const page = words.slice(Math.floor(idx/3)*3, Math.floor(idx/3)*3+3);
  return <AbsoluteFill style={{justifyContent:'center',alignItems:'center'}}>{process.env.REMOTION_BG? null:null}<AbsoluteFill><Video src={staticFile('bg.mp4')} style={{filter:'grayscale(1) contrast(1.2)'}}/></AbsoluteFill>
    <div style={{display:'flex',gap:24,marginTop:900}}>{page.map((w,i)=>{
      const s = spring({frame: f-w.start, fps, config:{damping:12}});
      const active = f>=w.start && f<w.start+12;
      return <span key={i} style={{fontFamily:'sans-serif',fontWeight:900,fontSize:110,color: active?'#ff2a2a':'white',
        transform:`scale(${interpolate(s,[0,1],[0.6,1])})`, WebkitTextStroke:'6px black',
        textShadow: active? '0 0 30px rgba(255,40,40,0.9), 0 0 60px rgba(255,0,0,0.6)':'0 6px 12px rgba(0,0,0,0.7)',
        background: active? 'linear-gradient(180deg,#ff8080,#c00000)':undefined, WebkitBackgroundClip: active?'text':undefined}}>{w.text}</span>})}</div>
  </AbsoluteFill>;
};
const Root = () => <Composition id="Cap" component={Cap} durationInFrames={1800} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
