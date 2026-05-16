import { Stack } from "expo-router";

export default function DashboardLayout() {
  return <Stack initialRouteName="main" screenOptions={{headerShown: false}} />
}
