<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import { redirect } from "./constants/branch-deposit-routes";
import { onMounted, ref, reactive } from "vue";
import DepositForm from "./DepositForm.vue";

const $q = useQuasar();
const depositStore = useDepositStore();
const authStore = useAuthStore();
const current_user = authStore.getSessionStorage();
const link = redirect();

const depositInitialValue = {
  brcode: "",
  acctcode: "",
  acctnumber: "",
  bankname: "",
  bankbranch: "",
  amount: "",
  collectiondate: "",
  depositdate: "",
  remarks: "",
  branch: "",
};

const deposit = reactive(depositInitialValue);

const storeDeposit = async () => {
  const formData = {
    ...deposit,
  };

  console.log(formData);
  // return;
  try {
    const response = await depositStore.storeDeposit(formData);
    if (response.status === 200) {
      $q.notify({
        type: "positive",
        message: `${response.data.message}`,
      });
      link.dashboard_page();
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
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
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>
    <DepositForm :deposit="deposit" :action="storeDeposit" />
  </PageWrapper>
</template>
