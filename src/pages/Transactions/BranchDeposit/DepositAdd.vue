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

const { danger, success } = useNotify();
const $q = useQuasar();
const depositStore = useDepositStore();
use;
const authStore = useAuthStore();
const current_user = authStore.getSessionStorage();
const { dashboard_page } = redirect();

const deposit = reactive({ ...depositInitialValue });

const storeDeposit = async () => {
  const formData = {
    ...deposit,
  };

  console.log(formData);

  const newFormData = useUploaderFormData(formData);

  // return;
  try {
    const response = await depositStore.storeDeposit(newFormData);
    if (response.status === 200) {
      success(
        `${
          response.data.message
            ? response.data.message
            : "Deposit added successfully"
        }`
      );
      dashboard_page();
    }
  } catch (error) {
    danger(
      `${
        error.response.data.message
          ? error.response.data.message
          : "Failed to add deposit"
      }`
    );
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
