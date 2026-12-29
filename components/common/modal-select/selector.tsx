import { Pressable, View } from "react-native";
import { H4 } from "../ui/Typography";
import EntypoIcon from '@expo/vector-icons/Entypo';
import { useSelectorState } from "./state";
import { logger } from "@/modules/common/services/logger.service";
import { useEffect } from "react";

interface SelectorProps {
  id: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
}
export function Selector({id, value, onChange, options}: SelectorProps) {

  const refMap = useSelectorState(s => s.refMap);
  const setChange = useSelectorState(s => s.setChange);
  const setVals = useSelectorState(s => s.setValues);

  useEffect(() => {
    setChange(id, onChange)
  }, [onChange, id, setChange]);

  useEffect(() => {
    setVals(id, options);
  }, [setVals, options, id]);

  const handleOpen = () => {
    const r = refMap[id];
    if (!r) return logger.error(`${id} is not defined`)
    r.current?.expand();
  }


  return (
    <Pressable onPress={handleOpen}>
      {({pressed}) => (
        <View className={`${pressed ? "bg-whiteCard" : "bg-background"} flex-row items-center gap-sm py-sm px-card rounded-3xl`}>
          <H4>{value}</H4>
          <EntypoIcon name="chevron-down" size={24}/>
        </View>
      )}
    </Pressable>
  );
}
