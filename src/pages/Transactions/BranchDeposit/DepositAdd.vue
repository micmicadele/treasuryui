<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/branch-deposit-routes";
import { onMounted, ref, reactive } from "vue";
import DepositForm from "./DepositForm.vue";
import { depositInitialValue } from "./constants/initial-values";
import { useUploaderFormData } from "./composables/useUploaderFormData";
import { useNotify } from "src/hooks/useNotify";
import { useNotificationStore } from "src/stores/notification-store/notification-store";

const { danger, success, pageLoading } = useNotify();
const $q = useQuasar();
const depositStore = useDepositStore();
const { triggerNotificationEvent } = useNotificationStore();
const authStore = useAuthStore();
const current_user = authStore.getSessionStorage();
const { dashboard_page } = redirect();

const deposit = reactive({ ...depositInitialValue });
const isSubmitting = ref(false);

const storeDeposit = async () => {
  // Prevent multiple submissions
  if (isSubmitting.value) {
    return;
  }

  // pageLoading(true);

  try {
    // Prepare form data
    const formData = {
      ...deposit,
    };

    console.log("Submitting deposit:", formData);
    return;
    const newFormData = useUploaderFormData(formData);

    // Submit to store
    const response = await depositStore.storeDeposit(newFormData);

    if (response.status === 200) {
      const depositData = response.data.deposit;

      // Create notification for the new deposit
      try {
        await triggerNotificationEvent({
          data: depositData,
        });
      } catch (notificationError) {
        console.error("Failed to create notification:", notificationError);
        // Continue even if notification fails
      }

      success(response.data.message || "Deposit added successfully");

      // Redirect to dashboard
      dashboard_page();
    } else {
      // Handle unexpected success status codes
      danger("Unexpected response from server");
    }
  } catch (error) {
    console.error("Error storing deposit:", error);

    // Handle different types of errors
    if (error.response) {
      // Server responded with error
      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        "Failed to add deposit";
      danger(errorMessage);

      // Log validation errors if present
      if (error.response.data.errors) {
        console.error("Validation errors:", error.response.data.errors);
      }
    } else if (error.request) {
      // Request made but no response
      danger("No response from server. Please check your connection.");
    } else {
      // Something else happened
      danger("An unexpected error occurred");
    }
  } finally {
    pageLoading(true);
  }
};
</script>

<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="dashboard_page"
      />
      <PageTitle />
    </div>
    <DepositForm :deposit="deposit" :action="storeDeposit" />
  </PageWrapper>
</template>
