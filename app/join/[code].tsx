import { Redirect, useLocalSearchParams } from "expo-router";

export default function RootJoinScreen() {
  const {code} = useLocalSearchParams();

  return (
    <Redirect href={`/auth/join/${code}` }/>
  );
}
