import { BackHeader, BackHeaderProps } from './header';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getHeaderHeight, Header } from '../header';
import Animated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { View, useWindowDimensions } from 'react-native';
import { ScrollShadow } from '../scroll-shadow';

interface BackLayoutProps extends BackHeaderProps {
  children?: React.ReactNode;
  summaryHeight?: number;
}

/**
 * Layout container a header with a back button
 */
export function BackLayout({ children, summaryHeight, ...headerProps }: BackLayoutProps) {

  const { fontScale } = useWindowDimensions();
  const extraHeight = headerProps.caption ? Math.max(10, Math.ceil(fontScale * 56) - 49) : 0;
  const insets = useSafeAreaInsets();
  const scrollProgress = useSharedValue(0);
  const logoHeight = getHeaderHeight(0);
  // Rest with the summary fully visible or fully behind the pinned title.
  const stops = summaryHeight ? [0, logoHeight, logoHeight + summaryHeight] : undefined;

  const handleScroll = useAnimatedScrollHandler(event => {
    scrollProgress.value = event.contentOffset.y;
  })

  return (
    <View className='flex-1'>
      <Header stickyTitle={!!headerProps.caption} extraHeight={extraHeight} subComponent={() => <BackHeader {...headerProps}/>} paddingTop={insets.top} progress={scrollProgress} />
      <ScrollShadow progress={scrollProgress} />
      <Animated.ScrollView
        scrollEventThrottle={16}
        snapToOffsets={stops}
        snapToEnd={!stops}
        style={{ marginBottom: insets.bottom }}
        contentContainerStyle={{
          paddingTop: getHeaderHeight(insets.top, true) + extraHeight,
          paddingBottom: stops ? logoHeight : 16,
        }}
        onScroll={handleScroll}
        className="flex-1"
      >
        {children}
      </Animated.ScrollView>
    </View>

  );
}
