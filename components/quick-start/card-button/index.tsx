import { H2, P } from "@/components/common/ui/Typography";
import { TouchableOpacity, View } from "react-native";

interface CardButtonProps {
  label: string;
  icon: () => React.ReactNode;
  description: string;
  onPress: () => void;
}
export function CardButton({ label, icon, description, onPress }: CardButtonProps) {

  const Icon = icon;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} className="w-full h-80 flex-col justify-center items-center border border-input bg-neutral-50 rounded-2xl gap-4">
      <Icon />
      <View>
        <H2 className="text-center">{label}</H2>
        <P className="text-gray-400 text-center">{description}</P>
      </View>
    </TouchableOpacity>
  );

}
