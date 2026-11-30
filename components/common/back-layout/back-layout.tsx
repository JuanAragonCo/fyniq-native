import { BackHeader, BackHeaderProps } from './header';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getHeaderHeight, Header } from '../header';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { View } from 'react-native';
import { ScrollShadow } from '../scroll-shadow';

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
    <View className='flex-1'>
      <Header subComponent={() => <BackHeader {...headerProps}/>} paddingTop={insets.top} progress={scrollProgress} />
      <ScrollShadow progress={scrollProgress} />
      <Animated.ScrollView contentContainerStyle={{ paddingTop: getHeaderHeight(insets.top, true) }} onScroll={handleScrolll} className="flex-1">
        {children}
      </Animated.ScrollView>
    </View>

  );
}
