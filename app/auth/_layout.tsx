import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
  <Stack initialRouteName="home" screenOptions={{headerShown: false}}>
      <Stack.Screen name="home" />
    </Stack>
  );
}
