import Toast from 'react-native-toast-message';

interface NotificationOptions {
  duration?: number;
}

export function useNotification() {
  const showSuccess = (message: string, title = 'Sucesso', opts?: NotificationOptions) => {
    Toast.show({
      type: 'success',
      text1: title,
      text2: message,
      visibilityTime: opts?.duration ?? 3000,
      position: 'top',
    });
  };

  const showError = (message: string, title = 'Erro', opts?: NotificationOptions) => {
    Toast.show({
      type: 'error',
      text1: title,
      text2: message,
      visibilityTime: opts?.duration ?? 4000,
      position: 'top',
    });
  };

  const showInfo = (message: string, title = 'Informação', opts?: NotificationOptions) => {
    Toast.show({
      type: 'info',
      text1: title,
      text2: message,
      visibilityTime: opts?.duration ?? 3000,
      position: 'top',
    });
  };

  const hide = () => Toast.hide();

  return { showSuccess, showError, showInfo, hide };
}
