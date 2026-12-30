import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const palette = {
  ink: '#f4f1ea',
  muted: '#a9a69e',
  accent: '#ff5c35',
  dark: '#11110f',
};

export const StudioIntro = ({eyebrow, title, subtitle}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const intro = spring({frame, fps, config: {damping: 200}});
  const progress = interpolate(frame, [0, 300], [0, 100], {extrapolateRight: 'clamp'});
  const glow = interpolate(frame, [0, 150, 300], [0.2, 0.55, 0.2]);

  return (
    <AbsoluteFill style={{backgroundColor: palette.dark, color: palette.ink, fontFamily: 'Arial, sans-serif', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(circle at 75% 30%, rgba(255,92,53,${glow}) 0%, rgba(255,92,53,0) 38%), linear-gradient(135deg, #11110f 0%, #1d1b18 100%)`}} />
      <div style={{position: 'absolute', inset: 64, border: '1px solid rgba(244,241,234,0.16)', transform: `scale(${0.94 + intro * 0.06})`, opacity: intro}} />
      <div style={{position: 'absolute', left: 112, top: 104, fontSize: 22, letterSpacing: 6, color: palette.accent, opacity: intro}}>{eyebrow}</div>
      <div style={{position: 'absolute', left: 112, top: 270, width: 1200, transform: `translateY(${(1 - intro) * 50}px)`, opacity: intro}}>
        <div style={{fontSize: 124, lineHeight: 0.96, fontWeight: 700, letterSpacing: -7, whiteSpace: 'pre-line'}}>{title}</div>
        <div style={{marginTop: 46, fontSize: 28, letterSpacing: 1, color: palette.muted}}>{subtitle}</div>
      </div>
      <div style={{position: 'absolute', left: 112, right: 112, bottom: 94, display: 'flex', alignItems: 'center', gap: 28, opacity: intro}}>
        <div style={{height: 4, flex: 1, backgroundColor: 'rgba(244,241,234,0.2)'}}>
          <div style={{height: '100%', width: `${progress}%`, backgroundColor: palette.accent}} />
        </div>
        <div style={{fontSize: 18, letterSpacing: 2, color: palette.muted}}>00:{String(Math.min(10, Math.floor(frame / 30))).padStart(2, '0')}</div>
      </div>
    </AbsoluteFill>
  );
};
