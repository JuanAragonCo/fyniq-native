import { Header } from "../common/header";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { ProfilePicture } from "./profile-picture";
import { LevelCard } from "./level-card";
import { Settings } from "./settings";
import { Button } from "../common/ui/Button";
import { Text } from "../common/ui/Text";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import SignOutIcon from "../common/icons/sign-out";

export function Profile() {
  const { t } = useTranslation('common', { keyPrefix: 'profile' })
  const insets = useSafeAreaInsets();
  const scrollProgress = useSharedValue(0);

  const handleScroll = useAnimatedScrollHandler(event => {
    scrollProgress.value = event.contentOffset.y
  })

  return (
    <Animated.ScrollView onScroll={handleScroll} contentContainerClassName="gap-4" stickyHeaderIndices={[0]}>
      <Header progress={scrollProgress} paddingTop={insets.top} />
      <ProfilePicture />
      <LevelCard />
      <Settings />
      <View className="px-4">
        <Button className="flex-row items-center gap-2" variant="destructive">
          <SignOutIcon />
          <Text>{t('signOut')}</Text>
        </Button>
      </View>
      <View className="w-full h-[150]" />
    </Animated.ScrollView>
  )
}
