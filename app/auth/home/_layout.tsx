import { NativeTabs, Label, Icon } from 'expo-router/unstable-native-tabs';

export default function HomeLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="dashboard">
        <Icon sf="house.fill" drawable='custom_android_drawable'/>
        <Label>Home</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Icon sf="person" drawable='custom_android_drawable'/>
        <Label>Profile</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
