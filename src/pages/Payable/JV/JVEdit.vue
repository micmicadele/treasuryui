<script setup>
import { ref, onMounted, reactive } from "vue";
import { useRoute } from "vue-router";
import { redirect } from "./constants/jv-route-names";

import JVForm from "./JVForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";

import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { useNotify } from "src/hooks/useNotify";
import useAuthStore from "src/stores/auth-user/auth-store";

const route = useRoute();
const loading = ref(false);
const { success, danger, warning } = useNotify();
const { jv_dashboard_page } = redirect();

const jvStore = useJVStore();
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();
const jvFormRef = ref(null);

const updateDialog = reactive({
  show: false,
  icon: "help",
  title: "",
  action: () => {},
});

const handleUpdate = async () => {
  loading.value = true;
  try {
    const payload = jvFormRef.value?.submitJV();

    if (!payload) {
      warning("No JV data found.");
      return;
    }

    if (!payload.entryAccounts?.length) {
      warning("Please add account entries.");
      return;
    }

    const updatePayload = {
      ...payload,
      empid: currentUser?.EmpId,
    };

    const response = await jvStore.updateJv(
      route.params.brcode,
      route.params.jvnum,
      updatePayload
    );

    success(response.message || "JV updated successfully.");

    jv_dashboard_page();
  } catch (error) {
    console.error("Update Error:", error);
    console.error("Response:", error?.response?.data);

    danger(error?.response?.data?.message || "Failed to update JV.");
  }
  loading.value = false;
};

const confirmUpdate = () => {
  updateDialog.title = `Are you sure you want to update JV# <b>${route.params.jvnum}</b>?`;

  updateDialog.action = async () => {
    await handleUpdate();
  };

  updateDialog.show = true;
};

onMounted(async () => {
  loading.value = true;
  try {
    const data = await jvStore.fetchJvData(
      route.params.brcode,
      route.params.jvnum
    );

    if (jvFormRef.value) {
      jvFormRef.value.loadData(data);
    }
  } catch (error) {
    console.error(error);

    danger(error?.response?.data?.message || "Failed to fetch JV data.");
    jv_dashboard_page();
  }
  loading.value = false;
});
</script>

<template>
  <PageContainer :redirectPage="jv_dashboard_page">
    <JVForm
      ref="jvFormRef"
      :brcode="route.params.brcode"
      :jvnum="route.params.jvnum"
    />

    <div align="right" class="q-py-md q-px-md">
      <q-btn
        label="Update"
        color="primary"
        icon="save"
        @click="confirmUpdate"
      />
    </div>
    <ConfirmationDialog :dialog="updateDialog" />
    <LoadingComponent :isSubmitting="loading" />
  </PageContainer>
</template>
