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
};

const bank = reactive(bankInitialValue);

const $q = useQuasar();
const bankStore = useBankProfilingStore();
const link = redirect();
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
    <AccountForm :bank="bank" />
  </PageWrapper>
</template>
