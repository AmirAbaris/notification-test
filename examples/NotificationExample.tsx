import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import useNotifications from "@/hooks/useNotifications";
import React from "react";
import { StyleSheet, TouchableOpacity } from "react-native";

/**
 * Example component showing how to use the useNotifications hook
 * in any component throughout your app
 */
export default function NotificationExample() {
  const {
    expoPushToken,
    isRegistered,
    scheduledNotifications,
    lastNotification,
    sendImmediateNotification,
    sendScheduledNotification,
    cancelAllNotifications,
    isLoading,
    error,
  } = useNotifications();

  const handleQuickNotification = async () => {
    try {
      await sendImmediateNotification({
        title: "Quick Notification",
        body: "This is a quick notification from the example component!",
        data: { source: "example-component" },
      });
    } catch (error) {
      console.error("Failed to send notification:", error);
    }
  };

  const handleScheduledNotification = async () => {
    try {
      await sendScheduledNotification(
        {
          title: "Scheduled from Example",
          body: "This notification was scheduled from the example component!",
          data: { source: "example-component", scheduled: true },
        },
        10 // 10 seconds delay
      );
    } catch (error) {
      console.error("Failed to schedule notification:", error);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">Notification Hook Example</ThemedText>

      <ThemedText>
        Status: {isRegistered ? "Registered" : "Not Registered"}
      </ThemedText>
      <ThemedText>Scheduled: {scheduledNotifications.length}</ThemedText>

      {isLoading && <ThemedText style={styles.loading}>Loading...</ThemedText>}
      {error && <ThemedText style={styles.error}>Error: {error}</ThemedText>}

      {lastNotification && (
        <ThemedView style={styles.lastNotification}>
          <ThemedText style={styles.lastNotificationTitle}>
            Last Notification: {lastNotification.request.content.title}
          </ThemedText>
        </ThemedView>
      )}

      <TouchableOpacity style={styles.button} onPress={handleQuickNotification}>
        <ThemedText style={styles.buttonText}>
          Send Quick Notification
        </ThemedText>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={handleScheduledNotification}
      >
        <ThemedText style={styles.buttonText}>
          Schedule Notification (10s)
        </ThemedText>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.dangerButton]}
        onPress={cancelAllNotifications}
      >
        <ThemedText style={styles.buttonText}>Clear All</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    margin: 16,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  loading: {
    color: "#007AFF",
    fontStyle: "italic",
  },
  error: {
    color: "#FF3B30",
    fontStyle: "italic",
  },
  lastNotification: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    padding: 8,
    borderRadius: 4,
    marginVertical: 8,
  },
  lastNotificationTitle: {
    fontSize: 12,
    opacity: 0.8,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    marginVertical: 4,
    alignItems: "center",
  },
  dangerButton: {
    backgroundColor: "#FF3B30",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
  },
});
