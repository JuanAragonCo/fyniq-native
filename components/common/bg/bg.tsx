import { View } from 'react-native';
import { cn } from "@/lib/utils";
import { useAppTheme } from '@/modules/common/theme/use-app-theme';
import { themeColorValue } from '@/modules/common/theme/themes';

interface BgProps {
  children?: React.ReactNode;
  className?: string;
}


/**
 * Common Background component
 */
export function Bg({children, className}: BgProps) {
  const { colors } = useAppTheme();
  return (
    <View style={{backgroundColor: themeColorValue(colors.backgroundDark)}} className={cn(['flex-1', className])}>
      {children}
    </View>
  );
}
