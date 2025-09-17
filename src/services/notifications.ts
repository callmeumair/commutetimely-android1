import notifee, {
  AndroidImportance,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import {Platform} from 'react-native';

const COMMUTE_CHANNEL_ID = 'commute-channel';

export async function initializeNotifications(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await notifee.requestPermission();

  await notifee.createChannel({
    id: COMMUTE_CHANNEL_ID,
    name: 'Commute Alerts',
    importance: AndroidImportance.HIGH,
    sound: 'default',
  });

  await messaging()
    .registerDeviceForRemoteMessages()
    .catch(() => undefined);
}

export async function scheduleLeaveNotification(options: {
  id: string;
  fireDate: Date;
  title: string;
  message: string;
}): Promise<void> {
  const trigger: TimestampTrigger = {
    type: TriggerType.TIMESTAMP,
    timestamp: options.fireDate.getTime(),
    alarmManager: {
      allowWhileIdle: true,
    },
  };

  await notifee.createTriggerNotification(
    {
      id: options.id,
      title: options.title,
      body: options.message,
      android: {
        channelId: COMMUTE_CHANNEL_ID,
        pressAction: {
          id: 'default',
        },
        smallIcon: 'ic_launcher',
      },
    },
    trigger,
  );
}

export async function cancelNotification(id: string): Promise<void> {
  await notifee.cancelNotification(id);
}

export async function cancelAllNotifications(): Promise<void> {
  await notifee.cancelAllNotifications();
}

messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('Received background message', remoteMessage?.messageId);
});
