<script setup>
import { ref } from "vue";
import { useRoute } from "vue-router";

import JVForm from "./JVForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import SignatoriesJV from "./components/SignatoriesJV.vue";
import CardContainer from "src/components/CardContainer.vue";

import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { useNotify } from "src/hooks/useNotify";

import { redirect } from "./constants/jv-route-names";

const route = useRoute();

const { success, danger, warning, pageLoading } = useNotify();

const { jv_dashboard_page } = redirect();

const jvStore = useJVStore();

const jvFormRef = ref(null);

const handleSubmit = async () => {
  try {
    pageLoading(true);

    const payload = jvFormRef.value?.submitJV();

    if (!payload) {
      warning("No JV data found.");
      return;
    }

    if (!payload.entryAccounts.length) {
      warning("Please add account entries.");
      return;
    }

    const response = await jvStore.saveJV(payload);

    success(response.message || "JV saved successfully.");
  } catch (error) {
    console.log(error);

    danger(error?.response?.data?.message || "Failed to save JV.");
  } finally {
    pageLoading(false);
  }
};
</script>

<template>
  <PageContainer :redirectPage="jv_dashboard_page">
    <CardContainer>
      <JVForm
        ref="jvFormRef"
        :brcode="route.query.brcode || ''"
        :jvnum="route.params.jvnum || route.query.jvnum || ''"
      />
      <div align="right" class="q-py-md q-px-md">
        <q-btn
          label="Submit"
          color="primary"
          icon="save"
          @click="handleSubmit"
        />
      </div>
    </CardContainer>
  </PageContainer>
</template>
