import React from 'react';
import {Composition} from 'remotion';
import {StudioIntro} from './StudioIntro';

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="StudioIntro"
        component={StudioIntro}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          eyebrow: 'STUDIO VIDEO',
          title: 'Make something\nunforgettable.',
          subtitle: 'Remotion × GSAP × HyperFrames',
        }}
      />
    </>
  );
};
