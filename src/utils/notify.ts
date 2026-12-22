import { Alert, Platform } from 'react-native';

/** A simple message box that also works on web (where Alert.alert does nothing). */
export function notify(title: string, message?: string) {
  if (Platform.OS === 'web') window.alert(message ? `${title}\n\n${message}` : title);
  else Alert.alert(title, message);
}
