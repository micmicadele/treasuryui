<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/branch-deposit-routes";
import { onMounted, ref, reactive } from "vue";
import DepositForm from "./DepositForm.vue";
import { depositInitialValue } from "./constants/initial-values";
import { useUploaderFormData } from "./composables/useUploaderFormData";
import { useNotify } from "src/hooks/useNotify";
import {
  useNotificationUpdate,
  NOTIFICATION_TYPES,
} from "src/pages/Dashboard/composables/useNotificationUpdate";
import { useApproversStore } from "src/stores/approvers-store/approvers-store";

const { danger, success, pageLoading } = useNotify();
const { showApprover } = useApproversStore();

const depositStore = useDepositStore();
const authStore = useAuthStore();
const current_user = authStore.getSessionStorage();
const { dashboard_page } = redirect();

const deposit = reactive({ ...depositInitialValue });
const isSubmitting = ref(false);

onMounted(async () => {
  const approvers = await showApprover(1);
  deposit.users.push(...approvers); // meaning deposit approver type
  console.log(deposit.users, "approver data");

  //add fecth of approver data here
});

const storeDeposit = async () => {
  // Prevent multiple submissions
  if (isSubmitting.value) {
    return;
  }

  try {
    pageLoading(true);

    // Prepare form data
    const formData = {
      ...deposit,
      uploaded_by: current_user.EmpId,
    };

    console.log(current_user);

    console.log("Submitting deposit:", formData);

    const newFormData = useUploaderFormData(formData);

    // Submit to store
    const response = await depositStore.storeDeposit(newFormData);

    if (response.status === 200) {
      const depositData = response.data.deposit;

      // Send notification for the new deposit
      try {
        await useNotificationUpdate({
          user_id: deposit.users,
          notification_type: NOTIFICATION_TYPES.DEPOSIT_REQUEST,
        });
      } catch (notificationError) {
        console.error("Failed to send notification:", notificationError);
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
    pageLoading(false);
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
