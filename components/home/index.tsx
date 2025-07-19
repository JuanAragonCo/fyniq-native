import { useProfileQ } from "@/modules/profile/hooks/query";
import { H1, P } from "../common/ui/Typography";
import { SafeAreaView } from "react-native-safe-area-context";

export function HomePage() {
  const { profile } = useProfileQ();
  return (
    <SafeAreaView className="p-4">
      <H1 className="text-center">Households home</H1>
      <P>{JSON.stringify(profile)}</P>
    </SafeAreaView>
  );

}
