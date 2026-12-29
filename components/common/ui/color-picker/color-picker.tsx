import { View } from "react-native";
import ColorPickerWrapper, { HSLSaturationSlider, LuminanceSlider, Panel2 } from 'reanimated-color-picker';
import { appStyle } from '@/modules/common/consts/style';

export interface ColorPickerProps {
  value: string;
  onChange: (newValue: string) => void;
}
export function ColorPicker({value, onChange} : ColorPickerProps) {
  return (
    <View>
      <ColorPickerWrapper value={value} onCompleteJS={color => onChange(color.hsl)} style={{ gap: appStyle.spacing.sm }}>
        <Panel2 />
        <LuminanceSlider />
        <HSLSaturationSlider />
      </ColorPickerWrapper>
    </View>

  );
}
