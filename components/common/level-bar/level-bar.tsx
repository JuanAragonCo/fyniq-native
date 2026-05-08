import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { View } from 'react-native';
import { P } from '../ui/Typography';

const DEFAULT_HEIGHT = 32;
const DEFAULT_PADDING = 2;

const COLORS = ['#BA32ED33', '#3086FF33'] as const
const COLORS2 = ['#BA32ED', '#3086FF'] as const

const width = '100%'

interface LevelBarProps {
  height?: number;
  padding?: number;
  progress: number;
  level: number
}
export function LevelBar({ height = DEFAULT_HEIGHT, padding = DEFAULT_PADDING, progress, level }: LevelBarProps) {

  const [w, setW] = useState(0);

  const barWidth = Math.max(w * progress, 28);

  return (
    <LinearGradient onLayout={e => setW(e.nativeEvent.layout.width)} style={{ borderRadius: height / 2, height, padding, width }} start={[0, 0.5]} end={[1, 0.5]} colors={COLORS}>
      <LinearGradient
        style={{ width: barWidth, height: height - 2 * padding, borderRadius: (height - 2 * padding) / 2 }}
        colors={COLORS2}
        start={[0, 0.5]}
        end={[1, 0.5]}
      />
      <View
        style={{ left: padding * 2, width: height - 4 * padding, height: height - 4 * padding, top: padding * 2 }}
        className='bg-[#ffffff60] rounded-full absolute justify-center items-center'>
        <P style={{color: COLORS2[0]}} className='font-bold'>{level}</P>
      </View>
      <View
        style={{ right: padding * 2, width: height - 4 * padding, height: height - 4 * padding, top: padding * 2 }}
        className='rounded-full border border-[#3086FF] absolute justify-center items-center'>
        <P className='font-bold'>{level + 1}</P>
      </View>
    </LinearGradient>
  );
}
