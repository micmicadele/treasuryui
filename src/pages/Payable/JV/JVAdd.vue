<script setup>
import { ref, reactive } from "vue";
import { useRoute } from "vue-router";
import JVForm from "./JVForm.vue";
import PageContainer from "src/components/PageContainer.vue";
import { useJVStore } from "src/stores/Payables/JV/jv-store";
import { useNotify } from "src/hooks/useNotify";
import { redirect } from "./constants/jv-route-names";
import LoadingComponent from "src/components/LoadingComponent.vue";
import ConfirmationDialog from "src/components/ConfirmationDialog.vue";
import { usePrintPopup } from "./composables/usePrintPopup";
import useAuthStore from "src/stores/auth-user/auth-store";

const route = useRoute();
const { success, danger, warning } = useNotify();
const { jv_dashboard_page } = redirect();
const jvStore = useJVStore();
const jvFormRef = ref(null);
const loading = ref(false);
const { openPrintWindow, showPrintWindow } = usePrintPopup({ danger });
const authStore = useAuthStore();
const currentUser = authStore.getSessionStorage();

const saveDialog = reactive({
  show: false,
  icon: "help",
  title: "",
  action: () => {},
});

const confirmSave = () => {
  saveDialog.title = `Are you sure you want to save this JV?`;

  saveDialog.action = async () => {
    await handleSubmit();
  };
  saveDialog.show = true;
};

const handleSubmit = async () => {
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

    const savePayload = {
      ...payload,
      empid: currentUser?.EmpId,
      temporaryJV: String(currentUser?.brcode || "").trim() === "001" ? 0 : 1,
    };

    const response = await jvStore.saveJV(savePayload);

    console.log("PAYLOAD:", payload);
    console.log("RESPONSE:", response);

    success(response.message || "JV saved successfully.");

    try {
      const formData = {
        jvnumber: payload.jvnumber || payload.jvNo,
        brcode: payload.brcode,
      };

      const popup = openPrintWindow(
        `JV_${formData.jvnumber}`,
        "width=1200,height=800,left=100,top=50"
      );

      const pdfUrl = await jvStore.printJV(formData);

      showPrintWindow(popup, `JV_${formData.jvnumber}`, pdfUrl);

      setTimeout(() => {
        jv_dashboard_page();
      }, 1000);
    } catch (printError) {
      console.error("Print failed:", printError);
      warning("JV saved successfully, but unable to generate print preview.");

      jv_dashboard_page();
    }
  } catch (error) {
    console.log(error);

    danger(error?.response?.data?.message || "Failed to save JV.");
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <PageContainer :redirectPage="jv_dashboard_page">
    <JVForm
      ref="jvFormRef"
      :brcode="route.query.brcode || ''"
      :jvnum="route.params.jvnum || route.query.jvnum || ''"
    />
    <div align="right" class="q-py-md q-px-md">
      <q-btn label="Submit" color="primary" icon="save" @click="confirmSave" />
    </div>
  </PageContainer>
  <ConfirmationDialog :dialog="saveDialog" />
  <LoadingComponent :isSubmitting="loading" />
</template>
