import { usePathname } from 'expo-router';
import { Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NotFoundScreen() {
  const segments = usePathname();

  return (
    <SafeAreaView>
      <Text>Not found</Text>
      <Text>{segments}</Text>
    </SafeAreaView>

  );
}
