import { getHeaderHeight, Header } from "../common/header";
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
import { useQueryClient } from "@tanstack/react-query";
import { authService } from "@/modules/auth/service";
import { useRouter } from "expo-router";
import { LevelDescription } from "./level-description";
import { useRef } from "react";
import BottomSheet from "@gorhom/bottom-sheet";
import { EditProfileSheet } from "./edit-profile-sheet";
import { ThemeSettingsSheet } from "./settings/theme-settings-sheet";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

export function Profile() {
  const { colors } = useAppTheme();
  const { t } = useTranslation('common', { keyPrefix: 'profile' })
  const insets = useSafeAreaInsets();
  const scrollProgress = useSharedValue(0);
  const levelRef = useRef<BottomSheet>(null);
  const editProfileRef = useRef<BottomSheet>(null);
  const themeSettingsRef = useRef<BottomSheet>(null);

  const client = useQueryClient();
  const router = useRouter();

  const handleLogout = () => {
    authService.logOut({
      cleanState: () => {
        client.clear()
        router.replace('/unauth/login')

      }
    });
  }

  const handleScroll = useAnimatedScrollHandler(event => {
    scrollProgress.value = event.contentOffset.y
  })

  return (
    <View className="flex-1">
      <Header progress={scrollProgress} paddingTop={insets.top} />
      <Animated.ScrollView
        onScroll={handleScroll}
        contentContainerStyle={{ paddingTop: getHeaderHeight(insets.top) }}
        contentContainerClassName="gap-card"
      >
        <ProfilePicture onEdit={() => editProfileRef.current?.expand()} />
        <LevelCard showDetails={() => levelRef.current?.expand()} />
        <Settings onOpenTheme={() => themeSettingsRef.current?.expand()} />
        <View className="px-card">
          <Button onPress={handleLogout} className="flex-row items-center gap-sm" variant="destructive">
            <SignOutIcon color={themeColorValue(colors.destructive)} />
            <Text className="text-destructive">{t('signOut')}</Text>
          </Button>
        </View>
        <View className="w-full h-[150]" />
      </Animated.ScrollView>
      <LevelDescription onClose={() => levelRef.current?.close()} ref={levelRef} />
      <EditProfileSheet ref={editProfileRef} onClose={() => editProfileRef.current?.close()} />
      <ThemeSettingsSheet ref={themeSettingsRef} />
    </View>
  )
}
