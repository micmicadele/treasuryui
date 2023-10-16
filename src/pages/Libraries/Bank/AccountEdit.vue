<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import { useQuasar } from "quasar";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { redirect } from "./constants/bank-accounts-routes";
import { onMounted, ref, reactive } from "vue";
import AccountForm from "./AccountForm.vue";

const bankInitialValue = {
  BegBal: 0,
  acctcode: "",
  acctname: "",
  acctnumber: "",
  accttype: "",
  bankbranch: "",
  bankid: "",
  begbalsetupdate: "",
  brcode: "",
  company: "",
  branch: "",
};

const bank = reactive(bankInitialValue);

const $q = useQuasar();
const bankStore = useBankProfilingStore();
const link = redirect();
const param_id = link.getParams();
const updateBankAccount = async () => {
  if (typeof bank.bankid == "object") {
    console.log(typeof bank.bankid);
    bank.bankid = bank.bankid["bankid"];
  }

  const formData = {
    ...bank,
  };

  console.log(formData);

  try {
    const response = await bankStore.updateBankAccount(formData, param_id);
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
  const response = await bankStore.getBankAccount(param_id);
  console.log(response);
  Object.assign(bank, response);
  bank.bankid = response.bankid;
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
    <AccountForm :bank="bank" :action="updateBankAccount" />
  </PageWrapper>
</template>
