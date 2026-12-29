import { View } from "react-native";
import { Image } from 'expo-image';
import { H3 } from "../common/ui/Typography";
import { Button } from "../common/ui/Button";
import { useTranslation } from "react-i18next";
import { Text } from "../common/ui/Text";
import { useExpProfileQ } from "@/modules/profile/hooks/query/experience-profile";
import { appStyle } from "@/modules/common/consts/style";

interface ProfilePictureProps {
  onEdit: () => void;
}
export function ProfilePicture({onEdit}: ProfilePictureProps) {

  const { t } = useTranslation('common', { keyPrefix: 'profile' })
  const { profileExp } = useExpProfileQ();

  if (!profileExp) return null;

  return (
    <View className="items-center gap-sm px-card">
      <Image style={{ width: appStyle.size.avatar, height: appStyle.size.avatar, borderRadius: appStyle.radius.avatar }} source={"https://i.pinimg.com/736x/2c/2e/50/2c2e5079ec1394e61195bd3ee9c838bc.jpg" }/>
      <H3>{profileExp.user.firstName} {profileExp.user.lastName}</H3>
      <Button onPress={onEdit} variant="outline">
        <Text>
          {t('editProfile')}
        </Text>
      </Button>
    </View>
  );
}
