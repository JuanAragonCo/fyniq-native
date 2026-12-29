import { NativeTabs } from 'expo-router/native-tabs';
import { useTranslation } from 'react-i18next';
import { themeColorValue } from '@/modules/common/theme/themes';
import { useAppTheme } from '@/modules/common/theme/use-app-theme';

export default function HomeLayout() {
  const { t } = useTranslation('common', { keyPrefix: 'common' });
  const { colors } = useAppTheme();
  const foreground = themeColorValue(colors.foreground);
  const tint = themeColorValue(colors.accentColor);

  return (
    <NativeTabs
      labelStyle={{
        color: foreground,
      }}
      tintColor={tint}
    >
      <NativeTabs.Trigger
        name="dashboard"
      >
        <NativeTabs.Trigger.Icon sf={{ default: "dollarsign.circle", selected: "dollarsign.circle.fill" }} drawable='custom_android_drawable' />
        <NativeTabs.Trigger.Label hidden>{t('dashboard')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon sf={{ default: "gearshape", selected: "gearshape.fill" }} drawable='custom_android_drawable' />
        <NativeTabs.Trigger.Label hidden>{t('settings')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
