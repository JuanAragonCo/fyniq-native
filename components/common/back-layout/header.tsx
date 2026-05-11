import Entypo from "@expo/vector-icons/Entypo";
import { Pressable, View } from "react-native";
import { H2 } from "../ui/Typography";
import { useRouter } from "expo-router";
import { BackButton } from "./back-button";

export interface BackHeaderProps {
  title: string;
}
export function BackHeader({ title }: BackHeaderProps) {

  const router = useRouter();


  const defaultBack = () => {
    router.back();
  }

  return (
    <View className="flex-row items-center px-4 pb-2">
      <BackButton onPress={defaultBack} />
      <H2 className="flex-1 text-center align-middle p-0">
        {title}
      </H2>
    </View>
  );
}
