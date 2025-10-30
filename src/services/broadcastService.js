import { api } from "src/boot/axios";

export class BroadcastService {
  constructor() {
    this.baseUrl = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";
  }

  async testConnection() {
    try {
      // Try backend first if available
      const response = await api.get("/reverb/test");
      return response.data;
    } catch (error) {
      console.warn(
        "Backend not available, testing WebSocket connection only:",
        error.message
      );

      // Test WebSocket connection directly
      if (
        window.Echo &&
        window.Echo.connector &&
        window.Echo.connector.pusher
      ) {
        const state = window.Echo.connector.pusher.connection.state;
        return {
          status: "frontend-only",
          message: `WebSocket connection state: ${state}`,
          state: state,
          timestamp: new Date().toISOString(),
        };
      }

      throw new Error("Laravel Echo not initialized");
    }
  }

  async sendTestMessage(message = "Hello from frontend!") {
    try {
      // Try backend first if available
      const response = await api.post("/reverb/broadcast", { message });
      return response.data;
    } catch (error) {
      console.warn("Backend not available, simulating message:", error.message);

      // Simulate a test message for frontend-only testing
      return {
        status: "simulated",
        message: "Message simulated (no backend)",
        data: {
          message: message,
          timestamp: new Date().toISOString(),
        },
      };
    }
  }

  async broadcastAccountChanges(changeData) {
    try {
      const response = await api.post(
        "/api/broadcast/account-changes",
        changeData
      );
      console.log("Changes broadcasted successfully:", changeData);
      return response.data;
    } catch (error) {
      console.error("Failed to broadcast account changes:", error);
      throw error;
    }
  }

  // Test WebSocket connection directly (frontend-only)
  testWebSocketConnection() {
    if (
      !window.Echo ||
      !window.Echo.connector ||
      !window.Echo.connector.pusher
    ) {
      return {
        connected: false,
        state: "not_initialized",
        message: "Laravel Echo not initialized",
      };
    }

    const pusher = window.Echo.connector.pusher;
    const state = pusher.connection.state;

    return {
      connected: state === "connected",
      state: state,
      message: `WebSocket connection state: ${state}`,
      socketId: pusher.connection.socket_id || null,
      host: `${import.meta.env.VITE_REVERB_HOST}:${
        import.meta.env.VITE_REVERB_PORT
      }`,
      key: import.meta.env.VITE_REVERB_APP_KEY,
    };
  }

  // Listen to account updates for specific branch
  listenToAccountUpdates(brcode, callback) {
    if (!window.Echo) {
      console.error("Laravel Echo is not initialized");
      return null;
    }

    const channel = window.Echo.channel(`account-updates.${brcode}`);

    channel.listen("AccountBalanceUpdated", (data) => {
      console.log("Received account update:", data);
      callback(data);
    });

    return channel;
  }

  // Create a test channel for frontend-only testing
  createTestChannel(channelName = "test-channel") {
    if (!window.Echo) {
      console.error("Laravel Echo is not initialized");
      return null;
    }

    const channel = window.Echo.channel(channelName);

    // Add a generic listener for any events
    channel.listen(".test-event", (data) => {
      console.log(`Received test event on ${channelName}:`, data);
    });

    return channel;
  }

  // Stop listening to a channel
  stopListening(channel) {
    if (channel) {
      channel.stopListening();
    }
  }
}

// Export a singleton instance
export const broadcastService = new BroadcastService();
