<script setup>
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";
import { useNotificationStore } from "src/stores/notification-store/notification-store";
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";

const rows = ref([]);
const router = useRouter();
const notifStore = useNotificationStore();
const { getSessionStorage } = useAuthStore();
// const { subscribe } = useSubscriptionStore();
const { popUpNotification } = useNotify();
const counter = ref(0);
const currentUser = getSessionStorage();

onMounted(async () => {
  rows.value = await getNotifications();
  counter.value = rows.value.length;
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

const getNotifications = async () => {
  const response = await notifStore.getNotifications(currentUser.EmpId);
  console.log(response);

  const data = countByType(response);
  console.log(data);
  return data;
};

const notifiUser = (users) => {
  if (users.length > 0) {
    const exist = users.find((id) => id == currentUser.UserId);
    console.log(exist);
    return exist !== undefined;
  }
  return false;
};

const handleNotif = (event) => {
  console.log(event.notification);
  console.log(rows.value);
  const notifEvent = event.notification;
  const notifType = notifEvent.notification_type;

  const exist = rows.value.find(
    (row) => row.notification_label == notifEvent.label
  );

  if (notifEvent.operation == "add") {
    const users = notifEvent.users;
    const result = notifiUser(users);

    if (result) {
      // switch (notifType) {
      //   case 1:
      //     popUpNotification(notifEvent.label, notifType);
      //     break;
      //   case 2:
      //     popUpNotification(notifEvent.label, notifType);
      //     break;
      // }

      if (exist) {
        exist.count = exist.count + 1;
      } else {
        rows.value.push({
          count: 1,
          notification_label: notifEvent.label,
          status: notifEvent.notification_type, //the status here is the type of the notification not the status of notification
        });
        counter.value = counter.value + 1;
      }
      console.log(rows.value);
    }
  } else if (notifEvent.operation == "remove") {
    if (exist) {
      exist.count = exist.count - 1;
    } else {
      counter.value = 0;
    }
  }

  return;
};

// subscribe("notifications", ".request", handleNotif);
const handleRedirect = (type) => {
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
      <q-menu transition-show="flip-right" transition-hide="flip-left">
        <q-list
          v-if="counter > 0"
          bordered
          style="min-width: 300px; max-height: 500px"
        >
          <q-item
            clickable
            v-ripple
            v-for="data in rows"
            :key="data.id"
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
          v-if="counter == 0"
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
