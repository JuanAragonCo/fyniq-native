import { useState } from "react";
import { useTranslation } from "react-i18next";
import Feather from "@expo/vector-icons/Feather";
import { Pressable, View } from "react-native";
import ColorPickerWrapper, { HSLSaturationSlider, LuminanceSlider, Panel2 } from 'reanimated-color-picker';
import { appStyle } from '@/modules/common/consts/style';

const palette = {
  green: "#43ad4d", blue: "#2395f6", amber: "#ffbd00", orange: "#ff7040",
  purple: "#713cbe", violet: "#a725ac", lime: "#70ed28", pink: "#ed69fc",
  red: "#ef445b", teal: "#16877e", slate: "#475369", brown: "#a86b42",
};

export interface ColorPickerProps {
  value: string;
  onChange: (newValue: string) => void;
}
export function ColorPicker({value, onChange} : ColorPickerProps) {
  const { t } = useTranslation("common", { keyPrefix: "colors" });
  const [custom, setCustom] = useState(false);
  return (
    <View className="gap-md">
      <View className="flex-row flex-wrap">
        {Object.entries(palette).map(([name, color]) => {
          const selected = color === value;
          return (
            <Pressable key={color} accessibilityRole="button" accessibilityLabel={t(name)}
              accessibilityState={{selected}} onPress={() => { setCustom(false); onChange(color); }}
              className="w-12 h-12 items-center justify-center">
              <View className={selected ? "rounded-full border-2 border-primary p-xs" : ""}>
                <View style={{backgroundColor: color}} className="rounded-full w-8 h-8" />
              </View>
            </Pressable>
          );
        })}
        <Pressable accessibilityLabel={t("custom")} accessibilityRole="button"
          accessibilityState={{expanded: custom}} onPress={() => setCustom(!custom)}
          className="w-12 h-12 items-center justify-center">
          <View className="w-8 h-8 rounded-full items-center justify-center" style={{backgroundColor: value}}>
            <Feather name="sliders" size={18} color="white" />
          </View>
        </Pressable>
      </View>
      {custom && <ColorPickerWrapper value={value} onCompleteJS={color => onChange(color.hsl)} style={{ gap: appStyle.spacing.sm }}>
        <Panel2 />
        <LuminanceSlider />
        <HSLSaturationSlider />
      </ColorPickerWrapper>}
    </View>

  );
}
