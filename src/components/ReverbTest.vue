<template>
  <q-card class="q-ma-md">
    <q-card-section>
      <div class="text-h6">Laravel Reverb Connection Test</div>
    </q-card-section>

    <q-card-section>
      <div class="row q-gutter-md">
        <q-chip
          :color="connectionStatus.color"
          text-color="white"
          :icon="connectionStatus.icon"
        >
          {{ connectionStatus.text }}
        </q-chip>

        <q-btn
          color="primary"
          label="Test Connection"
          @click="testConnection"
          :loading="testing"
        />

        <q-btn
          color="secondary"
          label="Join Test Channel"
          @click="joinTestChannel"
          :disable="!isConnected"
        />

        <q-btn
          color="orange"
          label="Send Test Message"
          @click="sendTestMessage"
          :disable="!isConnected"
        />

        <q-btn color="purple" label="Test Backend" @click="testBackend" />

        <q-btn
          color="teal"
          label="WebSocket Details"
          @click="showWebSocketDetails"
        />
      </div>
    </q-card-section>

    <!-- Connection Details Section -->
    <q-card-section v-if="connectionDetails">
      <div class="text-subtitle2">Connection Details:</div>
      <q-list dense>
        <q-item>
          <q-item-section>
            <q-item-label>State: {{ connectionDetails.state }}</q-item-label>
          </q-item-section>
        </q-item>
        <q-item>
          <q-item-section>
            <q-item-label>Host: {{ connectionDetails.host }}</q-item-label>
          </q-item-section>
        </q-item>
        <q-item>
          <q-item-section>
            <q-item-label>Key: {{ connectionDetails.key }}</q-item-label>
          </q-item-section>
        </q-item>
        <q-item v-if="connectionDetails.socketId">
          <q-item-section>
            <q-item-label
              >Socket ID: {{ connectionDetails.socketId }}</q-item-label
            >
          </q-item-section>
        </q-item>
      </q-list>
    </q-card-section>

    <q-card-section v-if="logs.length > 0">
      <div class="text-subtitle2">Connection Logs:</div>
      <q-list dense>
        <q-item v-for="(log, index) in logs" :key="index">
          <q-item-section>
            <q-item-label class="text-caption">
              [{{ log.timestamp }}] {{ log.message }}
            </q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card-section>

    <q-card-section v-if="messages.length > 0">
      <div class="text-subtitle2">Received Messages:</div>
      <q-list dense bordered>
        <q-item v-for="(message, index) in messages" :key="index">
          <q-item-section>
            <q-item-label>{{ message.event }}</q-item-label>
            <q-item-label caption>{{
              JSON.stringify(message.data)
            }}</q-item-label>
            <q-item-label caption class="text-grey">{{
              message.timestamp
            }}</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useNotify } from "src/hooks/useNotify";
import { broadcastService } from "src/services/broadcastService";

const { success, danger, info } = useNotify();

const connectionStatus = ref({
  text: "Disconnected",
  color: "red",
  icon: "wifi_off",
});

const isConnected = ref(false);
const testing = ref(false);
const logs = ref([]);
const messages = ref([]);
const connectionDetails = ref(null);
let testChannel = null;

const addLog = (message) => {
  logs.value.unshift({
    message,
    timestamp: new Date().toLocaleTimeString(),
  });

  // Keep only last 10 logs
  if (logs.value.length > 10) {
    logs.value = logs.value.slice(0, 10);
  }
};

const addMessage = (event, data) => {
  messages.value.unshift({
    event,
    data,
    timestamp: new Date().toLocaleTimeString(),
  });

  // Keep only last 5 messages
  if (messages.value.length > 5) {
    messages.value = messages.value.slice(0, 5);
  }
};

const updateConnectionStatus = (status, text, color, icon) => {
  isConnected.value = status;
  connectionStatus.value = { text, color, icon };
  addLog(`Connection status: ${text}`);
};

const testConnection = async () => {
  testing.value = true;
  addLog("Testing connection...");

  try {
    if (window.Echo) {
      const pusher = window.Echo.connector.pusher;
      const state = pusher.connection.state;

      addLog(`Current connection state: ${state}`);

      if (state === "connected") {
        updateConnectionStatus(true, "Connected", "green", "wifi");
        success("Laravel Reverb is connected!");
      } else if (state === "connecting") {
        updateConnectionStatus(
          false,
          "Connecting...",
          "orange",
          "wifi_tethering"
        );
        info("Connecting to Laravel Reverb...");
      } else {
        updateConnectionStatus(false, "Disconnected", "red", "wifi_off");
        danger("Laravel Reverb is not connected");
      }
    } else {
      addLog("Echo is not initialized");
      danger("Laravel Echo is not initialized");
    }
  } catch (error) {
    addLog(`Error testing connection: ${error.message}`);
    danger("Error testing connection");
  } finally {
    testing.value = false;
  }
};

const joinTestChannel = () => {
  try {
    if (testChannel) {
      testChannel.stopListening();
    }

    testChannel = window.Echo.channel("test-channel");

    testChannel.listen("TestEvent", (data) => {
      addMessage("TestEvent", data);
      success("Received test message!");
    });

    addLog("Joined test-channel");
    info("Joined test channel");
  } catch (error) {
    addLog(`Error joining channel: ${error.message}`);
    danger("Error joining test channel");
  }
};

const sendTestMessage = async () => {
  try {
    // Send real message through backend
    const response = await broadcastService.sendTestMessage(
      "Hello from frontend test!"
    );
    addLog(`Backend response: ${response.message}`);
    success("Test message sent to backend!");
  } catch (error) {
    // Fallback to simulation if backend is not available
    const testData = {
      message: "Hello from frontend test!",
      timestamp: new Date().toISOString(),
      user: "Test User",
    };

    addMessage("TestEvent", testData);
    info("Test message simulated (backend not available)");
    addLog("Simulated test message - backend not available");
  }
};

const testBackend = async () => {
  try {
    addLog("Testing backend connection...");
    const response = await broadcastService.testConnection();
    addLog(`Backend response: ${response.message}`);

    if (response.status === "frontend-only") {
      info("Frontend-only mode: WebSocket connection tested");
    } else {
      success("Backend is connected and running!");
    }
  } catch (error) {
    addLog(`Backend connection failed: ${error.message}`);
    danger("Backend connection failed - working in frontend-only mode");
  }
};

const showWebSocketDetails = () => {
  try {
    const details = broadcastService.testWebSocketConnection();
    connectionDetails.value = details;
    addLog(`WebSocket details: ${details.message}`);

    if (details.connected) {
      success("WebSocket connection active!");
    } else {
      info(`WebSocket state: ${details.state}`);
    }
  } catch (error) {
    addLog(`Error getting WebSocket details: ${error.message}`);
    danger("Error retrieving connection details");
  }
};

onMounted(() => {
  // Initial connection test
  setTimeout(() => {
    testConnection();
  }, 1000);

  // Set up connection event listeners if Echo is available
  if (window.Echo && window.Echo.connector && window.Echo.connector.pusher) {
    const pusher = window.Echo.connector.pusher;

    pusher.connection.bind("connected", () => {
      updateConnectionStatus(true, "Connected", "green", "wifi");
    });

    pusher.connection.bind("disconnected", () => {
      updateConnectionStatus(false, "Disconnected", "red", "wifi_off");
    });

    pusher.connection.bind("connecting", () => {
      updateConnectionStatus(
        false,
        "Connecting...",
        "orange",
        "wifi_tethering"
      );
    });

    pusher.connection.bind("error", (error) => {
      updateConnectionStatus(false, "Error", "red", "error");
      addLog(`Connection error: ${error.error || "Unknown error"}`);
    });
  }
});

onUnmounted(() => {
  if (testChannel) {
    testChannel.stopListening();
  }
});
</script>
