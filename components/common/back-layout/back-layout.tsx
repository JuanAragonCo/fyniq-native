import { BackHeader, BackHeaderProps } from './header';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../header';
import Animated, { useSharedValue } from 'react-native-reanimated';

interface BackLayoutProps extends BackHeaderProps {
  children?: React.ReactNode;
}

/**
 * Layout container a header with a back button
 */
export function BackLayout({ children, ...headerProps }: BackLayoutProps) {

  const insets = useSafeAreaInsets();
  const scrollProgress = useSharedValue(0)

  return (
    <Animated.ScrollView className="flex-1" stickyHeaderIndices={[0, 1]}>
      <Header paddingTop={insets.top} progress={scrollProgress} />
      <BackHeader {...headerProps} />
      {children}
    </Animated.ScrollView>

  );
}
