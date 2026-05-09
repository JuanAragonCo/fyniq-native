/* eslint-disable react/display-name */
import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

type InferName<T> = T extends React.ElementType<infer P> ? P extends { name: infer N } ? N : never : never;

export const feather = (name: InferName<typeof Feather>) => () => <Feather name={name} color="white" size={18} />
export const material = (name: InferName<typeof MaterialCommunityIcons>) => () => <MaterialCommunityIcons name={name} color="white" size={18} />
export const awesome = (name: string) => () => <FontAwesome6 name={name} color="white" size={18} />
