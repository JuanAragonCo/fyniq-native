import { View } from "react-native";
import { Image } from 'expo-image';
import { H3 } from "../common/ui/Typography";
import { Button } from "../common/ui/Button";
import { useTranslation } from "react-i18next";
import { Text } from "../common/ui/Text";

export function ProfilePicture() {

  const { t } = useTranslation('common', { keyPrefix: 'profile' })

  return (
    <View className="items-center gap-2 px-4">
      <Image style={{ width: 100, height: 100, borderRadius: 50}} source="https://i.pinimg.com/736x/2c/2e/50/2c2e5079ec1394e61195bd3ee9c838bc.jpg" />
      <H3>Juan Aragon</H3>
      <Button variant="outline">
        <Text>
          {t('editProfile')}
        </Text>
      </Button>
    </View>
  );
}
