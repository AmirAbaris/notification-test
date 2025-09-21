# Expo Push Notification Demo

A comprehensive React Native Expo app demonstrating push notification functionality with both local and remote notifications.

## Features

- **Local Notifications**: Immediate and scheduled notifications
- **Push Notifications**: Remote notifications via Expo Push API
- **Notification Management**: View, cancel, and manage scheduled notifications
- **Custom Notifications**: Create custom notifications with custom titles, messages, and settings
- **Priority Levels**: High priority notifications with vibration
- **Notification Channels**: Android notification channels for different priority levels
- **Real-time Updates**: Live notification status and received notifications display

## Setup Instructions

### 1. Install Dependencies

The required dependencies are already installed:

```bash
npm install expo-notifications expo-device
```

### 2. Configure app.json

The app.json has been configured with:

- Notification permissions for Android
- Expo notifications plugin
- Bundle identifiers for iOS and Android

### 3. Set up Expo Project (for Push Notifications)

To enable push notifications, you need to:

1. **Create an Expo account** at [expo.dev](https://expo.dev)
2. **Create a new project** or use an existing one
3. **Get your project ID**:
   ```bash
   npx expo whoami
   npx expo projects
   ```
4. **Update the project ID** in `services/notificationService.ts`:
   ```typescript
   const token = (
     await Notifications.getExpoPushTokenAsync({
       projectId: "your-actual-project-id", // Replace this
     })
   ).data;
   ```

### 4. Run the App

```bash
# Start the development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on physical device (recommended for push notifications)
# Scan QR code with Expo Go app
```

## Usage

### Using the Custom Hook

The app now uses a custom `useNotifications` hook that provides a clean, React-like API:

```typescript
import useNotifications from "@/hooks/useNotifications";

function MyComponent() {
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

  // Use the hook methods and state
}
```

### Home Tab

- **Device Info**: Shows platform and push token status
- **Local Notifications**: Send immediate, scheduled, and high-priority notifications
- **Push Notifications**: Send remote notifications (requires physical device)
- **Scheduled Notifications**: View all scheduled notifications
- **Last Received**: Shows the most recent notification received

### Notifications Tab

- **Custom Notifications**: Create notifications with custom titles, messages, and delays
- **Quick Actions**: Send test notifications and clear all notifications
- **Notification Management**: View and cancel individual scheduled notifications

## Testing

### Local Notifications

- Work on both simulator and physical device
- Test immediate notifications, scheduled notifications, and high-priority alerts

### Push Notifications

- **Requires physical device** (iOS/Android)
- **Requires Expo project setup** with valid project ID
- Test by sending notifications to the device's push token

## Notification Types

### 1. Immediate Notifications

```typescript
await notificationService.sendImmediateNotification({
  title: "Immediate Notification",
  body: "This notification appears immediately",
  data: { type: "immediate" },
});
```

### 2. Scheduled Notifications

```typescript
await notificationService.sendScheduledNotification(
  {
    title: "Scheduled Notification",
    body: "This notification appears after 5 seconds",
    data: { type: "scheduled" },
  },
  5
);
```

### 3. High Priority Notifications

```typescript
await notificationService.sendImmediateNotification({
  title: "High Priority Alert!",
  body: "This is a high priority notification",
  priority: "high",
  data: { type: "high-priority" },
});
```

### 4. Push Notifications

```typescript
await notificationService.sendPushNotification(expoPushToken, {
  title: "Push Notification",
  body: "This is sent via Expo Push API",
  data: { type: "push" },
});
```

## Troubleshooting

### Common Issues

1. **Push token not available**

   - Ensure you're running on a physical device
   - Check that you have a valid Expo project ID
   - Verify internet connection

2. **Notifications not appearing**

   - Check device notification permissions
   - Ensure app is not in background restrictions
   - For iOS, check notification settings in Settings app

3. **Push notifications not working**
   - Verify project ID is correct
   - Check Expo project is properly configured
   - Ensure device has internet connection

### Debug Tips

- Check console logs for error messages
- Use the notification management screen to view scheduled notifications
- Test with different notification types to isolate issues

## Hook Benefits

The `useNotifications` hook provides several advantages over the class-based service:

- **Automatic State Management**: All notification state is managed automatically
- **Loading States**: Built-in loading and error state handling
- **Real-time Updates**: Automatic updates when notifications are received or scheduled
- **Easy Integration**: Simple to use in any React component
- **TypeScript Support**: Full type safety with proper interfaces
- **Memory Management**: Automatic cleanup of listeners and subscriptions
- **Consistent API**: Same interface across all components

## File Structure

```
├── hooks/
│   └── useNotifications.ts      # Custom React hook
├── services/
│   └── notificationService.ts   # Legacy service (can be removed)
├── examples/
│   └── NotificationExample.tsx  # Usage example
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx            # Home screen with demo
│   │   └── notifications.tsx    # Notification management screen
│   └── _layout.tsx              # Root layout
└── app.json                     # App configuration
```

## Next Steps

- Implement notification categories and actions
- Add deep linking support for notification taps
- Integrate with a backend service for server-side notifications
- Add notification history and analytics
- Implement notification preferences and settings
