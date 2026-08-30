<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import { redirect } from "./constants/branch-deposit-routes";
import { onMounted, ref, reactive } from "vue";
import DepositForm from "./DepositForm.vue";
import { useUploaderFormData } from "./composables/useUploaderFormData";
import { depositInitialValue } from "./constants/initial-values";
import { useNotify } from "src/hooks/useNotify";

const { success, danger } = useNotify();
const depositStore = useDepositStore();
const link = redirect();
const deposit_id = link.getParams();

const deposit = reactive({ ...depositInitialValue });

const updateDeposit = async () => {
  console.log(deposit);

  const newFormData = useUploaderFormData(deposit, deposit_id);
  // return;
  try {
    const response = await depositStore.updateDeposit(newFormData);

    if (response.status === 200) {
      success(response.data.message || "Deposit updated successfully");
      link.dashboard_page();
    }
  } catch (error) {
    danger(
      error.response?.data?.message ||
        "An error occurred while updating the deposit."
    );
  }
};

onMounted(async () => {
  const response = await depositStore.getDeposit(deposit_id);
  //add fecth of approver data here
  Object.assign(deposit, response);
  deposit.acctcode = response.acctcode;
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
