import { useEffect } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";

import { HelloWave } from "@/components/hello-wave";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import useNotifications from "@/hooks/useNotifications";
import { Link } from "expo-router";

export default function HomeScreen() {
  const {
    expoPushToken,
    isRegistered,
    scheduledNotifications,
    lastNotification,
    registerForPushNotifications,
    sendImmediateNotification,
    sendScheduledNotification,
    cancelAllNotifications,
    sendPushNotification,
    refreshScheduledNotifications,
    isLoading,
    error,
  } = useNotifications();

  // Auto-register for push notifications on mount
  useEffect(() => {
    if (!isRegistered && !isLoading) {
      registerForPushNotifications();
    }
  }, [isRegistered, isLoading, registerForPushNotifications]);

  const handleSendImmediateNotification = async () => {
    try {
      await sendImmediateNotification({
        title: "Immediate Notification",
        body: "This notification was sent immediately!",
        data: { type: "immediate" },
      });
      Alert.alert("Success", "Immediate notification sent!");
    } catch (error) {
      Alert.alert("Error", "Failed to send notification");
    }
  };

  const handleSendScheduledNotification = async () => {
    try {
      await sendScheduledNotification(
        {
          title: "Scheduled Notification",
          body: "This notification was scheduled for 5 seconds from now!",
          data: { type: "scheduled" },
        },
        5
      );
      Alert.alert("Success", "Scheduled notification for 5 seconds!");
    } catch (error) {
      Alert.alert("Error", "Failed to schedule notification");
    }
  };

  const handleSendHighPriorityNotification = async () => {
    try {
      await sendImmediateNotification({
        title: "High Priority Alert!",
        body: "This is a high priority notification with vibration",
        priority: "high",
        data: { type: "high-priority" },
      });
      Alert.alert("Success", "High priority notification sent!");
    } catch (error) {
      Alert.alert("Error", "Failed to send high priority notification");
    }
  };

  const handleCancelAllNotifications = async () => {
    try {
      await cancelAllNotifications();
      Alert.alert("Success", "All scheduled notifications cancelled!");
    } catch (error) {
      Alert.alert("Error", "Failed to cancel notifications");
    }
  };

  const handleSendPushNotification = async () => {
    if (!expoPushToken) {
      Alert.alert(
        "Error",
        "No push token available. Make sure you're on a physical device."
      );
      return;
    }

    try {
      await sendPushNotification(expoPushToken, {
        title: "Push Notification",
        body: "This is a push notification sent via Expo Push API!",
        data: { type: "push" },
      });
      Alert.alert("Success", "Push notification sent!");
    } catch (error) {
      Alert.alert("Error", "Failed to send push notification");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Push Notification Demo</ThemedText>
        <HelloWave />
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Device Info</ThemedText>
        <ThemedText>Platform: {Platform.OS}</ThemedText>
        <ThemedText>
          Push Token: {expoPushToken ? "Available" : "Not available"}
        </ThemedText>
        {isLoading && (
          <ThemedText style={styles.loadingText}>Loading...</ThemedText>
        )}
        {error && (
          <ThemedText style={styles.errorText}>Error: {error}</ThemedText>
        )}
        {expoPushToken && (
          <ThemedText style={styles.tokenText} numberOfLines={2}>
            {expoPushToken}
          </ThemedText>
        )}
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Local Notifications</ThemedText>

        <TouchableOpacity
          style={styles.button}
          onPress={handleSendImmediateNotification}
        >
          <ThemedText style={styles.buttonText}>
            Send Immediate Notification
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.button}
          onPress={handleSendScheduledNotification}
        >
          <ThemedText style={styles.buttonText}>
            Send Scheduled (5s) Notification
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.highPriorityButton]}
          onPress={handleSendHighPriorityNotification}
        >
          <ThemedText style={styles.buttonText}>
            Send High Priority Notification
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={handleCancelAllNotifications}
        >
          <ThemedText style={styles.buttonText}>
            Cancel All Notifications
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Push Notifications</ThemedText>
        <ThemedText style={styles.note}>
          Note: Push notifications require a physical device and proper Expo
          project setup
        </ThemedText>

        <TouchableOpacity
          style={styles.button}
          onPress={handleSendPushNotification}
        >
          <ThemedText style={styles.buttonText}>
            Send Push Notification
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">
          Scheduled Notifications ({scheduledNotifications.length})
        </ThemedText>
        {scheduledNotifications.length > 0 ? (
          scheduledNotifications.map((notif, index) => (
            <ThemedView key={index} style={styles.notificationItem}>
              <ThemedText style={styles.notificationTitle}>
                {notif.content.title}
              </ThemedText>
              <ThemedText style={styles.notificationBody}>
                {notif.content.body}
              </ThemedText>
            </ThemedView>
          ))
        ) : (
          <ThemedText>No scheduled notifications</ThemedText>
        )}
      </ThemedView>

      {lastNotification && (
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle">Last Received Notification</ThemedText>
          <ThemedView style={styles.notificationItem}>
            <ThemedText style={styles.notificationTitle}>
              {lastNotification.request.content.title}
            </ThemedText>
            <ThemedText style={styles.notificationBody}>
              {lastNotification.request.content.body}
            </ThemedText>
            <ThemedText style={styles.notificationData}>
              Data: {JSON.stringify(lastNotification.request.content.data)}
            </ThemedText>
          </ThemedView>
        </ThemedView>
      )}

      <ThemedView style={styles.section}>
        <Link href="/modal">
          <Link.Trigger>
            <ThemedText type="subtitle">Explore More</ThemedText>
          </Link.Trigger>
          <Link.Preview />
        </Link>
        <ThemedText>
          Check out the modal screen for additional features.
        </ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
    padding: 16,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    alignItems: "center",
  },
  highPriorityButton: {
    backgroundColor: "#FF3B30",
  },
  dangerButton: {
    backgroundColor: "#FF9500",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
  },
  tokenText: {
    fontSize: 12,
    fontFamily: "monospace",
    backgroundColor: "rgba(0, 0, 0, 0.1)",
    padding: 8,
    borderRadius: 4,
    marginTop: 8,
  },
  note: {
    fontStyle: "italic",
    marginBottom: 12,
    fontSize: 12,
  },
  notificationItem: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    padding: 12,
    borderRadius: 6,
    marginVertical: 4,
  },
  notificationTitle: {
    fontWeight: "600",
    marginBottom: 4,
  },
  notificationBody: {
    marginBottom: 4,
  },
  notificationData: {
    fontSize: 12,
    fontFamily: "monospace",
    opacity: 0.7,
  },
  loadingText: {
    color: "#007AFF",
    fontStyle: "italic",
    marginTop: 4,
  },
  errorText: {
    color: "#FF3B30",
    fontStyle: "italic",
    marginTop: 4,
  },
});
