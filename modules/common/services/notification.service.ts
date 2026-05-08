import Toast from "react-native-toast-message";

interface Notification {
  text1?: string;
  text2?: string;
}

class NotificationService {

  error(not: Notification) {
    Toast.show({
      type: 'error',
      text1: not.text1,
      text2: not.text2,
    })
  }

  success(not: Notification) {
    Toast.show({
      type: 'success',
      text1: not.text1,
      text2: not.text2,
    })
  }


}

export const notificationService = new NotificationService();
