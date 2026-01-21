<script setup>
import { onMounted, ref, reactive, toRefs } from "vue";

import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import DatePicker from "src/components/QForms/DatePicker.vue";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import SelectFilter from "src/components/QForms/SelectFilter.vue";
import { useDepositStore } from "src/stores/deposit-store/deposit-store";
import FileUploader from "./components/FileUploader.vue";
import { redirect } from "./constants/branch-deposit-routes";

const props = defineProps({
  deposit: Object,
  action: Function,
});

const { deposit, action } = toRefs(props);

const showConfirmation = () => (confirmationData.show = true);
const bankStore = useBankProfilingStore();
const authStore = useAuthStore();
const depositStore = useDepositStore();
const current_user = authStore.getSessionStorage();
const accounts = [];
const loading = ref(false);
const branches = ref([]);
const banks = ref([]);
const banksCopy = ref([]);
const { getParams } = redirect();
const isEdit = getParams() ? true : false;

const getBranch = async () => {
  return await bankStore.getBranch();
};

const confirmationData = reactive({
  show: false,
  action: action,
  icon: "savings",
  title: "Save deposit?",
});

const optionAccounts = reactive({
  label: "Account Code",
  options: [],
  optionClone: [],
  optionLabel: "acctcode",
  optionValue: "acctcode",
  key: "acctcode",
  model: deposit,
});

const optionBranch = reactive({
  label: "Branch",
  options: [],
  optionClone: [],
  optionLabel: "BrLoc",
  optionValue: "BrCode",
  key: "branch",
  model: deposit,
});

const optionBanks = reactive({
  label: "Bank Name",
  options: [],
  optionClone: [],
  optionLabel: "acctname",
  optionValue: "acctcode",
  key: "bankname",
  model: deposit,
});

onMounted(async () => {
  loading.value = true;
  branches.value = await getBranch();
  optionBranch.options = branches.value;
  optionBranch.optionClone = branches;

  banks.value = await bankStore.getBankAccounts();

  banksCopy.value = banks.value?.banks;
  optionBanks.options = banks.value?.banks;
  optionBanks.optionClone = banks.value?.banks;

  accounts.value = await bankStore.getAccounts(current_user.brcode);
  optionAccounts.options = accounts.value;
  optionAccounts.optionClone = accounts.value;

  if (deposit.value.brcode) {
    const selectedBranch = branches.value.filter(
      (branch) => branch.BrCode == deposit.value.brcode
    );

    if (selectedBranch) {
      optionBranch.options = selectedBranch;
      optionBranch.optionClone = selectedBranch;
      deposit.value.acctcode = selectedBranch;
      deposit.value.branch = selectedBranch[0].BrLoc;
    }
  } else {
    console.log("low");
  }

  loading.value = false;
});

const handleBanksOnChange = (data) => {
  console.log(data);
  deposit.value.bankbranch = data.bank_branch;
  deposit.value.acctnumber = data.acctnumber;
  deposit.value.acctcode = data.acctcode;
  deposit.value.brcode = data.BrCode;
};

const handleBranchOnChange = (data) => {
  deposit.value.bankname = "";
  deposit.value.bankbranch = "";
  deposit.value.brcode = "";
  deposit.value.acctnumber = data.acctnumber;
  const rest = banksCopy.value.filter((bank) => bank.BrCode == data.BrCode);
  console.log(rest);
  optionBanks.options = rest;
  optionBanks.optionClone = rest;
};
</script>
<template>
  <CardContainer title="Bank Information">
    <div class="row">
      <SelectFilter
        design="col-xs-12 col-md-12 q-px-sm text-h1"
        :optionProps="optionBranch"
        :action="handleBranchOnChange"
        icon="location_on"
        :single="false"
        :loading="loading"
        :readonly="isEdit"
      />

      <!-- <SelectFilter
        design="col-xs-12 col-md-4 q-px-sm"
        :optionProps="optionAccounts"
        :action="handleAccountOnChange"
        icon="data_object"
        :single="false"
        :loading="loading"
      /> -->

      <SelectFilter
        design="col-xs-12 col-md-12 q-px-sm"
        :optionProps="optionBanks"
        :action="handleBanksOnChange"
        icon="account_balance"
        :single="false"
        :loading="loading"
        :readonly="isEdit"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Bank Location"
        :model="deposit"
        id="bankbranch"
        :required="true"
        icon="location_on"
        :readonly="isEdit"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Account Number"
        :model="deposit"
        id="acctnumber"
        :required="true"
        icon="account_balance"
        :readonly="isEdit"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Amount"
        :model="deposit"
        id="amount"
        :required="true"
        icon="payments"
      />
      <DatePicker
        design="col-xs-12 col-md-4 q-px-sm"
        :model="deposit"
        id="collectiondate"
        label="Collection Date"
        :readonly="isEdit"
      />

      <DatePicker
        design="col-xs-12 col-md-4 q-px-sm"
        :model="deposit"
        id="depositdate"
        label="Deposit Date"
        :readonly="isEdit"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Remarks"
        :model="deposit"
        id="remarks"
        icon="description"
      />
    </div>

    <div class="col-xs-12 q-pt-md">
      <FileUploader :deposit="deposit" />
    </div>

    <div class="q-pt-md" align="right">
      <q-btn
        color="accent"
        icon="save"
        label="save"
        @click="showConfirmation"
      />
    </div>
  </CardContainer>
  <DialogForm :dialogData="confirmationData" />
</template>
