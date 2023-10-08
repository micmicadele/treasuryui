<script setup>
import { ref, onMounted } from "vue";
import EssentialLink from "components/EssentialLink.vue";
import { useAuthStore } from "src/stores/auth-user/auth-store";

// import NotifBanner from "src/components/NotifBanner.vue";

const authStore = useAuthStore();
const current_user = authStore.getSessionStorage();
const drawer = ref(true);
</script>

<template>
  <q-layout view="lHh Lpr lff" class="shadow-2 rounded-borders">
    <q-header elevated class="bg-purple-8">
      <q-toolbar>
        <q-btn flat round dense icon="menu" @click="() => (drawer = !drawer)">
        </q-btn>
        <q-toolbar-title>Treasury</q-toolbar-title>
        <q-btn color="accent" label="test" />
        <!-- <NotifBanner /> -->
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" show-if-above :width="220" :breakpoint="400">
      <EssentialLink />

      <!--Make this component -->
      <q-img
        class="absolute-top"
        src="https://cdn.quasar.dev/img/material.png"
        style="height: 150px"
      >
        <div class="absolute-bottom bg-transparent">
          <q-avatar size="56px" class="q-mb-sm">
            <img src="http://172.28.1.2/photo/1348.png" />
          </q-avatar>
          <div class="text-weight-bold">Marvin Pogi</div>
          <div class="text-uppercase">{{ current_user.role }}</div>
        </div>
      </q-img>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
