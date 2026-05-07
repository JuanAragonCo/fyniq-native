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
    <View style={{backgroundColor: '#09021f'}} className={twMerge(['flex-1', className])}>
      {children}
    </View>
  );
}
