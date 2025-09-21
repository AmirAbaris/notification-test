import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import useNotifications from "@/hooks/useNotifications";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
} from "react-native";

export default function NotificationsScreen() {
  const [customTitle, setCustomTitle] = useState("Custom Notification");
  const [customBody, setCustomBody] = useState(
    "This is a custom notification message"
  );
  const [delaySeconds, setDelaySeconds] = useState("10");
  const [highPriority, setHighPriority] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const {
    scheduledNotifications,
    sendImmediateNotification,
    sendScheduledNotification,
    cancelNotification,
    cancelAllNotifications,
    refreshScheduledNotifications,
    isLoading,
    error,
  } = useNotifications();

  const sendCustomNotification = async () => {
    try {
      const delay = parseInt(delaySeconds) || 0;
      const notificationId = await sendScheduledNotification(
        {
          title: customTitle,
          body: customBody,
          priority: highPriority ? "high" : "default",
          sound: soundEnabled,
          data: {
            type: "custom",
            timestamp: Date.now(),
            priority: highPriority ? "high" : "default",
          },
        },
        delay
      );

      Alert.alert(
        "Success",
        `Notification scheduled with ID: ${notificationId}`
      );
    } catch (error) {
      Alert.alert("Error", "Failed to schedule notification");
    }
  };

  const handleCancelNotification = async (notificationId: string) => {
    try {
      await cancelNotification(notificationId);
      Alert.alert("Success", "Notification cancelled");
    } catch (error) {
      Alert.alert("Error", "Failed to cancel notification");
    }
  };

  const sendTestNotifications = async () => {
    try {
      // Send multiple test notifications
      await sendImmediateNotification({
        title: "Test 1",
        body: "Immediate test notification",
        data: { test: 1 },
      });

      await sendScheduledNotification(
        {
          title: "Test 2",
          body: "Scheduled for 3 seconds",
          data: { test: 2 },
        },
        3
      );

      await sendScheduledNotification(
        {
          title: "Test 3",
          body: "Scheduled for 7 seconds",
          data: { test: 3 },
        },
        7
      );

      Alert.alert("Success", "3 test notifications sent!");
    } catch (error) {
      Alert.alert("Error", "Failed to send test notifications");
    }
  };

  const clearAllNotifications = async () => {
    Alert.alert(
      "Clear All Notifications",
      "Are you sure you want to cancel all scheduled notifications?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            try {
              await cancelAllNotifications();
              Alert.alert("Success", "All notifications cleared");
            } catch (error) {
              Alert.alert("Error", "Failed to clear notifications");
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Notification Manager</ThemedText>
        {isLoading && (
          <ThemedText style={styles.loadingText}>Loading...</ThemedText>
        )}
        {error && (
          <ThemedText style={styles.errorText}>Error: {error}</ThemedText>
        )}
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Custom Notification</ThemedText>

        <ThemedView style={styles.inputGroup}>
          <ThemedText style={styles.label}>Title:</ThemedText>
          <TextInput
            style={styles.textInput}
            value={customTitle}
            onChangeText={setCustomTitle}
            placeholder="Enter notification title"
            placeholderTextColor="#999"
          />
        </ThemedView>

        <ThemedView style={styles.inputGroup}>
          <ThemedText style={styles.label}>Message:</ThemedText>
          <TextInput
            style={[styles.textInput, styles.multilineInput]}
            value={customBody}
            onChangeText={setCustomBody}
            placeholder="Enter notification message"
            placeholderTextColor="#999"
            multiline
            numberOfLines={3}
          />
        </ThemedView>

        <ThemedView style={styles.inputGroup}>
          <ThemedText style={styles.label}>Delay (seconds):</ThemedText>
          <TextInput
            style={styles.textInput}
            value={delaySeconds}
            onChangeText={setDelaySeconds}
            placeholder="0 for immediate"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </ThemedView>

        <ThemedView style={styles.switchGroup}>
          <ThemedText style={styles.label}>High Priority:</ThemedText>
          <Switch
            value={highPriority}
            onValueChange={setHighPriority}
            trackColor={{ false: "#767577", true: "#81b0ff" }}
            thumbColor={highPriority ? "#f5dd4b" : "#f4f3f4"}
          />
        </ThemedView>

        <ThemedView style={styles.switchGroup}>
          <ThemedText style={styles.label}>Sound:</ThemedText>
          <Switch
            value={soundEnabled}
            onValueChange={setSoundEnabled}
            trackColor={{ false: "#767577", true: "#81b0ff" }}
            thumbColor={soundEnabled ? "#f5dd4b" : "#f4f3f4"}
          />
        </ThemedView>

        <TouchableOpacity
          style={styles.button}
          onPress={sendCustomNotification}
        >
          <ThemedText style={styles.buttonText}>
            Send Custom Notification
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Quick Actions</ThemedText>

        <TouchableOpacity style={styles.button} onPress={sendTestNotifications}>
          <ThemedText style={styles.buttonText}>
            Send Test Notifications
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={clearAllNotifications}
        >
          <ThemedText style={styles.buttonText}>
            Clear All Notifications
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.section}>
        <ThemedView style={styles.sectionHeader}>
          <ThemedText type="subtitle">Scheduled Notifications</ThemedText>
          <TouchableOpacity onPress={loadScheduledNotifications}>
            <ThemedText style={styles.refreshText}>Refresh</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        {scheduledNotifications.length > 0 ? (
          scheduledNotifications.map((notif, index) => (
            <ThemedView key={index} style={styles.notificationItem}>
              <ThemedView style={styles.notificationContent}>
                <ThemedText style={styles.notificationTitle}>
                  {notif.content.title}
                </ThemedText>
                <ThemedText style={styles.notificationBody}>
                  {notif.content.body}
                </ThemedText>
                <ThemedText style={styles.notificationId}>
                  ID: {notif.identifier}
                </ThemedText>
                {notif.trigger && "seconds" in notif.trigger && (
                  <ThemedText style={styles.notificationDelay}>
                    Delay: {notif.trigger.seconds}s
                  </ThemedText>
                )}
                <ThemedText style={styles.notificationData}>
                  Data: {JSON.stringify(notif.content.data)}
                </ThemedText>
              </ThemedView>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => handleCancelNotification(notif.identifier)}
              >
                <ThemedText style={styles.cancelButtonText}>Cancel</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          ))
        ) : (
          <ThemedText style={styles.emptyText}>
            No scheduled notifications
          </ThemedText>
        )}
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
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
    padding: 16,
    borderRadius: 8,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  switchGroup: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 8,
    padding: 12,
    color: "#fff",
    fontSize: 16,
  },
  multilineInput: {
    height: 80,
    textAlignVertical: "top",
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
    fontSize: 16,
  },
  refreshText: {
    color: "#007AFF",
    fontWeight: "600",
  },
  notificationItem: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    padding: 12,
    borderRadius: 6,
    marginVertical: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  notificationContent: {
    flex: 1,
    marginRight: 12,
  },
  notificationTitle: {
    fontWeight: "600",
    marginBottom: 4,
    fontSize: 16,
  },
  notificationBody: {
    marginBottom: 4,
    fontSize: 14,
  },
  notificationId: {
    fontSize: 12,
    fontFamily: "monospace",
    opacity: 0.7,
    marginBottom: 2,
  },
  notificationDelay: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 2,
  },
  notificationData: {
    fontSize: 12,
    fontFamily: "monospace",
    opacity: 0.7,
  },
  cancelButton: {
    backgroundColor: "#FF3B30",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  cancelButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    opacity: 0.7,
    fontStyle: "italic",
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
