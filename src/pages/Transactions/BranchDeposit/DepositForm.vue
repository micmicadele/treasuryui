<script setup>
import { onMounted, ref, reactive, toRefs } from "vue";

import InputForm from "src/components/QForms/InputForm.vue";
import DialogForm from "src/components/QForms/DialogForm.vue";
import CardContainer from "src/components/CardContainer.vue";
import DatePicker from "src/components/QForms/DatePicker.vue";

const props = defineProps({
  deposit: Object,
  action: Function,
});

const { deposit, action } = toRefs(props);

const showConfirmation = () => (confirmationData.show = true);

const confirmationData = reactive({
  show: false,
  action: action,
  icon: "savings",
  title: "Save deposit?",
});
</script>
<template>
  <CardContainer title="Bank Information">
    <div class="row">
      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Br Code"
        :model="deposit"
        id="brcode"
        :required="true"
        icon="data_array"
      />
      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
        label="Account Code"
        :model="deposit"
        id="acctcode"
        :required="true"
        icon="data_object"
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
      />

      <DatePicker
        design="col-xs-12 col-md-4 q-px-sm"
        :model="deposit"
        id="depositdate"
        label="Deposit Date"
      />

      <InputForm
        design="col-xs-12 col-md-4 q-px-sm"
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
