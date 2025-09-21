import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";

// Configure how notifications are handled when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationData {
  title: string;
  body: string;
  data?: any;
  sound?: boolean;
  priority?: "min" | "low" | "default" | "high" | "max";
}

export interface UseNotificationsReturn {
  // State
  expoPushToken: string | null;
  isRegistered: boolean;
  scheduledNotifications: Notifications.NotificationRequest[];
  lastNotification: Notifications.Notification | null;

  // Actions
  registerForPushNotifications: () => Promise<string | null>;
  sendImmediateNotification: (
    notification: NotificationData
  ) => Promise<string>;
  sendScheduledNotification: (
    notification: NotificationData,
    delaySeconds: number
  ) => Promise<string>;
  cancelNotification: (notificationId: string) => Promise<void>;
  cancelAllNotifications: () => Promise<void>;
  sendPushNotification: (
    expoPushToken: string,
    notification: NotificationData
  ) => Promise<void>;
  refreshScheduledNotifications: () => Promise<void>;

  // Status
  isLoading: boolean;
  error: string | null;
}

export function useNotifications(): UseNotificationsReturn {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [scheduledNotifications, setScheduledNotifications] = useState<
    Notifications.NotificationRequest[]
  >([]);
  const [lastNotification, setLastNotification] =
    useState<Notifications.Notification | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize notification channels on mount
  useEffect(() => {
    const initializeChannels = async () => {
      if (Platform.OS === "android") {
        try {
          await Notifications.setNotificationChannelAsync("default", {
            name: "default",
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: "#FF231F7C",
          });

          await Notifications.setNotificationChannelAsync("high-priority", {
            name: "High Priority",
            importance: Notifications.AndroidImportance.HIGH,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: "#FF231F7C",
          });

          await Notifications.setNotificationChannelAsync("low-priority", {
            name: "Low Priority",
            importance: Notifications.AndroidImportance.LOW,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: "#FF231F7C",
          });
        } catch (err) {
          console.error("Error setting up notification channels:", err);
        }
      }
    };

    initializeChannels();
  }, []);

  // Set up notification listeners
  useEffect(() => {
    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        setLastNotification(notification);
      }
    );

    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("Notification response:", response);
      });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  // Load scheduled notifications on mount
  useEffect(() => {
    refreshScheduledNotifications();
  }, []);

  const registerForPushNotifications = useCallback(async (): Promise<
    string | null
  > => {
    setIsLoading(true);
    setError(null);

    try {
      if (!Device.isDevice) {
        console.log("Must use physical device for Push Notifications");
        setError("Must use physical device for Push Notifications");
        return null;
      }

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("Failed to get push token for push notification!");
        setError("Failed to get push token for push notification!");
        return null;
      }

      const token = (
        await Notifications.getExpoPushTokenAsync({
          projectId: "your-project-id", // Replace with your actual project ID
        })
      ).data;

      setExpoPushToken(token);
      setIsRegistered(true);
      console.log("Expo Push Token:", token);
      return token;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      console.error("Error getting push token:", err);
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const scheduleLocalNotification = useCallback(
    async (
      notification: NotificationData,
      seconds: number = 0
    ): Promise<string> => {
      try {
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: notification.title,
            body: notification.body,
            data: notification.data || {},
            sound: notification.sound !== false,
            priority: notification.priority || "default",
          },
          trigger: seconds > 0 ? ({ seconds } as any) : null,
        });

        // Refresh scheduled notifications after scheduling
        await refreshScheduledNotifications();
        return notificationId;
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to schedule notification";
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  const sendImmediateNotification = useCallback(
    async (notification: NotificationData): Promise<string> => {
      return scheduleLocalNotification(notification, 0);
    },
    [scheduleLocalNotification]
  );

  const sendScheduledNotification = useCallback(
    async (
      notification: NotificationData,
      delaySeconds: number
    ): Promise<string> => {
      return scheduleLocalNotification(notification, delaySeconds);
    },
    [scheduleLocalNotification]
  );

  const cancelNotification = useCallback(
    async (notificationId: string): Promise<void> => {
      try {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
        await refreshScheduledNotifications();
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to cancel notification";
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  const cancelAllNotifications = useCallback(async (): Promise<void> => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await refreshScheduledNotifications();
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to cancel all notifications";
      setError(errorMessage);
      throw err;
    }
  }, []);

  const refreshScheduledNotifications = useCallback(async (): Promise<void> => {
    try {
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      setScheduledNotifications(scheduled);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load scheduled notifications";
      console.error("Error loading scheduled notifications:", err);
      setError(errorMessage);
    }
  }, []);

  const sendPushNotification = useCallback(
    async (
      expoPushToken: string,
      notification: NotificationData
    ): Promise<void> => {
      const message = {
        to: expoPushToken,
        sound: "default",
        title: notification.title,
        body: notification.body,
        data: notification.data || {},
      };

      try {
        const response = await fetch("https://exp.host/--/api/v2/push/send", {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Accept-encoding": "gzip, deflate",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(message),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log("Push notification sent:", result);
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Failed to send push notification";
        console.error("Error sending push notification:", err);
        setError(errorMessage);
        throw err;
      }
    },
    []
  );

  return {
    // State
    expoPushToken,
    isRegistered,
    scheduledNotifications,
    lastNotification,

    // Actions
    registerForPushNotifications,
    sendImmediateNotification,
    sendScheduledNotification,
    cancelNotification,
    cancelAllNotifications,
    sendPushNotification,
    refreshScheduledNotifications,

    // Status
    isLoading,
    error,
  };
}

export default useNotifications;
