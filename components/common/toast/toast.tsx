import { BG_INPUT } from "@/modules/common/consts/colors";
import { BaseToastProps, ErrorToast } from "react-native-toast-message";

export const toastConfig = {

  error: (props: BaseToastProps) => (
    <ErrorToast
      {...props}
      style={{ backgroundColor: BG_INPUT, borderLeftColor: '#dc2828' }}
      text1Style={{ color: '#fff' }}
      text2Style={{ color: '#fff' }}
    />
  )

}
