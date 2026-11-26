<script setup>
import { api } from 'src/boot/axios';
import { useNotificationChannel } from "src/composables/useNotificationChannel";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useNotificationStore } from "src/stores/notification-store/notification-store";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { onMounted, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";

const rows = ref([]);
const router = useRouter();
const notifStore = useNotificationStore();
const jvStore = useJVStore();
const loading = ref(false);
const loadError = ref("");
const hasLoaded = ref(false);
const refreshIntervalMs = 60000;
let lastRefreshAt = 0;
let refreshTimer;
const refreshIfStale = () => {
  if (document.hidden || Date.now() - lastRefreshAt < refreshIntervalMs) return;
  void refreshNotifications();
};
const { getSessionStorage } = useAuthStore();
const { popUpNotification } = useNotify();
const counter = ref(0);
const currentUser = getSessionStorage();

const { lastReceivedData, setupNotificationChannel } = useNotificationChannel();

// Notification update handler function
const handleNotificationUpdate = (event, response) => {
  console.log("📬 Notification Update Received:", event);
  console.log("📬 Event data:", event.data);

  // The watcher will handle calling handleNotif, so we don't need to call it here
};

// Watch for new data received from notification channel
watch(lastReceivedData, (newData) => {
  console.log("🔍 Watch triggered - newData:", newData);

  if (newData?.data) {
    console.log("📬 New notification data:", newData.data);
    console.log("📬 Full structure:", JSON.stringify(newData.data, null, 2));
    handleNotif(newData.data);
  } else {
    console.warn("⚠️ No data in newData:", newData);
  }
});

onMounted(async () => {
  // Setup notification channel subscription with callback
  setupNotificationChannel(handleNotificationUpdate);
  refreshTimer = window.setInterval(refreshIfStale, refreshIntervalMs);
  document.addEventListener('visibilitychange', refreshIfStale);
  await refreshNotifications();
});

onUnmounted(() => {
  window.clearInterval(refreshTimer);
  document.removeEventListener('visibilitychange', refreshIfStale);
});

const countByType = (objList) => {
  const counts = {};
  const status = {};

  objList.forEach((obj) => {
    if (counts[obj.notification_label]) {
      counts[obj.notification_label]++;
    } else {
      counts[obj.notification_label] = 1;
    }

    // Set the status for the current label
    status[obj.notification_label] = obj.notification_type;
  });

  const result = Object.keys(counts).map((notification_label) => {
    // console.log(notification_label);
    return {
      notification_label,
      count: counts[notification_label],
      status: status[notification_label],
    };
  });
  return result;
};

const refreshNotifications = async () => {
  if (loading.value) return;
  lastRefreshAt = Date.now();
  loading.value = true;
  loadError.value = "";

  try {
    if (!currentUser?.EmpId) throw new Error("Missing current user");
    const [notifications, requests, rfvRequests] = await Promise.allSettled([
      notifStore.getNotifications(),
      jvStore.fetchApprovalRequests({
        approver_id: currentUser.EmpId,
        status: "pending",
      }),
      api.get('/treasury/rfv/unposting-requests', { params: { approver_id: String(currentUser.EmpId) } }),
    ]);

    let updatedRows = [...rows.value];
    if (notifications.status === "fulfilled") {
      updatedRows = [
        ...countByType(notifications.value).filter(row => String(row.status) !== '2' && row.status !== 'rfv-unposting'),
        ...rows.value.filter(row => String(row.status) === '2' || row.status === 'rfv-unposting'),
      ];
    } else {
      loadError.value =
        "Unable to refresh some notifications. Please try again.";
    }

    if (requests.status === "fulfilled") {
      // Use pending requests as the source of truth, without duplicating type 2.
      updatedRows = updatedRows.filter((row) => String(row.status) !== "2");
      const pending = requests.value.filter(
        (request) => request.status === "pending"
      );
      if (pending.length) {
        updatedRows.push({
          notification_label: "JV Unpost/Delete Requests",
          count: pending.length,
          status: "2",
        });
      }
    } else {
      loadError.value = "Unable to refresh JV requests. Please try again.";
    }

    if (rfvRequests.status === 'fulfilled') {
      updatedRows = updatedRows.filter(row => row.status !== 'rfv-unposting');
      const pending = rfvRequests.value.data.requests;
      if (pending.length) updatedRows.push({ notification_label: 'RFV Unposting Requests', count: pending.length, status: 'rfv-unposting' });
    } else {
      loadError.value = 'Unable to refresh RFV requests. Please try again.';
    }
    rows.value = updatedRows;
    counter.value = updatedRows.length;
    hasLoaded.value = [notifications, requests, rfvRequests].some(result => result.status === 'fulfilled') || hasLoaded.value;
  } catch (error) {
    loadError.value = "Unable to load notifications. Please try again.";
  } finally {
    loading.value = false;
  }
};

const notifiUser = (users) => {
  if (users.length > 0) {
    const exist = users.find((id) => id == currentUser.EmpId);
    console.log(exist);
    return exist !== undefined;
  }
  return false;
};

const handleNotif = (event) => {
  console.log(event);

  console.log("🎯 handleNotif called with:", event);
  console.log("🎯 Full event structure:", JSON.stringify(event, null, 2));

  if (!event) {
    console.error("❌ Invalid event - event is null/undefined");
    return;
  }

  // Check if current user should receive this notification
  if (!event.user_id || !Array.isArray(event.user_id)) {
    console.error(
      "❌ Invalid event structure - missing or invalid user_id array"
    );
    return;
  }

  console.log();

  const receiveNotif = event.user_id.find((id) => id == currentUser.EmpId);

  if (!receiveNotif) {
    console.log("User not authorized to receive this notification.");
    return;
  }

  // Get notification details from event directly
  const notifType = event.notification_type;
  if (String(notifType) === "2") {
    void refreshNotifications();
    return;
  }
  const notifLabel = event.label;
  const operation = event.operation;

  const exist = rows.value.find((row) => row.notification_label == notifLabel);
  console.log(exist);

  if (operation == "add") {
    if (exist) {
      exist.count = exist.count + 1;
    } else {
      rows.value.push({
        count: 1,
        notification_label: notifLabel,
        status: notifType,
      });
      counter.value = counter.value + 1;
    }
    console.log("Updated rows:", rows.value);
  } else if (operation == "remove") {
    if (exist) {
      exist.count = exist.count - 1;
      if (exist.count <= 0) {
        // Remove the notification if count reaches 0
        const index = rows.value.indexOf(exist);
        if (index > -1) {
          rows.value.splice(index, 1);
          counter.value = Math.max(0, counter.value - 1);
        }
      }
    }
  }

  return;
};

// subscribe("notifications", ".request", handleNotif);
const handleRedirect = (type) => {
  if (type === 'rfv-unposting') {
    router.push({ name: 'treasury-route-rfv-unposting-requests' });
    return;
  }
  if (String(type) === "2") {
    router.push({ name: "treasury-route-jv-approval-requests" });
    return;
  }
  console.log(type);
  router.push({
    name: "treasury-route-notification-dashboard",
    params: { id: type },
  });
};
</script>

<template>
  <div class="q-py-sm q-px-sm">
    <q-btn
      title="Notifications"
      icon="notifications"
      dense
      round
      flat
      class="self-end"
    >
      <q-badge v-if="counter > 0" color="red" floating rounded>{{
        counter
      }}</q-badge>
      <q-menu
        transition-show="flip-right"
        transition-hide="flip-left"
        @before-show="refreshIfStale"
      >
        <div class="row items-center justify-between q-px-md q-py-xs" style="min-width: 300px">
          <span class="text-weight-medium">Notifications</span>
        </div>
        <div v-if="loading && !hasLoaded" class="q-pa-md" role="status">
          Loading notifications...
        </div>
        <div v-if="loadError" class="q-pa-md text-negative" role="alert">
          {{ loadError }}
        </div>
        <q-list
          v-if="counter > 0"
          bordered
          style="min-width: 300px; max-height: 500px"
        >
          <q-item
            clickable
            v-ripple
            v-for="data in rows"
            :key="data.status"
            v-close-popup
            @click="() => handleRedirect(data.status)"
          >
            <q-item-section side class="text-weight-bolder">
              <div>
                <q-icon color="accent" name="info" />
                <!-- {{ data.count + " " + types[data.transaction_type] }} -->
                {{ `(${data.count})` + " " + data.notification_label }}
              </div>
            </q-item-section>
            <q-item-section class="absolute-right">
              <q-icon color="primary" name="more_vert" />
            </q-item-section>
          </q-item>
        </q-list>

        <!-- if no notif -->
        <q-list
          v-if="counter == 0 && (hasLoaded || !loading) && !loadError"
          bordered
          style="min-width: 300px; max-height: 500px"
        >
          <q-item clickable v-ripple>
            <q-item-section side class="text-weight-bolder">
              <div>No notifications yet.</div>
            </q-item-section>
          </q-item>
        </q-list>
      </q-menu>
    </q-btn>
  </div>
</template>
