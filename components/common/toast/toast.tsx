import { BaseToast, BaseToastProps, ErrorToast } from "react-native-toast-message";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

function ErrorToastView(props: BaseToastProps) {
  const { colors } = useAppTheme();
  return <ErrorToast {...props} style={{ backgroundColor: themeColorValue(colors.inputBackground), borderLeftColor: themeColorValue(colors.danger) }} text1Style={{ color: themeColorValue(colors.foreground) }} text2Style={{ color: themeColorValue(colors.foreground) }} />;
}

function SuccessToastView(props: BaseToastProps) {
  const { colors } = useAppTheme();
  return <BaseToast {...props} text1Style={{ color: themeColorValue(colors.foreground) }} text2Style={{ color: themeColorValue(colors.foreground) }} style={{ backgroundColor: themeColorValue(colors.inputBackground), borderLeftColor: colors.accentColor }} />;
}

export const toastConfig = {
  error: (props: BaseToastProps) => <ErrorToastView {...props} />,
  success: (props: BaseToastProps) => <SuccessToastView {...props} />,
}
