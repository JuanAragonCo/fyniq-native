import { ImageBackground } from 'react-native';
import PurpleBackground from '../../../assets/images/purple_bg.png';
import { twMerge } from 'tailwind-merge';

interface BgProps {
  children?: React.ReactNode;
  className?: string;
}


/**
 * Common Background component
 */
export function Bg({children, className}: BgProps) {
  return (
    <ImageBackground resizeMode='cover' source={PurpleBackground} className={twMerge(className, 'flex-1')}>
      {children}
    </ImageBackground>
  );
}
