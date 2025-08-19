<script setup>
import BaseButton from "src/components/Base/BaseButton.vue";
import CardContainer from "src/components/CardContainer.vue";
import InputForm from "src/components/QForms/InputForm.vue";
import { reactive, toRefs } from "vue";

const props = defineProps({ formdata: Object });
const { formdata } = toRefs(props);
const select = reactive({});
const emits = defineEmits(["add"]);

const handleAdd = () => {
  emits("add", select);
};
</script>

<template>
  <CardContainer title="Details of Disbursement Voucher">
    <div class="row">
      <InputForm
        :model="select"
        :id="formdata.various ? select.chcknumber : select.dvnumber"
        :label="formdata.various ? 'Check Number' : 'Dv Number'"
        design="col-xs-12 col-md-6 q-px-sm q-my-xs"
      />
      <InputForm
        :model="select"
        id="payee"
        label="Payee"
        design="col-xs-12 col-md-6 q-px-sm q-my-xs"
      />
      <InputForm
        :model="select"
        id="dvamount"
        label="Dv Amount"
        design="col-xs-12 col-md-4 q-px-sm q-my-xs"
      />
      <InputForm
        :model="select"
        id="checkamount"
        label="Check Amount"
        design="col-xs-12 col-md-4 q-px-sm q-my-xs"
      />
      <InputForm
        :model="select"
        id="paidamount"
        label="Paid Amount"
        design="col-xs-12 col-md-4 q-px-sm q-my-xs"
      />
    </div>
    <div align="right">
      <BaseButton
        design="q-px-sm q-py-xs q-mx-sm"
        :flat="false"
        icon="add"
        label="Add"
        @click="handleAdd"
      />
    </div>
  </CardContainer>
</template>
