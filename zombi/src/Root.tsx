import {Composition} from 'remotion';
import {ZombiTurkiye} from './ZombiTurkiye';
import {FPS, DURATION_FRAMES} from './lib/config';

export const Root: React.FC = () => (
  <Composition
    id="ZombiTurkiye"
    component={ZombiTurkiye}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
