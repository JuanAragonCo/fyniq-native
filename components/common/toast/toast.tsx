import { BaseToastProps, ErrorToast } from "react-native-toast-message";

export const toastConfig = {

  error: (props: BaseToastProps) => (
    <ErrorToast
      {...props}
      style={{ backgroundColor: '#3c365c', borderLeftColor: '#dc2828' }}
      text1Style={{ color: '#fff' }}
      text2Style={{ color: '#fff' }}
    />
  )

}
