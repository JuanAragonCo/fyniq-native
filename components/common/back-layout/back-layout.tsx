import { BackHeader, BackHeaderProps } from './header';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../header';
import Animated, { useAnimatedReaction, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

interface BackLayoutProps extends BackHeaderProps {
  children?: React.ReactNode;
}

/**
 * Layout container a header with a back button
 */
export function BackLayout({ children, ...headerProps }: BackLayoutProps) {

  const insets = useSafeAreaInsets();
  const scrollProgress = useSharedValue(0)

  const handleScrolll = useAnimatedScrollHandler(event => {
    scrollProgress.value = event.contentOffset.y;
  })

  return (
    <Animated.ScrollView onScroll={handleScrolll} className="flex-1" stickyHeaderIndices={[0]}>
      <Header subComponent={() => <BackHeader {...headerProps}/>} paddingTop={insets.top} progress={scrollProgress} />
      {children}
    </Animated.ScrollView>

  );
}
