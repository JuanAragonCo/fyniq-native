import { usePathname } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/common/ui/Text';

export default function NotFoundScreen() {
  const segments = usePathname();

  return (
    <SafeAreaView>
      <Text>Not found</Text>
      <Text>{segments}</Text>
    </SafeAreaView>

  );
}
