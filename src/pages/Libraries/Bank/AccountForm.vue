<script setup>
import { onMounted, ref, reactive, toRefs } from "vue";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import SelectFilter from "src/components/QForms/SelectFilter.vue";

const props = defineProps({
  bank: Object,
  action: Function,
});

const { bank, action } = toRefs(props);
const bankStore = useBankProfilingStore();

const showConfirmation = () => (confirmationData.show = true);
const branches = ref([]);
const banks = ref([]);
const branch = reactive({ name: [] });
const loading = ref(false);

const type = [
  { name: "Current" },
  { name: "Savings" },
  { name: "Current/Savings" },
];

const confirmationData = reactive({
  show: false,
  action: action,
  icon: "account_balance",
  title: "Save new account bank?",
});

const getBranch = async () => {
  return await bankStore.getBranch();
};

const optionBranch = reactive({
  label: "Branch",
  options: [],
  optionClone: "",
  optionLabel: "BrLoc",
  optionValue: "BrCode",
  key: "branch",
  model: bank,
});
const optionBank = reactive({
  label: "Bank",
  options: [],
  optionClone: "",
  optionLabel: "bankinitial",
  optionValue: "bankid",
  key: "bankid",
  model: bank,
});
const optionTypes = reactive({
  label: "Account Type",
  options: [],
  optionClone: "",
  optionLabel: "name",
  optionValue: "name",
  key: "accttype",
  model: bank,
});

const handleBranchOnChange = (data) => {
  console.log(data);
  bank.value.brcode = data.BrCode?.trim();
  bank.value.company = data.Company?.trim();
};

const handleBankOnChange = (id) => {
  console.log(id);
  bank.value.bankid = id;
};

const convertDisplay = (value, object, key) => {
  const result = object.find((data) => value == data[key]);
  console.log(result);
  return result ? result : value;
};

onMounted(async () => {
  loading.value = true;
  branches.value = await getBranch();
  console.log(branches.value);
  optionBranch.options = branches.value;
  optionBranch.optionClone = branches;

  banks.value = await bankStore.getBanks();
  optionBank.options = banks.value;
  optionBank.optionClone = banks;

  optionTypes.options = type;
  optionTypes.optionClone = type;

  loading.value = false;

  if (bank.value.bankid != "") {
    bank.value.bankid = convertDisplay(
      bank.value.bankid,
      banks.value,
      "bankid"
    );
  }
  bank.value.branch = convertDisplay(
    bank.value.brcode,
    branches.value,
    "BrCode"
  );
});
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
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Br Code"
        :model="bank"
        id="brcode"
        :required="true"
        icon="data_array"
        :readonly="true"
        :show="false"
      />

      <!-- <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Company Name"
        :model="bank"
        id="company"
        :required="true"
        icon="store"
        :readonly="true"
      /> -->

      <SelectFilter
        design="col-xs-12 col-md-12 q-px-sm"
        :optionProps="optionBank"
        :action="handleBankOnChange"
        icon="account_balance"
        :single="true"
        :loading="loading"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Bank Branch"
        :model="bank"
        id="bankbranch"
        :required="true"
        icon="location_on"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Account Code"
        :model="bank"
        id="acctcode"
        :required="true"
        icon="data_object"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Account Name"
        :model="bank"
        id="acctname"
        :required="true"
        icon="account_box"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Account Number"
        :model="bank"
        id="acctnumber"
        :required="true"
        icon="tag"
      />

      <!-- <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Account Type"
        :model="bank"
        id="accttype"
        :required="true"
        icon="border_all"
      /> -->

      <SelectFilter
        design="col-xs-12 col-md-4 q-px-sm"
        :optionProps="optionTypes"
        icon="border_all"
        :single="true"
        :loading="loading"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Begining Balance"
        :model="bank"
        id="BegBal"
        :required="true"
        icon="payments"
        type="number"
      />

      <!-- <InputForm
        design="col-xs-12 col-md-3 q-px-sm"
        label="Begining Balance Update"
        :model="bank"
        id="begbalsetupdate"
        :required="true"
        icon="payments"
      /> -->
    </div>

    <div class="q-pt-md" align="right">
      <q-btn
        push
        color="primary"
        icon="save"
        label="save"
        @click="showConfirmation"
      />
    </div>
  </CardContainer>
  <DialogForm :dialogData="confirmationData" />
</template>
