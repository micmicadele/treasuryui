<script setup>
import { ref, onMounted } from "vue";
import EssentialLink from "components/EssentialLink.vue";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import SelectRoute from "src/components/Selector/SelectRoute.vue";

// import NotifBanner from "src/components/NotifBanner.vue";

onMounted(() => {
  // const socket = window.Echo.connector?.socket;
  // if (!socket) {
  //   console.log("❌ No Reverb socket found");
  //   return;
  // }
  // socket.on("open", () => {
  //   console.log("✅ Reverb WebSocket connected");
  // });
  // socket.on("close", () => {
  //   console.log("⚠️ Reverb WebSocket disconnected");
  // });
  // socket.on("error", (err) => {
  //   console.error("❌ Reverb connection error:", err);
  // });
});

const authStore = useAuthStore();
const current_user = authStore.getSessionStorage();
const drawer = ref(false);

const toggleDrawer = () => {
  drawer.value = !drawer.value;
};
</script>

<template>
  <q-layout view="lHh Lpr lff" class="shadow-2 rounded-borders">
    <q-header elevated class="bg-primary">
      <q-toolbar>
        <q-btn flat round dense icon="menu" @click="toggleDrawer"> </q-btn>
        <q-toolbar-title>Treasury</q-toolbar-title>
        <q-space />
        <SelectRoute v-bind:class="'mobile-hide'" /> <q-space />
        <q-space />
        <!-- <q-toolbar-title class="text-right">
          <NotifBanner />
        </q-toolbar-title> -->
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" :width="220" :breakpoint="400">
      <!--Make this component -->
      <div class="q-pt-md" align="center">
        <q-icon name="payments" size="100px" color="primary" />
        <!-- <q-img :src="logo" style="width: 90px; height: auto" /> -->
      </div>
      <EssentialLink />
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
    <q-footer reveal class="bg-white text-black">
      <q-separator width="100%" />
      <div class="row text-center q-col-gutter-lg q-py-sm q-px-md" width="100%">
        <span class="text-caption text-bold text-size-sm">
          <q-icon size="xs" name="copyright" /> Eternal Gardens MIS
          {{ new Date().getFullYear() }}
        </span>
        <q-space />
      </div>
    </q-footer>
  </q-layout>
</template>
