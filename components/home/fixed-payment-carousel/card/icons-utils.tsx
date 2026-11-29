/* eslint-disable react/display-name */
import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

type InferName<T> = T extends React.ElementType<infer P> ? P extends { name: infer N } ? N : never : never;

export const feather = (name: InferName<typeof Feather>) => ({ color = 'white' }: { color?: string } = {}) => <Feather name={name} color={color} size={18} />
export const material = (name: InferName<typeof MaterialCommunityIcons>) => ({ color = 'white' }: { color?: string } = {}) => <MaterialCommunityIcons name={name} color={color} size={18} />
export const awesome = (name: string) => ({ color = 'white' }: { color?: string } = {}) => <FontAwesome6 name={name} color={color} size={18} />
