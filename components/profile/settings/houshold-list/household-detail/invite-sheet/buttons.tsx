import { View } from 'react-native';
import { Pressable } from 'react-native-gesture-handler';
import OctIcons from '@expo/vector-icons/Octicons';
import FeatherIcon from '@expo/vector-icons/Feather';
import { Large } from '@/components/common/ui/Typography';
import { useTranslation } from 'react-i18next';
import { cn } from "@/lib/utils";
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';
import { notificationService } from '@/modules/common/services/notification.service';

interface ButtonProps {
  icon: React.FunctionComponent;
  label: string;
  onPress?: () => void;
}
function Button({ icon: Icon, label, onPress }: ButtonProps) {
  return (
    <Pressable onPress={onPress}>
      {({pressed}) => (
        <View className={cn("flex-1 flex items-center gap-sm py-card px-lg rounded-md", pressed && "bg-[#00000030]")}>
          <Icon />
          <Large>{label}</Large>
        </View>
      )}
    </Pressable>
  );

}

interface ButtonsProps {
  size: number;
  url: string;
}

export function Buttons({ size, url }: ButtonsProps) {
  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })

  const handleCopyLink = () => {
    console.log({url})
    Clipboard.setString(url);
    notificationService.success({
      text1: t('urlCopied'),
      text2: t('invitationCopied')
    })
  }

  const handleShare = () => {
    Share.open({url})
  }


  return (
    <View style={{ width: size }} className="mx-auto flex flex-row gap-card justify-center">
      <Button onPress={handleCopyLink} icon={() => <OctIcons color="white" size={26} name="link" />} label={t('copy')} />
      <Button onPress={handleShare} icon={() => <FeatherIcon name="share" color="white" size={26} />} label={t('share')} />
    </View>
  );
}
