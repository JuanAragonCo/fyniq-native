import { View } from 'react-native';
import { Pressable } from 'react-native-gesture-handler';
import OctIcons from '@expo/vector-icons/Octicons';
import FeatherIcon from '@expo/vector-icons/Feather';
import { Large } from '@/components/common/ui/Typography';
import { useTranslation } from 'react-i18next';
import { twMerge } from 'tailwind-merge';

interface ButtonProps {
  icon: React.FunctionComponent;
  label: string;
}
function Button({ icon: Icon, label }: ButtonProps) {
  return (
    <Pressable>
      {({pressed}) => (
        <View className={twMerge("flex-1 flex items-center gap-2 py-4 px-6 rounded-md", pressed && "bg-[#00000030]")}>
          <Icon />
          <Large>{label}</Large>
        </View>
      )}
    </Pressable>
  );

}

interface ButtonsProps {
  size: number;
}

export function Buttons({ size }: ButtonsProps) {
  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })

  return (
    <View style={{ width: size }} className="mx-auto flex flex-row gap-4 justify-center">
      <Button icon={() => <OctIcons color="white" size={26} name="link" />} label={t('copy')} />
      <Button icon={() => <FeatherIcon name="share" color="white" size={26} />} label={t('share')} />
    </View>
  );
}
