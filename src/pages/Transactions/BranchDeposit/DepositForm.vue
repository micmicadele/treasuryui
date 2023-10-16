<script setup>
import { onMounted, ref, reactive, toRefs } from "vue";

import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import DatePicker from "src/components/QForms/DatePicker.vue";
import { useBankProfilingStore } from "src/stores/bank-store/bank-store";
import { useAuthStore } from "src/stores/auth-user/auth-store";
import SelectFilter from "src/components/QForms/SelectFilter.vue";

const props = defineProps({
  deposit: Object,
  action: Function,
});

const { deposit, action } = toRefs(props);

const showConfirmation = () => (confirmationData.show = true);
const bankStore = useBankProfilingStore();
const authStore = useAuthStore();
const current_user = authStore.getSessionStorage();
const accounts = [];
const loading = ref(false);

const confirmationData = reactive({
  show: false,
  action: action,
  icon: "savings",
  title: "Save deposit?",
});

const optionAccounts = reactive({
  label: "Account Code",
  options: [],
  optionClone: "",
  optionLabel: "acctcode",
  optionValue: "acctcode",
  key: "acctcode",
  model: deposit,
});

onMounted(async () => {
  loading.value = true;
  accounts.value = await bankStore.getAccounts(current_user.brcode);
  optionAccounts.options = accounts.value;
  optionAccounts.optionClone = accounts.value;
  loading.value = false;
});

const handleAccountOnChange = (data) => {
  deposit.value.bankbranch = data.bankbranch;
  deposit.value.bankname = data.bankname;
  deposit.value.acctcode = data.acctcode;
  console.log(data);
};
</script>
<template>
  <CardContainer title="Bank Information">
    <div class="row">
      <SelectFilter
        design="col-xs-12 col-md-4 q-px-sm"
        :optionProps="optionAccounts"
        :action="handleAccountOnChange"
        icon="data_object"
        :single="false"
        :loading="loading"
      />
      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Bank Name"
        :model="deposit"
        id="bankname"
        :required="true"
        icon="account_balance"
        :readonly="true"
      />
      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Bank Location"
        :model="deposit"
        id="bankbranch"
        :required="true"
        icon="location_on"
        :readonly="true"
      />
      <InputForm
        design="col-xs-12 col-md-3 q-px-sm"
        label="Amount"
        :model="deposit"
        id="amount"
        :required="true"
        icon="payments"
      />
      <DatePicker
        design="col-xs-12 col-md-3 q-px-sm"
        :model="deposit"
        id="collectiondate"
        label="Collection Date"
      />

      <DatePicker
        design="col-xs-12 col-md-3 q-px-sm"
        :model="deposit"
        id="depositdate"
        label="Deposit Date"
      />

      <InputForm
        design="col-xs-12 col-md-3 q-px-sm"
        label="Remarks"
        :model="deposit"
        id="remarks"
        icon="description"
      />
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
