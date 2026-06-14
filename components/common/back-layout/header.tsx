import { View } from "react-native";
import { H2 } from "../ui/Typography";
import { useRouter } from "expo-router";
import { BackButton } from "./back-button";
import { CustomButton } from "./custom-button";
import { IconName } from "@/modules/common/utils/types";
import Entypo from "@expo/vector-icons/Entypo";

export interface BackHeaderProps {
  title: string;
  customButtonPress?: () => void;
  customButtonIcon?: IconName<typeof Entypo>;
  showMarker?: boolean;
}
export function BackHeader({
  title,
  customButtonPress,
  customButtonIcon,
  showMarker
}: BackHeaderProps) {

  const router = useRouter();

  const defaultBack = () => {
    router.back();
  }

  return (
    <View className="flex-row items-center px-4 py-2 h-[49]">
      <H2 className="flex-1 text-center align-middle">
        {title}
      </H2>
      <BackButton onPress={defaultBack} />
      {customButtonPress && customButtonIcon && (
        <CustomButton showMarker={showMarker} icon={customButtonIcon} onPress={customButtonPress} />
      )}
    </View>
  );
}
