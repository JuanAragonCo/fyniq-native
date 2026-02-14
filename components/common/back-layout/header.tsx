import Entypo from "@expo/vector-icons/Entypo";
import { Pressable, View } from "react-native";
import { H2 } from "../ui/Typography";
import { useRouter } from "expo-router";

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
      <Pressable onPress={defaultBack} className="bg-whiteCard w-[45] h-[45] rounded-full justify-center items-center">
        <Entypo size={18} color="white" name="chevron-left" />
      </Pressable>
      <H2 className="flex-1 text-center align-middle p-0">
        {title}
      </H2>
    </View>
  );
}
