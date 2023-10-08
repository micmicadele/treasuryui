<script setup>
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { onMounted } from "vue";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const router = useRouter();
const current_user = authStore.getSessionStorage();
</script>
<template>
  <div>Hi {{ current_user.role }}!</div>
</template>
