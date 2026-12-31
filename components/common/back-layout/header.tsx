import { View } from "react-native";
import { H2, Small } from "../ui/Typography";
import { useRouter } from "expo-router";
import { BackButton } from "./back-button";
import { CustomButton } from "./custom-button";
import { IconName } from "@/modules/common/utils/types";
import Entypo from "@expo/vector-icons/Entypo";

export interface BackHeaderProps {
  title: string;
  caption?: string;
  customButtonPress?: () => void;
  customButtonIcon?: IconName<typeof Entypo>;
  showMarker?: boolean;
}
export function BackHeader({
  title, caption,
  customButtonPress,
  customButtonIcon,
  showMarker
}: BackHeaderProps) {

  const router = useRouter();

  const defaultBack = () => {
    router.back();
  }

  return (
    <View className="flex-row items-center px-card min-h-[49px]">
      <View className="flex-1 items-center mx-[40px] justify-center">
        {caption && <Small numberOfLines={1} className="text-muted-foreground">{caption}</Small>}
        <H2 numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} className="text-center">{title}</H2>
      </View>
      <BackButton onPress={defaultBack} />
      {customButtonPress && customButtonIcon && (
        <CustomButton showMarker={showMarker} icon={customButtonIcon} onPress={customButtonPress} />
      )}
    </View>
  );
}
