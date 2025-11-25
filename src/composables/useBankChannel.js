/**
 * useBankChannel - Composable for managing Laravel Reverb bank channel subscriptions
 *
 * This composable handles real-time bank data updates using Laravel Echo and Reverb.
 * It provides a clean interface for subscribing to bank events and managing the connection state.
 *
 * Usage:
 * ```js
 * import { useBankChannel } from 'src/composables/useBankChannel';
 *
 * const {
 *   setupBankChannel,
 *   cleanupBankChannel,
 *   isConnected,
 *   lastReceivedData,
 *   channelResponse,
 *   getBankChannel,
 *   getChannelResponse
 * } = useBankChannel();
 *
 * // Setup with callback for handling updates
 * const handleBankUpdate = (event, response) => {
 *   console.log('Bank update received:', event);
 *   console.log('Channel response:', response);
 *   // Access response.data, response.socketId, response.timestamp, etc.
 * };
 *
 * setupBankChannel(handleBankUpdate);
 *
 * // Or watch for channel response changes
 * watch(channelResponse, (newResponse) => {
 *   if (newResponse) {
 *     console.log('Response data:', newResponse.data);
 *   }
 * });
 * ```
 *
 * @returns {Object} Composable interface with reactive state and methods
 */
import { ref, onUnmounted } from "vue";
import { useNotify } from "src/hooks/useNotify";

export function useBankChannel() {
  // Reactive state
  const lastReceivedData = ref(null);
  const connectionStatus = ref("disconnected");
  const updateCount = ref(0);
  const isConnected = ref(false);
  const channelResponse = ref(null); // New: Store the complete channel response

  // Internal state
  let bankChannel = null;
  const { success, danger } = useNotify();

  /**
   * Setup bank channel subscription
   * @param {Function} onBankUpdate - Callback function to handle bank updates
   */
  const setupBankChannel = (onBankUpdate) => {
    if (!window.Echo) {
      console.warn("❌ Laravel Echo not available");
      danger("Real-time updates not available");
      return false;
    }

    try {
      // Create the channel
      bankChannel = window.Echo.channel("bank-channel");

      // Listen for the main bank.updated event
      bankChannel.listen("bank.updated", (event) => {
        console.log("event");

        console.log(event);

        const timestamp = new Date().toLocaleTimeString();
        updateCount.value++;

        console.group(
          `🔄 Bank Update #${updateCount.value} Received at ${timestamp}`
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
          success(`Bank data updated (#${updateCount.value}) at ${timestamp}`);

          // Call the provided callback function with enhanced data
          if (onBankUpdate && typeof onBankUpdate === "function") {
            onBankUpdate(event, channelResponse.value);
          }
        } else {
          console.warn("⚠️ Received event but no data payload");
        }

        console.groupEnd();
      });

      // Debug listeners for different event patterns - Update reactive data
      bankChannel.listen(".bank.updated", (event) => {
        console.log("🔍 DEBUG: Received .bank.updated event:", event);

        // Update reactive variables so AccountDashboard can watch this data
        const timestamp = new Date().toISOString();
        updateCount.value++;

        lastReceivedData.value = {
          timestamp: timestamp,
          data: event,
          updateNumber: updateCount.value,
          eventType: ".bank.updated",
        };

        channelResponse.value = {
          timestamp: timestamp,
          event: event,
          data: event,
          updateNumber: updateCount.value,
          connectionStatus: connectionStatus.value,
          socketId: window.Echo.socketId(),
          eventType: ".bank.updated",
        };

        // Call callback if provided
        if (onBankUpdate && typeof onBankUpdate === "function") {
          onBankUpdate(event, channelResponse.value);
        }
      });

      bankChannel.listen("BankEvents", (event) => {
        console.log("🔍 DEBUG: Received BankEvents event:", event);

        // Update reactive variables so AccountDashboard can watch this data
        const timestamp = new Date().toISOString();
        updateCount.value++;

        lastReceivedData.value = {
          timestamp: timestamp,
          data: event,
          updateNumber: updateCount.value,
          eventType: "BankEvents",
        };

        channelResponse.value = {
          timestamp: timestamp,
          event: event,
          data: event,
          updateNumber: updateCount.value,
          connectionStatus: connectionStatus.value,
          socketId: window.Echo.socketId(),
          eventType: "BankEvents",
        };

        // Call callback if provided
        if (onBankUpdate && typeof onBankUpdate === "function") {
          onBankUpdate(event, channelResponse.value);
        }
      });

      bankChannel.listen("App\\Events\\BankEvents", (event) => {
        console.log("🔍 DEBUG: Received App\\Events\\BankEvents event:", event);

        // Update reactive variables so AccountDashboard can watch this data
        const timestamp = new Date().toISOString();
        updateCount.value++;

        lastReceivedData.value = {
          timestamp: timestamp,
          data: event,
          updateNumber: updateCount.value,
          eventType: "App\\Events\\BankEvents",
        };

        channelResponse.value = {
          timestamp: timestamp,
          event: event,
          data: event,
          updateNumber: updateCount.value,
          connectionStatus: connectionStatus.value,
          socketId: window.Echo.socketId(),
          eventType: "App\\Events\\BankEvents",
        };

        // Call callback if provided
        if (onBankUpdate && typeof onBankUpdate === "function") {
          onBankUpdate(event, channelResponse.value);
        }
      });

      // Global event listener for debugging
      if (window.Echo.connector && window.Echo.connector.pusher) {
        const pusher = window.Echo.connector.pusher;

        pusher.bind_global((eventName, data) => {
          if (
            eventName.includes("bank") ||
            (data && data.channel === "bank-channel")
          ) {
            console.log("🌐 DEBUG: Global event received:", {
              event: eventName,
              data: data,
              timestamp: new Date().toLocaleTimeString(),
            });
          }
        });
      }

      // Channel subscription events
      bankChannel.subscribed(() => {
        connectionStatus.value = "connected";
        isConnected.value = true;
        console.log("✅ Successfully subscribed to bank-channel");
        console.log("🔌 Socket ID:", window.Echo.socketId());
        success("Connected to real-time updates");
      });

      bankChannel.error((error) => {
        connectionStatus.value = "error";
        isConnected.value = false;
        console.error("❌ Bank channel error:", error);
        danger("Failed to connect to real-time updates");
      });

      console.log("🚀 Setting up bank-channel subscription...");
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
  const cleanupBankChannel = () => {
    if (bankChannel) {
      try {
        bankChannel.stopListening("bank.updated");
        bankChannel.stopListening(".bank.updated");
        bankChannel.stopListening("BankEvents");
        bankChannel.stopListening("App\\Events\\BankEvents");
        window.Echo.leave("bank-channel");
        bankChannel = null;
        connectionStatus.value = "disconnected";
        isConnected.value = false;
        channelResponse.value = null; // Clear channel response on cleanup
        console.log("🧹 Bank channel subscription cleaned up");
      } catch (error) {
        console.error("❌ Error cleaning up bank channel:", error);
      }
    }
  };

  // Cleanup on unmounts
  onUnmounted(() => {
    cleanupBankChannel();
  });

  /**
   * Get the current channel instance
   * @returns {Object|null} The current bank channel instance
   */
  const getBankChannel = () => bankChannel;

  /**
   * Get the latest channel response
   * @returns {Object|null} The latest channel response data
   */
  const getChannelResponse = () => channelResponse.value;

  return {
    // Reactive state
    lastReceivedData,
    connectionStatus,
    updateCount,
    isConnected,
    channelResponse, // New: Expose channel response

    // Methods
    setupBankChannel,
    cleanupBankChannel,
    getBankChannel,
    getChannelResponse,
  };
}
