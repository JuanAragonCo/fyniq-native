import { Logo } from "../logo";
import { View } from 'react-native';

export function Header() {
  return (
    <View className="justify-center items-center">
      <Logo size={48} />
    </View>
  );
}
