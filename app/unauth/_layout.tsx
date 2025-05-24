import { Stack } from "expo-router";

export default function UnauthLayout() {
  return (
    <Stack initialRouteName="login" screenOptions={{headerShown: false}}>
      <Stack.Screen name="login" />
    </Stack>
  );

}
