<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { redirect } from "./constants/branch-deposit-routes";
import { onMounted, ref, reactive } from "vue";
import DepositForm from "./DepositForm.vue";

const $q = useQuasar();
const depositStore = useDepositStore();
const link = redirect();
const deposit_id = link.getParams();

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

const updateDeposit = async () => {
  const formData = {
    ...deposit,
  };
  console.log(formData);

  try {
    const response = await depositStore.updateDeposit(formData, deposit_id);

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

onMounted(async () => {
  const response = await depositStore.getDeposit(deposit_id);
  console.log(response);
  Object.assign(deposit, response);
});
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
    <DepositForm :deposit="deposit" :action="updateDeposit" />
  </PageWrapper>
</template>
