<script setup>
import { ref } from "vue";
import { useRoute } from "vue-router";

import JVForm from "./JVForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import useAuthStore from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/jv-route-names";

const { jvnum } = useJVStore();
const { getSessionStorage } = useAuthStore();

const user = getSessionStorage();

const { jv_dashboard_page } = redirect();
const route = useRoute();

const jvFormRef = ref(null);

const handleSubmit = () => {
  jvFormRef.value?.submitJV();
};
</script>

<template>
  <PageContainer :redirectPage="jv_dashboard_page">
    <JVForm
      ref="jvFormRef"
      :brcode="route.query.brcode || ''"
      :jvnum="route.params.jvnum || route.query.jvnum || ''"
    />
    <!-- <div align="right" class="q-py-md q-px-md q-pb-md">
      <q-btn label="Submit" color="primary" @click="handleSubmit" />
    </div> -->
  </PageContainer>
</template>
