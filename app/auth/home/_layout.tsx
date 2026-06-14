import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useTranslation } from 'react-i18next';
import { DynamicColorIOS } from 'react-native';

export default function HomeLayout() {

  const { t } = useTranslation('common', { keyPrefix: 'common' });


  return (
    <NativeTabs
      labelStyle={{
        color: DynamicColorIOS({
          dark: 'white',
          light: 'black'
        })
      }}
      tintColor={DynamicColorIOS({
        dark: 'white',
        light: 'black'
      })}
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
