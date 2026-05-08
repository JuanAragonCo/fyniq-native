import { BG_DARK } from '@/modules/common/consts/colors';
import { View } from 'react-native';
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
    <View style={{backgroundColor: BG_DARK}} className={twMerge(['flex-1', className])}>
      {children}
    </View>
  );
}
