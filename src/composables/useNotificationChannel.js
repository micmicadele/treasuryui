import { ref, onUnmounted } from "vue";
import { useNotify } from "src/hooks/useNotify";

export const useNotificationChannel = () => {
  // Reactive state
  const lastReceivedData = ref(null);
  const connectionStatus = ref("disconnected");
  const updateCount = ref(0);
  const isConnected = ref(false);
  const channelResponse = ref(null); // New: Store the complete channel response

  // Internal state
  let notificationChannel = null;
  const { success, danger } = useNotify();

  /**
   * Setup bank channel subscription
   * @param {Function} onNotificationUpdate - Callback function to handle notification updates
   */
  const setupNotificationChannel = (onNotificationUpdate) => {
    if (!window.Echo) {
      console.warn("❌ Laravel Echo not available");
      danger("Real-time updates not available");
      return false;
    }

    try {
      // Create the channel
      notificationChannel = window.Echo.channel("notification-channel");

      console.log(
        "🎧 Setting up listener for: .notification.created (with dot prefix)"
      );

      // Listen for the notification.created event (with dot prefix)
      notificationChannel.listen(".notification.created", (event) => {
        console.log("✅ SPECIFIC LISTENER TRIGGERED for .notification.created");
        console.log("event");
        console.log(event);

        const timestamp = new Date().toLocaleTimeString();
        updateCount.value++;

        console.group(
          `🔄 Notification Update #${updateCount.value} Received at ${timestamp}`
        );
        console.log("📦 Raw Event Data:", event);
        console.log("💾 Event Data Payload:", event.data);

        if (event.data) {
          // Update reactive variables for watching
          lastReceivedData.value = {
            timestamp: new Date().toISOString(),
            data: event.data,
            updateNumber: updateCount.value,
          };

          // Store the complete channel response for use in components
          channelResponse.value = {
            timestamp: new Date().toISOString(),
            event: event,
            data: event.data,
            updateNumber: updateCount.value,
            connectionStatus: connectionStatus.value,
            socketId: window.Echo.socketId(),
          };

          console.log("✅ Data received successfully");
          // success(
          //   `Notification data updated (#${updateCount.value}) at ${timestamp}`
          // );

          // Call the provided callback function with enhanced data
          if (
            onNotificationUpdate &&
            typeof onNotificationUpdate === "function"
          ) {
            onNotificationUpdate(event, channelResponse.value);
          }
        } else {
          console.warn("⚠️ Received event but no data payload");
        }
        console.groupEnd();
      });

      // Global event listener for debugging
      if (window.Echo.connector && window.Echo.connector.pusher) {
        const pusher = window.Echo.connector.pusher;

        pusher.bind_global((eventName, data) => {
          if (
            eventName.includes("notification") ||
            (data && data.channel === "notification-channel")
          ) {
            console.log("🌐 DEBUG: Global event received:", {
              event: eventName,
              data: data,
              timestamp: new Date().toLocaleTimeString(),
            });
            console.log("⚠️ IMPORTANT: The actual event name is:", eventName);
            console.log("⚠️ We are listening for: notification.created");
            console.log(
              "⚠️ Do they match?",
              eventName === "notification.created" ||
                eventName === ".notification.created"
            );
          }
        });
      }

      // Channel subscription events
      notificationChannel.subscribed(() => {
        connectionStatus.value = "connected";
        isConnected.value = true;
        console.log("✅ Successfully subscribed to notification-channel");
        console.log("🔌 Socket ID:", window.Echo.socketId());
        // success("Connected to real-time updates");
      });

      notificationChannel.error((error) => {
        connectionStatus.value = "error";
        isConnected.value = false;
        console.error("❌ Notification channel error:", error);
        danger("Failed to connect to real-time updates");
      });

      console.log("🚀 Setting up notification-channel subscription...");
      console.log("🔧 Echo configuration:", {
        broadcaster: "reverb",
        wsHost: import.meta.env.VITE_REVERB_HOST,
        wsPort: import.meta.env.VITE_REVERB_PORT,
        key: import.meta.env.VITE_REVERB_APP_KEY,
      });

      return true;
    } catch (error) {
      console.error("❌ Failed to setup bank channel:", error);
      danger("Failed to setup real-time updates");
      return false;
    }
  };

  /**
   * Cleanup bank channel subscription
   */
  const cleanupNotificationChannel = () => {
    if (notificationChannel) {
      try {
        notificationChannel.stopListening(".notification.created");
        window.Echo.leave("notification-channel");
        notificationChannel = null;
        connectionStatus.value = "disconnected";
        isConnected.value = false;
        channelResponse.value = null;
        console.log("🧹 Notification channel subscription cleaned up");
      } catch (error) {
        console.error("❌ Error cleaning up notification channel:", error);
      }
    }
  };

  // Cleanup on unmounts
  onUnmounted(() => {
    cleanupNotificationChannel();
  });

  /**
   * Get the current channel instance
   * @returns {Object|null} The current notification channel instance
   */

  /**
   * Get the latest channel response
   * @returns {Object|null} The latest channel response data
   */

  return {
    // Reactive state
    lastReceivedData,
    connectionStatus,
    updateCount,
    isConnected,
    channelResponse, // New: Expose channel response

    // Methods
    setupNotificationChannel,
    cleanupNotificationChannel,
    // getChannelResponse,
  };
};
