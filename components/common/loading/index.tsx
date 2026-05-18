import { ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function Loading() {

  return (
    <SafeAreaView className="flex-1 justify-center items-center">
      <ActivityIndicator />
    </SafeAreaView>
  );

}
