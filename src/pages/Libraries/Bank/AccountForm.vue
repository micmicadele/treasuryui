<script setup>
import { onMounted, ref, reactive, toRefs } from "vue";

import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";

const props = defineProps({
  bank: Object,
  action: Function,
});

const { bank, action } = toRefs(props);

const showConfirmation = () => (confirmationData.show = true);

const confirmationData = reactive({
  show: false,
  action: action,
  icon: "account_balance",
  title: "Save new account bank?",
});
</script>
<template>
  <CardContainer title="Bank Information">
    <div class="row">
      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Company Name"
        :model="bank"
        id="company"
        :required="true"
        icon="store"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Br Code"
        :model="bank"
        id="brcode"
        :required="true"
        icon="data_array"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Bank Name"
        :model="bank"
        id="bankid"
        :required="true"
        icon="account_balance"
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

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Account Type"
        :model="bank"
        id="accttype"
        :required="true"
        icon="border_all"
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

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Begining Balance Update"
        :model="bank"
        id="begbalsetupdate"
        :required="true"
        icon="payments"
      />
    </div>

    <div align="right">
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
